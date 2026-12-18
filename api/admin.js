const crypto=require("node:crypto");
const COOKIE="cloudy_admin_session",MAX_AGE=43200,attempts=new Map();
const send=(res,status,data)=>{res.status(status).setHeader("Content-Type","application/json; charset=utf-8").setHeader("Cache-Control","no-store, max-age=0").setHeader("X-Content-Type-Options","nosniff").setHeader("X-Frame-Options","DENY").setHeader("Referrer-Policy","strict-origin-when-cross-origin").setHeader("Permissions-Policy","camera=(), microphone=(), geolocation=()").setHeader("Cross-Origin-Opener-Policy","same-origin");res.end(JSON.stringify(data));};
const env=k=>{if(!process.env[k])throw Error("Missing "+k);return process.env[k];};
const sign=s=>crypto.createHmac("sha256",env("CLOUDY_ADMIN_SESSION_SECRET")).update(s).digest("base64url");
function issue(res){const p=Buffer.from(JSON.stringify({exp:Math.floor(Date.now()/1000)+MAX_AGE})).toString("base64url");res.setHeader("Set-Cookie",COOKIE+"="+encodeURIComponent(p+"."+sign(p))+"; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age="+MAX_AGE);}
function valid(req){try{const c=(req.headers.cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="));if(!c)return false;const parts=decodeURIComponent(c.slice(COOKIE.length+1)).split(".");if(parts.length!==2)return false;const a=Buffer.from(sign(parts[0])),b=Buffer.from(parts[1]);if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return false;return JSON.parse(Buffer.from(parts[0],"base64url").toString()).exp>Date.now()/1000;}catch{return false;}}
async function db(path,opts={}){const key=env("SUPABASE_SERVICE_ROLE_KEY"),configured=new URL(env("SUPABASE_URL"));if(configured.protocol!=="https:"||!configured.hostname.endsWith(".supabase.co"))throw Error("SUPABASE_URL must be the HTTPS Supabase project URL");const base=configured.origin;const r=await fetch(base+"/rest/v1/"+path,{...opts,signal:AbortSignal.timeout(15000),headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json",...(opts.headers||{})}});const t=await r.text();let d;try{d=t?JSON.parse(t):null;}catch{d=t;}if(!r.ok)throw Error("Supabase HTTP "+r.status+": "+String(d?.message||d?.hint||d?.details||"request failed"));return d;}
const clean=(v,n=2000)=>typeof v==="string"?v.trim().slice(0,n):"";
const requestIp=req=>String(req.headers["x-real-ip"]||req.headers["x-forwarded-for"]||"unknown").split(",")[0].trim().slice(0,80)||"unknown";
function pruneMap(map,now){for(const [key,value] of map){if(value.until<=now)map.delete(key);}while(map.size>5000)map.delete(map.keys().next().value);}
function validDateOnly(value){if(typeof value!=="string"||!/^\\d{4}-\\d{2}-\\d{2}$/.test(value))return false;const date=new Date(value+"T00:00:00.000Z");return !Number.isNaN(date.getTime())&&date.toISOString().slice(0,10)===value;}
const statuses=["New","In progress","Awaiting payment","Completed","Cancelled"];
const publicAttempts=new Map();
function publicLimit(req){const ip=requestIp(req),now=Date.now();pruneMap(publicAttempts,now);const a=publicAttempts.get(ip)||{count:0,until:now+900000};if(now>=a.until){a.count=0;a.until=now+900000;}if(a.count>=4)return false;a.count++;publicAttempts.set(ip,a);return true;}
const allowedOrigins=new Set(["https://cloudy-web.uk","https://www.cloudy-web.uk"]);
function trustedMutationOrigin(req){
 let source=req.headers.origin;
 if(!source&&req.headers.referer){try{source=new URL(req.headers.referer).origin;}catch{return false;}}
 if(!source)return false;
 try{
  const origin=new URL(source).origin;
  if(allowedOrigins.has(origin))return true;
  const deployment=process.env.VERCEL_URL;
  return Boolean(deployment&&origin==="https://"+deployment);
 }catch{return false;}
}
const defaultSettings={availability:"available",announcement_enabled:false,announcement_text:"",active_start:11,active_end:20};
const normalizeSettings=row=>{const start=Number(row?.active_start),end=Number(row?.active_end),valid=Number.isInteger(start)&&start>=0&&start<=23&&Number.isInteger(end)&&end>=1&&end<=24&&start<end;return {...defaultSettings,...(row||{}),availability:["available","limited","closed"].includes(row?.availability)?row.availability:defaultSettings.availability,active_start:valid?start:11,active_end:valid?end:20,announcement_enabled:row?.announcement_enabled===true,announcement_text:clean(row?.announcement_text,240)};};
async function logActivity(order,type,message){try{await db("cloudy_order_activity",{method:"POST",body:JSON.stringify({order_id:order.id||null,client_name:order.client_name,project:order.project,event_type:type,message})});}catch(error){console.error("Cloudy activity log:",error);}}
module.exports=async function(req,res){
 const action=String(req.query?.action||"orders");
 if(action==="public-settings"&&req.method!=="GET"){res.setHeader("Allow","GET");return send(res,405,{error:"Method not allowed."});}
 if(action==="public-settings"&&req.method==="GET"){try{const rows=await db("cloudy_site_settings?id=eq.site&select=*");return send(res,200,{settings:normalizeSettings(rows?.[0])});}catch(error){console.error("Cloudy public settings:",error);return send(res,200,{settings:defaultSettings,configured:false});}}
 if(action==="public-order"&&req.method!=="POST"){res.setHeader("Allow","POST");return send(res,405,{error:"Method not allowed."});}
 if(action==="public-order"&&req.method==="POST"){if(!publicLimit(req))return send(res,429,{error:"Too many enquiries from this connection. Please try again later."});const b=req.body||{};if(clean(b.website,200))return send(res,200,{ok:true});const client=clean(b.name,120),contact=clean(b.contact,240),kind=clean(b.project_type,100),budget=clean(b.budget,80),brief=clean(b.brief,3000),reference=clean(b.reference_url,500),deadline=String(b.preferred_deadline||"");if(reference&&!/^https:\/\//i.test(reference))return send(res,400,{error:"Reference links must start with https://"});if(!client||!contact||!kind||brief.length<15)return send(res,400,{error:"Please complete your name, contact, project type and a brief of at least 15 characters."});try{const siteRows=await db("cloudy_site_settings?id=eq.site&select=availability");if(siteRows?.[0]?.availability==="closed")return send(res,403,{error:"Enquiries are currently closed. Please check back later."});const row={client_name:client,project:"Website enquiry — "+kind,amount:null,paid_amount:0,status:"New",contact,due_date:validDateOnly(deadline)?deadline:null,notes:"Budget: "+(budget||"Not specified")+(reference?"\nReference: "+reference:"")+"\n\nProject brief:\n"+brief};const rows=await db("cloudy_orders?select=*",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify(row)});if(rows?.[0])await logActivity(rows[0],"created","New website enquiry received");return send(res,201,{ok:true});}catch(error){console.error("Cloudy public enquiry:",error);return send(res,500,{error:"Your enquiry could not be sent. Please contact me on Discord instead."});}}
 if(action==="login"&&req.method!=="POST"){res.setHeader("Allow","POST");return send(res,405,{error:"Method not allowed."});}
 if(action==="login"&&req.method==="POST"){
  const ip=requestIp(req),now=Date.now();pruneMap(attempts,now);let a=attempts.get(ip)||{count:0,until:now+600000};if(now>a.until)a={count:0,until:now+600000};
  if(a.count>=8){res.setHeader("Retry-After",String(Math.ceil((a.until-now)/1000)));return send(res,429,{error:"Too many attempts. Wait a few minutes."});}
  try{const x=crypto.createHash("sha256").update(typeof req.body?.password==="string"?req.body.password:"").digest(),y=crypto.createHash("sha256").update(env("CLOUDY_ADMIN_PASSWORD")).digest();if(!crypto.timingSafeEqual(x,y)){a.count++;attempts.set(ip,a);return send(res,401,{error:"That password is not correct."});}attempts.delete(ip);issue(res);return send(res,200,{ok:true});}catch{return send(res,500,{error:"Dashboard authentication is not configured yet."});}
 }
 if(action==="logout"&&req.method==="POST"){res.setHeader("Set-Cookie",COOKIE+"=; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=0");return send(res,200,{ok:true});}
 if(!valid(req))return send(res,401,{error:"Please sign in again."});
 try{
  if(action==="settings"&&req.method==="GET"){const rows=await db("cloudy_site_settings?id=eq.site&select=*");return send(res,200,{settings:{...defaultSettings,...(rows?.[0]||{})}});}
  if(action==="settings"&&req.method==="PATCH"){const b=req.body||{},availability=["available","limited","closed"].includes(b.availability)?b.availability:null,textValue=clean(b.announcement_text,240);if(!availability)return send(res,400,{error:"Choose a valid availability status."});const start=Number(b.active_start),end=Number(b.active_end);if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||start>23||end<1||end>24||start>=end)return send(res,400,{error:"Enter valid UK active hours. The end hour must be later than the start hour."});const row={id:"site",availability,announcement_enabled:b.announcement_enabled===true,announcement_text:textValue,active_start:start,active_end:end,updated_at:new Date().toISOString()};const rows=await db("cloudy_site_settings?on_conflict=id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=representation"},body:JSON.stringify(row)});return send(res,200,{settings:normalizeSettings(rows?.[0]||row)});}
  if(action==="backup"&&req.method==="GET"){const [orders,activity,settings]=await Promise.all([db("cloudy_orders?select=*&order=created_at.desc"),db("cloudy_order_activity?select=*&order=created_at.desc"),db("cloudy_site_settings?select=*")]);return send(res,200,{backup_version:1,exported_at:new Date().toISOString(),orders,activity,settings});}
  if(action==="orders"&&req.method==="GET")return send(res,200,{orders:await db("cloudy_orders?select=*&order=created_at.desc")});
  if(action==="activity"&&req.method==="GET")return send(res,200,{activity:await db("cloudy_order_activity?select=*&order=created_at.desc&limit=40")});
  if(action==="orders"&&req.method==="POST"){
   const b=req.body||{},amount=b.amount===""||b.amount==null?null:Number(b.amount);
   if(!clean(b.client_name,120)||!clean(b.project,180))return send(res,400,{error:"Client name and project are required."});
   if(amount!==null&&(!Number.isFinite(amount)||amount<0||amount>1000000))return send(res,400,{error:"Enter a valid order amount."});
   const paid=b.paid_amount===""||b.paid_amount==null?0:Number(b.paid_amount);if(!Number.isFinite(paid)||paid<0||paid>1000000)return send(res,400,{error:"Enter a valid amount paid."});
   const row={client_name:clean(b.client_name,120),project:clean(b.project,180),amount,paid_amount:paid,status:statuses.includes(b.status)?b.status:"New",contact:clean(b.contact,240)||null,due_date:validDateOnly(b.due_date)?b.due_date:null,notes:clean(b.notes,4000)||null};
   const rows=await db("cloudy_orders?select=*",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify(row)});if(rows?.[0])await logActivity(rows[0],"created","Order created");return send(res,201,{order:rows?.[0]||null});
  }
  const id=String(req.query?.id||"");if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return send(res,400,{error:"Invalid order ID."});
  if(action==="orders"&&req.method==="PATCH"){
   const b=req.body||{},u={};for(const k of ["client_name","project","amount","paid_amount","status","contact","due_date","notes"]){if(!(k in b))continue;
    if(k==="amount"||k==="paid_amount"){const n=b[k]===""||b[k]==null?(k==="paid_amount"?0:null):Number(b[k]);if(n!==null&&(!Number.isFinite(n)||n<0||n>1000000))return send(res,400,{error:k==="amount"?"Enter a valid order amount.":"Enter a valid amount paid."});u[k]=n;}
    else if(k==="status"){if(!statuses.includes(b.status))return send(res,400,{error:"Invalid status."});u.status=b.status;}
    else if(k==="due_date")u.due_date=/^\d{4}-\d{2}-\d{2}$/.test(b.due_date||"")?b.due_date:null;
    else {const max=k==="notes"?4000:k==="contact"?240:k==="client_name"?120:180,value=clean(b[k],max);if((k==="client_name"||k==="project")&&!value)return send(res,400,{error:"Client name and project are required."});u[k]=value||null;}
   }u.updated_at=new Date().toISOString();const rows=await db("cloudy_orders?id=eq."+encodeURIComponent(id)+"&select=*",{method:"PATCH",headers:{Prefer:"return=representation"},body:JSON.stringify(u)});if(!rows?.length)return send(res,404,{error:"Order not found."});await logActivity(rows[0],"updated","Order details updated");return send(res,200,{order:rows[0]});
  }
  if(action==="orders"&&req.method==="DELETE"){const existing=await db("cloudy_orders?id=eq."+encodeURIComponent(id)+"&select=id,client_name,project");if(!existing?.length)return send(res,404,{error:"Order not found."});const rows=await db("cloudy_orders?id=eq."+encodeURIComponent(id)+"&select=id",{method:"DELETE",headers:{Prefer:"return=representation"}});if(!rows?.length)return send(res,404,{error:"Order not found."});await logActivity(existing[0],"deleted","Order deleted");return send(res,200,{ok:true});}
  res.setHeader("Allow","GET, POST, PATCH, DELETE");return send(res,405,{error:"Method not allowed."});
 }catch(error){console.error("Cloudy admin orders API:",error);return send(res,500,{error:"Could not access your orders. Check the Supabase setup."});}
};
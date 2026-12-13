const crypto=require("node:crypto");
const COOKIE="cloudy_admin_session",MAX_AGE=43200,attempts=new Map();
const send=(res,status,data)=>{res.status(status).setHeader("Content-Type","application/json; charset=utf-8").setHeader("Cache-Control","no-store, max-age=0");res.end(JSON.stringify(data));};
const env=k=>{if(!process.env[k])throw Error("Missing "+k);return process.env[k];};
const sign=s=>crypto.createHmac("sha256",env("CLOUDY_ADMIN_SESSION_SECRET")).update(s).digest("base64url");
function issue(res){const p=Buffer.from(JSON.stringify({exp:Math.floor(Date.now()/1000)+MAX_AGE})).toString("base64url");res.setHeader("Set-Cookie",COOKIE+"="+encodeURIComponent(p+"."+sign(p))+"; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age="+MAX_AGE);}
function valid(req){try{const c=(req.headers.cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="));if(!c)return false;const parts=decodeURIComponent(c.slice(COOKIE.length+1)).split(".");if(parts.length!==2)return false;const a=Buffer.from(sign(parts[0])),b=Buffer.from(parts[1]);if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return false;return JSON.parse(Buffer.from(parts[0],"base64url").toString()).exp>Date.now()/1000;}catch{return false;}}
async function db(path,opts={}){const key=env("SUPABASE_SERVICE_ROLE_KEY"),configured=new URL(env("SUPABASE_URL"));if(configured.protocol!=="https:"||!configured.hostname.endsWith(".supabase.co"))throw Error("SUPABASE_URL must be the HTTPS Supabase project URL");const base=configured.origin;const r=await fetch(base+"/rest/v1/"+path,{...opts,signal:AbortSignal.timeout(15000),headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json",...(opts.headers||{})}});const t=await r.text();let d;try{d=t?JSON.parse(t):null;}catch{d=t;}if(!r.ok)throw Error("Supabase HTTP "+r.status+": "+String(d?.message||d?.hint||d?.details||"request failed"));return d;}
const clean=(v,n=2000)=>typeof v==="string"?v.trim().slice(0,n):"";
const statuses=["New","In progress","Awaiting payment","Completed","Cancelled"];
module.exports=async function(req,res){
 const action=String(req.query?.action||"orders");
 if(action==="login"&&req.method==="POST"){
  const ip=String(req.headers["x-forwarded-for"]||"unknown").split(",")[0],now=Date.now();let a=attempts.get(ip)||{count:0,until:now+600000};if(now>a.until)a={count:0,until:now+600000};
  if(a.count>=8){res.setHeader("Retry-After",String(Math.ceil((a.until-now)/1000)));return send(res,429,{error:"Too many attempts. Wait a few minutes."});}
  try{const x=crypto.createHash("sha256").update(typeof req.body?.password==="string"?req.body.password:"").digest(),y=crypto.createHash("sha256").update(env("CLOUDY_ADMIN_PASSWORD")).digest();if(!crypto.timingSafeEqual(x,y)){a.count++;attempts.set(ip,a);return send(res,401,{error:"That password is not correct."});}attempts.delete(ip);issue(res);return send(res,200,{ok:true});}catch{return send(res,500,{error:"Dashboard authentication is not configured yet."});}
 }
 if(action==="logout"&&req.method==="POST"){res.setHeader("Set-Cookie",COOKIE+"=; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=0");return send(res,200,{ok:true});}
 if(!valid(req))return send(res,401,{error:"Please sign in again."});
 try{
  if(action==="orders"&&req.method==="GET")return send(res,200,{orders:await db("cloudy_orders?select=*&order=created_at.desc")});
  if(action==="orders"&&req.method==="POST"){
   const b=req.body||{},amount=b.amount===""||b.amount==null?null:Number(b.amount);
   if(!clean(b.client_name,120)||!clean(b.project,180))return send(res,400,{error:"Client name and project are required."});
   if(amount!==null&&(!Number.isFinite(amount)||amount<0||amount>1000000))return send(res,400,{error:"Enter a valid order amount."});
   const row={client_name:clean(b.client_name,120),project:clean(b.project,180),amount,status:statuses.includes(b.status)?b.status:"New",contact:clean(b.contact,240)||null,due_date:/^\d{4}-\d{2}-\d{2}$/.test(b.due_date||"")?b.due_date:null,notes:clean(b.notes,4000)||null};
   const rows=await db("cloudy_orders?select=*",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify(row)});return send(res,201,{order:rows?.[0]||null});
  }
  const id=String(req.query?.id||"");if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return send(res,400,{error:"Invalid order ID."});
  if(action==="orders"&&req.method==="PATCH"){
   const b=req.body||{},u={};for(const k of ["client_name","project","amount","status","contact","due_date","notes"]){if(!(k in b))continue;
    if(k==="amount"){const n=b.amount===""||b.amount==null?null:Number(b.amount);if(n!==null&&(!Number.isFinite(n)||n<0||n>1000000))return send(res,400,{error:"Enter a valid order amount."});u.amount=n;}
    else if(k==="status"){if(!statuses.includes(b.status))return send(res,400,{error:"Invalid status."});u.status=b.status;}
    else if(k==="due_date")u.due_date=/^\d{4}-\d{2}-\d{2}$/.test(b.due_date||"")?b.due_date:null;
    else {const max=k==="notes"?4000:k==="contact"?240:k==="client_name"?120:180,value=clean(b[k],max);if((k==="client_name"||k==="project")&&!value)return send(res,400,{error:"Client name and project are required."});u[k]=value||null;}
   }u.updated_at=new Date().toISOString();const rows=await db("cloudy_orders?id=eq."+encodeURIComponent(id)+"&select=*",{method:"PATCH",headers:{Prefer:"return=representation"},body:JSON.stringify(u)});if(!rows?.length)return send(res,404,{error:"Order not found."});return send(res,200,{order:rows[0]});
  }
  if(action==="orders"&&req.method==="DELETE"){const rows=await db("cloudy_orders?id=eq."+encodeURIComponent(id)+"&select=id",{method:"DELETE",headers:{Prefer:"return=representation"}});if(!rows?.length)return send(res,404,{error:"Order not found."});return send(res,200,{ok:true});}
  res.setHeader("Allow","GET, POST, PATCH, DELETE");return send(res,405,{error:"Method not allowed."});
 }catch(error){console.error("Cloudy admin orders API:",error);return send(res,500,{error:"Could not access your orders. Check the Supabase setup."});}
};
# Supabase setup for cloudy.uk

1. In Supabase, open SQL Editor and run the complete contents of \`supabase/schema.sql\`.
2. In Project Settings > API, copy the Project URL and the service_role secret key.
3. In Vercel > cloudy-portfolio > Settings > Environment Variables, add:
   - \`SUPABASE_URL\` = your Supabase Project URL
   - \`SUPABASE_SERVICE_ROLE_KEY\` = your service_role key (server-only; never use a NEXT_PUBLIC prefix)
   - \`CLOUDY_ADMIN_PASSWORD\` = the private dashboard password you chose
   - \`CLOUDY_ADMIN_SESSION_SECRET\` = a randomly generated secret of at least 32 characters
4. Apply the variables to Production and Preview if you use both, then redeploy.
5. Open \`/admin.html\` on your deployed site.

The service-role key bypasses Row Level Security, so it must only exist in Vercel server environment variables. The SQL intentionally gives browser/anon users no access to the orders table. The dashboard password is checked only in the serverless function and the browser receives an HttpOnly signed session cookie.

To generate a session secret locally with Node.js: \`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"\`

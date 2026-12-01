// Read-only inspection. Never prints credentials or customer records.
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
if(!url||!key)throw new Error('Missing server Supabase configuration');
for(const [table,fields] of Object.entries({profiles:'id,display_name,phone,birth_date',memberships:'user_id',crm_contacts:'user_id,email,phone,birth_date,status',journey_places:'slug,kind',place_reviews:'id,place_slug,rating,body',experience_requests:'id,place_slug,phone,status'})){
 const response=await fetch(`${url}/rest/v1/${table}?select=${fields}&limit=0`,{headers:{apikey:key,Authorization:`Bearer ${key}`,Prefer:'count=exact'}});
 const result=response.ok?{status:response.status,count:response.headers.get('content-range')}:{status:response.status,error:(await response.json()).code};
 console.log(table,JSON.stringify(result));
}
const headers={apikey:key,Authorization:`Bearer ${key}`};
const authResponse=await fetch(`${url}/auth/v1/admin/users?page=1&per_page=1000`,{headers});
if(authResponse.ok){
 const {users=[]}=await authResponse.json();
 const sets={};
 for(const [table,field] of [['profiles','id'],['memberships','user_id'],['crm_contacts','user_id']]){
  const response=await fetch(`${url}/rest/v1/${table}?select=${field}`,{headers});
  if(!response.ok)throw new Error(`Cannot verify ${table}`);
  sets[table]=new Set((await response.json()).map(row=>row[field]));
 }
 console.log('Auth linkage (first 1000 users)',{checked:users.length,missingProfiles:users.filter(u=>!sets.profiles.has(u.id)).length,missingMemberships:users.filter(u=>!sets.memberships.has(u.id)).length,missingCrm:users.filter(u=>!sets.crm_contacts.has(u.id)).length});
}

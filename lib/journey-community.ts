import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Review } from "@/types/journeys";
export async function getCommunity(slug: string) {
  try {
    const client = await createClient();
    const [{data:{user}}, {data, error}] = await Promise.all([client.auth.getUser(), client.from("place_reviews").select("id,display_name,rating,body,created_at").eq("place_slug", slug).order("created_at",{ascending:false}).limit(50)]);
    let profile = null;
    if (user) { const result=await client.from("profiles").select("display_name,phone").eq("id",user.id).maybeSingle();profile=result.data; }
    return {reviews:(data??[]) as Review[],available:!error,signedIn:!!user, defaults:{name:profile?.display_name??user?.user_metadata?.full_name??"", email:user?.email??"",phone:profile?.phone??""}};
  } catch { return {reviews:[] as Review[],available:false,signedIn:false,defaults:{name:"",email:"",phone:""}}; }
}

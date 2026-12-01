"use server";
import { createClient } from "@/lib/supabase/server";
import { getPlace } from "@/lib/journeys";
import { sendBookingConfirmation } from "@/lib/email";
import { revalidatePath } from "next/cache";
import type { FormResult } from "@/types/journeys";

export async function submitReview(_:FormResult,form:FormData):Promise<FormResult>{
  const slug=String(form.get("place")??"");const rating=Number(form.get("rating"));const body=String(form.get("body")??"").trim();
  if(!getPlace(slug)||!Number.isInteger(rating)||rating<1||rating>5||body.length<10||body.length>2000)return {ok:false,message:"Chọn số sao và viết đánh giá từ 10 đến 2.000 ký tự."};
  try {
    const client=await createClient();const {data:{user}}=await client.auth.getUser();
    if(!user)return {ok:false,message:"Bạn cần đăng nhập để gửi đánh giá."};
    const {data:profile}=await client.from("profiles").select("display_name").eq("id",user.id).maybeSingle();
    const {error}=await client.from("place_reviews").upsert({place_slug:slug,user_id:user.id,display_name:profile?.display_name||user.user_metadata?.full_name||"Người khám phá",rating,body},{onConflict:"user_id,place_slug"});
    if(error)return {ok:false,message:"Chưa lưu được đánh giá. Vui lòng thử lại sau khi hệ thống được kết nối."};
    revalidatePath("/kham-pha/[slug]","page");revalidatePath("/chuyen-dia-phuong");
    return {ok:true,message:"Đánh giá của bạn đã được lưu. Gửi lại để cập nhật đánh giá này."};
  }catch{return {ok:false,message:"Kết nối bị gián đoạn. Bạn thử lại nhé."};}
}
export async function submitBooking(_:FormResult,form:FormData):Promise<FormResult>{
  const value=(key:string)=>String(form.get(key)??"").trim();
  const slug=value("place"),name=value("name"),email=value("email"),phone=value("phone").replace(/[\s().-]/g,""),start=value("start"),end=value("end"),note=value("note"),guests=Number(value("guests"));
  const today=new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Ho_Chi_Minh"});
  const dateValid=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
  if(getPlace(slug)?.kind!=="village"||name.length<2||name.length>100||email.length>254||!/^\S+@\S+\.\S+$/.test(email)||!/^\+?\d{8,15}$/.test(phone)||!Number.isInteger(guests)||guests<1||guests>50||!dateValid(start)||!dateValid(end)||start<today||end<start||note.length>2000||value("consent")!=="on")return {ok:false,message:"Kiểm tra tên, email, số điện thoại, số khách (1–50), ngày đi và đồng ý liên hệ."};
  try{
    const client=await createClient();const {data:{user}}=await client.auth.getUser();
    if(!user)return {ok:false,message:"Bạn cần đăng nhập trước khi gửi yêu cầu."};
    const {error}=await client.from("experience_requests").insert({user_id:user.id,place_slug:slug,full_name:name,email,phone,guests,start_date:start,end_date:end,note});
    if(error)return {ok:false,message:"Chưa gửi được yêu cầu. Vui lòng thử lại sau."};
    await sendBookingConfirmation({to:email,name,placeName:getPlace(slug)?.name??"làng nghề",guests,start,end,note});
    return {ok:true,message:"Đã lưu yêu cầu của bạn. Chúng mình đã gửi email xác nhận — vui lòng kiểm tra hộp thư. Đây chưa phải xác nhận đặt chỗ; lịch và chi phí cần được trao đổi thêm."};
  }catch{return {ok:false,message:"Kết nối bị gián đoạn. Bạn thử lại nhé."};}
}

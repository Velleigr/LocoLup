"use client";
import { useActionState } from "react";
import Link from "next/link";
import { submitReview } from "./community-actions";
import type { Review } from "@/types/journeys";
import "./community.css";
export function Star({filled=true}:{filled?:boolean}){return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1Z" fill={filled?"currentColor":"none"} stroke="currentColor" strokeWidth="1.5"/></svg>}
function relativeTime(iso:string){const diff=Date.now()-new Date(iso).getTime();const day=Math.floor(diff/86400000);if(day<=0)return "hôm nay";if(day<7)return `${day} ngày trước`;if(day<30)return `${Math.floor(day/7)} tuần trước`;if(day<365)return `${Math.floor(day/30)} tháng trước`;return `${Math.floor(day/365)} năm trước`}
export default function PlaceReviews({slug,reviews,signedIn,available}:{slug:string;reviews:Review[];signedIn:boolean;available:boolean}){
  const [state,action,pending]=useActionState(submitReview,{ok:false,message:""});
  const average=reviews.length?reviews.reduce((sum,r)=>sum+r.rating,0)/reviews.length:0;
  return <section className="placeReviews" aria-labelledby="reviews-title"><div className="reviewIntro"><h2 id="reviews-title">Chuyện bạn<br/>mang về.</h2><p>Một trải nghiệm thật giúp hành trình sau thêm ý nghĩa.</p>{reviews.length>0&&<p className="reviewAverage"><strong>{average.toFixed(1)}</strong> / 5 · {reviews.length} đánh giá gần nhất</p>}</div><div className="reviewBody">
    {!available&&<p role="status">Phần đánh giá đang được kết nối. Bạn vui lòng quay lại sau.</p>}
    {available&&!reviews.length&&<p>Chưa có đánh giá. Hãy kể câu chuyện đầu tiên của bạn.</p>}
    {reviews.map(r=>{const isNew=Date.now()-new Date(r.created_at).getTime()<14*86400000;return <article className="reviewItem" key={r.id}><div className="reviewHead"><span className="reviewAvatar" aria-hidden="true">{r.display_name.trim().charAt(0).toLocaleUpperCase("vi")||"L"}</span><div className="reviewWho"><strong>{r.display_name}</strong><span className="reviewStars" aria-label={`${r.rating} trên 5 sao`}>{[1,2,3,4,5].map(n=><Star key={n} filled={n<=r.rating}/>)}<time dateTime={r.created_at}>{relativeTime(r.created_at)}</time>{isNew&&<em className="reviewNew">MỚI</em>}</span></div></div><p>{r.body}</p></article>})}
    {signedIn?<form action={action} className="reviewForm"><input type="hidden" name="place" value={slug}/><fieldset disabled={pending||!available}><legend>Trải nghiệm của bạn thế nào?</legend><div className="ratingChoices">{[1,2,3,4,5].map(n=><label key={n}><input type="radio" name="rating" value={n} required aria-label={`${n} sao`}/><span>{n}<Star/></span></label>)}</div><label htmlFor={`review-${slug}`}>Chia sẻ cảm nhận</label><textarea id={`review-${slug}`} name="body" required minLength={10} maxLength={2000} rows={4} placeholder="Điều gì khiến bạn nhớ nhất?"/><button className="journeyTicket" disabled={pending||!available}>{pending?"Đang lưu…":"Gửi đánh giá"}</button></fieldset><p role="status">{state.message}</p></form>:<Link href="/auth" className="journeyTicket">Đăng nhập để đánh giá</Link>}
  </div></section>;
}

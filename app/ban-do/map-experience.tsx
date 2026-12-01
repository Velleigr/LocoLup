"use client";
/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useReducedMotion } from "motion/react";
import { createProvinceIndex, normalizeSearch, placeHref } from "@/lib/journeys";
import type { JourneyContent } from "@/types/journeys";

export default function MapExperience({content}:{content:JourneyContent}){
  const [query,setQuery]=useState(""); const [selected,setSelected]=useState("");
  const reduced=useReducedMotion(); const px=useMotionValue(0); const py=useMotionValue(0);
  const x=useSpring(px,{stiffness:90,damping:25});const y=useSpring(py,{stiffness:90,damping:25});
  const index=useMemo(()=>createProvinceIndex(content.provinces),[content.provinces]);
  const results=query.trim()?index.get(normalizeSearch(query))??[]:content.provinces;
  const opened=selected==="Phú Yên";
  return <main className="mapPage">
    <section className="mapSearch"><h1>{content.map.heading}</h1><p>{content.map.description}</p>
      <svg className="mapArrow" viewBox="0 0 130 90" aria-hidden="true"><path d="M10 5C110 0 122 35 58 73m-3-26 2 29 30-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
      <label htmlFor="province-search">Tìm tỉnh, thành phố</label><div className="provinceInput"><input id="province-search" type="search" placeholder="Thử Phú Yên…" value={query} onChange={e=>setQuery(e.target.value)} autoComplete="off" aria-controls="province-results"/><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg></div>
      <p className="mapHistorical">63 tỉnh, thành theo tên gọi năm 2024, trước sáp nhập.</p>
      <div id="province-results" className="provinceResults" aria-label="Kết quả tìm tỉnh thành">{results.map(name=><button key={name} type="button" aria-pressed={selected===name} onClick={()=>{setSelected(name);document.cookie=`locolup_province=${encodeURIComponent(name)};path=/;max-age=${60*60*24*365};samesite=lax`}}>{name}{name==="Phú Yên"&&<span>Có bản đồ</span>}</button>)}{!results.length&&<p>Chưa tìm thấy. Bạn thử tên không dấu nhé.</p>}</div>
      <p className="mapStatus" role="status">{opened?"Phú Yên đã mở. Chọn một dấu sao hoặc hình làng nghề để bắt đầu.":selected?`${selected} đang được cập nhật. Bạn có thể khám phá Phú Yên trước.`:"Chọn một miền để vén mây, mở hành trình."}</p>
    </section>
    <section className="mapVisual" aria-label="Bản đồ minh họa Phú Yên" onPointerMove={e=>{if(reduced||opened)return;const b=e.currentTarget.getBoundingClientRect();px.set(((e.clientX-b.left)/b.width-.5)*16);py.set(((e.clientY-b.top)/b.height-.5)*12)}} onPointerLeave={()=>{px.set(0);py.set(0)}}>
      <div className="mapCanvas">
        <motion.div className="mapRevealed" initial={false} animate={{opacity:opened?1:0,scale:opened?1:.96}} transition={{duration:reduced?0:.8}} inert={!opened} aria-hidden={!opened}>
          <img className="mapArtwork" src={content.map.image} alt="Bản đồ Phú Yên vẽ bằng sáp màu" width="2244" height="1587"/>
          {content.places.map(place=><Link key={place.slug} href={placeHref(place)} className={`mapPin ${place.kind}`} style={{left:`${place.x}%`,top:`${place.y}%`}} aria-label={place.name} title={place.name}><motion.span whileHover={reduced?{}:{y:[0,-9,0,-4,0]}} whileTap={{scale:.9}} transition={{duration:.55}}>{place.kind==="destination"?<svg viewBox="0 0 40 40" aria-hidden="true"><path d="m20 3 5 11 12 2-9 9 2 12-10-6-11 6 2-12-9-9 13-2Z" fill="var(--brand-yellow)" stroke="var(--brand-red)" strokeWidth="2"/></svg>:<img src={place.icon} alt=""/>}</motion.span><span className="pinLabel">{place.name}</span></Link>)}
        </motion.div>
        <motion.div className="cloudParallax" style={{x:reduced?0:x,y:reduced?0:y}} aria-hidden="true">{[-1,1].map(side=><motion.img className={`mapCloud mapCloud${side===-1?"Left":"Right"}`} src={content.map.clouds} alt="" key={side} initial={false} animate={{x:opened?`${side*115}%`:"0%",opacity:opened?0:1}} transition={{duration:reduced?0:1.5,ease:[.22,1,.36,1]}} />)}</motion.div>
        {!opened&&<div className="cloudCaption"><span>Miền đất nào<br/>đang đợi bạn?</span><p>{selected||"Một hành trình bắt đầu từ đây"}</p></div>}
      </div>
      <div className="mapLegend"><span><svg viewBox="0 0 40 40" aria-hidden="true"><path d="m20 3 5 11 12 2-9 9 2 12-10-6-11 6 2-12-9-9 13-2Z"/></svg>Điểm khám phá</span><span>Làng nghề · Chạm vào hình minh họa</span></div>
      <p className="mapNote">Bản đồ kể chuyện, vị trí mang tính minh họa.</p>
      {opened&&<nav className="mapPlaceList" aria-label="Các điểm trên bản đồ">{content.places.map(p=><Link href={placeHref(p)} key={p.slug}>{p.name}</Link>)}</nav>}
    </section>
  </main>;
}

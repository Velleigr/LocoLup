"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useState } from "react";
import type { Place } from "@/types/journeys";

export default function OtherVillages({ places, currentSlug }: { places: Place[]; currentSlug: string }) {
  const others = places.filter((p) => p.slug !== currentSlug);
  const len = others.length;
  const [index, setIndex] = useState(0);
  const ordered = others.map((_, i) => others[((index + i) % len + len) % len]);

  return (
    <section className="otherVillages" aria-labelledby="other-villages-title">
      <div className="ovMarquee" aria-hidden="true">
        <div className="ovTrack">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span key={i} className={i === 2 ? "ovWordFilled" : "ovWordOutline"}>LÔ CỒ LÚP</span>
          ))}
        </div>
      </div>

      <div className="ovHead">
        <h2 id="other-villages-title" className="ovHeading">Những làng nghề khác</h2>
        <div className="ovControls">
          <button type="button" aria-label="Làng nghề trước" onClick={() => setIndex((v) => v - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" aria-label="Làng nghề tiếp theo" onClick={() => setIndex((v) => v + 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>

      <div className="ovViewport">
        <div className="ovRow" key={index}>
          {ordered.map((p) => (
            <Link key={p.slug} href={`/chuyen-dia-phuong?lang=${p.slug}`} className="ovCard">
              <div className="ovCardMedia"><img src={p.icon} alt="" /></div>
              <h3>{p.name}</h3>
              <p>{p.subtitle}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

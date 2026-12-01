"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useRef } from "react";
import { placeHref } from "@/lib/journeys";
import type { Place } from "@/types/journeys";

const FALLBACK = [
  "/media/pic/destinations/Phu_Yen_1.jpg",
  "/media/pic/destinations/Phu_Yen_2.jpg",
  "/media/pic/destinations/Phu_Yen_3.jpg",
  "/media/pic/destinations/Phu_Yen_4.jpg",
];
// Tỉ lệ xen kẽ dọc/ngang để dãy ảnh nhìn như Moov (ảnh dọc, ảnh ngang tùy).
const ASPECTS = ["3 / 4", "4 / 3", "3 / 4", "4 / 3", "1 / 1"];

export default function ExploreList({ destinations }: { destinations: Place[] }) {
  const rowsRef = useRef<HTMLDivElement>(null);
  const total = destinations.length;

  useEffect(() => {
    const nodes = rowsRef.current?.querySelectorAll<HTMLElement>(".exploreRow");
    if (!nodes?.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle("exploreRowIn", entry.isIntersecting);
        }
      },
      { threshold: 0.25, rootMargin: "0px 0px -6% 0px" }
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [total]);

  return (
    <div className="exploreRows" ref={rowsRef}>
      {destinations.map((place, i) => {
        // Vòng cung: ảnh luôn dính mép phải; số ảnh ít ở đầu/cuối, nhiều ở giữa
        // -> mép trái của dãy ảnh uốn thành hình cung xuyên suốt danh sách.
        const t = total <= 1 ? 0 : i / (total - 1);
        const arc = Math.sin(t * Math.PI); // 0 .. 1 .. 0
        const count = 2 + Math.round(arc * 2); // 2 .. 4
        // Tên địa danh dài chiếm nhiều chỗ ở mép trái -> bớt 1 ảnh để dãy
        // không bị đẩy tràn/lệch ra ngoài (tối thiểu vẫn giữ 2 ảnh).
        const picCount = place.name.length > 14 ? Math.max(2, count - 1) : count;

        const gal = place.gallery.filter((src) => src.startsWith("/"));
        const pool = [...gal, place.image, ...FALLBACK];
        const pics = Array.from({ length: picCount }, (_, j) => pool[j % pool.length]);
        const tags = [
          "PHÚ YÊN",
          place.category?.trim() || "KHÁM PHÁ",
        ];

        return (
          <article className="exploreRow" key={place.slug}>
            <Link href={placeHref(place)} className="exploreRowLink" aria-label={`Khám phá ${place.name}`}>
              <h2>{place.name}</h2>
              <div className="exploreTags">
                {tags.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
              <span className="explorePlus" aria-hidden="true">( + )</span>
              <div className="exploreStrip" aria-hidden="true">
                {pics.map((src, j) => (
                  <figure className="exploreThumb" key={j} style={{ ["--ar" as string]: ASPECTS[j % ASPECTS.length] }}>
                    <img src={src} alt="" loading="lazy" />
                  </figure>
                ))}
              </div>
            </Link>
          </article>
        );
      })}
    </div>
  );
}

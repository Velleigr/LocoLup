"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from "motion/react";
import type { Place } from "@/types/journeys";

export default function ScatterGallery({ place }: { place: Place }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 105, damping: 30, mass: 0.6 });

  const hero = place.image?.trim() || place.gallery?.[0];

  // Dùng chung đơn vị vmin để nội suy mượt: thu CHIỀU NGANG trước (0→0.5),
  // rồi thu CHIỀU DỌC (0.5→1) để kết thúc thành hình vuông 40vmin.
  const width = useTransform(progress, [0, 0.5, 1], ["100vmin", "40vmin", "40vmin"]);
  const height = useTransform(progress, [0, 0.5, 1], ["100vmin", "100vmin", "40vmin"]);
  const radius = useTransform(progress, [0, 1], ["10px", "14px"]);

  // Title trồi từ dưới lên khi ảnh gần thành vuông.
  const titleY = useTransform(progress, [0.45, 1], [48, 0]);
  const titleOpacity = useTransform(progress, [0.5, 0.9], [0, 1]);

  if (reduced) {
    return (
      <section ref={ref} className="scatterGallery scatterReduced" aria-label={`Hình ảnh ${place.name}`}>
        <div className="scatterStage">
          <figure className="scatterHero scatterHeroStatic"><img src={hero} alt={`Khung cảnh ${place.name}`} /></figure>
          <div className="scatterReveal" style={{ opacity: 1 }}>
            <p className="scatterEyebrow">{place.name}</p>
            <h2>{place.subtitle}</h2>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="scatterGallery" aria-label={`Hình ảnh ${place.name}`}>
      <div className="scatterStage">
        <motion.figure className="scatterHero" style={{ width, height, borderRadius: radius }}>
          <img src={hero} alt={`Khung cảnh ${place.name}`} />
        </motion.figure>
        <motion.div className="scatterReveal" style={{ y: titleY, opacity: titleOpacity }}>
          <p className="scatterEyebrow">{place.name}</p>
          <h2>{place.subtitle}</h2>
        </motion.div>
      </div>
    </section>
  );
}

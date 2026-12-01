"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { MainPageContent } from "@/types/main-content";
import type { HeaderUser } from "@/types/header-user";
import SiteHeader from "./components/site-header";
import SiteFooter from "./components/site-footer";
import { EditorialJourney, StackedStories } from "./home-sections";
import "./home.css";

function ArrowIcon({ direction = "right" }: { direction?: "left" | "right" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={direction === "left" ? "arrowLeft" : "arrow"}>
      <path d="M5 12h14M14 6l6 6-6 6" />
    </svg>
  );
}

// function Loader({ content, onDone, review = false }: { content: MainPageContent["loader"]; onDone: () => void; review?: boolean }) {
//   const [motionCycle, setMotionCycle] = useState(0);

//   return (
//     <motion.div className={`${"loader"} ${review && motionCycle === 0 ? "loaderReviewPaused" : ""}`} initial={{ opacity: 1 }} exit={{ opacity: 0 }} aria-label={content.ariaLabel} style={{ "--loader-duration": `${content.durationMs}ms` } as CSSProperties}>
//       <button className={"skipLoader"} onClick={onDone} type="button">{content.skipLabel}</button>
//       {review && <button className={"loaderReplay"} type="button" onClick={() => setMotionCycle((cycle) => cycle + 1)}>{content.replayLabel}</button>}
//       <div className={`${"loaderScene"} ${review && motionCycle === 0 ? "loaderScenePaused" : ""} ${review ? "loaderSceneReview" : ""}`} aria-hidden="true" key={motionCycle}>
//         <div className={"loaderWind loaderWindOne"} /><div className={"loaderWind loaderWindTwo"} />
//         <div className={"loaderRider"}><Image src={content.image.src} alt={content.image.alt} width={content.image.width} height={content.image.height} sizes="(max-width: 800px) 78vw, 460px" priority /></div>
//         <div className={"loaderSmoke"}><span /><span /></div>
//         <div className={"loaderRoad"}><span /></div>
//       </div>
//       <p className={"loaderCaption"}>{content.caption}</p>
//       <div className={"loaderProgress"} aria-hidden="true" key={motionCycle}><span /></div>
//     </motion.div>
//   );
// }

function LandingHero({ content }: { content: MainPageContent["hero"] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const forward = useSpring(useTransform(scrollYProgress, [0, 1], [0, 260]), { stiffness: 105, damping: 29, mass: 0.6 });
  const backward = useSpring(useTransform(scrollYProgress, [0, 1], [0, -260]), { stiffness: 105, damping: 29, mass: 0.6 });
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, { stiffness: 95, damping: 25, mass: 0.7 });
  const y = useSpring(pointerY, { stiffness: 95, damping: 25, mass: 0.7 });
  const reverseX = useTransform(x, value => value * -0.8);
  const reverseY = useTransform(y, value => value * -0.8);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width - 0.5) * 36);
    pointerY.set(((event.clientY - rect.top) / rect.height - 0.5) * 36);
  }

  return (
    <section className="landingHero" id="top" ref={sectionRef} aria-labelledby="landing-title">
      <div className="landingSticky" onPointerMove={move} onPointerLeave={() => { pointerX.set(0); pointerY.set(0); }}>
        <svg className="heroTrail" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path d="M1090 -90 C1200 190 1020 540 640 620 S180 430 365 375 S920 780 1100 690 S960 730 820 1000" />
        </svg>
        <h1 id="landing-title" className="heroSrOnly">Lô Cồ Lúp</h1>
        <div className="heroTypography" aria-hidden="true">
          {["LÔ", "CỒ", "LÚP"].map((word, index) => (
            <motion.div className={`heroWordRow heroWordRow${index + 1}`} key={word} style={{ x: reduced ? 0 : index === 1 ? backward : forward }}>
              <div className="heroWordTrack">
                {[0, 1, 2, 3, 4, 5, 6].map(item => <span key={item} className={item === 3 ? "heroWordFilled" : "heroWordOutline"}>{word}</span>)}
              </div>
            </motion.div>
          ))}
        </div>
        <p className="heroHandline">Trời ban kỳ cảnh, Đất khắc tên miền.</p>
        {content.decorativeImages.map((element) => (
          <motion.div key={element.src} className={`heroElement ${element.className}`} aria-hidden="true" style={{ x: reduced ? 0 : element.direction === "forward" ? x : reverseX, y: reduced ? 0 : element.direction === "forward" ? y : reverseY }}>
            {/* Decorative local image, intentionally not routed through the image optimizer. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={element.src} alt="" draggable={false} decoding="async" />
          </motion.div>
        ))}
        <a className="heroTicket" href={content.action.href}><span>{content.action.label} <ArrowIcon /></span></a>
      </div>
    </section>
  );
}

// 6 vị trí treo so le trên 2 dây phơi (x xen kẽ để không che nhau).
// l/t = % của section (pin nằm gần đường dây). Ảnh lấy từ home.json theo thứ tự.
const MORE_SPOTS = [
  // dây trên — pin đặt đúng y của đường cong tại x tương ứng
  { l: 15, t: 34, r: -5 },
  { l: 41, t: 44, r: 4 },
  { l: 67, t: 48, r: -3 },
  // dây dưới
  { l: 28, t: 81, r: 5 },
  { l: 53, t: 74, r: -4 },
  { l: 79, t: 63, r: 3 },
];

type Photo = { src: string; l: number; t: number; r: number };
function MorePhoto({ photo, index, progress, reduced }: { photo: Photo; index: number; progress: MotionValue<number>; reduced: boolean }) {
  // Đung đưa như gió: sin theo tiến trình scroll (đã qua spring chậm), biên độ ~5°.
  const amp = 4.6 + (index % 3) * 0.3; // ~4.6–5.2°
  const rotate = useTransform(progress, (p) => photo.r + Math.sin(p * Math.PI * 5 + index * 1.3) * amp);
  const base = { left: `${photo.l}%`, top: `${photo.t}%`, ["--r" as string]: `${photo.r}deg` };
  return (
    <motion.figure className="morePhoto" style={reduced ? base : { ...base, x: "-50%", rotate }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} alt="" loading="lazy" />
    </motion.figure>
  );
}

function MoreTrail({ content }: { content: MainPageContent["moreTrail"] }) {
  const ref = useRef<HTMLElement>(null);
  // Ghép toạ độ (code) với ảnh (home.json) theo thứ tự.
  const photos: Photo[] = MORE_SPOTS.map((spot, i) => ({ ...spot, src: content.photos[i % content.photos.length].src }));
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // Chậm, mượt như ArtworkScroll.
  const progress = useSpring(scrollYProgress, { stiffness: 22, damping: 28, mass: 1.4, restDelta: 0.0005 });


  // Bánh xe bám đúng toạ độ 2 đường Bézier (tính sẵn từ path).
  // Pha 1 (0→0.5): DÂY TRÊN trái→phải, to→nhỏ, tới đỉnh phải.
  // Pha 2 (0.5→1): DÂY DƯỚI phải→trái, nhỏ→to.
  const STOPS = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
  const left = useTransform(progress, STOPS, ["-2%", "21.6%", "47%", "73.9%", "100%", "75.1%", "48.5%", "22.7%", "-2%"]);
  const top = useTransform(progress, STOPS, ["24%", "37.3%", "45.3%", "49%", "52%", "64.4%", "75.4%", "82.4%", "80%"]);
  const scale = useTransform(progress, [0, 0.5, 1], [1, 0.4, 1]);
  const rotate = useTransform(progress, [0, 0.5, 1], [0, 360, 0]);

  return (
    <section className="moreTrail" ref={ref} aria-label="Và nhiều điểm đến khác">
      <h2 className="moreHeading">{content.heading}</h2>

      {/* 2 dây phơi cong, full width, tổng thể nghiêng như dấu ">" */}
      <svg className="moreLines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path className="moreLineStroke" d="M-2 24 C 28 46, 64 50, 102 50" />
        <path className="moreLineStroke" d="M-2 80 C 30 92, 66 64, 102 55" />
      </svg>

      <motion.img
        className="moreWheel"
        src={content.wheel.src}
        alt=""
        aria-hidden="true"
        draggable={false}
        style={reduced ? { left: "16%", top: "26%", scale: 0.7 } : { left, top, x: "-50%", y: "-50%", scale, rotate }}
      />

      <div className="morePhotos" aria-hidden="true">
        {photos.map((p, i) => <MorePhoto key={p.src} photo={p} index={i} progress={progress} reduced={!!reduced} />)}
      </div>
    </section>
  );
}

// ---- Artwork scroll gallery (scrollytelling) ----
// ar: tỉ lệ khung — "3/4" ảnh dọc, "4/3" ảnh ngang.
type Tile = { l: number; t: number; w: number; real: boolean; d: number; depth: number; ar: string };
const ART_TILES: Tile[] = [
  // ---- ảnh thật (dồn về rìa, tránh đè chữ ở giữa) ----
  { l: 5, t: 40, w: 132, real: true, d: -1, depth: 1.2, ar: "3/4" },   // dọc
  { l: 21, t: 70, w: 122, real: true, d: -1, depth: 0.85, ar: "4/3" }, // ngang
  { l: 77, t: 44, w: 130, real: true, d: 1, depth: 1.15, ar: "3/4" },  // dọc
  { l: 85, t: 70, w: 118, real: true, d: 1, depth: 0.95, ar: "4/3" },  // ngang
  // ---- ảnh xám (nền, rải nhiều, khung nhỏ) ----
  { l: 8, t: 9, w: 92, real: false, d: -1, depth: 1.05, ar: "4/3" },
  { l: 25, t: 24, w: 74, real: false, d: -1, depth: 0.7, ar: "3/4" },
  { l: 2, t: 60, w: 82, real: false, d: -1, depth: 0.6, ar: "4/3" },
  { l: 12, t: 85, w: 76, real: false, d: -1, depth: 0.8, ar: "3/4" },
  { l: 33, t: 52, w: 66, real: false, d: -1, depth: 0.5, ar: "4/3" },
  { l: 37, t: 87, w: 80, real: false, d: -1, depth: 0.9, ar: "4/3" },
  { l: 76, t: 4, w: 86, real: false, d: 1, depth: 0.5, ar: "4/3" },
  { l: 60, t: 6, w: 74, real: false, d: 1, depth: 0.7, ar: "3/4" },
  { l: 64, t: 30, w: 84, real: false, d: 1, depth: 0.95, ar: "4/3" },
  { l: 66, t: 62, w: 68, real: false, d: 1, depth: 0.6, ar: "3/4" },
  { l: 90, t: 20, w: 76, real: false, d: 1, depth: 0.55, ar: "4/3" },
  { l: 93, t: 55, w: 66, real: false, d: 1, depth: 1.0, ar: "3/4" },
  { l: 80, t: 90, w: 82, real: false, d: 1, depth: 0.75, ar: "4/3" },
];

function ArtTile({ tile, imgSrc, smooth, mx, my, reduced }: { tile: Tile; imgSrc?: string; smooth: MotionValue<number>; mx: MotionValue<number>; my: MotionValue<number>; reduced: boolean }) {
  // Scrub theo vị trí scroll (kiểu Getty): ảnh trôi lên, uốn cong né chữ rồi
  // về thẳng, kèm scale + fade mượt. Không dùng vận tốc nên dừng đâu nằm yên đó.
  const rise = 84 + tile.depth * 20;
  const amp = 52 + tile.depth * 36;
  const y = useTransform(smooth, [0, 1], ["0vh", `-${rise}vh`]);
  const bowX = useTransform(smooth, [0, 0.5, 1], [0, amp * tile.d, 0]);
  const x = useTransform([bowX, mx], ([bx, m]: number[]) => bx + m * tile.depth);
  const py = useTransform(my, (v: number) => v * tile.depth);
  const scale = useTransform(smooth, [0, 1], [1, 0.9]);
  const opacity = useTransform(smooth, [0, 0.82, 1], [1, 1, 0]);
  const base = { left: `${tile.l}%`, top: `${tile.t}%`, width: tile.w * 1.2 };
  return (
    <motion.div className="artTile" style={reduced ? base : { ...base, y }}>
      <motion.div className="artTileInner" style={reduced ? undefined : { x, y: py, scale, opacity }}>
        {tile.real && imgSrc
          ? <figure className="artReal" style={{ aspectRatio: tile.ar }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={imgSrc} alt="" loading="lazy" /></figure>
          : <div className="artGhost" style={{ aspectRatio: tile.ar }} />}
      </motion.div>
    </motion.div>
  );
}

function ArtPassage({ text, heading, index, count, smooth, reduced }: { text: string; heading?: boolean; index: number; count: number; smooth: MotionValue<number>; reduced: boolean }) {
  const seg = 1 / count;
  const a = index * seg, b = a + seg;
  const inArr = [a, a + (index === 0 ? 0 : seg * 0.22), b - seg * 0.22, b];
  const outArr = [index === 0 ? 1 : 0, 1, 1, index === count - 1 ? 1 : 0];
  const opacity = useTransform(smooth, inArr, outArr);
  const y = useTransform(smooth, [a, b], [index === 0 ? 0 : 36, index === count - 1 ? 0 : -36]);
  if (reduced) return <div className={`artPassage ${heading ? "artHeading" : ""}`} style={{ opacity: index === 0 ? 1 : 0 }}>{text}</div>;
  return <motion.div className={`artPassage ${heading ? "artHeading" : ""}`} style={{ opacity, y }}>{text}</motion.div>;
}

function ArtworkScroll({ content }: { content: MainPageContent["artwork"] }) {
  const ref = useRef<HTMLElement>(null);
  // Gán ảnh thật (home.json) cho các ô "real" theo thứ tự xuất hiện (tính sẵn, không mutate ngoài render).
  const tileImages = ART_TILES.reduce<(string | undefined)[]>((acc, tile) => {
    const usedReal = acc.filter(Boolean).length;
    acc.push(tile.real ? content.images[usedReal % content.images.length]?.src : undefined);
    return acc;
  }, []);
  const reduced = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 48, damping: 24, mass: 0.9, restDelta: 0.0005 });
  const px = useMotionValue(0), py = useMotionValue(0);
  const mx = useSpring(px, { stiffness: 55, damping: 20, mass: 0.6 });
  const my = useSpring(py, { stiffness: 55, damping: 20, mass: 0.6 });

  return (
    <section ref={ref} className="artScroll" aria-label="Khám phá qua hình ảnh">
      <div
        className="artSticky"
        onPointerMove={(e) => { if (reduced) return; px.set((e.clientX / window.innerWidth - 0.5) * 48); py.set((e.clientY / window.innerHeight - 0.5) * 34); }}
        onPointerLeave={() => { px.set(0); py.set(0); }}
      >
        {ART_TILES.map((tile, i) => <ArtTile key={i} tile={tile} imgSrc={tileImages[i]} smooth={smooth} mx={mx} my={my} reduced={reduced} />)}
        <div className="artText">
          {content.passages.map((p, i) => <ArtPassage key={i} text={p.text} heading={p.heading} index={i} count={content.passages.length} smooth={smooth} reduced={reduced} />)}
        </div>
      </div>
    </section>
  );
}

// ---- User reviews carousel ----
const REVIEWS = [
  { name: "Ngọc Mai", role: "Du khách · Hà Nội", quote: "Chuyến đi Phú Yên qua LÔ CỒ LÚP là trải nghiệm đáng nhớ nhất năm. Mỗi làng nghề là một câu chuyện, mình học được cách trân trọng từng sản vật địa phương." },
  { name: "Đăng Khoa", role: "Nhiếp ảnh gia · Đà Nẵng", quote: "Bản đồ và cách kể chuyện quá đẹp. Mình đi theo gợi ý và chụp được những khung hình để đời ở Gành Đá Đĩa lúc bình minh." },
  { name: "Thanh Lan", role: "Blogger du lịch", quote: "Thích nhất phần gặp gỡ người giữ nghề. Được ngồi nghe các cô chú kể chuyện bên bếp lửa, cảm giác như về nhà." },
  { name: "Hữu Đức", role: "Freelancer · TP.HCM", quote: "Giao diện mượt, thông tin rõ ràng, đặt lịch trải nghiệm dễ. Mình đã giới thiệu cho cả nhóm bạn cùng đi." },
  { name: "Hồng Yến", role: "Giáo viên · Phú Yên", quote: "Là người địa phương mà mình vẫn khám phá thêm nhiều điều mới về quê hương qua trang này. Rất đáng tự hào." },
];

function StarsRow() {
  return <span className="reviewStars5" aria-hidden="true">{[0, 1, 2, 3, 4].map((n) => <svg key={n} viewBox="0 0 24 24"><path d="m12 2 3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1Z" fill="currentColor" /></svg>)}</span>;
}

function UserReviews() {
  const N = REVIEWS.length;
  const [active, setActive] = useState(0);
  const [dim, setDim] = useState({ card: 420, gap: 36 });

  // Đo kích thước thẻ theo bề rộng màn (chạy cả mobile).
  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth;
      setDim({ card: Math.min(420, w * 0.82), gap: Math.max(16, Math.min(40, w * 0.03)) });
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);

  const step = dim.card + dim.gap;
  // active luôn 0..N-1 (modulo) nên bấm bao nhiêu lần cũng không tràn: endless loop.
  const go = (d: number) => setActive((a) => ((a + d) % N + N) % N);

  return (
    <section className="reviewsWall" aria-label="Cảm nhận người dùng">
      <div className="reviewsMarquee" aria-hidden="true">
        <div className="reviewsMarqueeTrack">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <span key={i} className={i === 3 ? "reviewsWordFill" : "reviewsWordOutline"}>LÔ CỒ LÚP</span>)}
        </div>
        <p className="reviewsAccent">Người thật, chuyện thật</p>
      </div>

      <div className="reviewsCarousel">
        <div className="reviewsViewport">
          {REVIEWS.map((r, i) => {
            let off = i - active;
            if (off > N / 2) off -= N;
            if (off < -N / 2) off += N;
            const far = Math.abs(off) > 2;
            return (
              <article
                className={`reviewCard ${off === 0 ? "reviewCardActive" : ""}`}
                key={i}
                aria-hidden={off === 0 ? undefined : true}
                style={{
                  width: dim.card,
                  transform: `translate(calc(-50% + ${off * step}px), -50%) scale(${off === 0 ? 1 : 0.84})`,
                  opacity: far ? 0 : off === 0 ? 1 : 0.5,
                  zIndex: 10 - Math.abs(off),
                  pointerEvents: off === 0 ? "auto" : "none",
                }}
              >
                <div className="reviewAvatarBig" aria-hidden="true">{r.name.trim().charAt(0)}</div>
                <p className="reviewName">— {r.name}</p>
                <p className="reviewRole">{r.role}</p>
                <p className="reviewScore"><StarsRow /> 5.0</p>
                <p className="reviewQuote">“{r.quote}”</p>
              </article>
            );
          })}
        </div>
        <div className="reviewsControls">
          <button type="button" className="reviewNav" aria-label="Cảm nhận trước" onClick={() => go(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className="reviewDots" role="tablist">
            {REVIEWS.map((_, i) => <button key={i} type="button" className={i === active ? "reviewDotActive" : ""} aria-label={`Tới cảm nhận ${i + 1}`} aria-selected={i === active} onClick={() => setActive(i)} />)}
          </div>
          <button type="button" className="reviewNav reviewNavDark" aria-label="Cảm nhận tiếp theo" onClick={() => go(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>

      <a className="heroTicket reviewsTicket" href="/kham-pha"><span>Khám phá ngay <ArrowIcon /></span></a>
    </section>
  );
}

type Phase = "loading" | "cover" | "reveal" | "ready";

export default function HomeExperience({ content, headerUser }: { content: MainPageContent; headerUser: HeaderUser | null }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const reduced = useReducedMotion();
  const finish = useCallback(() => {
    setPhase(current => current === "loading" ? (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "ready" : "cover") : current);
  }, []);

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    if (search.has("skipLoader")) {
      const timer = window.setTimeout(() => setPhase("ready"), 0);
      return () => window.clearTimeout(timer);
    }
    // const timer = window.setTimeout(finish, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 120 : content.loader.durationMs);
    const timer = window.setTimeout(finish, 500);
    return () => window.clearTimeout(timer);
  }, [content.loader.durationMs, finish]);

  useEffect(() => {
    if (phase === "ready") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [phase]);

  const showPage = phase === "reveal" || phase === "ready";
  return (
    <>
      {/* {(phase === "loading" || phase === "cover") && <Loader content={content.loader} onDone={finish} review={reviewLoader} />} */}
      {showPage && (
        <>
          <a className="skipLink" href="#noi-dung">{content.loader.skipToContentLabel}</a>
          <SiteHeader content={content.header} user={headerUser} />
          <main id="noi-dung">
            <LandingHero content={content.hero} />
            <EditorialJourney content={content.editorialJourney} />
            <StackedStories content={content.stackedStories} />
            <ArtworkScroll content={content.artwork} />
            <MoreTrail content={content.moreTrail} />
            <UserReviews />
          </main>
          <SiteFooter nav={content.header.navigation} logo={content.header.logo} brand={content.footer.brand} tagline={content.footer.tagline} copyright={content.footer.copyright} />
        </>
      )}
      {(phase === "cover" || phase === "reveal") && (
        <motion.div className="landingGate" aria-hidden="true"
          initial={{ y: "100%" }}
          animate={{ y: phase === "cover" ? "0%" : "-100%" }}
          transition={{ duration: reduced ? 0 : phase === "cover" ? 0.48 : 0.9, ease: [0.76, 0, 0.24, 1] }}
          onAnimationComplete={() => setPhase(current => current === "cover" ? "reveal" : current === "reveal" ? "ready" : current)}
        />
      )}
    </>
  );
}

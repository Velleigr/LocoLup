"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { EditorialPanel, MainPageContent, StackedStory } from "@/types/main-content";
import { mdToHtml } from "@/lib/markdown";

// Trả về true khi màn ≤ 800px (chỉ chạy phía client; mặc định false lúc SSR -> không lệch hydration).
function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 800px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return mobile;
}

function JourneyPanel({ panel }: { panel: EditorialPanel }) {
  return (
    <article className="journeyPanel">
      <div className="journeyCopy">
        <span>{panel.index}</span>
        <div>
          <h3>{panel.title}</h3>
          <div className="journeyDescription" dangerouslySetInnerHTML={{ __html: mdToHtml(panel.description) }} />
        </div>
      </div>
      <figure className="journeyPrimary">
        <Image src={panel.primaryImage.src} alt={panel.primaryImage.alt} fill sizes="(max-width: 800px) 92vw, 38vw" />
      </figure>
      {panel.secondaryImages.map((image, imageIndex) => (
        <figure className={`journeySecondary journeySecondary${imageIndex + 1}`} key={image.src}>
          <Image src={image.src} alt={image.alt} fill sizes="(max-width: 800px) 60vw, 18vw" />
        </figure>
      ))}
    </article>
  );
}

export function EditorialJourney({ content }: { content: MainPageContent["editorialJourney"] }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 105,
    damping: 29,
    mass: 0.6,
    restDelta: 0.001,
  });
  const rawX = useTransform(smoothProgress, [0, 1], ["0vw", `-${Math.max(0, content.panels.length - 1) * 100}vw`], { clamp: true });

  return (
    <section
      className="journeySection"
      id="kham-pha"
      ref={ref}
      aria-label={content.ariaLabel}
      style={{
        "--panel-count": content.panels.length,
        "--journey-height": `calc(100svh + ${Math.max(0, content.panels.length - 1) * 150}vw)`,
      } as CSSProperties}
    >
      <div className="journeySticky">
        <h2 className="journeyTitle">{content.title}</h2>
        <motion.div className="journeyTrack" style={{ x: reduced || mobile ? 0 : rawX }}>
          {content.panels.map((panel) => <JourneyPanel panel={panel} key={panel.index} />)}
        </motion.div>
      </div>
    </section>
  );
}

function bodyOf(story: StackedStory): string {
  const withBody = story as StackedStory & { body?: string };
  if (withBody.body) return withBody.body;
  return story.paragraphs.join("\n\n");
}

const STACK_TILTS = [0, 3, -5, 2, -4];
const HEAD_BASE = 26; // svh — vị trí heading đầu tiên
const HEAD_SLOT = 14; // svh — khoảng cách giữa các heading khi xếp chồng

function StackImage({
  story,
  i,
  count,
  progress,
}: {
  story: StackedStory;
  i: number;
  count: number;
  progress: MotionValue<number>;
}) {
  const [start, end] = getStackTiming(i, count);

  const y = useTransform(
    progress,
    i === 0 ? [0, 1] : [start, end],
    i === 0
      ? ["0svh", "0svh"]
      : ["110svh", "0svh"]
  );

  return (
    <motion.figure
      className="stackImg"
      style={{
        y,
        opacity: 1,
        rotate: STACK_TILTS[i % STACK_TILTS.length],
        zIndex: i + 1,
        boxShadow: "none",
      }}
    >
      <Image
        src={story.image.src}
        alt={story.image.alt}
        fill
        sizes="(max-width: 900px) 92vw, 42vw"
      />
    </motion.figure>
  );
}

function StackHeadRow({ title, i, count, progress }: { title: string; i: number; count: number; progress: MotionValue<number> }) {
  const seg = 1 / count;
  const start = i * seg;
  // Không fade: trượt từ dưới lên đúng slot rồi dừng lại (stack)
  const y = useTransform(progress, [Math.max(0.0001, start - seg * 0.7), start], ["78svh", "0svh"], { clamp: true });
  return (
    <motion.div className={`stackHeadRow ${i === 0 ? "stackHeadFirst" : ""}`} style={{ top: `${HEAD_BASE + i * HEAD_SLOT}svh`, y: i === 0 ? 0 : y }}>
      <h3>{title}</h3>
    </motion.div>
  );
}

function StackBody({ story, i, count, progress }: { story: StackedStory; i: number; count: number; progress: MotionValue<number> }) {
  const seg = 1 / count;
  const start = i * seg;
  // Không fade: body cũng trượt từ dưới lên cùng heading rồi dừng
  const y = useTransform(progress, [Math.max(0.0001, start - seg * 0.7), start], ["78svh", "0svh"], { clamp: true });
  return (
    <motion.div className="stackBody" style={{ top: `${HEAD_BASE + (i + 1) * HEAD_SLOT + 2}svh`, y: i === 0 ? 0 : y }} dangerouslySetInnerHTML={{ __html: mdToHtml(bodyOf(story)) }} />
  );
}

function getStackTiming(i: number, count: number) {
  const total = count + 0.6;

  const start = (i - 1 + 0.45) / total;
  const end = i / total;

  return [start, end];
}

function StackPanel({
  i,
  count,
  progress,
  story,
  mobile,
  children,
}: {
  i: number;
  count: number;
  progress: MotionValue<number>;
  story: StackedStory;
  mobile: boolean;
  children: React.ReactNode;
}) {
  const [start, end] = getStackTiming(i, count);
  // Mobile: ảnh nằm trong panel nên offset stack nhỏ lại, bớt khoảng trống đầu.
  const base = mobile ? 5 : 26;
  const slot = mobile ? 7 : 14;

  const y = useTransform(
    progress,
    i === 0 ? [0, 1] : [start, end],
    i === 0
      ? [`${base}svh`, `${base}svh`]
      : ["100svh", `${base + i * slot}svh`]
  );

  return (
    <motion.div
      className={`stackPanel stackPanel-${i}`}
      style={{
        top: 0,
        y,
        zIndex: 10 + i,
      }}
    >
      <figure className="stackPanelImg">
        <Image src={story.image.src} alt={story.image.alt} fill sizes="100vw" />
      </figure>
      {children}
    </motion.div>
  );
}

export function StackedStories({
  content,
}: {
  content: MainPageContent["stackedStories"];
}) {
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 34,
    mass: 0.5,
    restDelta: 0.0001,
  });
  const mobile = useIsMobile();

  const N = content.stories.length;

  return (
    <section
      ref={ref}
      className="stackSection"
      id="chuyen-dia-phuong"
      aria-label={content.ariaLabel}
      style={{ height: `${N * 140 + 160}svh` }}
    >
      <h2 className="stackSectionTitle">
        {content.title}
      </h2>

      <div className="stackPin">

        {/* Giữ nguyên hiệu ứng xếp chồng ảnh */}
        <div className="stackLeft">
          {content.stories.map((story, i) => (
            <StackImage
              key={i}
              story={story}
              i={i}
              count={N}
              progress={progress}
            />
          ))}
        </div>

        {/* Các panel xếp chồng lên nhau */}
        <div className="stackPanels">
          {content.stories.map((story, i) => (
            <StackPanel
              key={i}
              i={i}
              count={N}
              progress={progress}
              story={story}
              mobile={mobile}
            >
              <StackHeadRow
                title={story.title}
                i={i}
                count={N}
                progress={progress}
              />

              <StackBody
                story={story}
                i={i}
                count={N}
                progress={progress}
              />
            </StackPanel>
          ))}
        </div>

      </div>
    </section>
  );
}


"use client";

import { useEffect, useRef, useState } from "react";
import { mdToHtml } from "@/lib/markdown";

import type { Place } from "@/types/journeys";
import type { ContentSection } from "@/lib/province-content";

type DestinationReaderProps = {
  place: Place;
  sections: ContentSection[];
  sourceLabel: string;
  historicalNote: string;
  subtitle?: string;
  visitNotice?: string;
};

export default function DestinationReader({
  place,
  sections,
  sourceLabel,
  historicalNote,
  subtitle,
  visitNotice,
}: DestinationReaderProps) {

  const [active, setActive] = useState(
    sections[0]?.id ?? ""
  );

  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {

    setActive(sections[0]?.id ?? "");

    const nodes =
      mainRef.current?.querySelectorAll<HTMLElement>(
        "section[id]"
      );

    if (!nodes?.length) return;

    const observer = new IntersectionObserver(
      (entries) => {

        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top -
              b.boundingClientRect.top
          );

        if (visible[0]) {
          setActive(visible[0].target.id);
        }

      },
      {
        rootMargin: "-120px 0px -65% 0px",
        threshold: 0,
      }
    );

    nodes.forEach((n) => observer.observe(n));

    return () => observer.disconnect();

  }, [sections]);

  return (
    <div className="destLayout">

      <div className="destArticle" ref={mainRef}>

        {subtitle && (
          <p className="destSubtitle">
            {subtitle}
          </p>
        )}

        {visitNotice && (
          <div className="destVisitNotice" role="note">
            <strong>Tình trạng tham quan</strong>
            <p>{visitNotice}</p>
          </div>
        )}

        {sections.map((s) => (
          <section id={s.id} key={s.id}>

            <h2>{s.title}</h2>

            <div
              className="destProse"
              dangerouslySetInnerHTML={{
                __html: mdToHtml(s.body),
              }}
            />

          </section>
        ))}

        {place.source?.url && (
          <a
            className="journeySource"
            href={place.source.url}
            target="_blank"
            rel="noreferrer"
          >
            {sourceLabel} {place.source.label}
          </a>
        )}

        {historicalNote && (
          <p className="historicalNote">
            {historicalNote}
          </p>
        )}

      </div>

      <aside
        className="destIndex"
        aria-label="Mục lục"
      >

        <p className="destIndexLabel">
          Nội dung
        </p>

        <nav>

          {sections.map((s, i) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={
                active === s.id
                  ? "destIndexActive"
                  : ""
              }
              aria-current={
                active === s.id
                  ? "location"
                  : undefined
              }
              onClick={() => setActive(s.id)}
            >

              <span>
                {String(i + 1).padStart(2, "0")}
              </span>

              {s.title}

            </a>
          ))}

        </nav>

      </aside>

    </div>
  );
}


"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { mdToHtml } from "@/lib/markdown";

import type { Place } from "@/types/journeys";
import type { PlaceContent } from "@/lib/province-content";

type VillageExperienceProps = {
  selected: Place;
  villageContent: PlaceContent | null;
};

export default function VillageExperience({
  selected,
  villageContent,
}: VillageExperienceProps) {

  // Lấy heading và nội dung trực tiếp từ JSON
  const sections = villageContent?.sections;

  const [active, setActive] = useState(
    sections?.[0]?.id ?? ""
  );

  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {

    setActive(sections?.[0]?.id ?? "");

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

  }, [sections, selected.slug]);

  return (
    <section className="villageExperience">

      <header
        className="villageHero"
        key={selected.slug}
      >

        <Link
          href="/ban-do"
          className="villageCrumb"
        >
          Phú Yên / Chuyện địa phương
        </Link>

        <h1>{selected.name}</h1>

        <p className="villageSubtitle">
          {villageContent?.subtitle ?? selected.subtitle}
        </p>

        <figure
          className={
            selected.slug === "dan-thung"
              ? "villagePhoto"
              : "villageIllustration"
          }
        >

          <img
            src={selected.image}
            alt={selected.imageAlt}
          />

          <figcaption>
            {selected.imageAlt}
          </figcaption>

        </figure>

      </header>

      <div className="villageLayout">

        <div
          className="villageArticle"
          ref={mainRef}
        >

          {sections?.length ? (

            sections.map((s) => (

              <section
                id={s.id}
                key={s.id}
              >

                <h2>{s.title}</h2>

                <div
                  className="villageProse"
                  dangerouslySetInnerHTML={{
                    __html: mdToHtml(s.body),
                  }}
                />

              </section>

            ))

          ) : (

            <section>

              <h2>Câu chuyện đang được viết tiếp</h2>

              <p>
                LÔ CỒ LÚP đang tìm hiểu thêm những
                câu chuyện về làng nghề và những
                người đang gìn giữ nghề truyền thống.
              </p>

            </section>

          )}

          {selected.source?.url && (

            <a
              className="journeySource"
              href={selected.source.url}
              target="_blank"
              rel="noreferrer"
            >
              Nguồn: {selected.source.label}
            </a>

          )}

          <p className="villageHistorical">
            Địa danh dùng tên gọi trước sáp nhập.
            Vị trí trên bản đồ mang tính minh họa.
          </p>

          <a
            href="#dat-trai-nghiem"
            className="journeyTicket"
          >
            Hẹn một chuyến ghé thăm
          </a>

        </div>

        {!!sections?.length && (

          <aside
            className="villageIndex"
            aria-label="Mục lục"
          >

            <p className="villageIndexLabel">
              Nội dung
            </p>

            <nav>

              {sections.map((s, i) => (

                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className={
                    active === s.id
                      ? "villageIndexActive"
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

        )}

      </div>

    </section>
  );
}

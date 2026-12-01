
import { notFound } from "next/navigation";
import Link from "next/link";

import JourneyShell from "@/app/components/journey-shell";
import PlaceReviews from "@/app/components/place-reviews";

import { getPlace } from "@/lib/journeys";
import { getCommunity } from "@/lib/journey-community";
import { getExploreContent } from "@/lib/kham-pha-content";
import { getDestinationContent } from "@/lib/province-content";

import ScatterGallery from "../scatter-gallery";
import DestinationReader from "../destination-reader";

import "../explore.css";

export const instant = false;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;

  return {
    title: `${getPlace(slug)?.name ?? "Khám phá"} | LÔ CỒ LÚP`,
  };
}

export default async function DestinationPage({
  params,
}: PageProps) {

  const { slug } = await params;

  const place = getPlace(slug);

  if (!place || place.kind !== "destination") {
    notFound();
  }

  // Lấy nội dung riêng của địa danh từ Phu_Yen.json
  const destinationContent = getDestinationContent(
    "phu-yen",
    slug
  );

  const community = await getCommunity(slug);
  const { detail } = getExploreContent();

  return (
    <JourneyShell>
      <main className="destinationPage">

        <header className="destinationHeading">
          <Link href="/ban-do">
            Phú Yên / Bản đồ
          </Link>

          <h1>{place.name}</h1>
          <p>{place.subtitle}</p>
        </header>

        <ScatterGallery place={place} />

        {destinationContent ? (
          <DestinationReader
            key={slug}
            place={place}
            sections={destinationContent.sections}
            sourceLabel={detail.sourceLabel}
            historicalNote={detail.historicalNote}
            visitNotice={destinationContent.visitNotice}
          />
        ) : (
          <div className="destArticle">
            <section>
              <h2>Câu chuyện đang được viết tiếp</h2>
              <p>
                LÔ CỒ LÚP đang tìm hiểu thêm những
                câu chuyện và dấu ấn của địa danh này.
                Hẹn gặp bạn trong lần cập nhật tiếp theo.
              </p>
            </section>
          </div>
        )}

        <div className="destinationMapLink">
          <p>{detail.mapLinkText}</p>

          <a
            className="journeyTicket"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.mapsQuery)}`}
            target="_blank"
            rel="noreferrer"
          >
            {detail.ctaPrefix} {place.name} thôi !
          </a>
        </div>

        <PlaceReviews
          slug={slug}
          {...community}
        />

      </main>
    </JourneyShell>
  );
}

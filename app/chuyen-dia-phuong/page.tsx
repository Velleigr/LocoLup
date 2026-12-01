
import JourneyShell from "@/app/components/journey-shell";
import PlaceReviews from "@/app/components/place-reviews";
import BookingForm from "@/app/components/booking-form";

import { getJourneyContent } from "@/lib/journeys";
import { getCommunity } from "@/lib/journey-community";
import { getCraftVillageContent } from "@/lib/province-content";

import VillageExperience from "./village-experience";
import OtherVillages from "./other-villages";

import "./villages.css";

export const instant = false;

export const metadata = {
  title: "Chuyện địa phương | LÔ CỒ LÚP",
};

export default async function VillagesPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const { lang } = await searchParams;

  const places = getJourneyContent().places.filter(
    (p) => p.kind === "village"
  );

  const selected =
    places.find((p) => p.slug === lang) ?? places[0];

  if (!selected) {
    return (
      <JourneyShell revealHeader>
        <main>
          <h2>Chuyện địa phương đang được cập nhật.</h2>
        </main>
      </JourneyShell>
    );
  }

  // Lấy nội dung làng nghề từ Phu_Yen.json
  const villageContent = getCraftVillageContent(
    "phu-yen",
    selected.slug
  );

  const community = await getCommunity(selected.slug);

  return (
    <JourneyShell revealHeader>
      <main>

        <VillageExperience
          key={selected.slug}
          selected={selected}
          villageContent={villageContent}
        />

        <OtherVillages
          places={places}
          currentSlug={selected.slug}
        />

        <PlaceReviews
          key={`review-${selected.slug}`}
          slug={selected.slug}
          {...community}
        />

        <BookingForm
          key={`booking-${selected.slug}`}
          slug={selected.slug}
          name={selected.name}
          signedIn={community.signedIn}
          defaults={community.defaults}
        />

      </main>
    </JourneyShell>
  );
}

import JourneyShell from "@/app/components/journey-shell";
import { getJourneyContent } from "@/lib/journeys";
import { getSelectedProvince, DEFAULT_PROVINCE } from "@/lib/selected-province";
import { getExploreContent } from "@/lib/kham-pha-content";
import ExploreList from "./explore-list";
import "./explore.css";

export const instant = false;
export const metadata = { title: "Khám phá | LÔ CỒ LÚP" };

export default async function ExploreIndex() {
  const province = await getSelectedProvince();
  const content = getExploreContent();
  const destinations = getJourneyContent().places.filter((p) => p.kind === "destination");
  const hasData = province === DEFAULT_PROVINCE;
  const { hero, empty } = content;

  return (
    <JourneyShell revealHeader>
      <main className="exploreIndex">
        <header className="exploreHero">
          <p className="exploreCrumb">{province} / {hero.crumbSuffix}</p>
          <h1>
            {hero.headingLead} <em>{hero.headingEm}</em> ở {province}{hero.headingTail}
          </h1>
        </header>

        <p className="exploreTag">[ {hero.tag} ]</p>

        {hasData ? (
          <ExploreList destinations={destinations} />
        ) : (
          <div className="exploreEmpty">
            <h2>{empty.heading.replace("{province}", province)}</h2>
            <p>{empty.body}</p>
            <a className="journeyTicket" href="/ban-do">{empty.cta}</a>
          </div>
        )}
      </main>
    </JourneyShell>
  );
}

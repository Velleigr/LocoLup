# Bản đồ, Khám phá, Chuyện địa phương

## Routes and content

- `/ban-do`: equal desktop columns, searchable index of 63 province names as of 2024; Phú Yên reveals the illustration, other provinces keep cloud cover. Mobile stacks search above the map.
- `/kham-pha`: attraction directory. `/kham-pha/thap-nghinh-phong` and `/kham-pha/thap-nhan`: editorial article, reversible scroll gallery, Google Maps link, reviews.
- `/chuyen-dia-phuong?lang=dan-thung`: seven craft stories. URL selection keeps article, reviews, and booking target synchronized. Desktop uses a 30/70 arc/content composition; mobile uses a horizontally scrollable selector with previous/next controls.
- `content/journeys.json` holds place text, source links, map coordinates, image paths, and province names. `types/journeys.ts` defines the contract; `lib/journeys.ts` validates and indexes it.
- Replace each `gallery` URL with your own `/media/...` path to add photographs. Noun Project placeholders are explicitly labeled and are not presented as actual location photographs.
- Base map is `public/media/maps/Phu_Yen_map.png`. Marker placement is adapted from `ban_do_mau.jpg`; it is an illustrated guide, not a geographic navigation map.

## Supabase setup

Apply `supabase/migrations/202611280007_places_reviews_and_requests.sql` in the project's SQL Editor after the existing migrations. It creates:

1. `journey_places`: catalog for valid place identifiers.
2. `place_reviews`: public reviews; authenticated owners can create/update one review per place. Display names are populated by a trigger from profiles. Ratings and body lengths are validated in the server action and database.
3. `experience_requests`: authenticated booking inquiries, private to the owner and service role. Pending status is database-owned; future dates, village type, group size, phone format, and a one-minute submission interval are enforced.

No payment, automatic reservation, notification email, or confirmed availability is implied. Requests are stored as `pending` for follow-up. Reviews show an explicit unavailable state until the new schema is applied.

Read-only verification: `node --env-file=.env.local scripts/check-journey-schema.mjs`. Output contains counts/schema results, never keys or customer records. Existing Auth/profile/membership/CRM linkage is checked without changing users.

## Design decisions

Preserve the four brand colors and local display font. Body copy uses Segoe UI. Shared journey styles are scoped under their own classes; each page has its own CSS. The shared stylesheet is loaded by the root layout to avoid route-dependent stylesheet omission under the current Next configuration.

Map clouds use 1.5-second outward movement and restrained pointer parallax; the map is hidden and inert until Phú Yên is selected. Scroll imagery uses the home's spring settings (stiffness 105, damping 29, mass .6). Reduced motion removes parallax and replaces the scatter gallery with static imagery. Existing homepage section choreography is unchanged.

Historical and craft notes link to the National Authority of Tourism, Ministry of Industry and Trade, and Báo Phú Yên directly from each article. Names explicitly follow the pre-merger editorial map. No opening hours, prices, or available tours are invented.

## Generated assets

Built-in imagegen, transparent PNGs, saved into the project:

- `public/media/maps/crayon-clouds.png`. Prompt: “Create a single wide dense bank of fluffy overlapping clouds, isolated transparent background, handmade wax crayon illustration for Vietnamese cultural travel website. Opaque warm ivory white cloud bodies, pale sky blue #c2ecfd wax pastel scribbles and imperfect soft organic outlines, tiny restrained dark blue #2a4177 crayon accents. Hand rubbed paper pigment texture inside the clouds. Cloud bank fills almost the entire frame edge to edge, roughly rectangular dense mass with scalloped organic edges, no gaps through its central body. Front view, flat illustration, no perspective, no sun, no landscape, no text, no symbols. This will be layered to obscure a map and animated apart. Wide landscape aspect ratio.”
- `public/media/pic/elements/banh_trang.png`. Prompt: “One isolated small Vietnamese traditional rice paper craft illustration, a bamboo drying rack holding four round white rice paper sheets and a short stack of rice paper beside it. Handmade wax crayon texture, imperfect organic strokes, golden yellow bamboo, warm ivory rice paper, subtle blue #2a4177 outline details, no text, no labels, no scenery, transparent background. Match Vietnamese folk travel editorial crayon illustrations. Simple readable silhouette at 70 pixels.”

The golden bamboo pigment follows the existing craft illustrations; it is an asset material color, not a new dominant UI brand color.

## Verification

`npm run lint` and `npm run build`. `scripts/verify-journeys.mjs` uses installed Chrome headless and an isolated browser profile against the production server on port 3100. Screenshots are stored in `.impeccable/review/journeys/`. It exercises province selection, closed/unavailable map states, village switching, mobile layout, and checks browser exceptions. Live review/inquiry writes still require migration 007 and an authenticated test session.

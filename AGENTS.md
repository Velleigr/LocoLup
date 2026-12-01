<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project content architecture

- Keep page copy, records, labels, and image metadata in `content/<page>.json`.
- Define the matching TypeScript contract in `types/` and validate critical fields in the server repository under `lib/`.
- Expose page repositories through `app/api/<page>/route.ts` when a backend-style JSON endpoint is needed.
- Server `page.tsx` files load the repository and pass typed data into client components; presentation components must not contain page records or import content images.
- Store browser-served content images under `public/media/` and reference them by URL path (`/media/...`).
- Follow [content/README.md](content/README.md) for every new page.

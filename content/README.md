# Page content convention

Every page keeps editorial copy and media references outside its React component.

1. Add `content/<page>.json` as the page's source data.
2. Add or extend a contract in `types/`.
3. Load and validate it through `lib/content.ts` or a page-specific repository.
4. Expose the same repository through `app/api/<page>/route.ts` when a JSON endpoint is useful.
5. Load the repository in the server `page.tsx` and pass typed content into interactive client components.
6. Put browser-served media in `public/media/` and reference it with URL paths such as `/media/example.jpg`; do not import page-content images into components.

This boundary allows a database or external CMS to replace the JSON repository later without rewriting the presentation components.

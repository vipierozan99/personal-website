# victor.pierozan.com

My personal website: a home page with what I've built, and a CV that prints to
the same A4 pages it renders on screen, in English, German and Portuguese.

React 19, Vite and TanStack Router, prerendered to static HTML and served from
Cloudflare. No markdown parser ships to the browser, the content is parsed and
validated at build time.

## Running it

    pnpm install
    pnpm hooks        # once per clone, installs the pre-push hook
    pnpm dev

| Command             | What it does                                           |
| ------------------- | ------------------------------------------------------ |
| `pnpm build`        | typecheck, client and SSR builds, prerender, headers   |
| `pnpm test`         | unit and DOM tests                                     |
| `pnpm test:browser` | browser tests in a real Chromium                       |
| `pnpm lint`         | Biome, formats and lints                               |
| `pnpm size`         | bundle budgets, these are hard limits                  |
| `pnpm prepress`     | build, then regenerate the CV pagination and PDFs      |
| `pnpm og`           | build, then redraw the link-preview card `public/og.jpg` |

`pnpm prepress` and `pnpm og` need a local Chrome (set `CHROME_PATH` if it isn't found).

## Where things are

- `src/content/<locale>/` holds everything you read on the site, as markdown
  with directives (`::project`). `site.md` is the home page, `cv.md` the CV.
- `src/index.css` is the whole Tailwind config. Each theme comes from four
  oklch base colours, everything else is mixed from them.
- `src/routes/` are the pages, `src/components/` the UI.
- `scripts/` prerenders the pages, generates the security headers, and
  paginates and prints the CV.

In `pnpm dev`, a "theme" button in the corner opens a palette editor for the
base colours. It never reaches the production build.

## Things that will bite you

- The CV PDFs and its pagination are committed. If you touch CV content or
  print styles, run `pnpm prepress` and commit the result, the pre-push hook
  rejects the push otherwise.
- Fields marked `invariant` in `src/content/schema.ts` (years, links, stacks)
  must be identical in every language or the build fails.
- Inline scripts are hashed into the CSP by `scripts/headers.js`, which also
  asserts how many there are. A new inline script fails the build there.

`CLAUDE.md` has the full conventions.

## Deploying

Every push to `main` is built and deployed by Cloudflare Workers Builds. The
`pierozan.com` DNS is on Cloudflare, and `victor.pierozan.com` is a custom
domain on the Worker.

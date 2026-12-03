# Darshan Shah’s website

Personal research website at **https://shan-shan-dar.github.io/**. Built with Astro and static HTML, local fonts, and Markdown project records. The public site needs no JavaScript.

## Local development

Use Node 24 (`nvm use` if available), then:

```sh
npm ci
npm run dev
```

`npm run verify` runs content tests, Astro/TypeScript checks, the production build, and generated-link/asset checks. `npx playwright install chromium` followed by `npm run test:browser` checks desktop/phone layouts, keyboard navigation, and accessibility. `npm run preview` serves the production build.

## Content

Project records live in `src/content/projects/*.md`. The same record supplies the homepage, Projects index, and its optional detail page. Front matter includes independent `role`, `mentorLab`, `timelineStatus`, `projectsStatus`, `statusKind`, work dates, display order, and artifact links.

- `published` controls site visibility; it does not describe the manuscript’s publication status. All repository files are public even when hidden on the website.
- `featured` and `homeOrder` control the selected homepage timeline. `order` controls the index.
- Work dates accept `YYYY` or `YYYY-MM`. Use `periodLabel` for supplied season dates, e.g. `Spring 2026`. Do not invent months.
- Use `detailEnabled: true` with useful Markdown body content to generate `/projects/<slug>/`. Otherwise homepage links lead to the index entry.
- Keep `slug` stable when editing a project’s title.
- `artifacts` accepts up to three `{ label, href }` objects. Use HTTPS destinations or `/media/file.pdf`; upload local files into `public/media/`. Empty artifact lists render no links.

The introduction, email, optional CV path, and search description are in `src/data/site.json`. Add a CV file to `public/media/` and set `cvHref` to `/media/cv.pdf`, or use an HTTPS URL. The link stays hidden until provided.

About is drafted in `src/content/pages/about.md`. Add the actual text and set `published: true` to generate its page and navigation/footer links. Unfinished About content is currently withheld. The garden and personal visual experiments remain future work.

## Browser editing with Pages CMS

`.pages.yml` configures forms for Projects, Introduction/contact, About, and media. Open the [Projects editor on the content branch](https://app.pagescms.org/github/shan-shan-dar/shan-shan-dar.github.io/content/collection/projects). Pages CMS is connected to this repository; **keep `content` selected before editing**. Save there, review its Vercel preview, then open a pull request to `main`. Content merging is enabled so unconfigured metadata survives edits.

The Pages CMS GitHub App is installed for this repository. Its save-to-branch workflow was verified with an unpublished drafting note. Do not add confidential notes or unpublished artifacts to this public repository.

## Hosting and previews

GitHub Pages is the canonical public site. `.github/workflows/deploy.yml` verifies and deploys `main` using GitHub Actions. Repository **Settings → Pages → Source** must be **GitHub Actions**. CI runs content/type/build/link checks and browser accessibility tests on pull requests and development branches.

The [Vercel preview project](https://vercel.com/shanshandars-projects/shan-shan-dar-github-io) is connected to this repository on the Hobby plan and uses the committed `vercel.json`. A Pages CMS save on `content` was verified to trigger a successful automatic preview build. It disables automatic deployments from `main`; development branches and pull requests receive previews. Vercel responses carry `X-Robots-Tag: noindex, nofollow`; preview builds also emit noindex metadata and robots rules. Canonical URLs consistently point to GitHub Pages. No custom domain or paid plan is required.

Main is protected with required pull requests and a green `check` status; owner admin bypass is retained.

Regular release flow:

1. Branch from current `main` (or keep the `content` branch up to date).
2. Edit and push, then inspect the Vercel preview and green GitHub checks.
3. Merge the pull request into `main`; the successful Pages workflow publishes it.

To roll back, revert the relevant merge/commit and merge that revert into `main`. Pages deploys the previous content through the same checks.

## Design

Shared layout and type/color/spacing roles live in `src/styles/global.css`; reusable elements live in `src/components`. The baseline uses soft Fraunces headings, Valley Sans at weight 350 for reading, warm paper, and a rust accent. Font files and their OFL licenses are self-hosted in `public/fonts/`.

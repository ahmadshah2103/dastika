# Dastika

A curated shop for one-of-one work made in Peshawar: small oil paintings and made-to-order clothes, and later crochet, paper flowers, and lighting.

This repository is the store. Phase 1 is the monorepo, design tokens, and a homepage shell. Phase 2 makes that shell deployable to Cloudflare, with a preview URL for each branch.

## Structure

```
apps/web        Astro static site. The public shop.
apps/orders     Placeholder Cloudflare Worker for the Buy form. Not connected.
packages/tokens Design tokens v1.2 (Safaid Deewar + Anaar). CSS and W3C JSON.
```

`apps/web` is a static build. `/admin` is unused on purpose: the next phase adds [Keystatic](https://keystatic.com/) there, in GitHub mode, once the site has a deployed URL. Do not add a page at that path.

`apps/orders` is a stub. It has no secrets and calls no Apps Script, Sheet, or WhatsApp endpoint. See `apps/orders/README.md`.

Shared colours, type, spacing, and radii live in `packages/tokens`. `tokens.css` and `tokens.json` are the source of truth. The site imports the CSS. Do not invent a second palette in page styles.

## Design rules

- Sentence case. No uppercase styling, and no eyebrow label above a heading.
- Buttons and other controls are pills.
- Phone first. Layout starts at the narrow width and adds the desktop header at 1024px.
- Almost no JavaScript. The mobile menu is one short inline script. If JavaScript is off, the page links still show.
- One solid Anaar button per view. On the homepage that button is "See the drop". WhatsApp is an outline pill.

The homepage is a shell: header, hero, footer. Shop, paintings, clothes, makers, ordering, search, and the policy links are short placeholders. The full pages come later.

WhatsApp on the site is the shop number, `+92 349 9888563` (`https://wa.me/923499888563`), set in `apps/web/src/data/site.ts`.

## Local development

Requirements: Node.js 22.23.4 or newer, and pnpm 10.33.4 (`packageManager` in the root `package.json`).

```bash
pnpm install
pnpm dev
```

The dev server prints a local URL. `pnpm build` writes the static site to `apps/web/dist`. `pnpm preview` serves that build. `pnpm check` typechecks the orders stub.

## Deploy

The site is a Cloudflare Worker that serves the static Astro build ([Workers static assets](https://developers.cloudflare.com/workers/static-assets/)). Production deploys from `main`. Every other branch gets a [Worker Preview](https://developers.cloudflare.com/workers/previews/) when [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) is connected.

GitHub Actions (`.github/workflows/ci.yml`) runs `pnpm cf:build` from the repo root and from `apps/web`, then dry-runs the deploy. It does not upload anything, and it does not need Cloudflare credentials.

Wrangler `4.169.0` is pinned in `apps/web` because branch previews use `wrangler preview`, which needs Wrangler 4.135.0 or later. The Worker name is `dastika` in both `wrangler.jsonc` (repo root) and `apps/web/wrangler.jsonc`. The Cloudflare project name has to match.

`pnpm cf:build`, `pnpm cf:deploy`, and `pnpm cf:preview` find the workspace by walking up to `pnpm-workspace.yaml` (git is the fallback). They install and build from that root, then run Wrangler with the repo-root config, whose assets directory is `apps/web/dist`. The same three commands work when the shell is the repo root or `apps/web`, so a blank dashboard root directory does not climb out of the repository with `../..`.

### What Ahmad does in Cloudflare

You need a Cloudflare account (the free plan allows a commercial site) and access to this GitHub repository. You do not create an API token, and you do not add `CLOUDFLARE_API_TOKEN` or `CLOUDFLARE_ACCOUNT_ID` to GitHub. Workers Builds creates its own token.

The Worker already exists if the first build ran. Edit it instead of creating a second one: **Workers & Pages → dastika → Settings → Build**.

1. Sign in to the [Cloudflare dashboard](https://dash.cloudflare.com/) and open **Workers & Pages**.
2. Open the **dastika** Worker. If it is not there yet, select **Create**, connect **GitHub** (not a template and not drag-and-drop), and select this repository. When GitHub asks, install the app named **Cloudflare Workers and Pages** on the account that owns this repository, and limit it to this repository. If a second prompt asks you to authorize the app with your own GitHub user, accept that too. Installing the app and authorizing it are separate steps.
3. Set the Worker name to exactly `dastika` if it is anything else.
4. Open **Settings → Build** and set only these values. Leave **Root directory** empty.
   - Production branch: `main`
   - Root directory: empty
   - Build command: `pnpm cf:build`
   - Deploy command: `pnpm cf:deploy`
   - Preview command: `pnpm cf:preview`
5. Under **Build variables and secrets**, keep one variable:
   - Name: `SKIP_DEPENDENCY_INSTALL`
   - Value: `true`

   That stops Workers Builds from running its own install. `pnpm cf:build` installs the workspace, including `packages/tokens`. Do not add an Apps Script URL, a Sheet id, or a WhatsApp token.
6. Leave the Node.js version on the Workers Builds default (Node 24). Astro 7 needs Node 22.23.4 or newer, and the default meets that. Set `NODE_VERSION` only if a build log shows an older Node.
7. Open **Settings → Build → Branch control**.
   - Production branch: `main`
   - Turn **preview builds** on.
   - Preview command: `pnpm cf:preview`
8. Open the Worker’s **Domains** tab (or **Settings → Domains & Routes**).
   - Enable the `workers.dev` subdomain if it is off.
   - Under the Worker URL, turn **Preview** on. `preview_urls` is already `true` in the root `wrangler.jsonc`. A custom domain is optional and is not required for previews.
9. Preview URLs are public. Cloudflare adds `X-Robots-Tag: noindex` on `workers.dev` preview URLs. Do not put private customer details on a preview. Use Cloudflare Access later if a preview should require a login.
10. Merges to `main` deploy production at `dastika.<your-subdomain>.workers.dev`. A push to any other branch creates or updates that branch’s preview. On an open pull request, Cloudflare comments with the preview URL. Later pushes to the same branch keep the same preview URL.

If a build says the Wrangler name does not match the Worker, make the dashboard name `dastika` and retry. If a pull request comment says **No Preview URL**, check that preview builds are on, the preview command is `pnpm cf:preview`, and `workers.dev` Preview is on.

`apps/orders` stays unconnected. Its Worker name, when you eventually deploy it, is `dastika-orders`.

## What comes next

- Keystatic at `/admin`, GitHub mode, after this site has a deployed URL. Product copy and images will be edited there.
- The real pages: the drop, paintings, clothes, makers, how ordering works, and policies. The shell links already point at short placeholders.
- The Buy form: `apps/web` posts to the orders Worker, which forwards to a Google Apps Script web app that appends a row to a Google Sheet, then the browser opens a prefilled WhatsApp chat. Secrets stay in Cloudflare, not in git.

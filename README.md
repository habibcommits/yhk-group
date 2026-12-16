# YHK Group — Multi-Subdomain Next.js Serverless Platform

Single Next.js 16 (App Router) codebase deployed on **Vercel** that automatically splits and serves the parent corporate domain (`yhkgroup.com`), all four division subdomains, and all Tier 3 operating entity pages.

## Domain & Route Mapping

| Tier | Host / URL | Internal App Route | Purpose |
| --- | --- | --- | --- |
| Tier 1 | `yhkgroup.com` | `/` (`/sites/root`) | Parent corporate hub, domain explorer & inquiry gateway |
| Tier 2 | `studio.yhkgroup.com` | `/sites/studio` | YHK Studio — Creative Division |
| Tier 3 | `studio.yhkgroup.com/ugc-ads` | `/sites/studio/ugc-ads` | UGC Ads Studio (+ `/video-production`, `/digital-marketing`, `/branding`) |
| Tier 2 | `digital.yhkgroup.com` | `/sites/digital` | YHK Digital — Digital Products |
| Tier 3 | `digital.yhkgroup.com/*` | `/sites/digital/[entity]` | Etsy Storefronts, Printable Worksheets, Coloring Books, Templates |
| Tier 2 | `commerce.yhkgroup.com` | `/sites/commerce` | YHK Commerce — E-commerce |
| Tier 3 | `commerce.yhkgroup.com/*` | `/sites/commerce/[entity]` | Online Flagships, Physical Products, Marketplace Retail, Specialized Stores |
| Tier 2 | `ventures.yhkgroup.com` | `/sites/ventures` | YHK Ventures — Future Division (Provisional) |
| Tier 3 | `ventures.yhkgroup.com/*` | `/sites/ventures/[entity]` | New Projects, Partnerships, Investments, Pipeline |
| API | `*/api/inquiry` | `/api/inquiry` | Serverless division & entity inquiry router |

## Local Development

```bash
npm install
npm run dev
```

Open in your browser:
- Parent hub: `http://localhost:3000`
- Studio subdomain: `http://studio.localhost:3000`
- Digital subdomain: `http://digital.localhost:3000`
- Commerce subdomain: `http://commerce.localhost:3000`
- Ventures subdomain: `http://ventures.localhost:3000`
- Entity route example: `http://studio.localhost:3000/ugc-ads`

## Vercel Production Deployment

1. Import this repository into **Vercel** (framework preset: Next.js).
2. Set environment variable `NEXT_PUBLIC_ROOT_DOMAIN=yhkgroup.com`.
3. In **Vercel Project Settings → Domains**, add:
   - `yhkgroup.com`
   - `www.yhkgroup.com`
   - `*.yhkgroup.com` (wildcard subdomain record)
4. Configure your DNS provider with the Apex A/ALIAS record and wildcard `*.yhkgroup.com` CNAME provided by Vercel.

On `*.vercel.app` preview deployments, subdomain links automatically fall back to `/sites/<subdomain>` so every division and entity can be previewed before DNS cutover.

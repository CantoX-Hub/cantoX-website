# AGENTS.md

Project rules for AI agents and developers. If something here is wrong or out of date, fix it in the same change.

CantoX is a wedding-planning platform for **couples**, **event planners** and **vendors**. This repo is the Next.js 14 frontend; the backend is a separate service reached through `/api/v1`.

## Commands

```bash
npm run dev            # http://localhost:3000
npx tsc --noEmit -p .  # type check: run before calling any change done
```

`npm run lint` doesn't work (no ESLint config). Don't add `eslint-disable` comments.

## Environment

Copy `.env.example` to `.env.local`; never commit it or print its values. `next.config.mjs` forwards `/api/v1/*` to `BACKEND_URL` so login cookies stay first-party. `RAVENRELAY_*` and `LOGO_REQUEST_*` are server-only: never prefix them with `NEXT_PUBLIC_`.

## API rules

- All endpoints live in `app/services/api.ts` as RTK Query hooks. Components never `fetch` backend data.
- Every query has `providesTags`; every mutation has `invalidatesTags`.
- Handle errors by switching on the backend's error `code` (`getErrorCode` in `baseQuery.ts`), with `getErrorMessage(error, "…")` as the fallback. Never show raw server messages.
- Wishlists, guest lists, todo, vendors, events and calendar still run on localStorage mocks (`app/services/mock/`). When a real endpoint arrives, swap `queryFn` for `query` and keep the hook's name and types.
- `*-api.types.ts` must match the backend's Swagger exactly. Editor shapes are separate and mapped in `app/lib/wedding-mapping.ts`.

## Wedding websites

- **Template data comes from two places.** The backend supplies id, name, tier and banners; the design lives in `app/data/wedding-templates/<slug>.ts`. They're joined by `slug`. A backend template without a design file is hidden.
- **Limits:** couples get up to `COUPLE_WEDDING_LIMIT` (2) websites, with one published at a time. Planners have no limit, even on the same template. The backend enforces these; the UI only explains them.
- **Studio links:** always build them with `studioHref(templateId, weddingId)`. With no wedding id, the first save creates a new wedding.
- **Read-only:** use `app/lib/wedding-access.ts` (`lockFromWedding`, `lockFromError`, `LOCK_COPY`) for expired plans and view-only access.
- **New design:** create the file with a slug matching the backend, start its sections with `essentialsSection()`, add it to `weddingTemplates` in `index.ts`, and set `layout` to one of the `TemplateLayout` values in `wedding.types.ts` (rendered by `app/component/wedding/TemplateRenderer.tsx`), or `null` (publishing is blocked while it's `null`).
- **Only offer fields the layout shows.** Optional fields like `ABOUT_FIELD` (welcome message) are passed to `essentialsSection()` per template, and only where that template's layout renders them.
- **Design parts the backend can't store:** put their samples in the template's `browseOnly`. They show when someone browses the template, never in the editor or on a couple's site.
- **Gallery photos** keep their spot through a `#photo=…` ending on the saved link. Read and write `gallery` only through `wedding-mapping.ts`, which adds and removes it.
- **New content field:** update the type in `wedding.types.ts`, both directions in `wedding-mapping.ts`, `resolveContent` in `wedding-utils.ts`, the editor, and each layout (render nothing when empty).

## UI and copy

- Tailwind with the existing colours (gold `#C9933A`, ink `#11151D`, muted `#6B7280`, error `#E5484D`). No new UI libraries.
- Every async action: loading state, disabled button, clear error. Confirm destructive actions and say what will happen, using `useConfirm()` (`app/component/common/ConfirmProvider.tsx`), never `window.confirm` or `alert`.
- Remote images in `next/image` need `unoptimized`.
- Copy is plain and warm, and speaks to the couple as "you". Never show internal terms (slug, entitlement, token, 403); say "web address", "plan", "link". Errors say what to do next.

## Before calling a change done

1. `npx tsc --noEmit -p .` passes.
2. Loading, empty, error and success states work for anything that calls the API.
3. Couple and planner behaviour is checked where it differs.
4. If you didn't test in a browser, say so.

## Git

Branch from `develop`; pull requests go to `main`. Commit or push only when asked. Never commit `.env.local`, `.next/` or `tsconfig.tsbuildinfo`.

## Legacy code: don't build on it or delete it without approval

The old browser-only template flow, unused by any live page:

- `app/component/dashboard/templates/TemplatesPage.tsx`, `TemplateCard.tsx`, `useTemplateDrafts.ts`, `editor/`
- `app/component/templates/site/`
- `app/lib/wedding-store.ts`, `app/data/templates.ts`, `app/types/template.types.ts`
- The `getTemplates` / `getTemplate` endpoints in `api.ts`

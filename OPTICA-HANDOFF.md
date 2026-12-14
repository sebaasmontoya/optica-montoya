# Óptica Montoya — Proposal 2 handoff

Orchestrator: **Orchestrator - Optica Montoya**.
## Git working folders

| Owner | Branch | Working folder | Local preview port |
| --- | --- | --- | --- |
| Orchestrator | main | optica-montoya/main | 4323 |
| Homepage | codex/homepage | optica-montoya/homepage | 4324 |
| Catalog | codex/catalog | optica-montoya/catalog | 4325 |

The Codex sidebar project's default folder is Proposal 1. Use the explicit working folder for your role. Older chat setup prompts named the main folder before worktrees existed. This table supersedes those paths. Before editing, confirm your folder and branch with git status --short --branch.


## Current baseline

Astro, TypeScript and CSS. The website is in Spanish and supports light/dark mode and responsive layouts. The home showcase reuses catalog cards and data, with Promociones showing the same eight optical frames as Gafas oftálmicas. Optical, sun and kids each have eight demo products, and contact lenses retain their existing records. Demo prices remain separate from cart and WhatsApp quotes. The vertical navbar links to four dedicated catalog views. Desktop catalogs use three columns with up to nine items per page, a rounded filter panel and color swatches. Product details scroll naturally. The cart is for commercial inquiries.

## File ownership

- **Homepage** owns `src/pages/index.astro`, `src/styles/home.css`, `src/components/FeaturedProducts.astro`, and `src/components/BrandCarousel.astro`.
- **Catalog** owns `src/pages/catalogo/`, `src/components/catalog/CategoryPage.astro`, `ProductCard.astro`, `category-client.ts`, `catalog-query.ts`, `category.css`, `catalog.css` in that component folder, and `src/data/products.ts`. Treat ProductCard props and product data consumed by Homepage as a shared interface.
- **Orchestrator** owns this handoff and coordinates changes involving the cart, contact, shared layout/navigation/global styles, shared assets or configuration. Files outside a chat’s list require a coordinated assignment.

## How to coordinate

Read this handoff and the Proposal 2 AGENTS.md at the start of each work request. Work in your assigned Git worktree and keep edits within your ownership. Sequence changes to any shared file or interface through the Orchestrator. Read current file contents before editing and preserve existing changes. When a request needs another owner’s file or changes a shared interface, report the exact file, requested change and dependency to the Orchestrator before editing it. Continue independent in-scope work. At the end of each task, report files changed, interface changes, tests and blockers in your own chat for the Orchestrator to collect. The Orchestrator maintains this file and consolidates shared decisions here. Use direct chat messaging only with the required user authorization.

## Chat directory

- Homepage - Optica Montoya
- Catalog - Optica Montoya

## Integration and review

- Start a preview in your worktree with npm run dev -- --host 127.0.0.1 --port followed by your assigned port.
- Confirm your assigned branch before each edit. Commit your task files and push only your role branch to origin. Keep local environment settings and generated dependencies out of Git.
- When there are changes ready to review, open or update a draft pull request from your role branch into main. Report its link, the commit, changed files, shared interface changes, tests, and blockers in your chat.
- The Orchestrator gathers the branch diff and test results in Orchestrator - Optica Montoya. The user reviews the changes here and explicitly authorizes the merge. Only the Orchestrator handles integration after that authorization.
- Integrate pull requests one at a time and verify the combined site. If an integration exposes a conflict, coordinate with the file owner before resolving it.
- Before the next task, fetch origin and merge origin/main into your role branch from a clean worktree. Coordinate conflicts or pending changes with the Orchestrator. Preserve shared branch history and avoid force-pushing.

Status: Homepage and Catalog have isolated worktrees and GitHub branches. Open pull requests once a role has a change to review.

# Óptica Montoya · Proposal 2

For the Homepage, Catalog and Orchestrator chats, read [OPTICA-HANDOFF.md](OPTICA-HANDOFF.md) for your assigned worktree and file ownership before editing.

## Current state

The new Spanish redesign uses the supplied Ocean Blue Serenity palette. Argon guides spacing and component hierarchy, Open Pro the card spotlight, Fintech the section variety, Web3Privacy the scroll effects, and Ace & Tate the catalog. Use provisional product imagery only where marked and confirm inventory, services, authorized brands and contact details before publishing.

## Project brief

Build a Spanish-language website that pairs the reassurance of a professional eye care practice with the appeal of a modern eyewear shop. Keep the homepage calm and easy to scan. Introduce products and verified eye care services early, with clear paths to browse and request care. Give each section one main purpose. Use an original visual direction and take inspiration from any industry.

Work in this folder. Reuse the vector logo from `Pagina Optica`, copy the required light and dark variants into this project, and retain the JPG as a reference. Treat the first proposal as a read-only source.

Use Astro, TypeScript, and CSS, with React for interactive components where needed. Put routes in `src/pages`, shared layout in `src/layouts/BaseLayout.astro`, and global styles in `src/styles/global.css`.

## Required experience

- **Inicio** introduces eyewear and eye care, with direct links to the catalog and services.
- **Catálogo** groups Gafas con fórmula, Gafas de sol, and Lentes de contacto. Show available product options and confirmed prices. Preserve the selected options when a product is added to the cart.
- **Nosotros** explains the practice and its approach to care using verified team and credential information.
- **Contacto** shows the confirmed address, business hours, and WhatsApp number, with directions and a general WhatsApp inquiry link.
- **Shared navigation** links to all four pages and includes the logo linked to Inicio, the theme toggle, and the cart item count. The Catálogo menu supports hover, tap, and keyboard, stays open while it is being traversed, and closes with Escape. Save the light or dark preference across pages.
- **Cart** supports adding, removing, and changing quantities. Preserve the cart across navigation and reloads. Show a subtotal when every item has a confirmed price.
- **WhatsApp ordering** opens a Spanish draft addressed to the same confirmed number shown on Contacto. Include each item's name, selected options, quantity, and any available reference, confirmed price, or product link. Include the subtotal when shown in the cart. The shopper reviews and sends the draft. Keep the cart available after opening WhatsApp.

Use confirmed business details in public contact actions. Mark missing information and provisional images in development, and record the source of temporary photography. Keep navigation and controls keyboard accessible, ensure readable contrast in both themes, and respect reduced motion.

## Sub-agent roles

| Role | Responsibility | Output |
| --- | --- | --- |
| `visual_design` | Develop the visual direction, homepage hierarchy, typography, color, photo treatment, and motion for mobile and desktop. | Return a concise design direction and section order for the lead to integrate. Design by default, with file edits only when assigned. |
| `astro_foundation` | Build the routes and shared layout. Implement navigation, logo variants, theme persistence, and the agreed homepage structure. | Deliver assigned Astro and CSS changes and report the checks run. |
| `catalog_cart` | Own catalog views, product options, cart behavior and persistence, and the WhatsApp order draft. | Deliver assigned changes and verify a cart with multiple products and options against the generated message. |
| `quality_review` | Independently review mobile and desktop, keyboard and touch navigation, both themes, reduced motion, and the catalog-to-WhatsApp flow. | Report reproducible issues with expected and observed behavior. Review by default, with fixes only when assigned. |

## Launch and coordination

1. The lead reads this file and checks the workspace, logo assets, confirmed business details, and current implementation before delegating. Start when development begins. Launch only the roles needed for the work in scope.
2. Use `collaboration.spawn_agent` for each role. Set `task_name` to the role name, `model` to `gpt-6-luna`, `reasoning_effort` to `max`, and `fork_turns` to `none`. If the requested model and effort combination is unavailable, tell the user and identify any fallback actually used.
3. Include the absolute project path, the instruction to read this file, the current design decisions, the task and expected output, the files the agent may edit, and the acceptance checks in the launch message. Pass relevant user decisions explicitly because the agent starts without the conversation history.
4. Launch visual design early. In parallel, the foundation agent can work on route and layout structure and the catalog agent can work on product and cart behavior once the lead has agreed their shared interfaces. Agree on paths, product and variant fields, cart count integration, and the source of the WhatsApp number before parallel edits. Launch the independent review after the flow is integrated. With three child slots, reuse an available slot after a role finishes.
5. The lead owns scope, shared interfaces, and integration. Give each file one editing owner at a time. Agents report design or interface changes to the lead before editing outside their assignment. Each handoff lists changed files, decisions, checks run, and open issues. Relay user clarifications to affected agents and keep the latest decisions in their task context.
6. The lead reviews the merged work and verifies it through the normal site entry points. Run `npm install` for setup, `npm run dev` for browser checks, and `npm run check` and `npm run build` before delivery. Check mobile and desktop, theme persistence, keyboard navigation, the contact links, and a multi-item cart with selected options. Verify the WhatsApp draft up to the review step without sending a message. Report any checks blocked by missing confirmed data.

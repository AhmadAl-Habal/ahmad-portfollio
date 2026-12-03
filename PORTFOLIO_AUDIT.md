# Portfolio Codebase Audit

**Project:** Ahmad Al-Habal Portfolio  
**Audit type:** Static source-code inspection only  
**Audit date:** 2026-11-17  
**Runtime tests:** Not executed. This report does not claim that external links, email delivery, rendering, or responsive behavior were exercised in a browser.

## 1. Executive Overview

This repository is a single-page personal portfolio built with the Next.js App Router. The home route composes six active portfolio sections: About, Work Experience, Skills, Projects, Education, and Contact. Each project card links to a statically generated `/projects/[id]` detail page. Content is maintained in TypeScript objects rather than a CMS or database.

The implementation uses React client components for animation, navigation state, the image-gallery selection state, theme selection, and the contact form. Server-side logic is limited to the contact email action in `lib/actions.ts`, which validates submissions with Zod and sends mail through Resend.

The active visual direction is a restrained, red-accented, card-based portfolio with light and dark themes. The codebase carries a broad shadcn/ui component inventory, though the live portfolio uses only a small subset of it.

## 2. Technology Stack and Build Configuration

| Area | Verified implementation |
| --- | --- |
| Framework | Next.js App Router. `package.json` declares `^16.2.9`; `pnpm-lock.yaml` resolves Next `16.3.5`. |
| UI runtime | React and React DOM. Declared as `^19.1.0`; pnpm lock resolves `19.3.0`. |
| Language | TypeScript and TSX; a few source files use JavaScript-style content literals inside TypeScript. |
| Styling | Tailwind CSS 3.4, CSS custom properties in `app/globals.css`, `tailwindcss-animate`, and shadcn/ui-style primitives. |
| Animation | Framer Motion, resolved to `13.4.0` in `pnpm-lock.yaml`. |
| Icons | `lucide-react`, resolved to `0.577.0`. |
| Theme | `next-themes`, class-based dark mode. |
| Email | Resend server SDK plus Zod validation in `lib/actions.ts`. |
| Images | `next/image` for profile, project cards, and galleries; local public assets only. |
| Package manager | `pnpm@10.28.0` is declared in `package.json`; `pnpm-lock.yaml` is present. A `package-lock.json` is also present. |
| Build | `next build`; `next.config.mjs` points Next's typecheck to `tsconfig.next.json`. |
| Hosting | Vercel-compatible static/serverless Next deployment is implied by the configuration and project content. No `vercel.json` was found, so provider-level settings are **Not Verified**. |

### Major dependencies present

The installed manifest includes the Radix primitives used by shadcn/ui, `class-variance-authority`, `clsx`, `tailwind-merge`, `react-hook-form`, `@hookform/resolvers`, `react-day-picker`, Embla, Recharts, Vaul, Sonner, and other shadcn/ui support packages. Source imports confirm active use of Framer Motion, Lucide, Next Themes, Resend, Zod, Radix Slot/Dropdown/Toast primitives, and the core Button, Badge, Card, Input, Textarea, and Toast components. Many manifest dependencies are not referenced by the active portfolio route tree; see the technical-quality findings.

### TypeScript and build behavior

- `tsconfig.json` enables `strict`, `noEmit`, `isolatedModules`, `moduleResolution: "bundler"`, and `skipLibCheck`.
- `tsconfig.next.json` extends the main config and swaps the generated Next declaration reference for production builds.
- `next.config.mjs` sets `images.unoptimized: true` and uses `tsconfig.next.json` for Next builds.
- The `lint` script runs `npm run typecheck`; it is not an ESLint command.
- The most recently observed lockfile resolution is Next `16.3.5`, React `19.3.0`, React DOM `19.3.0`, TypeScript `5.9.3`, and `react-day-picker` `10.0.1`.

### Environment variables

The only environment-variable name referenced in source is `RESEND_API_KEY` in `lib/actions.ts`. No value is included in this report. No `.env*` file was found by the source-file scan, which is expected when environment files are ignored by Git.

## 3. Important Project Structure

```text
ahmad-portfollio/
|- app/
|  |- layout.tsx                         # Root metadata, Inter font, theme, toaster
|  |- page.tsx                           # Home-route section composition
|  |- globals.css                        # Active global tokens and focus/scroll rules
|  `- projects/
|     |- layout.tsx                      # Shared project header/footer layout
|     `- [id]/
|        |- page.tsx                     # Static project route and per-project metadata
|        `- not-found.tsx                # Project-specific not-found view
|- components/
|  |- about.tsx                          # Hero and background cards
|  |- navbar.tsx                         # Fixed desktop/mobile navigation
|  |- experience.tsx                     # Timeline/cards
|  |- skills.tsx                         # Skill-category cards
|  |- projects.tsx                       # Project-card grid
|  |- project-detail.tsx                 # Gallery and project case-study view
|  |- education.tsx                      # Education card
|  |- contact.tsx                        # Contact details and form
|  |- footer.tsx                         # Footer/social links/year
|  |- mode-toggle.tsx                    # Theme chooser
|  |- theme-provider.tsx                 # next-themes wrapper
|  |- achievements.tsx                   # Present but not rendered
|  |- communication-skills.tsx           # Present but not rendered
|  |- languages.tsx                      # Present but not rendered
|  |- volunteering.tsx                   # Present but not rendered
|  `- ui/                                # shadcn/ui component inventory
|- data/info.ts                          # Active portfolio content and project data
|- hooks/
|  |- use-mobile.tsx                     # Used by ui/sidebar, not by active portfolio sections
|  `- use-toast.ts                       # Active contact-toast state
|- lib/
|  |- actions.ts                         # Resend server action and Zod validation
|  `- utils.ts                           # Tailwind class merge helper
|- public/
|  |- images/                            # Profile and project/gallery images
|  |- favicon.ico, favicon.png           # Favicons
|  `- Ahmad-Al-Habal.pdf                         # Downloadable resume
|- styles/globals.css                    # Present but not imported by the App Router
|- next.config.mjs
|- tailwind.config.ts
|- package.json
|- pnpm-lock.yaml
`- package-lock.json
```

### Data and component relationships

```text
app/layout.tsx
  -> ThemeProvider, Toaster, global metadata, Inter

app/page.tsx
  -> Navbar
  -> About                <- aboutMeInfo
  -> Experience           <- experiencesInfo
  -> Skills               <- skillCategoriesInfo
  -> Projects             <- projectsInfo
  -> Education            <- educationInfo
  -> Contact              <- contactMeInfo, sendContactEmail()
  -> Footer               <- footerInfo

app/projects/[id]/page.tsx
  -> projectIds + projectsDetails
  -> ProjectDetail        <- ProjectDetailInfo
  -> generateStaticParams + generateMetadata
```

## 4. Route and Section Inventory

### Routes

| Route | Source | Behavior |
| --- | --- | --- |
| `/` | `app/page.tsx` | Main portfolio page with six active sections. |
| `/projects/[id]` | `app/projects/[id]/page.tsx` | Static project-detail pages generated from `projectIds`. |
| Invalid project ID | `app/projects/[id]/not-found.tsx` | Project-specific not-found message and link back to `/#projects`. |

`generateStaticParams()` builds one route for every current `projectsDetails` key. The source currently defines seven project IDs: `jobby-finder`, `laploby`, `dashstack`, `qa-stuff`, `product-owner-stuff`, `portfolio-template`, and `ai-powered-qa-agent`.

### Active home-page sections

#### Navbar - `components/navbar.tsx`

- **Purpose:** Fixed primary navigation, theme control, resume download, and contact CTA.
- **Content:** Profile thumbnail and name; About, Experience, Projects, Skills, Contact anchors; Resume and Get in Touch actions.
- **Layout:** `fixed top-0`, height `h-16`; desktop navigation appears at `md` and above; mobile retains theme control and shows an icon menu.
- **Interaction:** Scroll state after `window.scrollY > 10` adds a border, translucent background, shadow, and backdrop blur. On the home route it intercepts navigation clicks and scrolls with an 80px offset. On project routes, links target `/#section`.
- **Accessibility:** The navigation has `aria-label="Primary"`; mobile control has an accessible label, `aria-expanded`, and `aria-controls`.
- **Dependencies:** `next/navigation`, `next/image`, Lucide, Button, ModeToggle, `aboutMeInfo`.

#### About and hero - `components/about.tsx`

- **Purpose:** First-screen professional introduction followed by a three-card background summary.
- **Content:** Name, role (`QA Specialist | Web Engineer | Product Owner`), professional summary, contact methods, resume/contact CTAs, social links, portrait, and cards for Quality Assurance, Web Development, and Project Ownership.
- **Layout:** At large widths, a two-column content/portrait grid; at smaller widths, a vertical stack. The hero has `min-h-[calc(100vh-4rem)]`, a 96px top padding, and portrait sizes of 256px mobile / 320px medium and above. Background cards become three columns at `xl`.
- **Animation:** Intro content fades/slides upward; portrait fades/scales; background block fades/slides on load.
- **Dependencies:** Framer Motion, Next Image/Link, Lucide, Button, `aboutMeInfo`.

#### Work Experience - `components/experience.tsx`

- **Purpose:** Chronological employment timeline.
- **Content:** Five Quality Engineer, Product Owner, and QA-related experience entries sourced from `experiencesInfo`.
- **Layout:** A vertical primary-color line in a relative wrapper. Mobile places the line in a 16px left gutter with cards padded left by 32px. From `md`, the line and dots sit at 12.5% of the container and cards occupy 75% width with a 48px inner left offset.
- **Animation:** Heading and each record fade/slide upward once when entering the viewport; card delay is `index * 0.1` seconds.
- **Dependencies:** Framer Motion, Badge, Card, `experiencesInfo`.

#### Skills and Technologies - `components/skills.tsx`

- **Purpose:** Present grouped QA, software-development, and product/collaboration competencies.
- **Layout:** One column by default, three equal columns at `md`; cards are stretch-height and badges wrap.
- **Animation:** Section heading and each card fade/slide into view once, with staggered delays.
- **Dependencies:** Framer Motion, Card, Badge, `skillCategoriesInfo`.

#### Projects - `components/projects.tsx`

- **Purpose:** Card-based catalog of seven portfolio projects.
- **Layout:** One, two, and three columns at default, `md`, and `lg`, respectively. Cards use a fixed 192px image area, a clamped three-line description with a minimum text height, wrapping tech badges, and a full-width detail CTA.
- **Animation and interaction:** Cards fade/slide in once on viewport entry, then show a shadow on hover. Project image scales slightly over 300ms on group hover. Detail navigation uses Next Link.
- **Dependencies:** Framer Motion, Next Image/Link, Card, Badge, Button, `projectsInfo`.

#### Education - `components/education.tsx`

- **Purpose:** Present the academic record.
- **Content:** Computer and Automation Engineering, Damascus University, `10/2019 - Present`.
- **Layout:** Single max-width card with an icon and responsive row/column arrangement; metadata rearranges at `md`.
- **Animation:** Heading and card fade/slide in once when visible.
- **Dependencies:** Framer Motion, Card, Badge, Lucide, `educationInfo`.

#### Contact - `components/contact.tsx`

- **Purpose:** Expose contact methods and submit a message.
- **Content:** Email, phone, WhatsApp, Telegram, location, social links, and Name/Email/Subject/Message form fields. Personal contact values are intentionally omitted from this report.
- **Layout:** One column by default, two columns at `md`; each column is a Card. The name/email pair becomes two columns at `sm`.
- **Interaction:** Uses client state, disabled submit state, spinner, toasts, server validation messages, and field-specific error styles. External messaging links open in a new tab.
- **Dependencies:** Framer Motion, Button, Card, Input, Textarea, `useToast`, `sendContactEmail`, `contactMeInfo`.

#### Footer - `components/footer.tsx`

- **Purpose:** Copyright and GitHub, LinkedIn, and email links.
- **Layout:** Centered vertical layout by default; row layout at `md`.
- **Behavior:** `currentYear` is derived with `new Date().getFullYear()` during render. In a statically generated deployment, it updates on the next build rather than continuously in an already-deployed page.

### Project detail page - `components/project-detail.tsx`

- **Purpose:** Displays an individual project as a gallery and case study.
- **Layout:** Back/live/GitHub CTA row, case-study title, technology badges, then an image/gallery column plus project overview. At `lg`, this becomes a 2:1 gallery/overview grid. Optional responsibilities span both columns; optional challenges, outcomes, and limitations use a two-column grid from `md`.
- **Interaction:** The selected gallery thumbnail is controlled by React state. Thumbnails are semantic buttons with pressed state and keyboard focus styling.
- **Conditional actions:** Live CTA renders only when `project.deployment` is truthy. GitHub CTA renders only when `project.github` is truthy.
- **Metadata:** `app/projects/[id]/page.tsx` creates per-project title, description, Open Graph, and Twitter metadata from `projectsDetails`.

### Components present but not mounted on the active page

`components/achievements.tsx`, `components/communication-skills.tsx`, `components/languages.tsx`, and `components/volunteering.tsx` define additional sections but are not imported by `app/page.tsx` or another active component. Therefore Achievements, Languages, Soft Skills, and Volunteering are **not live portfolio sections** from the current route composition.

No active Services or Testimonials section was found. No active separate Hero component exists; the hero is part of `About`.

## 5. Design System and Visual Identity

### Tokens and colors

The active token source is `app/globals.css`; `styles/globals.css` contains a second token set but is not imported by `app/layout.tsx`.

| Token | Light mode | Dark mode | Active use |
| --- | --- | --- | --- |
| `--background` | `hsl(0 0% 100%)` | `hsl(20 14.3% 4.1%)` | Page background |
| `--foreground` | `hsl(240 10% 3.9%)` | `hsl(0 0% 95%)` | Main text |
| `--card` | `hsl(0 0% 100%)` | `hsl(24 9.8% 10%)` | Cards |
| `--primary` | `hsl(0 77% 40%)` | `hsl(0 77% 40%)` | Red accent, CTA, badges, timeline |
| `--primary-foreground` | `hsl(0 0% 98%)` | `hsl(0 0% 98%)` | Primary-button text |
| `--secondary` | `hsl(240 4.8% 95.9%)` | `hsl(240 3.7% 15.9%)` | Neutral surfaces |
| `--muted` | `hsl(240 4.8% 95.9%)` | `hsl(0 0% 15%)` | Muted backgrounds |
| `--muted-foreground` | `hsl(240 3.8% 46.1%)` | `hsl(240 5% 64.9%)` | Supporting text |
| `--border` / `--input` | `hsl(240 5.9% 90%)` | `hsl(240 3.7% 15.9%)` | Borders and fields |
| `--ring` | `hsl(0 77% 40%)` | `hsl(0 77% 40%)` | Keyboard focus |
| `--radius` | `0.5rem` | `0.5rem` | Shared rounded controls/cards |

The active design is red-accented, not green-accented. Green gradients exist only in the unmounted `components/languages.tsx`; they do not affect the live page.

### Typography

- Global body font: Next Font `Inter` from `app/layout.tsx`; this supersedes the unused `Arial, Helvetica, sans-serif` body rule in `styles/globals.css` because that file is not imported.
- Main hero name: `text-4xl`, `md:text-5xl`, `lg:text-6xl`, bold, tight tracking.
- Project page title: `text-3xl`, `md:text-5xl`, bold, tight tracking.
- Section titles: `text-3xl font-bold`.
- Card and record headings: normally `text-xl font-bold`.
- Section eyebrows: `text-sm font-medium`; About and project detail use uppercase tracking of `0.2em`.
- Body introduction: `text-lg leading-8`; muted/descriptive copy primarily uses Tailwind's default text sizing with `text-muted-foreground`.

### Layout, surfaces, and interaction style

- Tailwind's container is centered with 2rem padding and a custom `2xl` width of 1400px. Main and navigation add `px-4` at component level.
- The visual system favors white/dark neutral cards with 8px rounded corners, 1px tokenized borders, `shadow-sm`, and hover elevation to `shadow-md`.
- The header uses blur only after scrolling (`backdrop-blur-md` with a translucent background).
- There are no active gradient backgrounds or decorative visual patterns. The active theme is clean and utilitarian rather than illustrative.
- Global scrolling is smooth and applies a 5rem scroll padding so anchors clear the fixed header.
- Global anchors and core UI controls receive a two-pixel primary focus ring with an offset. Buttons, Inputs, Textareas, gallery thumbnails, and links expose visible focus styling in source.

## 6. Animation and Interaction Map

| Area | Source / technique | Trigger and timing | Notes |
| --- | --- | --- | --- |
| About hero text | `components/about.tsx`, Framer Motion | Mount; opacity 0 to 1, `y: 20` to 0, 0.5s | Initial load animation. |
| About portrait | `components/about.tsx`, Framer Motion | Mount; opacity 0 to 1, scale 0.9 to 1, 0.5s, 0.2s delay | Initial load animation. |
| About background cards block | `components/about.tsx`, Framer Motion | Mount; 0.5s with 0.4s delay | The cards themselves are not individually staggered. |
| Section headings | Experience, Skills, Projects, Education, Contact | `whileInView`, once; 0.5s | Scroll-entry fade/slide. |
| Experience/skills/projects cards | Their respective components | `whileInView`, once; 0.5s, `index * 0.1` delay | With seven project cards, later cards receive up to 0.6s additional delay. |
| Navbar appearance | `components/navbar.tsx`, React state and Tailwind | Scroll beyond 10px; 300ms transition | Adds border, background, shadow, blur. |
| Project image | `components/projects.tsx`, Tailwind | Pointer hover; 300ms | Scales image to 1.02. |
| Card elevation | About, Experience, Skills, Projects, Education, Contact | Pointer hover | `shadow-sm` to `shadow-md`. |
| Theme icon | `components/mode-toggle.tsx`, Tailwind | Theme-class change | Sun/moon rotate/scale transition. |
| Mobile menu | `components/navbar.tsx`, React conditional render | Menu button | Opens/closes immediately; no separate enter/exit animation. |
| Gallery | `components/project-detail.tsx`, React state | Thumbnail click/keyboard activation | Replaces primary screenshot; no transition. |
| Form submit | `components/contact.tsx`, React state | Submit | Disables button and shows spinning Loader2 icon. |

No custom cursor, parallax, scroll-progress indicator, page-transition system, or active interactive background was found. A global reduced-motion policy is not configured in source; whether the final animation experience respects an operating-system reduced-motion preference needs runtime testing.

## 7. Content Inventory

### Professional positioning

- **Name:** Ahmad Al-Habal.
- **Role:** QA Specialist | Web Engineer | Product Owner.
- **Hero summary:** More than four years of hands-on experience across web and mobile applications; combines structured testing, product thinking, and development knowledge for reliable, scalable, user-centered delivery.
- **About themes:** Quality assurance progression, web-development foundation, and project ownership using Agile practices.
- **Contact platforms:** Email, phone, WhatsApp, Telegram, LinkedIn, GitHub, and a downloadable `public/resume.pdf`. Specific personal addresses, phone numbers, and account URLs are intentionally not reproduced here.

### Skills

- **Quality Assurance:** Manual/automation/API/functional/regression/exploratory/smoke/sanity/integration/cross-browser/cross-platform/performance/load/stress/usability testing; planning, case design, documentation; Cypress, Playwright, Appium, Testim, Postman, JMeter, Jira, ClickUp, Qase, Confluence, BDD, TDD.
- **Software Development:** HTML5, CSS3, Tailwind CSS, Material UI, Bootstrap, JavaScript, TypeScript, React, Redux, Next.js, Node.js, Express.js, REST APIs, SQL, PostgreSQL, MySQL, Vercel, GitHub, GitLab, CI/CD, Newman, GitHub Actions, Bitbucket.
- **Product Ownership and Collaboration:** Agile, Scrum, Kanban, planning, leadership, client communication, requirements, business analysis, feedback, conflict resolution, presentation, Jira, ClickUp, Notion, Slack, Canva, roadmaps, releases, reporting and analytics.

### Experience

`data/info.ts` defines five entries: Quality Engineer at Averroes.ai, freelance Product Owner, Quality Assurance Specialist at Westsidemarket, Quality Assurance Specialist at Liveroute, and Quality Assurance Specialist/QA Manager at Genophore. Each entry is presented with date, company, location when supplied, and responsibility bullets. Exact responsibility text remains in the data source.

### Calls to action

- Header: Resume download and Get in Touch.
- Hero: Contact Me and Download Resume.
- Project cards: View Details.
- Project detail: Back to Projects; optional View Live and View on GitHub.
- Contact form: Send Message.

## 8. Project Showcase Inventory

All project card content comes from `projectsInfo`; detailed content and route generation come from `projectsDetails`, both in `data/info.ts`.

| Project | Card summary | Detail assets and links | Missing or conditional information |
| --- | --- | --- | --- |
| E-commerce Store Template (`laploby`) | Lightweight product browsing, seller contact, inventory admin. | 15 gallery PNGs under `public/images/laploby`; live deployment configured. | No GitHub URL in the detail data. |
| Jobby Finder | Developer profiles and job opportunities platform. | 5 gallery PNGs under `public/images/jobby-finder`; live deployment configured. | No GitHub URL. Card and detail technology lists differ; detail calls it a Mock API/Fetch implementation while card lists a Node/Express/PostgreSQL stack. |
| DashStack | Responsive inventory/product-management dashboard. | 6 gallery PNGs under `public/images/dashstack`; live deployment configured. | No GitHub URL. |
| Quality Assurance Samples (`qa-stuff`) | Manual and automated QA artifacts and examples. | 10 gallery PNGs under `public/images/qa-samples`; no live or GitHub CTA. | Two MP4 files exist in this public folder but are not referenced by active data. |
| Systems Analysis and Management (`product-owner-stuff`) | Workflow, process, and planning samples. | 5 gallery PNGs under `public/images/product-owner`; no live or GitHub CTA. | No repository/demo links configured. |
| Portfolio Template | Next.js/Tailwind portfolio template. | 1 gallery PNG under `public/images/portfolio-template`; no live or GitHub CTA. | No repository/demo links configured. |
| AI-Powered QA Automation Agent (`ai-powered-qa-agent`) | Local-first Playwright/Ollama QA automation and evidence pipeline. | 4 gallery PNGs under `public/images/AI-Power-Agent`; GitHub CTA configured; no live CTA. | Deployment intentionally blank. Responsibilities, capabilities, and current limitations are populated and render conditionally. |

Every active project card has a preview image path. `components/projects.tsx` falls back to `/placeholder.svg` if a card image is falsey; `components/project-detail.tsx` falls back if a selected gallery image is unavailable. In the current data, no project intentionally uses the placeholder fallback.

## 9. Responsive Design Assessment

### Verified breakpoint rules in source

| Width tier | Source-backed behavior |
| --- | --- |
| Base/mobile | Navigation is icon-menu based; hero, cards, contact, skills, projects, project detail, and education stack vertically. Project gallery thumbnails scroll horizontally. |
| `sm` (640px Tailwind default) | Hero contact details become two columns; contact name/email fields become two columns. |
| `md` (768px) | Desktop navigation appears; mobile menu is hidden; experience timeline shifts to a 12.5% container-relative line; skills become three columns; projects become two columns; contact becomes two columns; education becomes a horizontal layout; footer changes to a row; detail follow-up sections become two columns. |
| `lg` (1024px) | Hero becomes content-plus-portrait two-column layout; project grid becomes three columns; project detail becomes 2:1 gallery/overview columns. |
| `xl` (1280px) | About background cards become three columns. |
| `2xl` (1400px container) | Tailwind container max width is capped at 1400px. |

### Code-based observations

- The revised experience timeline uses container-relative positioning (`left-4` mobile and `md:left-[12.5%]`) rather than a viewport percentage. This is a deliberate response to wide-screen drift and is structurally more stable than viewport positioning.
- Project cards reserve image height and description height, helping CTA alignment across cards with uneven content.
- The email text in About is `truncate`, while Contact uses `break-all`; these are conscious anti-overflow treatments.
- The project gallery uses `min-w-0`, `aspect-video`, and horizontal thumbnail overflow, which reduces likely content overflow.
- No source-based validation was performed at actual 375px, tablet, full-HD, or ultra-wide viewports in this audit. Visual correctness at those sizes is **Not Verified**.

## 10. Functionality, Accessibility, SEO, and Operations

### Navigation and links

- Header links work as normal hash links on project routes and receive smooth JavaScript scrolling with fixed-header offset on the home route.
- The current navigation intentionally omits Education, although the `#education` section exists. No Services, Testimonials, Achievements, Languages, or Volunteering link is shown because those are not active sections.
- External links that use `target="_blank"` include `rel="noopener noreferrer"` in inspected active components.
- Resume download points to the checked-in `public/resume.pdf`.

### Contact form

- The form uses client state and a server action.
- Validation rules are implemented with Zod: name minimum 2 characters, valid email, subject minimum 3 characters, message minimum 10 characters.
- Validation errors are returned by field, announced with `role="alert"`, linked with `aria-describedby`, and reflected via `aria-invalid`.
- User content is HTML-escaped before rendering into the email HTML body.
- The send action depends on `RESEND_API_KEY` and a Resend sender address. Delivery configuration, Resend-domain verification, rate limits, and production behavior are **Not Verified** because no email was sent during this audit.

### Accessibility

Verified strengths:

- Semantic `header`, `nav`, `main`, `section`, `article`, and `footer` elements are used in active views.
- Images receive programmatic alt text. Profile imagery is described as a profile photo/portrait; project assets are described as preview/screenshot/thumbnail sequences.
- Icon-only social controls use screen-reader labels.
- Buttons and links use visible focus-ring styling; the shared global anchor rule also adds a focus ring.
- The mobile menu trigger declares its label, state, and controlled element.
- Form controls use explicit labels and descriptive error associations.
- Gallery controls are buttons with names and `aria-pressed` state.

Items needing runtime or implementation review are listed in the findings section.

### SEO and discoverability

- Global title template, title, description, author/creator, keywords, robots directive, Open Graph title/description/type/site name, and Twitter summary metadata are defined in `app/layout.tsx`.
- Dynamic project titles and truncated descriptions are generated in `app/projects/[id]/page.tsx`.
- `public/favicon.ico` and `public/favicon.png` exist.
- No `app/sitemap.*`, `app/robots.*`, `public/robots.txt`, or explicit Open Graph/Twitter image metadata was found.
- `metadataBase`, canonical URLs, Open Graph URL, and structured data were not found.

### Image and loading behavior

- Active visual assets use `next/image`, have `sizes` attributes, and use `priority` for the hero portrait and selected project image.
- `next.config.mjs` disables Next's image optimization globally (`images.unoptimized: true`), so image transformations, modern-format generation, and optimizer caching are not provided by Next.
- Project galleries load all thumbnail Image elements when their page renders. Their real network weight and cumulative layout behavior require runtime profiling.

## 11. Findings and Improvement Opportunities

The following are source-backed findings. “Verified” means the condition is directly visible in code; “Likely” means the impact follows from the implementation but requires runtime confirmation; “Needs Runtime Testing” means source alone cannot establish the user-visible or external-service result.

| Severity | Finding | Evidence | Suggested improvement | Confidence |
| --- | --- | --- | --- | --- |
| P1 / Medium | The navigation does not expose the active Education section. | `app/page.tsx` renders `Education`; `components/navbar.tsx` has no `education` nav item. | Decide whether Education is important enough for primary nav, then add or deliberately document its omission. | Verified |
| P1 / Medium | The mobile navigation is a conditionally rendered plain panel with no visible Escape-key handler, focus move, or focus restoration. | `components/navbar.tsx` toggles `isOpen` and renders a `div` rather than a dialog/sheet primitive. | Add menu focus management, Escape handling, and focus return, or replace the panel with an accessible Sheet/Dialog pattern. | Verified |
| P1 / Medium | Project technology and implementation claims can drift because summary and detail records are duplicated. | `projectsInfo` and `projectsDetails` independently define titles, descriptions, technologies, and images in `data/info.ts`; Jobby Finder has divergent card/detail stacks. | Normalize shared fields into one project record or enforce consistency through types/tests. | Verified |
| P2 / Medium | Image optimization is globally disabled. | `next.config.mjs` sets `images.unoptimized: true`. | Re-enable optimizer if the intended deployment supports it, or document the static-hosting reason and optimize source images offline. | Verified |
| P2 / Medium | The lint command does not lint. | `package.json` maps `lint` to `npm run typecheck`; no ESLint config was found. | Add a compatible lint setup or rename the script to make its typecheck-only behavior explicit. | Verified |
| P2 / Medium | There is no source-level test suite or test script. | No `test` script and no Jest/Vitest/Playwright config or test files were found by scan. | Add targeted smoke tests for routes, project data integrity, navigation, and contact validation. | Verified |
| P2 / Medium | Sitemap, robots, canonical URL, metadata base, and share images are absent. | No sitemap/robots files; metadata in `app/layout.tsx` omits `metadataBase`, canonical, and image fields. | Add route metadata plus a sitemap and robots route; provide a branded social-card image. | Verified |
| P2 / Medium | A large generated UI/dependency inventory is outside the active route graph. | Numerous files under `components/ui/` and packages in `package.json` are not imported by active portfolio components; unmounted feature components also exist. | Audit and remove or consciously retain unused primitives/dependencies to reduce maintenance and install weight. | Likely |
| P2 / Low | Two package-manager lockfiles are committed. | Both `pnpm-lock.yaml` and `package-lock.json` exist; `package.json` declares pnpm. | Keep pnpm lockfile as the source of truth and remove/update the npm lockfile only after confirming team/deployment workflow. | Verified |
| P2 / Low | Version ranges include `latest` for some dependencies. | `@emotion/is-prop-valid` and `framer-motion` use `latest` in `package.json`. | Pin or range these dependencies deliberately; rely on the lockfile for reproducible builds. | Verified |
| P2 / Low | Global reduced-motion handling is not configured. | Framer Motion usage has no `MotionConfig` or reduced-motion configuration; global CSS has no reduced-motion query. | Add a reduced-motion strategy and validate it with OS settings. | Likely |
| P2 / Low | Contact email delivery relies on external production configuration that source cannot validate. | `lib/actions.ts` uses `RESEND_API_KEY` and a configured sender address. | Validate Vercel environment variable, sender-domain policy, inbox delivery, spam handling, and error-message exposure in a staging deployment. | Needs Runtime Testing |
| P3 / Low | Stale/duplicate source files complicate maintenance. | `styles/globals.css` is not imported; `dummyInfo.ts` contains placeholder content; `components/ui/use-mobile.tsx` and `components/ui/use-toast.ts` duplicate hook concepts; unmounted portfolio sections remain. | Remove or archive stale source after confirming it has no external consumer. | Verified |
| P3 / Low | Some project records lack GitHub and live-link information. | Conditional CTAs render only for values defined in `projectsDetails`; several project records have blank deployment and no GitHub field. | Add verified links where public and appropriate, or leave intentionally blank as currently designed. | Verified |
| P3 / Low | Footer year is evaluated during server render/build. | `components/footer.tsx` computes `new Date().getFullYear()` in a server component. | This is acceptable for regular deployments; rebuild annually or make it client-dynamic only if continuous rollover is necessary. | Verified |

### Potential layout and content risks

- The mobile card/timeline geometry is coded deliberately and is more robust than a viewport-based layout, but exact visual alignment across all device widths needs browser verification.
- Long technology badge collections can materially increase card height, especially in the E-commerce project. The flex-wrap implementation prevents simple horizontal overflow, but density and scanability need visual review.
- All project screenshots have generic contextual alt text rather than image-specific descriptions. This is functional but can be improved if screenshots communicate distinct states.
- The deployed title describes the portfolio well, but share previews will be text-only unless platform defaults supply an image.

## 12. Current Design Evaluation

### Code-based evaluation

The page has a coherent hierarchy: a strong identity block, professional summary, background evidence, employment history, skills, portfolio work, education, and a conversion-oriented contact section. The repeated card, badge, primary accent, and spacing conventions make the system visually consistent in source. Fixed navigation, `scroll-mt-24`, a full-height first section, and repeatable section spacing (`py-24`) establish a predictable reading rhythm.

The projects area is especially structured: fixed preview space, description reservation, and a full-width card CTA give the grid a consistent rhythm. The detail route improves recruiter/client usability with per-project screenshots, technologies, live links when supplied, GitHub link support, and conditional case-study data.

### Subjective assessment, based on the code rather than a fresh visual test

The design reads as a professional, restrained portfolio rather than a marketing landing page. The red accent gives it a clear identity without altering the neutral card/surface system. The dominant utility is practical: credibility through projects, skills, responsibilities, and contact access. The densest areas are the large skill inventories and technology badge sets; they demonstrate breadth but may be demanding to scan.

No fresh visual screenshots were captured for this audit, so claims about final color contrast, image quality, spacing at a specific viewport, or overall polish on the deployed site are **Not Verified**.

## 13. Blueprint for a Future Maintainer or AI Assistant

1. **Technology stack:** Next.js App Router, React 19, TypeScript, Tailwind CSS, shadcn/ui primitives, Framer Motion, Lucide, next-themes, Zod, and Resend.
2. **Architecture:** Static content lives in `data/info.ts`; home sections consume portions of that data. Dynamic project route generation uses `projectIds` and `projectsDetails`. Contact is the only server-side integration.
3. **Pages:** `/` and statically generated `/projects/[id]`, with a project-level not-found view.
4. **Active sections:** Navbar, About/Hero, Experience, Skills, Projects, Education, Contact, Footer. Services and Testimonials do not exist in the active experience.
5. **Data model:** `projectsInfo` controls cards; `projectsDetails` controls detail pages and metadata. Keep their IDs synchronized. `ProjectDetailInfo` supports optional `challenges`, `outcomes`, `responsibilities`, `limitations`, `deployment`, and `github`.
6. **Design system:** HSL CSS variables in `app/globals.css`, red primary accent, 0.5rem radius, border/card surfaces, dark/light classes controlled by next-themes.
7. **Motion:** Framer Motion fades/slides primary content and cards; Tailwind covers hover, focus, image scale, navigation state, and icon transitions.
8. **Responsive system:** Tailwind default breakpoints with `md` as the largest structural switch for navigation, sections, and the timeline; `lg` for hero/project-detail grids; `xl` for About cards.
9. **Email flow:** `Contact` calls `sendContactEmail`; `lib/actions.ts` validates with Zod, escapes HTML, and sends via Resend using `RESEND_API_KEY`.
10. **SEO:** Root metadata is present; per-project metadata is generated. Sitemap/robots/canonicals/social images are absent from source.
11. **Quality constraints:** Use pnpm and its lockfile for deploy consistency. Next's typecheck uses `tsconfig.next.json`, which inherits strict checking and `skipLibCheck` from the main config.
12. **Do not assume:** External delivery, live URL health, social profiles, form delivery, visual contrast, and browser/device layouts must be tested separately.

## 14. Prioritized Recommendations

### P0 - Broken or critical functionality

No P0 issue is proven by static inspection. The contact form's real-world delivery remains unverified and should be tested before relying on it as a primary conversion path.

### P1 - High-impact UX and design

1. **Add accessible mobile-menu focus behavior.** Expected impact: stronger keyboard and assistive-technology navigation. Complexity: Small to medium.
2. **Decide on Education navigation visibility.** Expected impact: clearer recruiter navigation and content discoverability. Complexity: Small.
3. **Consolidate project records.** Expected impact: eliminates drift between card and detail content, especially technology claims. Complexity: Medium.
4. **Perform a visual device pass.** Test 375px, 768px, 1280px, and 1920px, including the revised experience timeline, project grid, long badges, gallery, and contact form. Expected impact: verifies polish instead of relying on static inference. Complexity: Small.

### P2 - Performance, SEO, accessibility, and code quality

1. **Add a real lint workflow and minimal automated tests.** Expected impact: catches style, accessibility, and data regressions before deployment. Complexity: Medium.
2. **Complete technical SEO.** Add sitemap, robots, canonical metadata, `metadataBase`, project/social images, and optionally JSON-LD. Expected impact: stronger indexing and sharing previews. Complexity: Small to medium.
3. **Reassess `images.unoptimized`.** Expected impact: lower image-transfer cost and improved image performance where Vercel optimization is appropriate. Complexity: Small.
4. **Implement a reduced-motion policy.** Expected impact: better accessibility for motion-sensitive visitors. Complexity: Small.
5. **Test Resend in staging.** Expected impact: validates environment configuration and real delivery. Complexity: Small.

### P3 - Optional polish and maintenance

1. **Prune or archive unused components, duplicate hooks, stale CSS, dummy data, unused media, and unneeded dependencies.** Expected impact: lower cognitive load and smaller maintenance surface. Complexity: Medium.
2. **Choose one lockfile policy.** Expected impact: avoids package-manager ambiguity. Complexity: Small.
3. **Use project-specific screenshot alt text and add verified repository/live links where appropriate.** Expected impact: accessibility and portfolio credibility. Complexity: Small to medium.
4. **Review the density of skills and technology badges.** Expected impact: easier recruiter scanning. Complexity: Small.

## 15. Investigation Limits

- No dev server, production build, browser session, network request, email submission, Lighthouse run, or assistive-technology test was executed for this audit.
- Existing source and lockfiles were read only. No application source, configuration, dependency, or content file was modified.
- External deployment settings, Vercel configuration, DNS, analytics, Resend account status, link health, email deliverability, and actual browser rendering remain **Not Verified**.
- The report intentionally omits personal contact values despite their presence in the portfolio source.

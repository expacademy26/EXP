# Design Guidelines for EXP Education Ecosystem Platform

## Design Approach

**Selected Approach:** Design System + Educational Platform References

**Justification:** This is a complex, multi-application educational ecosystem requiring consistency, scalability, and professional credibility. Drawing inspiration from modern education platforms (Coursera, LinkedIn Learning) and productivity tools (Notion, Linear) while adapting the user's Russian flag color scheme (White, Blue, Red).

**Key Design Principles:**
- Professional credibility with Gen-Z appeal
- Clear information hierarchy for data-dense dashboards
- Consistent cross-platform experience
- Accessible and inclusive design
- Action-oriented interfaces that encourage engagement

---

## Core Design Elements

### A. Color Palette

**Primary Colors:**
- **Deep Blue:** 220 85% 25% (Primary brand, headers, CTAs)
- **Bright Blue:** 220 90% 55% (Interactive elements, links, accents)
- **Crimson Red:** 355 75% 50% (Alerts, notifications, premium features)
- **Pure White:** 0 0% 100% (Backgrounds, cards in light mode)

**Dark Mode:**
- **Deep Navy:** 220 40% 12% (Background)
- **Slate Blue:** 220 20% 18% (Card backgrounds)
- **Steel Blue:** 220 15% 25% (Elevated surfaces)
- **Muted White:** 220 10% 95% (Primary text)

**Semantic Colors:**
- Success: 142 70% 45% (Green - certifications, completions)
- Warning: 35 90% 55% (Amber - pending reviews)
- Info: 200 80% 50% (Cyan - learning progress)

**Neutral Grays:**
- Text Primary: 220 15% 15% / 220 10% 95% (light/dark)
- Text Secondary: 220 10% 45% / 220 8% 65%
- Borders: 220 15% 85% / 220 15% 30%

### B. Typography

**Font Families:**
- **Headings:** Inter (via Google Fonts) - weights 600, 700, 800
- **Body:** Inter - weights 400, 500, 600
- **Monospace:** JetBrains Mono - weight 400 (for code snippets, data)

**Type Scale:**
- Hero: 3.5rem / 4rem line-height (56px / 64px)
- H1: 2.5rem / 3rem (40px / 48px)
- H2: 2rem / 2.5rem (32px / 40px)
- H3: 1.5rem / 2rem (24px / 32px)
- Body Large: 1.125rem / 1.75rem (18px / 28px)
- Body: 1rem / 1.5rem (16px / 24px)
- Small: 0.875rem / 1.25rem (14px / 20px)
- Caption: 0.75rem / 1rem (12px / 16px)

### C. Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Micro spacing: 2, 4 (within components)
- Component spacing: 6, 8 (between elements)
- Section spacing: 12, 16, 20, 24 (major layouts)

**Container Widths:**
- Main content: max-w-7xl (1280px)
- Dashboard cards: max-w-6xl (1152px)
- Form content: max-w-2xl (672px)
- Reading content: max-w-prose (65ch)

**Grid Systems:**
- Dashboard: 12-column grid with 6-unit gaps
- Cards: 2-3-4 column responsive grids
- Mobile-first: Always stack to single column on mobile

### D. Component Library

**Navigation:**
- Top navbar: Fixed, height-16, with platform switcher dropdown
- Sidebar: Collapsible, width-64 expanded / width-16 collapsed
- Platform tabs: Horizontal pills with active state indicators
- Breadcrumbs: For deep navigation hierarchies

**Cards:**
- Elevated with subtle shadows (shadow-sm, shadow-md)
- Rounded corners: rounded-lg (8px)
- Padding: p-6 for content cards, p-4 for compact cards
- Course cards: Image thumbnail + title + metadata + CTA
- Dashboard stat cards: Large number + label + trend indicator

**Forms:**
- Input fields: Outlined style with focus ring in primary blue
- Labels: Above inputs, text-sm font-medium
- Validation: Inline error messages in red
- Multi-step forms: Progress indicator at top
- Role selection: Large radio cards with icons

**Buttons:**
- Primary: Deep blue background, white text, rounded-md
- Secondary: Outlined with blue border, blue text
- Sizes: Large (h-12 px-8), Default (h-10 px-6), Small (h-8 px-4)
- Icons: Leading or trailing, size-5 for default buttons
- On images: Blur backdrop (backdrop-blur-sm bg-white/10)

**Data Displays:**
- Tables: Striped rows, sticky headers, sortable columns
- Analytics charts: Clean line/bar charts using simple visualization
- Progress bars: Height-2, rounded-full, animated
- Badges: Rounded-full, text-xs, px-3 py-1 (certification tiers)
- Avatars: Circular, sizes: 8, 10, 12, 16

**Modals & Overlays:**
- Modal: Centered, max-w-2xl, rounded-xl, shadow-2xl
- Backdrop: bg-black/50
- Slide-over panels: Fixed right, full height, width-96
- Toast notifications: Top-right, auto-dismiss after 5s

**Learning Components:**
- Mission cards: Thumbnail + title + difficulty + XP + progress ring
- Certification badges: Shield icon + tier color (silver/gold/platinum)
- Roadmap timeline: Vertical connected nodes with completion states
- Artifact upload: Drag-drop zone with file preview
- Rubric display: Accordion-style expandable criteria

**Social Components (TXP):**
- Post cards: Avatar + username + timestamp + content + actions
- Thread view: Indented replies with connection lines
- Hashtag pills: Clickable, rounded-full, bg-blue-100
- Follow button: Toggle state, compact size

### E. Animations

**Use Sparingly:**
- Page transitions: Simple fade (200ms)
- Hover states: Scale 1.02, shadow increase (150ms ease)
- Loading states: Subtle pulse on skeleton loaders
- Success actions: Brief scale + checkmark animation
- NO scroll-based animations
- NO elaborate entrance animations

---

## Platform-Specific Considerations

**Main Hub/Dashboard:**
- Hero section with platform tagline "Experience the Experience"
- 2x2 grid of platform cards (LXP, TXP, KXP, EXP) with icons and descriptions
- Unified notification center with category tabs
- Global stats banner: Total users enrolled, courses completed, certifications issued

**LXP (Learning):**
- Three-column course catalog with filters sidebar
- Mission cards in masonry grid layout
- Career roadmap builder with drag-drop interface
- AI Tutor chat widget: Fixed bottom-right, expandable

**TXP (Microblogging):**
- Two-column: Feed (60%) + Trending/Suggestions sidebar (40%)
- Gen-Z friendly: Rounded corners, playful micro-interactions
- Category filter chips at top
- Composer: Expanded textarea with formatting tools

**KXP & EXP:**
- Will follow consistent pattern library
- KXP: Forum-style threading with voting
- EXP: Portfolio grid layout with filtering

**Admin Dashboard:**
- Full-width analytics charts
- KPI cards in 4-column grid
- Data tables with export functionality
- User segmentation visualizations

---

## Images

**Hero Image:** Large, inspiring hero image on main landing/login page showing diverse students collaborating, technology, and learning. Full-width, height 60vh, with gradient overlay (from transparent to deep blue at bottom) to ensure text readability.

**Platform Cards:** Icon-based illustrations (not photos) representing each platform - abstract geometric shapes in brand colors for LXP (books/paths), TXP (speech bubbles), KXP (lightbulb/network), EXP (portfolio/badge).

**Course Thumbnails:** Placeholder images for courses - use abstract patterns or subject-relevant imagery (technology, business, science). Maintain 16:9 aspect ratio.

**Profile/Avatar Placeholders:** Colorful gradient circles with user initials for users without uploaded photos.

**Empty States:** Friendly illustrations (line art style) for empty dashboards, no courses, no posts - use blue and red accent colors.

---

This design system creates a professional, scalable foundation that balances educational credibility with modern, Gen-Z appeal while honoring the Russian flag color palette.
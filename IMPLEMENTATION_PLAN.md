# THE MASTERS OF HUMAN KNOWLEDGE — Implementation Plan

**Project Vision**: Build a premium, interconnected digital encyclopedia of humanity's greatest thinkers, books, fields of knowledge, schools of thought, and intellectual relationships.

**Tagline**: "Explore the Minds That Shaped Human Civilization."

---

## Phase 0: Repository Setup & Technical Foundation (Week 1)

### 0.1 Initialize Astro Project
- Create new Astro project with TypeScript, Tailwind CSS, React integration
- Configure `astro.config.mjs` for static site generation, GitHub Pages deployment
- Set up project structure per `howto.md` recommendations:
```
src/
├── content/
│   ├── masters/
│   ├── books/
│   ├── fields/
│   ├── schools/
│   ├── collections/
│   └── concepts/
├── data/
│   ├── relations/
│   └── sales/
├── components/
├── layouts/
├── pages/
├── styles/
├── utils/
└── types/
```

### 0.2 Design System Foundation
- Define design tokens (colors, typography, spacing, shadows) in `src/styles/tokens.css`
- Implement Light/Dark themes with CSS custom properties
- Create base components: Button, Card, Input, Badge, Avatar, Breadcrumb, Pagination
- Set up Tailwind config with custom theme extension
- Configure fonts: Editorial serif (e.g., "Cormorant Garamond") + readable sans-serif (e.g., "Inter")

### 0.3 Core Layout & Navigation
- Build responsive Layout component with header, navigation, footer
- Implement global search input (prepares for Pagefind/FlexSearch)
- Create navigation structure: Home, Fields, Masters, Books, Schools, Collections, Timeline
- Add theme switcher with persistence
- Implement breadcrumb navigation component

### 0.4 Content Collections Schema (Astro Content Collections)
Define content schemas for each entity type with Zod validation:
- `Master` — identity, biography, ideas, books, relationships, timeline, sources
- `Book` — identity, editions, sales records, content, relationships, sources
- `BookEdition` — ISBN, publisher, year, language, pages, format
- `Field` — definition, history, schools, timeline, related fields
- `SchoolOfThought` — origin, principles, founders, key figures, concepts, criticisms
- `Collection` — curated reading paths with order, difficulty, prerequisites
- `Concept` — definition, related masters/books/schools
- `TimelineEvent` — date, type, related entities

---

## Phase 1: Core Pages & Information Architecture (Weeks 2-3)

### 1.1 Homepage (`/`)
Sections per specifications:
1. **Hero** — Title, mission statement, dual CTAs, key metrics, intellectual visual
2. **Explore Knowledge** — Featured Fields with counts
3. **Greatest Minds** — Featured Masters with portraits
4. **Essential Books** — Selected important books with covers
5. **Ideas That Changed the World** — Key concepts
6. **Schools of Thought** — Featured intellectual movements
7. **Explore Through Time** — Timeline preview
8. **Curated Reading Paths** — Guided collections
9. **Footer** — About, Sources, Contribution, GitHub, Legal

### 1.2 Fields Directory (`/fields/`)
- Grid of all knowledge categories organized by meta-categories (A-I from prompt-todo.md)
- Category cards: icon/illustration, name, description, Master count, Book count
- Search and filtering capabilities
- Alphabetical browse option

### 1.3 Field Detail (`/fields/[slug]/`)
- Field introduction, historical background, development timeline
- Important schools of thought
- Featured Masters + complete directory with 3 views:
  - Portrait Grid (default)
  - Historical Timeline
  - Compact List
- Filters: Era, Country, Century, School, Specialty
- Essential Books, Related Fields, Recommended Reading Path

### 1.4 Masters Directory (`/masters/`)
- Global directory with search, alphabetical navigation
- Filters: Field, Era, Country, School, Specialty, Century
- Sorting: Alphabetical, Historical Period, Influence, Books Count
- Pagination or incremental loading
- Master cards: Portrait, Name, Period, Nationality, Fields, School, Description, Book Count

### 1.5 Master Profile (`/masters/[slug]/`)
Comprehensive profile with sections:
- **Identity** — Name, portrait, dates, nationality, period, professions, fields, schools
- **Biography** — Early life, education, career, achievements, context, intellectual development
- **Core Ideas & Theories** — Concepts with links to concept pages
- **Books & Publications** — Grid of authored/co-authored/edited works with edition distinctions
- **Intellectual Connections** — Typed relationships: Teachers, Influences, Collaborators, Students, Influenced, Rivals
- **Timeline** — Life events and publications
- **Lectures & Resources** — Interviews, lectures, documentaries, papers
- **References & Sources** — Credible source attribution

### 1.6 Books Library (`/books/`)
- Beautiful digital catalog with 3 view modes: Grid, List, Compact
- Filters: Field, Author, Year, Language, Genre, Era, Bestseller, Awards, Book Type
- Sorting: Alphabetical, Year, Sales, Recently Added, Most Referenced
- Book cards: Cover, Title, Author, Year, Category, Sales info (when verified), Edition info

### 1.7 Book Detail (`/books/[slug]/`)
- **Identity** — Cover, title, subtitle, author(s), year, language, publisher, ISBN, pages, genre, fields, schools
- **Sales & Global Reach** — Dedicated section with honest classifications:
  - Reported Copies Sold / Estimated / Printed / Distributed / Publisher-Reported / Unknown
  - Each with figure, original statement, data type, source URL, publisher, date, verified date
- **Content** — Overview, Detailed Summary, Key Lessons, Key Concepts, Table of Contents, Historical Context, Author Bio
- **Relationships** — Related Books, Masters, Schools, Editions & Languages
- **References** — Source attribution

---

## Phase 2: Advanced Knowledge Features (Weeks 4-5)

### 2.1 Schools of Thought (`/schools/` & `/schools/[slug]/`)
- Directory of intellectual movements
- Detail pages: Introduction, Origins, Historical Development, Founders, Major Thinkers, Core Principles, Publications, Concepts, Criticism, Competing Schools, References
- Visual relationship display (founder → concepts → books → related schools)

### 2.2 Collections & Reading Paths (`/collections/` & `/collections/[slug]/`)
- Curated collections with: Title, Description, Curator, Selection Criteria, Book List, Reading Order, Difficulty, Time Estimate, Prerequisites, Learning Objectives
- Reading levels: Beginner → Intermediate → Advanced
- Reading paths as guided journeys through knowledge

### 2.3 Historical Timeline (`/timeline/`)
- Interactive timeline with thinkers, publications, discoveries, movements
- Filters: Century, Period, Field, Region, School of Thought
- Click-through to related entity pages
- Mobile-responsive horizontal/scrollable timeline

### 2.4 Knowledge Graph (`/knowledge-graph/`)
- Interactive network visualization (D3.js or Cytoscape.js)
- Nodes: Masters, Books, Fields, Schools, Concepts, Events
- Edges: Typed relationships with labels
- Features: Zoom, Pan, Node Selection, Search within graph, Relationship filters, List view alternative
- Must be usable, not just visually impressive

### 2.5 Global Search
- Pagefind or FlexSearch integration
- Search across: Masters, Books, Fields, Schools, Concepts, Collections
- Features: Partial matching, aliases, alternative spellings, historical names, suggestions, keyboard navigation, result grouping

---

## Phase 3: Data Population & Quality (Weeks 6-8)

### 3.1 Initial Content Seed (Quality over Quantity)
Target:
- 40+ Fields
- 100+ Masters
- 300+ Books
- 20+ Schools of Thought
- 10+ Collections

Prioritize diverse intellectual traditions:
- Ancient Greece, China, India, Persia, Islamic Golden Age
- Medieval Europe, Renaissance, Enlightenment
- Modern Europe, North America, Japan, Vietnam

### 3.2 Data Quality Standards
- Every entity has verified sources (university publications, academic books, scholarly journals, reputable publishers)
- Distinguish: Verified facts, Scholarly interpretations, Editorial opinions, Disputed claims, Estimated figures
- No invented data: sales, awards, biographical facts, relationships, dates, credentials, quotes
- Explicit "Unknown/Undisclosed" labels where data unavailable
- Classify Masters by credibility tier (Foundational Thinkers, Academic Researchers, Practical Masters, Popular Thought Leaders)

### 3.3 Relationship Mapping
- Master ↔ Field (many-to-many)
- Master ↔ Book (many-to-many with author role)
- Master ↔ School (many-to-many)
- Book ↔ Field (many-to-many)
- Book ↔ Edition (one-to-many)
- Book ↔ SalesRecord (one-to-many)
- Master ↔ Master (typed relationships with references)

---

## Phase 4: Quality Assurance & Deployment (Week 9)

### 4.1 Testing Matrix
- Desktop (Chrome, Firefox, Safari)
- Tablet (iPad, Android)
- Mobile (iPhone SE, iPhone 17 Pro, iPhone 17 Pro Max, Pixel 4a, Galaxy Z Fold 5)
- Light & Dark themes
- Maximum Dynamic Type / font scale
- Landscape orientation
- RTL layout readiness
- Accessibility (WCAG 2.1 AA): keyboard navigation, screen readers, contrast, focus management

### 4.2 Automated Checks (GitHub Actions)
- TypeScript compilation
- Build verification
- Link checking (internal & external)
- Content validation (schema compliance, missing references)
- SEO metadata completeness
- Accessibility audit (axe-core)
- Performance budgets (Lighthouse CI)
- Image optimization verification

### 4.3 Deployment
- GitHub Pages configuration
- Custom domain setup (themasters.org or similar)
- Sitemap.xml generation
- Robots.txt
- Structured data (Schema.org: Person, Book, Article, BreadcrumbList)
- Open Graph & Twitter Card metadata

---

## Phase 5: Documentation & Community Readiness (Week 10)

### 5.1 Project Documentation (`/docs/`)
- PROJECT_VISION.md
- PRODUCT_REQUIREMENTS.md
- INFORMATION_ARCHITECTURE.md
- DESIGN_SYSTEM.md
- TECHNICAL_ARCHITECTURE.md
- DATA_MODEL.md
- CONTENT_GUIDELINES.md
- RESEARCH_STANDARDS.md
- SEO_STRATEGY.md
- DEVELOPMENT_ROADMAP.md
- CHANGELOG.md
- CONTRIBUTING.md

### 5.2 Contribution Workflow
- Clear guidelines for adding Masters, Books, Fields, Schools
- Source attribution requirements
- Review process for community submissions
- GitHub issue/PR templates

---

## Technical Decisions Log

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | Astro | Static-first, excellent content collections, React islands for interactivity, fast builds |
| Language | TypeScript | Type safety for complex data relationships |
| Styling | Tailwind CSS | Utility-first, design token integration, dark mode support |
| Content | Astro Content Collections + MDX | Structured content with validation, frontmatter + components |
| Search | Pagefind | Zero-config, client-side, small bundle, works with static sites |
| Graph | Cytoscape.js | Interactive, performant, good API for knowledge graphs |
| Deployment | GitHub Pages | Free, reliable, integrates with Actions |
| Images | WebP/AVIF + Astro Image | Optimized, responsive, automatic |
| State | URL-based + React Context | Minimal client state, shareable URLs |

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Content accuracy at scale | Strict source requirements, tiered credibility, community review |
| Knowledge graph performance | Virtualized rendering, level-of-detail, fallback list view |
| Data maintenance burden | Normalized schemas, validation scripts, automated checks |
| SEO for dynamic content | Static generation for all entity pages, proper structured data |
| Mobile timeline usability | Horizontal scroll with snap points, progressive disclosure |

---

## Success Metrics

- All 11 core pages implemented and functional
- Search returns relevant results across all entity types
- Knowledge graph renders 500+ nodes at 60fps
- Lighthouse scores: Performance ≥90, Accessibility ≥95, SEO ≥90
- Zero broken links or missing images
- Content validation passes for all entities
- Mobile usability verified on 5+ device sizes
- Documentation complete for community contributions

---

## Next Immediate Steps

1. **Initialize Astro project** with TypeScript, Tailwind, React
2. **Create design system** tokens and base components
3. **Define content collection schemas** for all 8 entity types
4. **Build layout & navigation** with theme switching
5. **Implement homepage** as design reference
6. **Create field/master/book page templates** with real data
7. **Set up CI/CD** with all automated checks
8. **Populate initial 100 Masters dataset** with research
9. **Deploy to GitHub Pages** for stakeholder review
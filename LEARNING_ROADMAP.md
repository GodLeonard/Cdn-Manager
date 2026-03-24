# CDN Manager — Full Learning Roadmap

> Your path from zero to a fully built CDN monitoring system.
> Check off each section as you complete it. Don't skip ahead — each section builds on the previous one.

---

## Phase 1: JavaScript Foundations

> **Goal:** Be comfortable writing and reading JavaScript before touching any framework.

### 1.1 Variables & Data Types

- [ ] `const`, `let`, `var` — when to use each (prefer `const`)
- [ ] Primitive types: `string`, `number`, `boolean`, `null`, `undefined`
- [ ] `typeof` operator to check types
- [ ] Template literals: `` `Hello ${name}` `` instead of `"Hello " + name`

**Practice:** Open browser console (F12 → Console tab), declare variables, log them.

### 1.2 Objects & Arrays

- [ ] Object syntax: `{ key: value }`
- [ ] Accessing: dot notation `obj.key` vs bracket `obj["key"]`
- [ ] Nested objects: `cdn.project.name`
- [ ] Arrays: `[1, 2, 3]`
- [ ] Array length: `arr.length`
- [ ] Adding items: `push()`, `unshift()`
- [ ] Removing items: `pop()`, `shift()`, `splice()`

**Practice:** Create an object representing a CDN entry with `id`, `url`, `type`, and `project` properties. Create an array of 3 such objects.

### 1.3 Functions

- [ ] Function declarations: `function greet(name) { return "Hi " + name; }`
- [ ] Arrow functions: `const greet = (name) => "Hi " + name;`
- [ ] Parameters vs arguments
- [ ] Default parameters: `function greet(name = "World")`
- [ ] Functions as values (assigning to variables, passing to other functions)
- [ ] Callback pattern: passing a function to another function

**Practice:** Write a function that takes a CDN URL and returns just the filename (e.g., `"https://cdn.com/styles.css"` → `"styles.css"`). Use `.split("/")` and `.pop()`.

### 1.4 Array Methods (Critical for React)

- [ ] `.map()` — transform every item (used constantly in React to render lists)
- [ ] `.filter()` — keep items matching a condition
- [ ] `.find()` — get first item matching a condition
- [ ] `.reduce()` — combine all items into a single value
- [ ] `.forEach()` — do something with each item (no return value)
- [ ] `.some()` — does at least one item match?
- [ ] `.every()` — do all items match?
- [ ] `.includes()` — is this value in the array?
- [ ] Chaining: `arr.filter(...).map(...)`

**Practice:**
Given an array of CDN objects, write code to:
1. Get only CSS type CDNs (`.filter()`)
2. Get just the URLs from the result (`.map()`)
3. Check if any CDN is from `"cdn.example.com"` (`.some()`)

### 1.5 Destructuring & Spread

- [ ] Object destructuring: `const { name, url } = cdn;`
- [ ] Array destructuring: `const [first, second] = items;`
- [ ] Renaming: `const { name: projectName } = cdn;`
- [ ] Default values: `const { name = "unknown" } = cdn;`
- [ ] Spread operator for objects: `{ ...cdn, status: "active" }`
- [ ] Spread operator for arrays: `[...oldItems, newItem]`
- [ ] Rest parameters: `function log(first, ...rest) {}`

**Practice:** Create a CDN object, then use spread to make a copy with an extra `status` field added.

### 1.6 Promises & Async/Await

- [ ] What is asynchronous code? (things that take time — network, database, file reads)
- [ ] Promises: an object representing a future value
- [ ] `.then()` and `.catch()` syntax
- [ ] `async` keyword on functions
- [ ] `await` keyword to pause until a Promise resolves
- [ ] `try/catch` for error handling with async/await
- [ ] `Promise.all()` — run multiple async things in parallel

**Practice:**
Use `fetch("https://jsonplaceholder.typicode.com/posts/1")` in the browser console:
1. First with `.then()` syntax
2. Then rewrite with `async/await`
3. Add error handling with `try/catch`

### 1.7 Modules (Import/Export)

- [ ] `export default function` — one main export per file
- [ ] `export function` / `export const` — named exports
- [ ] `import Something from "./file"` — default import
- [ ] `import { something } from "./file"` — named import
- [ ] `import { something as alias } from "./file"` — renaming

**Practice:** Understand how your `lib/db.ts` exports `query` and how `page.tsx` imports it with `import { query } from '@/lib/db'`. The `@/` is a shortcut alias for your project root.

---

## Phase 2: TypeScript Essentials

> **Goal:** Understand types enough to work confidently in your project. You don't need to master TS — just know enough to not fight it.

### 2.1 Basic Types

- [ ] Type annotations: `let name: string = "atlas";`
- [ ] `number`, `string`, `boolean`
- [ ] Arrays: `string[]` or `Array<string>`
- [ ] `any` — escape hatch (avoid when possible)
- [ ] `undefined` vs `null`

### 2.2 Interfaces & Type Aliases

- [ ] `interface CDN { id: number; base_url: string; type: string; }`
- [ ] `type ProjectName = string;`
- [ ] Optional properties: `description?: string`
- [ ] Interface for your database rows

### 2.3 Function Types

- [ ] Typed parameters: `function getcdn(id: number): Promise<CDN>`
- [ ] Return types
- [ ] `void` for functions that don't return anything

### 2.4 Generics (Just the Basics)

- [ ] What `Array<string>` means — "an array OF strings"
- [ ] What `Promise<CDN>` means — "a promise that resolves to a CDN"
- [ ] You'll see generics in React: `useState<string[]>([])`

**Practice:** Define interfaces for `Project`, `CDN`, and `Bundle` that match the database tables described in Phase 5.

---

## Phase 3: React Core Concepts

> **Goal:** Understand how React works before using Next.js features.

### 3.1 What is React?

- [ ] UI = function of data → `UI = f(state)`
- [ ] Components are functions that return JSX
- [ ] React re-renders a component when its state or props change
- [ ] Virtual DOM — React calculates minimal changes and applies them

### 3.2 JSX

- [ ] JSX is syntactic sugar for `React.createElement()`
- [ ] Embedding expressions with `{}`
- [ ] `className` instead of `class`
- [ ] `htmlFor` instead of `for`
- [ ] Self-closing tags: `<img />`, `<input />`
- [ ] Conditional rendering: `{isActive && <Badge />}`
- [ ] Conditional rendering: `{isActive ? <Active /> : <Inactive />}`
- [ ] Rendering nothing: return `null`

**Practice:** Mentally translate an HTML snippet into JSX. Identify what changes are needed.

### 3.3 Components & Props

- [ ] A component = a function returning JSX
- [ ] Props = function arguments, passed from parent
- [ ] Props are read-only — a child never modifies its own props
- [ ] Destructuring props: `function Card({ title, children })`
- [ ] `children` prop — content placed between opening/closing tags
- [ ] Component composition — building complex UI from simple pieces

**Practice:** Think about your CDN manager UI. Break it into components. Draw a tree:
```
Page
├── Header
├── Sidebar (ProjectList)
│   └── ProjectLink (per project)
├── MainContent
│   ├── CDNTable
│   │   └── CDNRow (per CDN)
│   └── BundlePanel
└── Footer
```

### 3.4 State with useState

- [ ] `const [value, setValue] = useState(initialValue);`
- [ ] Calling `setValue(newValue)` triggers re-render
- [ ] State is per-component-instance
- [ ] Never mutate state directly: `state.push(x)` is WRONG
- [ ] Correct way for arrays: `setValue([...old, newItem])`
- [ ] Correct way for objects: `setValue({ ...old, key: newValue })`
- [ ] Updater function form: `setValue(prev => prev + 1)`

**Practice:** Think through: if you have a list of CDN checkboxes, how would you store which ones are selected? (Answer: `useState<number[]>([])` holding an array of selected CDN IDs)

### 3.5 Effects with useEffect

- [ ] `useEffect(() => { ... }, [deps])` — run code after render
- [ ] Empty deps `[]` — run once on mount
- [ ] With deps `[query]` — run when `query` changes
- [ ] Cleanup function: `return () => { ... }` (cancel timers, close connections)
- [ ] **In Next.js, you rarely need useEffect** — Server Components handle data fetching

### 3.6 Event Handling

- [ ] `onClick`, `onChange`, `onSubmit`
- [ ] Event handler functions: `const handleClick = () => { ... }`
- [ ] Preventing default: `e.preventDefault()` (for forms)
- [ ] Passing data with events: `onClick={() => handleSelect(cdn.id)}`

### 3.7 Conditional Rendering & Lists

- [ ] Rendering lists with `.map()` — always provide a unique `key` prop
- [ ] Why keys matter: React uses them to track which items changed
- [ ] `key={cdn.id}` — use stable IDs, NOT array indexes
- [ ] Conditional: `{loading ? <Spinner /> : <Content />}`
- [ ] Conditional: `{error && <ErrorMessage />}`

### 3.8 Lifting State Up

- [ ] When two sibling components need to share data, move the state to their common parent
- [ ] Parent owns the state, passes it down as props
- [ ] Parent passes a setter function down so children can update the state

**Example for your app:** Both `CDNTable` and `BundlePanel` need to know which CDNs are selected. The state lives in their common parent, which passes `selectedCDNs` and `setSelectedCDNs` down to both.

### 3.9 Forms

- [ ] Controlled inputs: value comes from state, `onChange` updates state
- [ ] `<input value={name} onChange={e => setName(e.target.value)} />`
- [ ] Form submission: `<form onSubmit={handleSubmit}>`
- [ ] `e.preventDefault()` to stop page reload
- [ ] Handling multiple inputs

---

## Phase 4: Next.js Application Framework

> **Goal:** Understand how Next.js organizes your React app into a real website with routing, data fetching, and APIs.

### 4.1 Project Structure

- [ ] `app/` directory — all routes and pages live here
- [ ] `public/` — static files (images, icons) served directly
- [ ] `lib/` — your utility code (database helpers, shared functions)
- [ ] `components/` — reusable React components (you'll create this)
- [ ] `next.config.ts` — Next.js configuration
- [ ] `.env.local` — secret environment variables (DATABASE_URL)

### 4.2 Routing

- [ ] `app/page.tsx` → `/`
- [ ] `app/about/page.tsx` → `/about`
- [ ] `app/projects/page.tsx` → `/projects`
- [ ] `app/projects/[id]/page.tsx` → `/projects/123` (dynamic)
- [ ] `app/api/bundle/route.ts` → API at `/api/bundle`

**For your CDN manager, plan these routes:**
```
app/
├── page.tsx                    → /              (dashboard with stats)
├── projects/
│   ├── page.tsx                → /projects      (list all projects)
│   └── [id]/
│       ├── page.tsx            → /projects/1    (project detail + CDN list)
│       └── bundles/
│           └── page.tsx        → /projects/1/bundles (bundles for project)
├── api/
│   ├── projects/
│   │   └── route.ts            → CRUD for projects
│   ├── cdns/
│   │   └── route.ts            → CRUD for CDNs
│   └── bundle/
│       └── route.ts            → Bundle creation endpoint
└── layout.tsx                  → Shared layout for all pages
```

### 4.3 Layouts

- [ ] `layout.tsx` wraps all pages in that folder and below
- [ ] `{children}` is where the page content goes
- [ ] Layouts persist across navigation (don't re-mount)
- [ ] Nested layouts: `app/projects/layout.tsx` wraps only project pages
- [ ] Root layout (`app/layout.tsx`) must contain `<html>` and `<body>`

### 4.4 Server Components (Default)

- [ ] Every component in `app/` is a Server Component by default
- [ ] They run on the server, NOT in the browser
- [ ] Can directly `await` database queries (like your current page.tsx)
- [ ] Can access the filesystem, environment variables, etc.
- [ ] Cannot use `useState`, `useEffect`, `onClick`, or any browser API
- [ ] Send only HTML to the client — no JavaScript bundle for these components

### 4.5 Client Components

- [ ] Add `"use client"` at the top of the file
- [ ] Run in the browser (also pre-rendered on server for initial HTML)
- [ ] CAN use `useState`, `useEffect`, `onClick`, etc.
- [ ] Use these for interactivity: forms, buttons, toggles, selections

**Rule of thumb:** Start with Server Components. Only add `"use client"` when you need interactivity. Push the `"use client"` boundary as far down the component tree as possible.

### 4.6 Data Fetching

- [ ] In Server Components: just `await` your database query or `fetch()`
- [ ] No `useEffect` needed — this is the big improvement over old React
- [ ] `loading.tsx` shows while the page loads
- [ ] `error.tsx` catches errors in that route segment

### 4.7 Server Actions

- [ ] Functions marked with `"use server"`
- [ ] Called from Client Components but execute on the server
- [ ] Perfect for form submissions, database mutations
- [ ] Replace many traditional API routes

### 4.8 Route Handlers (API Routes)

- [ ] `app/api/something/route.ts`
- [ ] Export `GET`, `POST`, `PUT`, `DELETE` functions
- [ ] Receive a `Request` object, return a `Response`
- [ ] Use for: APIs consumed by external clients, webhook endpoints, file generation (like your bundled CDN file)

### 4.9 Navigation

- [ ] `import Link from "next/link"`
- [ ] `<Link href="/projects">Projects</Link>` — client-side navigation (no full page reload)
- [ ] `useRouter()` — programmatic navigation from Client Components
- [ ] `redirect()` — server-side redirect from Server Components/Actions

### 4.10 Metadata & SEO

- [ ] `export const metadata = { title: "...", description: "..." }` per page
- [ ] Dynamic metadata with `generateMetadata()` function

---

## Phase 5: PostgreSQL & Database Design

> **Goal:** Design and build the database that powers your CDN manager.

### 5.1 SQL Fundamentals

- [ ] `CREATE TABLE` — define a new table with columns and types
- [ ] `INSERT INTO` — add rows
- [ ] `SELECT` — read rows (with `WHERE`, `ORDER BY`, `LIMIT`)
- [ ] `UPDATE` — modify existing rows
- [ ] `DELETE` — remove rows
- [ ] `ALTER TABLE` — modify table structure

### 5.2 Data Types (PostgreSQL)

- [ ] `SERIAL` / `BIGSERIAL` — auto-incrementing integer IDs
- [ ] `TEXT` — strings of any length
- [ ] `VARCHAR(n)` — strings with max length
- [ ] `INTEGER` — whole numbers
- [ ] `BOOLEAN` — true/false
- [ ] `TIMESTAMP` — date + time
- [ ] `JSONB` — structured JSON data (useful for flexible metadata)

### 5.3 Database Design for CDN Manager

Design these tables:

```sql
-- Table 1: Projects
projects
├── id          SERIAL PRIMARY KEY
├── name        TEXT NOT NULL UNIQUE
├── description TEXT
├── created_at  TIMESTAMP DEFAULT NOW()
└── updated_at  TIMESTAMP DEFAULT NOW()

-- Table 2: CDN Resources
cdns
├── id          SERIAL PRIMARY KEY
├── project_id  INTEGER REFERENCES projects(id) ON DELETE CASCADE
├── url         TEXT NOT NULL
├── type        TEXT NOT NULL          -- 'css', 'js', 'font', 'image'
├── file_size   INTEGER                -- bytes
├── status      TEXT DEFAULT 'active'  -- 'active', 'inactive', 'error'
├── last_check  TIMESTAMP
├── response_ms INTEGER                -- response time in milliseconds
├── created_at  TIMESTAMP DEFAULT NOW()
└── updated_at  TIMESTAMP DEFAULT NOW()

-- Table 3: Bundles (combined CDN URLs)
bundles
├── id          SERIAL PRIMARY KEY
├── project_id  INTEGER REFERENCES projects(id) ON DELETE CASCADE
├── name        TEXT NOT NULL
├── hash        TEXT UNIQUE            -- unique identifier for the bundle
├── cdn_ids     INTEGER[]              -- array of CDN ids included
├── created_at  TIMESTAMP DEFAULT NOW()
└── updated_at  TIMESTAMP DEFAULT NOW()

-- Table 4: Health Checks (monitoring over time)
health_checks
├── id          SERIAL PRIMARY KEY
├── cdn_id      INTEGER REFERENCES cdns(id) ON DELETE CASCADE
├── status_code INTEGER                -- HTTP status (200, 404, 500)
├── response_ms INTEGER                -- how long it took
├── checked_at  TIMESTAMP DEFAULT NOW()
└── is_healthy  BOOLEAN
```

### 5.4 Relationships

- [ ] **One-to-Many**: one project HAS MANY cdns (`project_id` foreign key)
- [ ] **One-to-Many**: one project HAS MANY bundles
- [ ] **One-to-Many**: one CDN HAS MANY health_checks
- [ ] `ON DELETE CASCADE` — when a project is deleted, its CDNs are also deleted
- [ ] `REFERENCES` keyword creates the foreign key constraint

### 5.5 JOINs

- [ ] `INNER JOIN` — only rows that match in both tables
- [ ] `LEFT JOIN` — all rows from left table, matching from right (NULLs if no match)
- [ ] Join projects with CDNs to get a project with all its resources
- [ ] Join CDNs with health_checks for monitoring data

### 5.6 Aggregation (For Insights/Stats)

- [ ] `COUNT(*)` — how many rows
- [ ] `AVG(response_ms)` — average response time
- [ ] `MAX()`, `MIN()` — extremes
- [ ] `GROUP BY` — aggregate per category
- [ ] `HAVING` — filter groups (like WHERE but for groups)

**Example queries for your insights panel:**
```sql
-- Total CDNs per project
SELECT projects.name, COUNT(cdns.id) as cdn_count
FROM projects LEFT JOIN cdns ON projects.id = cdns.project_id
GROUP BY projects.name;

-- Average response time per project
SELECT projects.name, AVG(cdns.response_ms) as avg_response
FROM projects JOIN cdns ON projects.id = cdns.project_id
GROUP BY projects.name;

-- Unhealthy CDNs
SELECT cdns.url, health_checks.status_code
FROM cdns JOIN health_checks ON cdns.id = health_checks.cdn_id
WHERE health_checks.is_healthy = false
ORDER BY health_checks.checked_at DESC;
```

### 5.7 Indexes

- [ ] Why they matter: speed up WHERE and JOIN queries
- [ ] `CREATE INDEX idx_cdns_project ON cdns(project_id);`
- [ ] Index columns you frequently filter or join on
- [ ] Don't over-index — each index slows down writes

### 5.8 Migrations

- [ ] Concept: versioned, trackable changes to your database schema
- [ ] Each migration is a SQL file that alters the database
- [ ] Run in order: `001_create_projects.sql`, `002_create_cdns.sql`, etc.
- [ ] Keep in a `migrations/` folder in your project
- [ ] Never edit a migration that's already been applied — create a new one

---

## Phase 6: Styling with Tailwind CSS

> **Goal:** Make your CDN manager look professional.

### 6.1 Tailwind Basics

- [ ] Utility-first: `className="text-lg font-bold text-blue-600"`
- [ ] No separate CSS files — styles are in your JSX
- [ ] Spacing: `p-4` (padding), `m-2` (margin), `gap-3` (flex/grid gap)
- [ ] Sizing: `w-full`, `h-screen`, `max-w-4xl`
- [ ] Flexbox: `flex`, `items-center`, `justify-between`, `flex-col`
- [ ] Grid: `grid`, `grid-cols-3`, `gap-4`
- [ ] Colors: `bg-gray-100`, `text-red-500`, `border-blue-300`
- [ ] Responsive: `md:grid-cols-2`, `lg:grid-cols-3` (breakpoint prefixes)
- [ ] Hover/Focus: `hover:bg-blue-700`, `focus:ring-2`

### 6.2 Common Layout Patterns

- [ ] Sidebar layout: flex container with fixed-width sidebar + flex-1 content
- [ ] Card: `rounded-lg border bg-white p-6 shadow-sm`
- [ ] Table: use `<table>` with Tailwind classes for styling
- [ ] Dashboard grid: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4`

---

## Phase 7: Build the CDN Manager (Feature by Feature)

> **Goal:** Apply everything you've learned. Build each feature one at a time.

### Sprint 1: Foundation

- [ ] Set up PostgreSQL database locally
- [ ] Create `.env.local` with `DATABASE_URL`
- [ ] Write and run migration SQL files to create all tables
- [ ] Seed the database with sample data
- [ ] Verify your `lib/db.ts` connects correctly

### Sprint 2: Projects CRUD

- [ ] **List page** (`/projects`): Server Component, query all projects
- [ ] **Detail page** (`/projects/[id]`): Show one project + its CDNs
- [ ] **Create form**: Client Component with form inputs, Server Action to insert
- [ ] **Edit form**: Pre-filled form, Server Action to update
- [ ] **Delete button**: Confirmation dialog, Server Action to delete

### Sprint 3: CDN Management

- [ ] **Add CDN to project**: Form with URL input, type selector
- [ ] **CDN list per project**: Table showing URL, type, status, response time
- [ ] **Remove CDN**: Delete button per row
- [ ] **CDN status check**: Server Action that fetches the URL and records response time
- [ ] **Bulk status check**: Check all CDNs for a project at once

### Sprint 4: Bundle System (Core Feature)

- [ ] **CDN selection UI**: Checkboxes next to each CDN in the project view
- [ ] **Bundle creation**: Select CDNs → click "Create Bundle" → Server Action
- [ ] **Bundle logic**: Fetch contents of all selected CDN URLs, concatenate by type (all CSS together, all JS together)
- [ ] **Bundle serving**: Route handler at `/api/bundle/[hash]` that serves the bundled content with correct Content-Type
- [ ] **Bundle list**: Show all bundles for a project with their URLs

### Sprint 5: Monitoring & Health Checks

- [ ] **Health check system**: Periodically (or on-demand) fetch each CDN URL and record status
- [ ] **Health history**: Store results in `health_checks` table
- [ ] **Status indicators**: Green/yellow/red dots next to each CDN based on health
- [ ] **Alert for down CDNs**: Visual indicator when a CDN returns non-200

### Sprint 6: Dashboard & Insights

- [ ] **Dashboard page** (`/`): Overview of all projects and stats
- [ ] **Stat cards**: Total projects, Total CDNs, Active bundles, Avg response time
- [ ] **Per-project stats**: CDN count, bundle count, avg response time
- [ ] **Response time display**: Show which CDNs are slow
- [ ] **CDN type breakdown**: How many CSS vs JS vs fonts per project

### Sprint 7: Polish

- [ ] **Loading states**: Add `loading.tsx` for each route
- [ ] **Error handling**: Add `error.tsx` for each route
- [ ] **Empty states**: Nice messages when no data exists
- [ ] **Navigation**: Sidebar with links to all sections
- [ ] **Responsive design**: Works on mobile
- [ ] **Metadata**: Proper page titles and descriptions

---

## Phase 8: Advanced Topics (When Ready)

> **Goal:** Level up after the core app is working.

### 8.1 Authentication

- [ ] User login/signup
- [ ] Protecting routes — only logged-in users can access
- [ ] Per-user projects

### 8.2 Caching & Performance

- [ ] Next.js caching strategies
- [ ] `revalidate` for stale-while-revalidate
- [ ] Database query optimization
- [ ] Bundle caching headers (Cache-Control, ETags)

### 8.3 Testing

- [ ] Unit tests for utility functions
- [ ] Component tests with React Testing Library
- [ ] API route tests

### 8.4 Deployment

- [ ] Deploy to Vercel (free tier)
- [ ] Set up a hosted PostgreSQL (Neon, Supabase, or Railway — all have free tiers)
- [ ] Environment variables in production
- [ ] Domain setup

---

## Resources

### JavaScript
- [javascript.info](https://javascript.info) — best free JS tutorial
- [MDN Web Docs](https://developer.mozilla.org) — reference for everything

### React
- [react.dev](https://react.dev) — official tutorial (start with "Quick Start")
- [react.dev/learn](https://react.dev/learn) — interactive guides

### Next.js
- Check `node_modules/next/dist/docs/` in your project for version-specific docs
- [nextjs.org/docs](https://nextjs.org/docs) — official docs (verify against your version)

### PostgreSQL
- [PostgreSQL Tutorial](https://www.postgresqltutorial.com) — beginner-friendly
- [SQLBolt](https://sqlbolt.com) — interactive SQL exercises

### Tailwind CSS
- [tailwindcss.com/docs](https://tailwindcss.com/docs) — searchable reference

---

## Estimated Timeline

| Phase | Topic | Suggested Time |
|-------|-------|---------------|
| 1 | JavaScript | 1–2 weeks |
| 2 | TypeScript | 3–4 days |
| 3 | React | 1–2 weeks |
| 4 | Next.js | 1 week |
| 5 | PostgreSQL | 1 week |
| 6 | Tailwind | 2–3 days |
| 7 | Build the App | 3–4 weeks |
| 8 | Advanced | Ongoing |

**Total: ~8–10 weeks** going at a steady pace with daily practice.

> **Tip:** Don't just read — build as you learn. After each section in Phases 1–6, come back to the CDN manager and try applying what you learned. The fastest way to learn is to break things and fix them.

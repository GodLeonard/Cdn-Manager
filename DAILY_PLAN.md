# 6-Month Daily Learning Plan

> **Start date:** 24 March 2026
> **Daily commitment:** 1.5 hours (split: 30 min learn + 60 min build)
> **Project:** CDN Manager (this repo)
> **Goal:** Job-ready fullstack + AI engineer

---

## Your Profile

- Know programming basics (variables, loops, functions)
- Comfortable with HTML/CSS
- Know Git basics
- Already working in tech
- Learn best: short explanation → immediately practice → repeat

---

## The Rules

1. **Every day has ONE concept + ONE task.** No more.
2. **Build inside this project.** No random todo apps. Everything goes into cdn-manager.
3. **30 min reading/understanding → 60 min hands-on coding.** Timer yourself.
4. **If stuck for 15 min, ask for help.** Don't waste your limited time.
5. **Commit every day.** Even if it's small. Git history = your progress journal.
6. **Weekends = review + catch up.** No new concepts on weekends. Revisit what confused you.

---

## Month 1: JavaScript + TypeScript (Weeks 1-4)

> By end of month: You can write confident JS/TS, manipulate data, handle async operations.

### Week 1: JavaScript Core (24 Mar - 28 Mar)

| Day | Date | Concept (30 min) | Task (60 min) |
|-----|------|-------------------|----------------|
| Mon | 24 Mar | **const/let, template literals, ternary operator** — Read javascript.info chapters 2.4, 2.5 | Create file `lib/types.ts`. Define 3 objects by hand: a project, a CDN, a bundle. Console.log them using template literals. |
| Tue | 25 Mar | **Objects & destructuring** — Read javascript.info chapter 5.1 and 5.10 | Rewrite your objects from yesterday. Practice destructuring: pull out `name`, `url` etc. Create a function that takes a CDN object and returns a formatted string. |
| Wed | 26 Mar | **Arrays + map/filter** — Read javascript.info chapter 5.2, 5.4, 5.5 | Create an array of 5 CDN objects. Write: (1) `.map()` to get just URLs, (2) `.filter()` to get only CSS type, (3) chain them together. |
| Thu | 27 Mar | **Arrow functions, callbacks, array methods** — Read javascript.info chapter 5.5 (find, some, every, reduce) | Write functions: `getCDNsByProject(cdns, projectId)`, `countByType(cdns)`, `hasActiveBundle(bundles)`. Use array methods, not loops. |
| Fri | 28 Mar | **Spread/rest operator** — Read javascript.info chapter 6.2 | Write a function `updateCDN(cdn, updates)` that returns a new object with merged properties using spread. Practice: `{...cdn, status: "active"}` |
| Sat-Sun | 29-30 Mar | **REVIEW** | Redo any exercise you struggled with. Make sure you can do map/filter/destructuring without looking anything up. |

### Week 2: Async JavaScript (31 Mar - 4 Apr)

| Day | Date | Concept (30 min) | Task (60 min) |
|-----|------|-------------------|----------------|
| Mon | 31 Mar | **Promises — what and why** — Read javascript.info chapter 11.1, 11.2 | In browser console: use `fetch()` to call `https://jsonplaceholder.typicode.com/posts`. Handle with `.then()` and `.catch()`. |
| Tue | 1 Apr | **async/await** — Read javascript.info chapter 11.8 | Rewrite yesterday's fetch using async/await + try/catch. Write an async function `checkCDNHealth(url)` that fetches a URL and returns `{status, responseTime}`. |
| Wed | 2 Apr | **Promise.all** — Read javascript.info chapter 11.4 | Write `checkAllCDNs(urls)` that checks multiple URLs in parallel using `Promise.all`. Log which ones succeeded and which failed. |
| Thu | 3 Apr | **Modules (import/export)** — Read javascript.info chapter 13.1, 13.2 | Reorganize: move your CDN utility functions into `lib/cdn-utils.ts`. Export them. Import and use them from a test file. Understand how your `lib/db.ts` exports work. |
| Fri | 4 Apr | **Error handling patterns** — Read javascript.info chapter 10.1 | Add proper try/catch to all your async functions. Create a `lib/errors.ts` with custom error messages for: DB errors, network errors, not found. |
| Sat-Sun | 5-6 Apr | **REVIEW** | Can you explain to yourself what a Promise is? Write an async function from scratch without looking at notes. |

### Week 3: TypeScript (7 Apr - 11 Apr)

| Day | Date | Concept (30 min) | Task (60 min) |
|-----|------|-------------------|----------------|
| Mon | 7 Apr | **Why TypeScript, basic types** — Read typescriptlang.org/docs/handbook (first 2 sections) | Add types to all your variables in `lib/cdn-utils.ts`. No more `any`. Every function gets typed params and return type. |
| Tue | 8 Apr | **Interfaces** — Read TS handbook "Object Types" | Create `lib/types.ts` with interfaces: `Project`, `CDN`, `Bundle`, `BundleCDN`. Match your actual database columns exactly. |
| Wed | 9 Apr | **Generics basics** — Read TS handbook "Generics" (just the intro) | Understand what `Array<CDN>`, `Promise<Project>` mean. Update your query helper: `query<T>(text, params): Promise<{rows: T[]}>`. |
| Thu | 10 Apr | **Union types, optional properties** — Read TS handbook "Narrowing" | Add: `type CDNType = 'css' \| 'js' \| 'font'` and `type CDNStatus = 'active' \| 'inactive' \| 'error'`. Update your interfaces to use them. |
| Fri | 11 Apr | **Putting it together** | Go through EVERY file in your project. Remove all `any` types. Add proper types everywhere. Your project should compile with zero TypeScript errors. |
| Sat-Sun | 12-13 Apr | **REVIEW** | Try writing an interface from memory. Practice: given a JSON response, can you write its TypeScript type? |

### Week 4: JS/TS Mastery Week (14 Apr - 18 Apr)

| Day | Date | Concept (30 min) | Task (60 min) |
|-----|------|-------------------|----------------|
| Mon | 14 Apr | **Array method chaining** | Write complex data transformations: "Get all active CSS CDNs for project 1, sorted by URL, returning just the URLs as a comma-separated string." One chain. |
| Tue | 15 Apr | **Working with dates** — `Date` object and `toISOString()` | Write functions: `formatDate(timestamp)`, `timeAgo(timestamp)` (returns "2 hours ago" etc.) for displaying created_at values. |
| Wed | 16 Apr | **JSON, serialization** | Write `exportProjectData(project)` that creates a JSON export of a project + its CDNs. Write `importProjectData(json)` that parses it back. |
| Thu | 17 Apr | **Regular expressions basics** | Write `isValidCDNUrl(url)` that validates a URL matches CDN patterns. Write `extractDomain(url)` that pulls the domain from a CDN URL. |
| Fri | 18 Apr | **MILESTONE CHECK** | Can you: (1) write typed functions from scratch, (2) chain array methods, (3) handle async/await, (4) define interfaces? If yes → move on. If no → spend weekend reviewing. |

---

## Month 2: React Deep Dive (Weeks 5-8)

> By end of month: You can build interactive UIs with React from scratch.

### Week 5: React Fundamentals (21 Apr - 25 Apr)

| Day | Date | Concept (30 min) | Task (60 min) |
|-----|------|-------------------|----------------|
| Mon | 21 Apr | **What is React, component mental model** — Read react.dev "Quick Start" | Delete your current Card component. Rebuild it from scratch: a `StatCard` that takes `label` and `value` as props. Understand WHY it works. |
| Tue | 22 Apr | **JSX deep dive** — Read react.dev "Writing Markup with JSX" + "JS in JSX with Curly Braces" | Build a `ProjectCard` component. Practice: conditional rendering (`{isActive && <Badge />}`), ternary, embedding expressions. |
| Wed | 23 Apr | **Props and component composition** — Read react.dev "Passing Props to a Component" | Build `CDNTable` that receives an array of CDNs as props. Inside it renders `CDNRow` for each. Pass data down parent → child. |
| Thu | 24 Apr | **Lists and keys** — Read react.dev "Rendering Lists" | Render your projects list using `.map()` with proper `key` props. Understand WHY keys matter (React reconciliation). |
| Fri | 25 Apr | **children prop, composition** — Read react.dev "Passing Props" (children section) | Build a `PageWrapper` component that takes `title` and `children`. Wrap your pages in it. Build a `EmptyState` component for when data is missing. |

### Week 6: State and Interactivity (28 Apr - 2 May)

| Day | Date | Concept (30 min) | Task (60 min) |
|-----|------|-------------------|----------------|
| Mon | 28 Apr | **useState** — Read react.dev "State: A Component's Memory" | Build a `CDNSelector` client component. Checkbox list of CDNs. Track selected IDs in state: `useState<number[]>([])`. |
| Tue | 29 Apr | **Event handling** — Read react.dev "Responding to Events" | Add click handlers to your CDNSelector. Toggle selection on checkbox click. Add a "Select All" / "Deselect All" button. |
| Wed | 30 Apr | **State as snapshot, batching** — Read react.dev "State as a Snapshot" | Build a `SearchFilter` component. Text input that filters the CDN list. Understand: every keystroke updates state → triggers re-render → list re-filters. |
| Thu | 1 May | **Updating arrays/objects in state** — Read react.dev "Updating Arrays in State" + "Updating Objects in State" | Practice immutable updates. Add to array: `[...prev, new]`. Remove: `.filter()`. Update one item: `.map()` with conditional. |
| Fri | 2 May | **Lifting state up** — Read react.dev "Sharing State Between Components" | Restructure: parent page owns `selectedCDNs` state. Pass it down to both `CDNTable` (shows checkboxes) and `BundlePanel` (shows count + create button). |

### Week 7: Effects and Data Flow (5 May - 9 May)

| Day | Date | Concept (30 min) | Task (60 min) |
|-----|------|-------------------|----------------|
| Mon | 5 May | **useEffect basics** — Read react.dev "Synchronizing with Effects" | Build a `CDNHealthChecker` component that pings a URL on mount and shows the result (status code, response time). |
| Tue | 6 May | **useEffect cleanup + deps** — Read react.dev "You Might Not Need an Effect" | Add auto-refresh: re-check health every 30 seconds. Return cleanup function to clear the interval. Understand the dependency array. |
| Wed | 7 May | **Forms in React** — Read react.dev "Reacting to Input with State" | Build `AddCDNForm`: inputs for URL, type dropdown, project selector. Controlled components — every input tied to state. |
| Thu | 8 May | **Form submission** | Add submit handler to your form. `e.preventDefault()`, collect form data, console.log it. (We'll connect to the server next month.) |
| Fri | 9 May | **Custom hooks** — Read react.dev "Reusing Logic with Custom Hooks" | Extract `useSelectedCDNs()` hook from your CDNSelector logic. Extract `useHealthCheck(url)` hook. Understand: hooks = reusable stateful logic. |

### Week 8: React Patterns (12 May - 16 May)

| Day | Date | Concept (30 min) | Task (60 min) |
|-----|------|-------------------|----------------|
| Mon | 12 May | **Thinking in React** — Read react.dev "Thinking in React" (the whole page) | Take your CDN Manager UI and redo the component breakdown. Draw the tree. Identify: which components need state? Where does state live? |
| Tue | 13 May | **Context (useContext)** — Read react.dev "Passing Data Deeply with Context" | Create a `ProjectContext` that holds the currently selected project. Avoid passing `projectId` through 5 levels of props. |
| Wed | 14 May | **useReducer** — Read react.dev "Extracting State Logic into a Reducer" | Refactor your CDN selection logic from useState to useReducer. Actions: SELECT, DESELECT, SELECT_ALL, CLEAR. |
| Thu | 15 May | **Error boundaries, Suspense** | Wrap your components in error boundaries. Add Suspense with fallback UIs. Understand the loading/error pattern. |
| Fri | 16 May | **MILESTONE CHECK** | Can you: (1) build a component with state, (2) handle forms, (3) lift state up, (4) use effects properly? Build a small interactive feature from scratch to prove it. |

---

## Month 3: Next.js Full Stack (Weeks 9-12)

> By end of month: Your CDN manager is a working full-stack app with real pages, data fetching, and mutations.

### Week 9: Next.js Routing & Server Components (19 May - 23 May)

| Day | Date | Concept (30 min) | Task (60 min) |
|-----|------|-------------------|----------------|
| Mon | 19 May | **File-based routing** — Read Next.js docs in `node_modules/next/dist/docs/` | Create the full route structure: `/`, `/projects`, `/projects/[id]`. Each page just shows a heading for now. Navigate between them. |
| Tue | 20 May | **Layouts** | Create `app/projects/layout.tsx` with a sidebar listing all projects (fetched from DB). The sidebar persists as users navigate between project pages. |
| Wed | 21 May | **Server Components + data fetching** | Build `/projects` page as a Server Component. Directly `await query('SELECT * FROM projects')`. No useEffect, no loading state — it just works. Understand WHY. |
| Thu | 22 May | **Dynamic routes** | Build `/projects/[id]` page. Get the id from params. Query: `SELECT * FROM cdns WHERE project_id = $1`. Display that project's CDNs. |
| Fri | 23 May | **loading.tsx and error.tsx** | Add `loading.tsx` (shows skeleton/spinner) and `error.tsx` (shows error message) to your projects routes. Break something on purpose to test error.tsx. |

### Week 10: Server Actions & Mutations (26 May - 30 May)

| Day | Date | Concept (30 min) | Task (60 min) |
|-----|------|-------------------|----------------|
| Mon | 26 May | **Server Actions basics** — Read Next.js docs on Server Actions | Write a Server Action `createProject(formData)`. Mark it `"use server"`. It inserts into the projects table. Call it from a form. |
| Tue | 27 May | **Form → Server Action flow** | Build the full "Add Project" form. Submit → Server Action → INSERT → redirect to the new project page. Handle validation. |
| Wed | 28 May | **CRUD: Update and Delete** | Add "Edit Project" (update name) and "Delete Project" (with confirmation). Both use Server Actions. |
| Thu | 29 May | **Add CDN to project** | Build "Add CDN" form on the project detail page. Server Action inserts into cdns table with the correct project_id. |
| Fri | 30 May | **revalidatePath** | Understand caching. After adding a CDN, the list doesn't update? Use `revalidatePath('/projects/[id]')` to bust the cache. |

### Week 11: API Routes & Bundle Feature (2 Jun - 6 Jun)

| Day | Date | Concept (30 min) | Task (60 min) |
|-----|------|-------------------|----------------|
| Mon | 2 Jun | **Route Handlers (GET)** — Read Next.js docs on Route Handlers | Create `app/api/projects/route.ts` with a GET handler that returns all projects as JSON. Test with browser/curl. |
| Tue | 3 Jun | **Route Handlers (POST)** | Add POST handler to create a project via API. Parse request body, validate, insert, return response. Understand when to use API routes vs Server Actions. |
| Wed | 4 Jun | **Bundle creation logic** | Build `app/api/bundle/route.ts` POST handler. Receives selected CDN IDs → generates a hash → inserts into bundles + bundle_cdns tables → returns the bundle URL. |
| Thu | 5 Jun | **Bundle serving** | Build `app/api/bundle/[hash]/route.ts` GET handler. Looks up the bundle → fetches all linked CDN contents → concatenates → returns with correct Content-Type header. |
| Fri | 6 Jun | **Connect UI to bundle API** | Wire up your CDNSelector + BundlePanel to actually call the bundle API. Select CDNs → click Create → get back a bundle URL → display it. |

### Week 12: Polish & Integration (9 Jun - 13 Jun)

| Day | Date | Concept (30 min) | Task (60 min) |
|-----|------|-------------------|----------------|
| Mon | 9 Jun | **Dashboard with real stats** | Build the `/` dashboard. SQL aggregation queries: total projects, total CDNs, total bundles. Display in StatCards. |
| Tue | 10 Jun | **Navigation with Link** | Build proper navigation. Sidebar with `<Link>` components. Active link highlighting. |
| Wed | 11 Jun | **Metadata and SEO** | Add proper `metadata` exports to every page. Dynamic titles for project pages. |
| Thu | 12 Jun | **Tailwind deep styling** | Style the entire app properly. Dashboard grid, cards with shadows, tables with hover states, responsive layout. |
| Fri | 13 Jun | **MILESTONE CHECK** | Your CDN Manager should be fully functional: list projects, view CDNs, create bundles, see stats. If not, spend next week catching up. |

---

## Month 4: Database & Backend Mastery (Weeks 13-16)

> By end of month: You understand databases deeply and can build any backend feature.

### Week 13: SQL Deep Dive (16 Jun - 20 Jun)

| Day | Date | Task |
|-----|------|------|
| Mon | 16 Jun | **JOINs mastery**: Write queries that join projects + cdns + bundles. LEFT JOIN vs INNER JOIN. When to use which. |
| Tue | 17 Jun | **Aggregation**: GROUP BY, COUNT, AVG, SUM. Build the insights queries — avg response time per project, CDN count per type, bundles per project. |
| Wed | 18 Jun | **Subqueries**: "Get projects that have more than 5 CDNs." "Get CDNs not in any bundle." Nested SELECTs. |
| Thu | 19 Jun | **Indexes and EXPLAIN**: Add indexes to your tables. Use `EXPLAIN ANALYZE` to see query plans. Understand what makes queries slow. |
| Fri | 20 Jun | **Migrations system**: Create a `migrations/` folder. Write numbered SQL files. Build a simple migration runner in Node. |

### Week 14: Advanced Backend Patterns (23 Jun - 27 Jun)

| Day | Date | Task |
|-----|------|------|
| Mon | 23 Jun | **Input validation and sanitization**: Never trust user input. Validate URLs, names, types on the server. Parameterized queries (you already do this with `$1`). |
| Tue | 24 Jun | **Error handling patterns**: Structured error responses. Try/catch in route handlers. User-friendly error messages. |
| Wed | 25 Jun | **Transactions**: When creating a bundle, you INSERT into bundles AND bundle_cdns. Wrap in a transaction so both succeed or both fail. |
| Thu | 26 Jun | **Pagination**: Your CDN list could have 1000 items. Add `LIMIT` + `OFFSET`. Build pagination UI. |
| Fri | 27 Jun | **Search and filtering**: Add server-side search (SQL `ILIKE`). Filter CDNs by type, status. Combine with pagination. |

### Week 15: Health Monitoring Feature (30 Jun - 4 Jul)

| Day | Date | Task |
|-----|------|------|
| Mon | 30 Jun | **Health checks table + queries**: Create the health_checks table. Write INSERT and SELECT queries. |
| Tue | 1 Jul | **Health check API**: Route handler that fetches a CDN URL, measures response time, records the result. |
| Wed | 2 Jul | **Batch health checks**: Check all CDNs for a project in parallel. Use Promise.allSettled (not Promise.all — don't fail everything if one fails). |
| Thu | 3 Jul | **Health history UI**: Show health timeline per CDN. Last 10 checks. Green/red indicators. |
| Fri | 4 Jul | **Dashboard health summary**: Add to dashboard: total healthy, total unhealthy, slowest CDNs. |

### Week 16: Backend Review (7 Jul - 11 Jul)

| Day | Date | Task |
|-----|------|------|
| Mon-Fri | 7-11 Jul | **Catch up week.** Fix bugs, improve code quality, add missing features. Your app should be solid by now. |

---

## Month 5: AI Integration (Weeks 17-20)

> By end of month: You can build AI-powered features and understand LLM APIs.

### Week 17: AI Fundamentals (14 Jul - 18 Jul)

| Day | Date | Task |
|-----|------|------|
| Mon | 14 Jul | **What are LLMs**: Understand tokens, context windows, prompts, completions. No code — just concepts. |
| Tue | 15 Jul | **Anthropic API basics**: Sign up for Claude API. Make your first API call from a Node script. Send a prompt, get a response. |
| Wed | 16 Jul | **Prompt engineering**: System prompts vs user prompts. Temperature. Max tokens. Practice writing good prompts. |
| Thu | 17 Jul | **Structured outputs**: Ask Claude to return JSON. Parse the response. Handle errors when the format is wrong. |
| Fri | 18 Jul | **Streaming responses**: Stream a response token-by-token. Display it in the UI as it arrives. |

### Week 18: AI Features for CDN Manager (21 Jul - 25 Jul)

| Day | Date | Task |
|-----|------|------|
| Mon | 21 Jul | **CDN URL analyzer**: Send a CDN URL to Claude → get back: what library is this? what version? is there a newer version? |
| Tue | 22 Jul | **Bundle optimizer**: Send your bundle contents to Claude → get suggestions: duplicate code, unused CSS, optimization tips. |
| Wed | 23 Jul | **Natural language search**: "Show me all React-related CDNs" → Claude converts to a SQL query → execute → show results. |
| Thu | 24 Jul | **AI chat interface**: Build a chat component. User asks questions about their CDN setup, AI answers using project context. |
| Fri | 25 Jul | **Tool use / function calling**: Claude can call your functions. Define tools: `searchCDNs`, `createBundle`, `checkHealth`. Let Claude decide which to call. |

### Week 19: AI Patterns (28 Jul - 1 Aug)

| Day | Date | Task |
|-----|------|------|
| Mon | 28 Jul | **RAG basics**: Retrieve relevant data from your DB → inject into prompt → get context-aware answers. |
| Tue | 29 Jul | **Caching AI responses**: Don't call the API for the same question twice. Cache strategies. |
| Wed | 30 Jul | **Rate limiting and cost control**: Track token usage. Set limits. Handle API errors gracefully. |
| Thu | 31 Jul | **AI-generated insights**: Auto-generate a weekly report: "Project Atlas has 3 slow CDNs, 1 is down, bundle size increased 15%." |
| Fri | 1 Aug | **Polish AI features**: Error states, loading indicators, retry logic. Make it production-quality. |

### Week 20: AI Review (4 Aug - 8 Aug)

| Day | Date | Task |
|-----|------|------|
| Mon-Fri | 4-8 Aug | **Catch up week.** Refine AI features. Focus on making them genuinely useful, not gimmicky. |

---

## Month 6: Production & Job-Ready (Weeks 21-24)

> By end of month: You have a deployed portfolio project and can interview confidently.

### Week 21: Authentication (11 Aug - 15 Aug)

| Day | Date | Task |
|-----|------|------|
| Mon | 11 Aug | **Auth concepts**: Sessions vs JWT. OAuth. Password hashing. |
| Tue | 12 Aug | **Add auth to your app**: Use NextAuth.js or similar. Login/signup pages. |
| Wed | 13 Aug | **Protected routes**: Middleware to redirect unauthenticated users. |
| Thu | 14 Aug | **Per-user data**: Each user sees only their own projects. Add `user_id` to projects table. |
| Fri | 15 Aug | **Roles**: Admin vs regular user. Admin can see all projects. |

### Week 22: Testing (18 Aug - 22 Aug)

| Day | Date | Task |
|-----|------|------|
| Mon | 18 Aug | **Unit testing with Jest/Vitest**: Test your utility functions. |
| Tue | 19 Aug | **Component testing**: React Testing Library. Test that CDNTable renders rows. |
| Wed | 20 Aug | **API testing**: Test your route handlers with mock requests. |
| Thu | 21 Aug | **Integration testing**: Test full flows: create project → add CDN → create bundle. |
| Fri | 22 Aug | **Code coverage**: Aim for 70%+ on critical paths. |

### Week 23: Deployment (25 Aug - 29 Aug)

| Day | Date | Task |
|-----|------|------|
| Mon | 25 Aug | **Deploy database**: Set up PostgreSQL on Neon or Supabase (free tier). |
| Tue | 26 Aug | **Deploy app**: Deploy to Vercel. Set environment variables. |
| Wed | 27 Aug | **Custom domain, HTTPS**: Set up if you have one. |
| Thu | 28 Aug | **Performance**: Lighthouse score. Optimize images, queries, bundle size. |
| Fri | 29 Aug | **Monitoring**: Error tracking. Basic logging. |

### Week 24: Portfolio & Interview Prep (1 Sep - 5 Sep)

| Day | Date | Task |
|-----|------|------|
| Mon | 1 Sep | **README**: Write a killer README for this project. Screenshots, features, tech stack. |
| Tue | 2 Sep | **Portfolio site**: Simple personal site linking to this project + your GitHub. |
| Wed | 3 Sep | **System design**: Practice explaining your CDN Manager's architecture. Draw diagrams. |
| Thu | 4 Sep | **Interview questions**: Practice React, Next.js, SQL, and AI/LLM questions. |
| Fri | 5 Sep | **DONE.** You have a deployed fullstack AI app, a portfolio, and interview readiness. |

---

## Daily Routine Template

```
[TIME BLOCK: 1.5 hours]

0:00 - 0:05  → Review yesterday's commit. What did you build?
0:05 - 0:35  → Learn today's concept (read the resource, take notes)
0:35 - 1:25  → Build today's task (code in the CDN manager)
1:25 - 1:30  → Git commit with a clear message describing what you did

Done. Close the laptop. Let it marinate.
```

---

## Progress Tracking

After each week, answer these 3 questions in a commit message or journal:

1. What can I do now that I couldn't do last week?
2. What confused me the most?
3. What do I want to revisit?

---

## Emergency Rules

- **Missed a day?** Don't try to do 2 days' work tomorrow. Just continue where you left off.
- **Stuck for 15+ min?** Ask for help. Time is your scarcest resource.
- **Concept not clicking?** Skip it. Come back in 3 days. Sometimes things click after you've seen more code.
- **Feeling overwhelmed?** Zoom out. Look at what you've built so far. You're further than you think.
- **Want to skip ahead?** Don't. The plan is ordered by dependency. Each day assumes you know the previous days.

# Day 19 — 11 April 2026 (Friday)
## Week 3: TypeScript | Topic: Full Project Type Audit

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Review:** Skim back through your `lib/types.ts`. Read every interface and type. Make sure you understand each one.

**New concept — Utility types (quick reference):**
```ts
Partial<Project>    // all properties become optional
Required<CDN>       // all properties become required
Pick<CDN, "id" | "url">   // only keep id and url
Omit<CDN, "id">    // everything except id
Record<string, number>  // { [key: string]: number }
```
You don't need to memorize these — just know they exist for when you need them.

---

## Build (60 min)

### Task: Zero-any audit — make your entire project fully typed

Go through EVERY `.ts` and `.tsx` file. Remove ALL `any` types.

**Step 1:** Check each file:

- [ ] `lib/db.ts` — generic query function, no `any` in return type
- [ ] `lib/types.ts` — all interfaces complete
- [ ] `lib/cdn-utils.ts` — all functions fully typed
- [ ] `lib/health-check.ts` — all functions fully typed
- [ ] `lib/errors.ts` — constants typed
- [ ] `app/page.tsx` — query results typed, map callback typed
- [ ] `app/components/Card.tsx` — props typed with an interface (not inline `any`)
- [ ] `app/components/HeaderCdnManager.tsx` — check it
- [ ] `app/layout.tsx` — check it

**Step 2:** Fix the Card component:

- [ ] Currently it has `cdn: any` in the props — replace with proper interface
- [ ] Create a `CardProps` interface

**Step 3:** Run the full check:

```bash
npx tsc --noEmit
```

- [ ] Fix every error
- [ ] Zero errors, zero `any` types

**Step 4:** Test that the app still works:

```bash
npm run dev
```
Visit the page. Everything should render correctly.

---

## Checklist Before You Commit

- [ ] Searched every file for `any` — found none (use Ctrl+Shift+F in VS Code, search `any`)
- [ ] Every component has a typed props interface
- [ ] Every function has typed params and return type
- [ ] `npx tsc --noEmit` passes clean
- [ ] App runs correctly with `npm run dev`

---

## Commit

```bash
git add -A
git commit -m "Day 19: zero-any audit — entire project fully typed"
```

---

## Reflection (2 min)

- How does it feel having full type safety? Does autocomplete work better now?
- Rate your confidence 1-5: Writing interfaces [ ] Typing functions [ ] Fixing TS errors [ ] Reading TS errors [ ]

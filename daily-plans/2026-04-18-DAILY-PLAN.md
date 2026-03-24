# Day 26 — 18 April 2026 (Friday)
## Week 4: MILESTONE — Month 1 Completion Check

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Month 1 Final Assessment

**This is NOT a learning day. This is a test day.**

### Part 1: Can you write these from scratch? (30 min)

Open a blank file. No looking at your existing code. Write:

- [ ] An interface for a CDN with 6 properties (mix of required/optional)
- [ ] A union type for CDN status
- [ ] A function `getActiveCSSCDNs(cdns: CDN[]): CDN[]` using filter chaining
- [ ] A function `countByStatus(cdns: CDN[]): Record<CDNStatus, number>` using reduce
- [ ] An async function `checkURL(url: string): Promise<{ ok: boolean; time: number }>` using fetch
- [ ] A function that takes an array, uses spread to add an item immutably

### Part 2: Can you explain these? (15 min)

Write one-sentence explanations (in comments or on paper):
- [ ] What is destructuring?
- [ ] What is the difference between `.map()` and `.filter()`?
- [ ] What is a Promise?
- [ ] What does `async` do to a function?
- [ ] What is an interface?
- [ ] What is a union type?
- [ ] What is a generic?
- [ ] Why do we never mutate arrays/objects directly?

### Part 3: Project health check (15 min)

- [ ] `npx tsc --noEmit` — passes clean?
- [ ] Zero `any` types?
- [ ] Every function typed?
- [ ] Code organized into proper modules?

---

## Results

**Passed everything?** → You have solid JS/TS foundations. Start React (Month 2) on Monday.

**Struggled with Part 1?** → Spend the weekend redoing the exercises from the weak areas.

**Struggled with Part 2 (explanations)?** → You can write the code but don't understand it yet. Re-read the Learn sections from the relevant days.

---

## Weekend (19-20 April): Rest or Catch Up

If you passed → take the weekend off. You earned it.
If you didn't → review weak areas. No shame. Better to be solid before moving on.

---

## Your `lib/` folder should now contain:

```
lib/
├── types.ts          (all interfaces and type definitions)
├── db.ts             (database connection with generic query)
├── cdn-utils.ts      (pure data manipulation functions)
├── health-check.ts   (async health checking functions)
├── queries.ts        (complex data transformations)
├── date-utils.ts     (date formatting and time-ago)
├── url-utils.ts      (URL parsing and validation)
├── errors.ts         (error constants)
└── import-export.ts  (JSON serialization)
```

This is your utility foundation. You'll use ALL of these when building the React UI next month.

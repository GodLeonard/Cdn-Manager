# Day 4 — 27 March 2026 (Thursday)
## Week 1: JavaScript Core | Topic: Arrow Functions, Callbacks, reduce/some/every

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read these:**
- javascript.info → Chapter 5.5 "Array methods" (reduce, some, every)
- javascript.info → Chapter 6.3 "Variable scope, closure" (just skim — understand that inner functions can access outer variables)

**Key concepts:**

### Arrow function shorthand
```js
// Full form
const double = (x) => { return x * 2; };

// Short form — when body is a single expression, skip {} and return
const double = (x) => x * 2;

// Single parameter — skip parentheses
const double = x => x * 2;

// No parameters — need empty parens
const greet = () => "Hello";

// Returning an object — wrap in parens (or JS thinks {} is a code block)
const makeCDN = (url) => ({ url, type: "css" });
```

### .reduce() — combine all items into one value
```js
const numbers = [10, 20, 30];

const total = numbers.reduce((accumulator, current) => {
  return accumulator + current;
}, 0);
// 0 + 10 = 10, 10 + 20 = 30, 30 + 30 = 60
// total === 60
```

Think of it as: start with an initial value, then fold each item into it.

**Real example — count CDNs by type:**
```js
const counts = cdns.reduce((acc, cdn) => {
  acc[cdn.type] = (acc[cdn.type] || 0) + 1;
  return acc;
}, {});
// { css: 3, js: 2 }
```

### .some() — does ANY item match?
```js
const hasErrors = cdns.some(cdn => cdn.status === "error");
// true or false
```

### .every() — do ALL items match?
```js
const allActive = cdns.every(cdn => cdn.status === "active");
// true or false
```

### Callbacks — functions passed to other functions
Every array method above takes a **callback** — a function you pass as an argument. This is a core JS pattern.
```js
// This arrow function IS the callback:
cdns.filter(cdn => cdn.type === "css")
//          ^^^^^^^^^^^^^^^^^^^^^^^ callback function

// You can also define it separately:
const isCSS = (cdn) => cdn.type === "css";
cdns.filter(isCSS);  // same result, more readable
```

---

## Build (60 min)

### Task: Build CDN utility functions using advanced array methods

**Step 1:** Create `lib/cdn-utils.ts` (new file). Use your CDN data from yesterday.

**Step 2:** Write these functions:

- [ ] `countByType(cdns)` — returns an object like `{ css: 3, js: 2 }` using `.reduce()`
- [ ] `countByProject(cdns)` — returns `{ 1: 4, 2: 2 }` (projectId → count) using `.reduce()`
- [ ] `totalFileSize(cdns)` — returns sum of all `fileSize` properties using `.reduce()`
- [ ] `hasUnhealthyCDN(cdns)` — returns `true`/`false` using `.some()`
- [ ] `allCDNsActive(cdns)` — returns `true`/`false` using `.every()`
- [ ] `hasActiveBundle(bundles)` — returns whether any bundle exists using `.some()`

**Step 3:** Write predicate functions (functions that return true/false) and reuse them:

- [ ] `const isCSS = (cdn) => cdn.type === "css";`
- [ ] `const isActive = (cdn) => cdn.status === "active";`
- [ ] `const isForProject = (projectId) => (cdn) => cdn.projectId === projectId;`
- [ ] Use them: `cdns.filter(isCSS)`, `cdns.filter(isActive)`, `cdns.filter(isForProject(1))`

**Step 4:** Build a summary function:

- [ ] `getProjectSummary(projectId, cdns, bundles)` that returns:
```js
{
  totalCDNs: 5,
  byType: { css: 3, js: 2 },
  activeCDNs: 4,
  hasErrors: false,
  bundleCount: 2,
}
```
Use the functions you wrote above to build this. No raw loops.

**Step 5:** Test with console.log:

- [ ] `console.log(countByType(cdns))`
- [ ] `console.log(getProjectSummary(1, cdns, bundles))`

---

## Checklist Before You Commit

- [ ] `lib/cdn-utils.ts` exists with at least 6 functions
- [ ] Used `.reduce()` at least 3 times
- [ ] Used `.some()` and `.every()` at least once each
- [ ] Created reusable predicate functions
- [ ] Built `getProjectSummary()` that composes smaller functions
- [ ] Zero for/while loops

---

## Commit

```bash
git add lib/cdn-utils.ts
git commit -m "Day 4: CDN utility functions with reduce, some, every"
```

---

## Reflection (2 min)

- `.reduce()` is the hardest array method. Can you explain what the accumulator is?
- When would you use `.some()` vs `.filter().length > 0`? (Both work. `.some()` is faster — it stops at the first match.)
- Rate your confidence 1-5: reduce [ ] some/every [ ] callbacks [ ] predicate functions [ ]

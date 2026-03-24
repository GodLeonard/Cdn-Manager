# Day 3 — 26 March 2026 (Wednesday)
## Week 1: JavaScript Core | Topic: Arrays + map/filter

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read these:**
- javascript.info → Chapter 5.2 "Arrays"
- javascript.info → Chapter 5.4 "Array methods" (focus on: map, filter, indexOf, find)
- javascript.info → Chapter 5.5 "Array methods" continued (forEach, some, every)

**Key concepts:**

### Arrays — ordered lists
```js
const urls = ["a.css", "b.js", "c.css"];
urls.length    // 3
urls[0]        // "a.css" (zero-indexed)
urls[2]        // "c.css"
```

### .map() — transform every item
Takes each item, runs a function on it, returns a NEW array of results.
```js
const cdns = [
  { id: 1, url: "https://cdn.com/a.css", type: "css" },
  { id: 2, url: "https://cdn.com/b.js", type: "js" },
  { id: 3, url: "https://cdn.com/c.css", type: "css" },
];

// Get just the URLs
const urls = cdns.map(cdn => cdn.url);
// ["https://cdn.com/a.css", "https://cdn.com/b.js", "https://cdn.com/c.css"]

// Get formatted labels
const labels = cdns.map(cdn => `[${cdn.type.toUpperCase()}] ${cdn.url}`);
// ["[CSS] https://cdn.com/a.css", "[JS] https://cdn.com/b.js", ...]
```

**This is the #1 method in React.** Every time you render a list, you use `.map()`.

### .filter() — keep items matching a condition
Returns a NEW array with only the items where the callback returns `true`.
```js
const cssOnly = cdns.filter(cdn => cdn.type === "css");
// [{ id: 1, ... }, { id: 3, ... }]

const activeOnes = cdns.filter(cdn => cdn.status !== "error");
```

### .find() — get the FIRST match
Like filter but returns a single item (or `undefined`).
```js
const target = cdns.find(cdn => cdn.id === 2);
// { id: 2, url: "https://cdn.com/b.js", type: "js" }
```

### Chaining — the real power
```js
// Get URLs of CSS-only CDNs
const cssUrls = cdns
  .filter(cdn => cdn.type === "css")
  .map(cdn => cdn.url);
// ["https://cdn.com/a.css", "https://cdn.com/c.css"]
```

### Original array is NEVER modified
`.map()`, `.filter()`, `.find()` all return NEW arrays/values. The original stays untouched. This is critical in React (immutability).

---

## Build (60 min)

### Task: Data manipulation with array methods

**Step 1:** In `lib/types.ts`, create an array of 6 CDN objects:

- [ ] Mix of `type: "css"` and `type: "js"`
- [ ] Mix of `projectId: 1` and `projectId: 2`
- [ ] Mix of `status: "active"` and `status: "error"`

**Step 2:** Solve each problem using array methods (NO for loops):

- [ ] Get all URLs → `.map()`
- [ ] Get only CSS CDNs → `.filter()`
- [ ] Get URLs of only active JS CDNs → chain `.filter().filter().map()`
- [ ] Find the CDN with id 4 → `.find()`
- [ ] Get CDN count per type → use `.filter()` twice, log the counts
- [ ] Create an array of formatted strings: `"[CSS] https://... (active)"` → `.map()` with template literal

**Step 3:** Write these utility functions:

- [ ] `getCDNsByType(cdns, type)` — returns filtered array
- [ ] `getCDNsByProject(cdns, projectId)` — returns filtered array
- [ ] `getURLs(cdns)` — returns array of just the URL strings
- [ ] `getCSSUrlsForProject(cdns, projectId)` — chain all three concepts together

**Step 4:** Test an edge case:

- [ ] What does `.filter()` return when nothing matches? (empty array `[]`)
- [ ] What does `.find()` return when nothing matches? (`undefined`)
- [ ] Try: `getCDNsByType(cdns, "font")` — what do you get?

---

## Checklist Before You Commit

- [ ] Wrote at least 6 different `.map()` or `.filter()` calls
- [ ] Chained at least 2 methods together
- [ ] Used `.find()` at least once
- [ ] Created utility functions that accept arrays and return arrays
- [ ] Tested edge cases (empty results)
- [ ] Used ZERO for/while loops — all array methods

---

## Commit

```bash
git add lib/types.ts
git commit -m "Day 3: array methods - map, filter, find, chaining"
```

---

## Reflection (2 min)

- Can you explain the difference between `.map()` and `.filter()` without looking?
- Can you chain them from memory?
- Rate your confidence 1-5: map [ ] filter [ ] find [ ] chaining [ ]

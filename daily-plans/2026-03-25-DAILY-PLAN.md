# Day 2 — 25 March 2026 (Tuesday)
## Week 1: JavaScript Core | Topic: Objects & Destructuring

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read these:**
- javascript.info → Chapter 5.1 "Objects"
- javascript.info → Chapter 5.10 "Destructuring assignment"

**Key concepts:**

### Objects — bags of named values
```js
const cdn = {
  id: 1,
  url: "https://cdn.example.com/styles.css",
  type: "css",
  projectId: 1,
};
```

### Accessing properties
```js
cdn.url              // dot notation (use this 99% of time)
cdn["url"]           // bracket notation (use when key is dynamic)

const key = "url";
cdn[key]             // same as cdn.url — useful when key is a variable
```

### Nested objects
```js
const project = {
  id: 1,
  name: "atlas",
  settings: {
    maxBundleSize: 500000,
    autoCheck: true,
  },
};
project.settings.maxBundleSize  // 500000
```

### Destructuring — pull values out of objects
```js
// Without destructuring
const name = project.name;
const id = project.id;

// With destructuring (same result, cleaner)
const { name, id } = project;

// Renaming while destructuring
const { name: projectName } = project;
// projectName === "atlas"

// Default values
const { description = "No description" } = project;
// description === "No description" (because project has no description)

// Nested destructuring
const { settings: { autoCheck } } = project;
// autoCheck === true
```

### Why does this matter?
Your `page.tsx` line 8 already uses destructuring:
```js
const { rows } = await query('SELECT * FROM cdns');
```
The `query()` function returns `{ rows, fields, rowCount, ... }`. You only need `rows`, so you pull it out directly.

---

## Build (60 min)

### Task: Rebuild your types.ts with proper objects and destructuring

**Step 1:** Open `lib/types.ts` from yesterday. Rewrite the objects with more realistic data:

- [ ] Create a `project` object with nested `settings` (maxBundleSize, healthCheckInterval)
- [ ] Create 3 CDN objects (mix of css and js types, different projects)
- [ ] Create a `bundle` object that references CDN ids

**Step 2:** Practice destructuring:

- [ ] Destructure `name` and `id` from your project
- [ ] Destructure with renaming: pull `url` as `cdnUrl` from a CDN object
- [ ] Destructure a nested property: get `maxBundleSize` from project.settings
- [ ] Destructure with a default value: get `description` with a fallback

**Step 3:** Write a function that takes a CDN object and returns a formatted string:

- [ ] `function describeCDN(cdn)` — takes the whole object
- [ ] `function describeCDN({ url, type, projectId })` — destructures in the parameter
- [ ] Both should return: `"CSS file at https://... (project 1)"`

**Step 4:** Write a function that takes a project and ALL cdns, then returns only the cdns for that project:

- [ ] `function getProjectCDNs(project, allCDNs)` — use `.filter()`
- [ ] Destructure the project parameter to get just `id`
- [ ] Console.log the result

### How to test:
```bash
npx tsx lib/types.ts
```

---

## Checklist Before You Commit

- [ ] Practiced at least 4 different destructuring patterns
- [ ] Wrote a function with destructured parameters
- [ ] Used `.filter()` to find CDNs by project
- [ ] Can explain what `const { rows } = await query(...)` does in your page.tsx
- [ ] Ran the file and verified outputs

---

## Commit

```bash
git add lib/types.ts
git commit -m "Day 2: practice objects and destructuring patterns"
```

---

## Reflection (2 min)

- Can you destructure without looking at examples? Try it.
- Rate your confidence 1-5: Objects [ ] Dot vs bracket [ ] Destructuring [ ] Nested destructuring [ ]

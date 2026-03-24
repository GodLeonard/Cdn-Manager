# Day 1 — 24 March 2026 (Monday)
## Week 1: JavaScript Core | Topic: Variables, Template Literals, Ternary

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read these:**
- javascript.info → Chapter 2.4 "Variables"
- javascript.info → Chapter 2.5 "Data types"

**Key concepts to understand:**

### const vs let
```js
const name = "atlas";    // cannot be reassigned — use this by default
let count = 0;           // CAN be reassigned
count = 5;               // works
name = "portal";         // ERROR — const can't change
```

**Rule: Always use `const`. Only use `let` when the value MUST change (counters, toggles).**

### Template Literals
```js
// Old way (ugly, error-prone)
const msg = "Project " + name + " has " + count + " CDNs";

// Template literal (clean, readable)
const msg = `Project ${name} has ${count} CDNs`;
```
The backtick `` ` `` is NOT a single quote `'`. It's the key to the left of `1` on your keyboard.
Anything inside `${}` is evaluated as JavaScript.

### Ternary Operator
```js
// if/else in one line
const status = isActive ? "Active" : "Inactive";

// same as:
let status;
if (isActive) {
  status = "Active";
} else {
  status = "Inactive";
}
```
You'll use ternaries constantly in React for conditional rendering.

### Primitive Data Types
```
string   → "hello", `world`
number   → 42, 3.14 (no separate int/float — it's all number)
boolean  → true, false
null     → explicitly "nothing"
undefined → declared but no value assigned
```

---

## Build (60 min)

### Task: Create `lib/types.ts` with CDN Manager data objects

**Step 1:** Create the file `lib/types.ts` in your project.

**Step 2:** Define these three objects using `const`:

- [ ] A **project** object with: `id`, `name`, `description`, `isActive`, `createdAt`
- [ ] A **cdn** object with: `id`, `projectId`, `url`, `type` (css/js), `status`
- [ ] A **bundle** object with: `id`, `projectId`, `name`, `hash`, `type`, `cdnIds` (array of numbers)

**Step 3:** For each object, create a formatted description using template literals:

- [ ] `console.log(`Project: ${...} — Status: ${...}`)` (use ternary for "Active"/"Inactive")
- [ ] `console.log(`CDN: ${...} (${...}) for project ${...}`)`
- [ ] `console.log(`Bundle "${...}" contains ${...} CDNs`)`

**Step 4:** Try these experiments:

- [ ] Try reassigning a `const` — see the error
- [ ] Try `typeof` on each variable: `console.log(typeof project.name)`
- [ ] Use a ternary to show different text based on `cdn.status`

### How to test it:
```bash
npx tsx lib/types.ts
```
This runs a TypeScript file directly. You should see your console.log outputs.

---

## Checklist Before You Commit

- [ ] `lib/types.ts` exists with 3 objects
- [ ] Used `const` for all variables
- [ ] Used template literals (backticks with `${}`)
- [ ] Used at least one ternary operator
- [ ] Ran the file and saw output in terminal
- [ ] Everything makes sense — no copy-paste you don't understand

---

## Commit

```bash
git add lib/types.ts
git commit -m "Day 1: add CDN manager data objects with template literals"
```

---

## Reflection (2 min)

- What felt new today?
- What was already familiar?
- Rate your confidence 1-5: Variables [ ] Template literals [ ] Ternary [ ]

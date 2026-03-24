# Day 8 — 31 March 2026 (Monday)
## Week 2: Async JavaScript | Topic: Promises — What and Why

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read these:**
- javascript.info → Chapter 11.1 "Introduction: callbacks"
- javascript.info → Chapter 11.2 "Promise"

**Key concepts:**

### The problem: things that take time
When you ask a database for data or fetch a URL, it doesn't happen instantly.
JavaScript doesn't stop and wait — it keeps running the next lines.

```js
console.log("1 - before fetch");
fetch("https://example.com");  // this takes time — JS doesn't wait
console.log("2 - after fetch"); // this runs IMMEDIATELY, before fetch finishes
```

### A Promise = "I'll give you the answer later"
```js
const promise = fetch("https://jsonplaceholder.typicode.com/posts/1");
// promise is NOT the data. It's a Promise OBJECT that will eventually contain the data.
```

A promise has 3 states:
- **pending** — still waiting
- **fulfilled** — got the result
- **rejected** — something went wrong

### .then() — "when you're done, do this"
```js
fetch("https://jsonplaceholder.typicode.com/posts/1")
  .then(response => response.json())    // when fetch completes → parse JSON
  .then(data => console.log(data))      // when parsing completes → log it
  .catch(error => console.log(error));  // if ANYTHING fails → handle error
```

### Chaining .then()
Each `.then()` returns a NEW promise. This lets you chain them:
```
fetch → (promise) → .then(parse) → (promise) → .then(use data) → (promise) → .catch(handle error)
```

---

## Build (60 min)

### Task: Fetch real data using Promises

**Step 1:** Create `lib/practice-async.ts`.

**Step 2:** Use `fetch` with `.then()`:

- [ ] Fetch `https://jsonplaceholder.typicode.com/posts/1` and log the title
- [ ] Fetch `https://jsonplaceholder.typicode.com/posts` and log how many posts there are
- [ ] Add `.catch()` to handle errors — try fetching an invalid URL to see it work

**Step 3:** Create a function using Promises:

- [ ] `function checkURL(url)` — fetches the URL, returns a promise that resolves to `{ url, status, ok }`
- [ ] Call it and use `.then()` to log the result

**Step 4:** Chain promises:

- [ ] Fetch a post → extract userId → fetch that user → log the user's name
- [ ] This requires chaining: `.then(post => fetch(userUrl)).then(res => res.json()).then(user => ...)`

**Step 5:** Understand promise states:

- [ ] Create a promise and log it immediately (you'll see `Promise { <pending> }`)
- [ ] Log it inside `.then()` (you'll see the resolved value)

### How to test:
```bash
npx tsx lib/practice-async.ts
```

---

## Checklist Before You Commit

- [ ] Used `fetch()` at least 3 times
- [ ] Used `.then()` chains (at least 2 chained)
- [ ] Used `.catch()` for error handling
- [ ] Can explain: "A promise is an object representing a future value"
- [ ] Understand the 3 promise states

---

## Commit

```bash
git add lib/practice-async.ts
git commit -m "Day 8: promises with fetch, then, catch"
```

---

## Reflection (2 min)

- Why can't you just do `const data = fetch(url)` and use data immediately?
- Rate your confidence 1-5: What a promise is [ ] .then() [ ] .catch() [ ] Chaining [ ]

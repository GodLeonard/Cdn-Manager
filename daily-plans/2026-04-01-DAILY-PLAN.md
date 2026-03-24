# Day 9 — 1 April 2026 (Tuesday)
## Week 2: Async JavaScript | Topic: async/await

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read this:**
- javascript.info → Chapter 11.8 "Async/await"

**Key concepts:**

### async/await = cleaner syntax for promises
Yesterday's `.then()` chains work but get messy. `async/await` reads like normal code:

```js
// With .then() (yesterday)
fetch(url)
  .then(res => res.json())
  .then(data => console.log(data))
  .catch(err => console.log(err));

// With async/await (today) — same result, much cleaner
async function getData(url) {
  try {
    const res = await fetch(url);
    const data = await res.json();
    console.log(data);
  } catch (err) {
    console.log(err);
  }
}
```

### Rules
1. `await` can ONLY be used inside an `async` function
2. `await` pauses THAT function until the promise resolves (does NOT block the whole program)
3. An `async` function always returns a Promise

### try/catch = the error handling for async/await
```js
async function safeFetch(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);  // 404, 500 etc.
    return await res.json();
  } catch (error) {
    console.error(`Failed to fetch ${url}:`, error.message);
    return null;  // return a fallback instead of crashing
  }
}
```

### This is EXACTLY how your page.tsx works
```js
export default async function Page() {            // async function
  const { rows } = await query('SELECT * FROM cdns'); // await the DB query
  // ...
}
```
Your page is an async Server Component. It `await`s the database query. Now you understand WHY.

---

## Build (60 min)

### Task: Rewrite everything with async/await + build CDN health checker

**Step 1:** Rewrite yesterday's fetch code using async/await:

- [ ] Convert all `.then()` chains to `async/await`
- [ ] Add `try/catch` to every async function

**Step 2:** Build `checkCDNHealth(url)`:

- [ ] Takes a URL string
- [ ] Records the start time: `const start = Date.now();`
- [ ] Fetches the URL
- [ ] Records end time: `const responseTime = Date.now() - start;`
- [ ] Returns: `{ url, statusCode: res.status, responseTime, isHealthy: res.ok }`
- [ ] Wrapped in try/catch — if fetch fails, return `{ url, statusCode: 0, responseTime: -1, isHealthy: false }`

**Step 3:** Test it with real URLs:

- [ ] `await checkCDNHealth("https://cdn.jsdelivr.net/npm/bootstrap@5/dist/css/bootstrap.min.css")`
- [ ] `await checkCDNHealth("https://this-does-not-exist.fake/nope.css")`
- [ ] Log both results

**Step 4:** Create a wrapper to run your async code:

```js
// At bottom of file — needed because top-level await requires module setup
async function main() {
  const result = await checkCDNHealth("https://cdn.jsdelivr.net/...");
  console.log(result);
}
main();
```

---

## Checklist Before You Commit

- [ ] All async code uses `async/await` (no `.then()`)
- [ ] Every `await` is inside a `try/catch`
- [ ] `checkCDNHealth()` works with both valid and invalid URLs
- [ ] Can explain: "async makes a function return a Promise, await pauses until it resolves"
- [ ] Understand how your `page.tsx` uses async/await

---

## Commit

```bash
git add lib/practice-async.ts
git commit -m "Day 9: async/await and CDN health checker function"
```

---

## Reflection (2 min)

- What happens if you forget `await` before a fetch? (You get a Promise object instead of the result.)
- What happens if you use `await` outside an `async` function? (Syntax error.)
- Rate your confidence 1-5: async keyword [ ] await keyword [ ] try/catch [ ]

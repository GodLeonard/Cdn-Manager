# Day 12 — 4 April 2026 (Friday)
## Week 2: Async JavaScript | Topic: Error Handling Patterns

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read this:**
- javascript.info → Chapter 10.1 "Error handling, try...catch"

**Key concepts:**

### try/catch/finally
```js
try {
  // code that might fail
  const data = JSON.parse(invalidString);
} catch (error) {
  // runs ONLY if try block threw an error
  console.error("Parse failed:", error.message);
} finally {
  // runs ALWAYS, whether try succeeded or failed
  console.log("Done attempting parse");
}
```

### Throwing your own errors
```js
function validateURL(url) {
  if (!url.startsWith("http")) {
    throw new Error(`Invalid URL: ${url}`);
  }
  return true;
}
```

### Error types
```js
new Error("generic error")
new TypeError("wrong type")
new RangeError("out of range")
```

### Async error handling = try/catch around await
```js
async function fetchCDN(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${url}`);
    }
    return await res.text();
  } catch (error) {
    // Catches BOTH: network failures AND our thrown error
    console.error(error.message);
    return null;
  }
}
```

### The pattern for your CDN manager
Don't just catch and log. Return structured error responses:
```js
// Good — caller knows what happened
return { success: false, error: "CDN returned 404", url };

// Bad — swallows the error silently
catch (e) {} // NEVER do this
```

---

## Build (60 min)

### Task: Add proper error handling to all your utility code

**Step 1:** Create `lib/errors.ts`:

- [ ] Define error messages as constants:
  - `INVALID_URL = "URL must start with http:// or https://"`
  - `CDN_NOT_FOUND = "CDN with given ID not found"`
  - `FETCH_FAILED = "Failed to fetch URL"`
  - `DB_ERROR = "Database operation failed"`

**Step 2:** Add validation to `lib/cdn-utils.ts`:

- [ ] `addCDN()` — throw if URL is invalid (doesn't start with http)
- [ ] `removeCDN()` — throw if CDN with that ID doesn't exist in the array
- [ ] `updateCDN()` — throw if CDN with that ID doesn't exist

**Step 3:** Update `lib/health-check.ts`:

- [ ] `checkCDNHealth()` — return a result object on success AND failure (never crash)
- [ ] `checkAllCDNs()` — catch errors per-URL, don't let one failure kill the batch
- [ ] Always return structured data: `{ success, data?, error? }`

**Step 4:** Test error paths:

- [ ] Call `addCDN(cdns, { url: "not-a-url" })` — should throw
- [ ] Wrap it in try/catch — catch the error, log it
- [ ] Call `checkCDNHealth("https://fake.invalid")` — should return failure object, NOT crash

---

## Checklist Before You Commit

- [ ] `lib/errors.ts` exists with error message constants
- [ ] Utility functions validate their inputs and throw meaningful errors
- [ ] Async functions never crash — they return error objects
- [ ] Tested both happy path and error path for each function
- [ ] No empty catch blocks anywhere

---

## Commit

```bash
git add lib/errors.ts lib/cdn-utils.ts lib/health-check.ts
git commit -m "Day 12: structured error handling across all utility modules"
```

---

## Reflection (2 min)

- What's the difference between catching an error and ignoring it? (Catching = handling gracefully. Ignoring = hiding bugs.)
- Rate your confidence 1-5: try/catch [ ] throw [ ] async error handling [ ] structured errors [ ]

# Day 24 — 16 April 2026 (Wednesday)
## Week 4: JS/TS Mastery | Topic: JSON and Serialization

---

### Status: [ ] Not Started | [ ] In Progress | [ ] Completed

---

## Learn (30 min)

**Read:** javascript.info → Chapter 5.12 "JSON methods, toJSON"

**Key concepts:**
```ts
JSON.stringify(obj)    // object → JSON string (for sending/storing)
JSON.parse(str)        // JSON string → object (for reading)
```

This matters because: HTTP requests/responses and database JSONB columns use JSON.

---

## Build (60 min)

### Task: Import/Export system for CDN projects

Create `lib/import-export.ts`:

- [ ] `exportProject(project: Project, cdns: CDN[], bundles: Bundle[]): string` — returns a JSON string with all project data
- [ ] `importProject(json: string): { project: Project; cdns: CDN[]; bundles: Bundle[] }` — parses JSON back, validates the shape
- [ ] `validateImportData(data: unknown): boolean` — checks that parsed JSON has the right structure (type guards)
- [ ] Handle errors: what if the JSON is malformed? What if required fields are missing?

This teaches you to handle data that crosses system boundaries — exactly what happens with APIs.

---

## Commit

```bash
git add lib/import-export.ts
git commit -m "Day 24: JSON import/export for project data"
```

# Content Directory Agent Guide

- Never invent unverified customer metrics, revenue, headcount, institutional partnerships, or screenshots of unbuilt features.
- Always scaffold new drafts using `pnpm content:new-article`, `pnpm content:new-release`, `pnpm content:new-product`, or `pnpm content:new-experiment`.
- New content MUST remain `status: "draft"` until a human approves publication.
- After editing any file under `content/`, run:
  ```bash
  pnpm content:validate && pnpm content:build && pnpm content:audit
  ```

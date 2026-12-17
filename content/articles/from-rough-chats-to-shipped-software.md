---
id: "from-rough-chats-to-shipped-software"
slug: "from-rough-chats-to-shipped-software"
title: "From Rough Chats to Shipped Software: How We Work With AI Without Losing Taste"
subtitle: "Why we separate messy thinking in chat from structured execution with coding agents—and the lightweight stack that keeps a one-person studio moving cleanly."
summary: "A plain-English look at how M.F. Miller Supply Co. uses conversational chatbots to shape rough ideas, turns them into crisp handoff briefs for coding agents, and relies on simple guardrails and a compact stack to keep software feeling authored."
status: "published"
category: "intelligence"
tags:
  - "ai"
  - "workflow"
  - "studio"
  - "craft"
  - "independence"
author: "Matt Miller"
publishedAt: "2026-12-17"
updatedAt: "2026-12-17"
revisionNote: "Added details on our hosted preferences.txt, machine-readable site capabilities, and Linear triage loops."
relatedProducts:
  - "homeberry"
  - "dispersion"
  - "sentinel"
relatedOpenWorks: []
relatedExperiments: []
featured: false
---

## The Trap of Asking an Agent to Think and Build at the Same Time

Most frustration with AI coding tools starts in the exact same place. You open a coding agent, type a loose two-sentence wish, let it run for five minutes, and come back to something that technically works yet feels bloated, generic, or subtly off-mark.

That failure is rarely about how smart the model is. It happens because **figuring out what you actually want to build** and **building it cleanly** are two completely different kinds of work. When you collapse them into one step, the agent starts inventing product decisions on the fly while writing code—filling every gap in your thinking with average internet defaults.

At M.F. Miller Supply Co., we split those two jobs cleanly apart. Ideas start as messy, unhurried conversations with regular chatbots. Only after an idea has been argued down to its essentials does it turn into a tight, written brief handed off to a coding agent.

```text
Rough idea -> Chat exploration -> Distilled prompt -> Coding agent + Studio guardrails -> Human review & ship
```

## Phase One: Thinking Out Loud With Chatbots

Every new feature, design change, or studio tool begins in a plain chat window—nowhere near a codebase.

The value of a conversational chatbot at this stage is not that it hands down finished genius. It is that it gives a solo founder a tireless sparring partner with zero ego. You can bring a half-baked hunch at seven in the morning and poke at it from six angles before a single file exists:

- **Challenge the premise:** Does this feature actually solve a daily annoyance, or am I just inventing complexity because it sounds clever?
- **Compare shapes:** What would the simplest version of this look like? What breaks if someone uses it on a phone with one thumb, or on a plane with no signal?
- **Cut scope early:** Half the value of a good brainstorming chat is discovering the three parts you do *not* need to build.

Throwing away a bad idea in chat costs thirty seconds. Throwing away a bad idea after an agent has touched forty files costs an afternoon. Keeping thinking cheap and fluid is what lets a small studio stay picky.

## Phase Two: Turning Messy Chats Into Crisp Handoff Prompts

Once an idea survives back-and-forth scrutiny, the most important step in our whole workflow takes about two minutes: **compressing the conversation into a clear handoff prompt.**

Never paste a sprawling, contradictory chat transcript straight into a coding agent and hope it guesses which turn you settled on. Instead, we ask the chatbot—or write directly—to distill the final decision into a tight brief covering four things:

1. **The concrete goal:** What specific problem is being solved and who feels the improvement.
2. **Explicit boundaries:** What is *out of scope* so the agent does not wander off rewriting unrelated parts of the app.
3. **The non-negotiables:** Constraints that cannot bend—offline behavior, mobile ergonomics, privacy rules, or keeping copy plain and factual.
4. **What "done" looks like:** How the change should look, behave, and be verified before the agent hands it back.

The difference is immediate. A vague wish produces a noisy guess. A crisp brief turns a coding agent into a focused craftsperson working inside clear walls.

## Phase Three: Guardrails That Preserve Taste

Even with great prompts, nobody wants to repeat their brand rules, layout standards, and safety habits every single morning. Taste disappears quickly when you rely on memory alone.

To keep everything feeling like it came from the same workshop—even when multiple agents are working across different projects in parallel—we encode our standards once in four lightweight layers:

- **Hosted studio preferences (`preferences.txt` and `brand.txt`):** We publish our standing engineering rules, visual design tokens, accessibility bar, zero-tracker policy, and plain-spoken editorial voice as simple plain-text files directly on our own domain (kept unlisted from search engines, written to be read by humans and AI tools alike). Instead of pasting paragraphs of instructions into every new chat or repository, any chatbot or coding agent can fetch the exact same source of truth in one step.
- **Machine-readable capabilities and clean text views:** Rather than making AI tools guess how our site works by scraping messy webpage markup, we publish a structured list of what the site can do (`/data/capabilities.json`), plain-text studio compendiums (`/llms.txt` and `/llms-full.txt`), and clean Markdown versions of every page. Chatbots can read our context accurately in seconds, and coding agents know what already exists before writing anything new.
- **Reusable skills:** Focused playbooks for recurring work—applying the studio visual system, configuring cloud infrastructure, or drafting a Field Note in this exact voice. When a new task fits a skill, the agent loads the exact recipe instead of improvising.
- **Automated checks and a human finish line:** Agents have wide room to edit, run tests, take desktop and mobile screenshots, and verify their own output locally. What stays firmly human is taste, editorial judgment, and pressing the button to publish, deploy, or ship to real people.

## Phase Four: Linear and Tight Triage Loops

Running multiple coding agents across several products creates a quiet risk: work moves so fast that half-finished threads, stray bugs, and stale ideas pile up in chat windows where nobody can see the whole board.

To keep momentum honest, **Linear serves as our single source of record** across the entire studio, paired with short, regular triage loops:

- **One visible queue:** Ideas that survive a chat session get captured in Linear with clear scope and priority before execution starts—never buried inside an old transcript.
- **No silent scope creep:** When an agent spots an unrelated bug or follow-up cleanup mid-task, it logs a clean follow-up issue in Linear instead of drifting off course, then finishes the job it was handed.
- **Factual closure and routine pruning:** Completed work is closed with a brief, factual record of what actually changed and how it was verified. Just as important, regular triage passes aggressively cut or archive work that no longer earns its keep, keeping the board small enough to hold in your head.

## The Studio Stack, at 30,000 Feet

We keep our technology choices intentionally compact and boring. A sprawling stack full of fragile glue services confuses humans and AI agents alike; a small, legible set of tools lets both move quickly with fewer surprises.

| Layer | What We Use | Why It Fits a Small Studio |
| :--- | :--- | :--- |
| **Thinking & Shaping** | Conversational chatbots | Fast back-and-forth to stress-test ideas, cut scope, and draft clear briefs before touching code |
| **Execution** | Coding agents + `preferences.txt`, capabilities & skills | Parallel building, refactoring, and automated verification grounded in one canonical set of rules and manifests |
| **Planning & Triage** | Linear + GitHub | Single source of record for issues, triage loops, history, reviews, and releases |
| **Core Products** | Native Apple platforms + Rust | Fast, reliable software that runs directly on the user's own device without mandatory servers |
| **Web & Operations** | Static sites + Cloudflare | Fast pages, tiny edge workers, and lightweight databases with almost zero overhead to babysit |
| **Writing & Knowledge** | Plain Markdown in Git | Articles, documentation, and our internal company handbook stay readable, portable, and versioned forever |

Notice what is missing from that table: heavy enterprise portals, ad trackers, bloated middleware, and a dozen overlapping SaaS subscriptions. Every piece does one clear job, and most of it can be understood from plain text files.

## Leverage Still Needs an Owner

AI tools do not create taste, restraint, or care on their own. They amplify whatever clarity—or confusion—you bring into the room. If your thinking is rushed, agents will happily help you ship the wrong thing ten times faster.

When you slow down long enough to argue an idea through in chat, sharpen it into a clean brief, back it with honest guardrails, and review the finished piece with your own eyes, the math changes completely. One accountable person in the Lehigh Valley can quietly build, document, and maintain a whole catalog of enduring software—without losing the feeling that a human actually cared about how it turned out.

You can read the rules that guide these decisions on our [Operating Principles](/principles) page, learn why we started the studio in [Software for the Things That Matter](/field-notes/software-for-the-things-that-matter), or browse what this workflow is currently producing under [Products](/products).

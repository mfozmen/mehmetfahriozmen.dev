# Lab Day — Technical Writing Skill

## Description
Use this skill when creating, editing, or publishing Lab Day posts. Lab Day is the technical writing section of mehmetfahriozmen.dev — practical, hands-on, tutorial-style content aimed at developers. It is separate from Field Notes (essay/observation style posts under /writing).

Trigger: any task involving /lab route, Lab Day content, technical blog posts, content/lab/ directory.

## What Lab Day Is
- Practical technical guides — "here's how to do X, step by step"
- Teaching tone: clear, direct, no fluff. The author knows the topic and is sharing what they learned.
- Audience: developers who want to learn something specific. They searched for it or clicked a link. Respect their time.
- Think: senior engineer explaining something to a mid-level colleague at a whiteboard

## What Lab Day Is NOT
- Not an essay or opinion piece (that's Field Notes under /writing)
- Not documentation or a dry spec
- Not a beginner tutorial that over-explains fundamentals
- Not a tool walkthrough. Teach the concept first, by hand if possible, and bring the tool in as the example. Link to the tool's own docs for installation and config
- Not AI-generated slop — the writing is authentic, from real experience

## Content Structure

### Frontmatter (MDX)
```yaml
---
title: "Lab Day: [Descriptive Title]"
description: "[100–160 chars, SEO-friendly description of what the reader will learn]"
date: "YYYY-MM-DD"
slug: "[kebab-case-descriptive-no-stop-words]"
coverImage: "/lab/lab-day-cover.webp"
tags: ["tag1", "tag2"]
---
```

Rules:
- Title MUST start with "Lab Day: " prefix
- Title (after prefix) under 60 characters
- **Title must pull the reader in: short, simple, and about what the post answers.** A plain question or claim beats a list of keywords. Put the search terms the title leaves out (tool names, the technique) in the description and tags. Good: "Who Tests Your AI's Tests?", "Building Skills for AI Coding Agents". Bad: "Mutation Testing AI-Written Tests with Stryker" (keyword list), "Teach Your AI How You Work" (says nothing about the topic).
- description 100–160 characters (hard gate, `__tests__/lab.test.ts`)
- **slug follows the title**, minus the prefix and filler words. When the title changes before publishing, rename the slug, the MDX file and `public/lab/[slug]/` with it ("Who Tests Your AI's Tests?" → `who-tests-your-ai-tests`). Never change a published slug
- date in YYYY-MM-DD format
- coverImage is always exactly `"/lab/lab-day-cover.webp"` — this is a fixed value, never changes between posts
- tags: relevant technical keywords, lowercase

### Post Structure
1. **Say what the post is about in the first sentence or two, and why you're writing it.** Never open with a staged moment: three clipped sentences that set a scene, a one-line twist, then a rhetorical question ("We removed an error class. Nothing used it, so it went. The tests were green."). It is the most recognizable AI opening there is. A real anecdote goes inside a paragraph, told in normal connected sentences. None of the nine pre-2022 engineering posts we compared (Fowler, Dan Luu, Julia Evans, Joel Spolsky, Uncle Bob, antirez…) opened with a scene. Before drafting, follow "The First Paragraph" in the blog-writer skill, including reading a few human-written posts on the subject
2. **Then lay out the problem.** Why does this matter? What's broken or missing? The reader should recognize their own pain in the first few paragraphs.
3. **Explain the context.** What does the reader need to understand before the solution makes sense? Keep this tight — only what's necessary.
4. **Build the solution step by step.** Walk through it. Show code. Explain decisions. Don't skip steps — if you thought about it, the reader needs to think about it too.
5. **Show before/after or input/output.** Make the impact concrete. What did it look like without this? What does it look like now?
6. **Close with practical takeaways.** Short. What should the reader do next? No inspirational fluff.

### Tone
- Direct, clear, no filler
- Second person ("you") when addressing the reader
- OK to be opinionated — "this is how I do it and why" is more useful than "there are many approaches"
- Deadpan humor is welcome but never forced — if it doesn't come naturally, skip it
- Never: "In this article, we will explore..." / "Let's dive in!" / "Without further ado"
- Never use "journey" or "game-changer" or "dive deep"
- Plain sentences over constructed ones. If a sentence has to be re-read to be parsed, split it. Plain does not mean clipped: join related facts with because, but, so and which, the way people explain things, and don't end paragraphs on a punchline. Concrete nouns over abstractions — the same bar as Field Notes (see the blog-writer skill, "Sentence Mechanics").

### Unslop Pass
After every draft or edit, and before publishing, run the `unslop` skill in report-only mode on the post body (`/unslop cleanup --report <file>`). Same rules as the blog-writer skill's "Unslop pass":
- Prose only — skip frontmatter, code blocks, `TicketBlock` contents and image markup
- The Lab Day tone above wins over unslop presets; drop suggestions that contradict it
- Quote each flag with a proposed fix; don't apply fixes without the author's go-ahead (`/unslop rewrite` only on request)
- A clean scan proves little: it passed an opening the author rejected on sight. Read the draft yourself for staged scenes, runs of clipped sentences and punchline paragraph endings
- If the unslop skill is not installed, say so and continue

### Section Headings
- Use `##` (h2) for section titles — they render as mono uppercase with terminal prompt icon
- **Keep headings under 30 characters when possible.** Mono uppercase headings wrap awkwardly on mobile (390px) when they're long. Short and punchy is better. Good: "Your First Skill". Bad: "Writing Your First Skill: Commit Messages".
- Heading hierarchy: h1 (auto-generated title) → h2 (sections) → h3 (rare)

### Examples and Context
- **Assume the reader has zero context.** Examples must be clear, complete, and self-explanatory — they should show enough surrounding context that a reader encountering the topic for the first time can understand what the example demonstrates.
- **Avoid abstract or floating examples.** A two-line snippet without surrounding structure leaves the reader guessing where it lives, what file it belongs to, or what it's part of. When showing how something looks inside a file (a config, a skill, a markdown document), show the realistic file structure around it — headings, sections, the parent context — so the reader sees the example in its natural habitat.
- **Prefer fuller examples over minimal ones when the minimal version requires the reader to already know the answer.** Brevity is valuable, but clarity wins when they conflict. Write examples for a developer encountering this topic for the first time, not for someone who already shares your mental model.

### Code Blocks
- **Short examples must be inline.** When a code example is a single line or short phrase (a commit message, a URL, a single command), use inline code with backticks within prose. Fenced code blocks are for multi-line code where the visual separation adds value. Wrong: putting `feat: add login` inside a three-backtick code fence. Right: "The agent might produce `feat: add login`" inline in the sentence.
- **Every fenced code block must have a language identifier.** Use `text` for non-code content (plain output, ASCII, generic formatting). Never leave a fence unlabeled — it creates visual inconsistency with labeled blocks.
- Code examples must be complete enough to understand — no "..." handwaving in critical parts
- If a code block is long, break it into pieces with explanation between each piece
- **Run every example before publishing it.** Build it in the scratchpad, run it, and paste the real output; trim it if needed and say so. Check the claims about a tool's output too (a second run with another option showed that Stryker's `~` tests were not useless)
- Comment sparingly inside code — explain in prose above or below

**Code block features available:**
- **Language label + copy button** — automatic for all fenced code blocks
- **Filename header** — ` ```ts title="src/lib/auth.ts" ` adds a filename bar above the block
- **Line highlighting** — ` ```ts {4-6} ` highlights specific lines with amber tint
- **Line numbers** — ` ```ts showLineNumbers ` enables line numbers
- **Diff highlighting** — prefix lines with `+` or `-` for before/after examples
- **Collapse for long blocks** — blocks > 400px auto-collapse with "Show more" button. Override with `expandable={false}` or `maxHeight={600}` in the fence meta. If the line that makes the point would land under the fold, first try splitting the block with prose between the pieces
- **Markdown examples must always use `<MarkdownDemo>`.** When showing markdown content as an example, always wrap it with `<MarkdownDemo>` for the source/rendered toggle — never use a plain ` ```markdown ` code block. The rendered view shows readers what the content actually looks like as a document, not just raw syntax, and using one consistent component for all markdown examples avoids visual mismatch within a post:
  ```
  <MarkdownDemo>
  ` ` `markdown
  # Example Skill
  ## Description
  ...
  ` ` `
  </MarkdownDemo>
  ```

### TicketBlock — backlog artifacts

`<TicketBlock>` renders an artifact lifted out of a ticket: acceptance criteria, test cases, a task list, a `Done when` line. It is the third block type on the site, and the three do not overlap:

| Block | Use for | Reads as |
|---|---|---|
| Code block (``` ```) | Code, config, terminal output — anything a reader would run | Executable |
| `MdxBlockquote` (`>`) | A pause in the prose: an overheard line, a story sentence, an epigraph | Atmosphere |
| `TicketBlock` | Something a reader could paste into their own backlog | Artifact |

Choosing wrong is the common mistake: acceptance criteria in a code block claim to be runnable, and in a blockquote they claim to be a pause. They are neither.

Authoring is a plain markdown list as children — blank lines around the list are required, and props other than `label` are not supported (MDX does not pass array props):

```mdx
<TicketBlock label="Acceptance criteria">

- The export covers the selected date range and nothing outside it.
- A range with no tickets still produces a file, headers only.

</TicketBlock>
```

`label` is sentence case, short, and names the artifact ("Acceptance criteria", "Test cases", "The same case, in given / when / then"). Component lives at `components/writing/TicketBlock.tsx` and is registered for both `/writing` and `/lab`.

### Visual Content
- No Field Notes-style illustrations or cartoons inside Lab Day posts
- Screenshots when they genuinely help (UI output, terminal output, before/after)
- **Diagrams for dense conceptual sections** — when prose explains a mechanism, process, or abstract relationship, a diagram can break up text and strengthen comprehension. Not every section needs one, but dense explanatory sections benefit from a visual anchor.
- **Diagram production is owned by the `lab-day` agent** (`.claude/agents/lab-day.md`, Part 2) — it defines the visual style (deep navy, cool blue, off-white, grain), authors SVG, renders WebP to `public/lab/[slug]/` via `.claude/skills/lab-day/render.mjs`, and embeds the image with proper alt text. Don't hand-craft diagram styling in the main conversation.
- **Diagram captions stay baked into the image** — unlike Field Notes (which use separate figcaptions), Lab Day diagrams embed labels inside the visual because the label is part of the diagram's argument. Don't duplicate baked-in captions as visible text.
- **For technical diagrams** (flowcharts, state machines, architecture diagrams), alt text should describe what the diagram represents and list the key labels/nodes visible in it. Screen readers cannot read text inside images. For decorative or atmospheric images, follow Field Notes convention: short editorial caption.
- **Diagrams are supporting visuals, not hero images** — they stay within the text column (no breakout via negative margins). Standard max-width, `my-8` vertical spacing, amber border treatment.
- Per-post images (diagrams, screenshots) go in `public/lab/[slug]/` directory
- Shared cover stays at `public/lab/lab-day-cover.webp` — never per-post
- Screenshots: optimize with Squoosh, WebP quality 80, typically 1200px wide. Diagrams: the agent's pipeline handles format and size.

## File Locations
- Posts: content/lab/[slug].mdx
- Images: public/lab/[slug]/
- Shared cover: public/lab/lab-day-cover.webp

## Cover Image
All Lab Day posts share a single cover image at a fixed path:

**Path:** `public/lab/lab-day-cover.webp`
**Frontmatter value:** `coverImage: "/lab/lab-day-cover.webp"`

This path is hardcoded. Every Lab Day post uses this exact value in its frontmatter — no per-post cover images. Before publishing any Lab Day post, verify that `public/lab/lab-day-cover.webp` exists. If the file is missing, do not publish — report it and stop.

- OG image variant (shared series cover) at `public/lab/lab-day-og.webp`
  (1200x630) — mirrors the shared cover model. Per-post override optionally
  at `public/lab/[slug]/og.webp` if a specific post needs a unique OG image.
  Produce it with `node .claude/skills/blog-writer/optimize.mjs <in> <out.webp> 1200 630` (cover-crop); the manual Photopea workflow is retired.

Visual direction for the cover (generated via ChatGPT, not by Claude Code):
- Style: same as site illustrations (deep navy, amber, off-white, grain texture)
- Scene: astronaut working in a lab/workshop setting — focused, hands-on, calm
- NOT the Field Notes style (deadpan disaster humor). Lab Day astronaut is working, not surviving.

## SEO
- Title tag: "Lab Day: [Title] | Mehmet Fahri Özmen"
- Meta description: use frontmatter description
- URL structure: /lab/[slug]
- Slug: kebab-case, descriptive, no stop words

## Relationship with Field Notes
- Field Notes (/writing): essays, observations, reflections — "here's what I think"
- Lab Day (/lab): technical guides, tutorials, walkthroughs — "here's how to do it"
- Cross-linking is encouraged when natural: an essay can link to a Lab Day post for technical depth, a Lab Day post can reference an essay for broader context
- They share the same site design language but are separate sections with separate navigation

## Title Display Rules
- Frontmatter `title` always includes the "Lab Day: " prefix (e.g., `"Lab Day: Teach Your AI How You Work"`)
- **Post detail page** (`/lab/[slug]`): show full title with prefix — helps with SEO and context for direct landings from Google/social
- **Lab list page** (`/lab`): strip the "Lab Day: " prefix from card titles — it's redundant since the reader is already on the Lab page
- **Meta tags** (OG, Twitter): always use the full title with prefix

## Constraints
- Never publish a Lab Day post without code examples — if there's no code, it's an essay, not a Lab Day post
- Never publish a Lab Day post if `public/lab/lab-day-cover.webp` does not exist — stop and report
- coverImage frontmatter value is always exactly `"/lab/lab-day-cover.webp"` — never change it, never use a different image
- Never start the title without the "Lab Day: " prefix
- Never use numbered series like "#1, #2" — each post stands alone

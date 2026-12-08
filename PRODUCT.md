# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router, TypeScript) with Supabase (Postgres database, Auth, Storage). The database design lives in `supabase/migrations/`. Current designs live as mockups on a Claude design canvas and in `docs/mockups/`.

## Users

- **Primary askers:** disabled people, older adults and people who aren't confident with technology, who hit a problem with their own phone, computer, app or assistive tech and need help fixing it.
- They describe the symptom in their own words ("my screen reader skips half this page", "the banking app ignores my font size"), not the technical cause. They should never have to diagnose the problem before they're allowed to ask.
- **Answerers:** other users who have already fixed the same problem. The wireframe also shows "Lived experience" and "Supporter" roles; supporters include people asking on behalf of someone else (e.g. a parent asking for their son).

## Product Purpose

**Common Ground** is a community help forum where people get working fixes for everyday tech and accessibility problems from peers who've been through the same thing. Success means askers get a fix they can actually follow, and those fixes stay findable for the next person with the same problem.

The project is intended to launch for real, not only as a course prototype. It started as a group project in the UCL MSc Disability, Design and Innovation module Future Global Technologies for Disability & Development.

## Positioning

Peer-to-peer repair, the "repair café" model applied to tech. The translating from a symptom to a fix is done by people who've already fixed the same thing (the team's "guy with the welder" analogy), not by official support desks, and askers don't have to use technical language first.

## Operating Context

- People arrive with a specific problem on a specific device (e.g. Android 15 on a Galaxy A54), often frustrated, sometimes after official channels have failed them.
- Posts are tagged by device and system, topic (reading text, typing, calls, banking, etc.) and who it helps (dyslexia, low vision, Deaf or hard of hearing, limited hand movement, new to tech).
- Users browse and filter a Discover feed, ask a question, upvote and save posts, and mark threads open or solved. Strong answers can become guides.

## Capabilities and Constraints

- Navigation shown in the wireframe: Home, Discover, Groups, Guides, Insights, Help, Ask a question, Sign in.
- Discover feed: filters (find a tag, device and system, topics, who it helps, status, hide posts about a tag), sort by most upvoted, open/solved status, pagination.
- **Open decisions:**
  - Whether answerers are credited or paid, and how. The WK8 reflection raised the concern that the forum could turn into unpaid labour by disabled people; the user hasn't committed to a model yet.
  - Moderation model.
  - The final stack beyond "thinking of Next.js".

## Brand Commitments

- Ask in your own words: posting never requires jargon or self-diagnosis.
- Open and free: fixes and guides are shared openly as a free toolkit.

## Evidence on Hand

- None yet: no real users, posts, testimonials, usage figures or partners. Sample posts in the mockups are illustrative. Future work must not present invented posts, members, stats or quotes as real.

## Product Principles

1. Ask the way you'd say it out loud. The product does the translating, not the asker.
2. People who've fixed it are the experts. Lived experience is the main source of answers.
3. A fix should outlive its thread: solved answers stay findable and reusable for the next person.
4. Accessible by default, not as a mode. The people with the most barriers are the core users, not an edge case.
5. Open over owned: the knowledge belongs to the community and stays free to use.

## Accessibility & Inclusion

- WCAG 2.2 AA is the minimum for everything.
- Dyslexia-friendly reading: off-white rather than pure white backgrounds, plain sans-serif type, no italics for body text, generous line and paragraph spacing, and text users can resize without breaking the layout.
- Core users include people with low vision, limited hand movement, and Deaf or hard-of-hearing users, plus older adults and people new to technology. That means large, well-spaced targets, visible focus, no colour-only signals, plain language, and nothing that depends on fine motor control or speed.

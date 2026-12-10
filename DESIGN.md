---
name: "Common Ground"
description: "A peer-help forum for fixing everyday tech, with a repair café feel"
colors:
  ink: "#231815"              # Java Brown: all body text and headings
  soil: "#4A2E27"             # Potting Soil: meta text, quiet buttons, logo, header button
  sceptre: "#4D0E12"          # Sceptre Red: the one primary action, checked controls, current tab
  cerulean: "#A5BCD6"         # Cerulean Blue: matched tags, guide badge, awning stripe A
  cerulean-deep: "#97AEC9"    # awning stripe B
  cerulean-mist: "#E1E9F3"    # the chosen fix, success notes, role badges
  wood: "#F5EFC6"             # Transparent Yellow: badges, pressed states, highlight flash
  wood-soft: "#FAF4DC"        # panels, empty states, hover tint, sheets
  page: "#F8F6EF"             # page background (never pure white)
  card: "#FFFEFA"             # inputs, dialogs, set cards
  hairline: "#E6E0CE"         # dividers between rows and threads
  control: "#4A2E27"          # input and secondary-button borders
  on-dark: "#FFFFFF"
typography:
  display:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  post-title:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.25
  section:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.3
  title:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.45
  body:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  meta:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  none: "0px"
  sm: "4px"
  full: "9999px"   # avatars only
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
motion:
  fast: "150ms ease-out"        # hover, pressed, colour changes
  expand: "180ms cubic-bezier(0.2, 0.8, 0.2, 1)"  # open/close, arriving items
components:
  button-primary:
    backgroundColor: "{colors.sceptre}"
    textColor: "{colors.on-dark}"
    rounded: "{rounded.sm}"
    padding: "8px 24px"
    minHeight: "44px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    border: "1px {colors.control}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    minHeight: "44px"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.soil}"
    hoverBackground: "{colors.wood-soft}"
    rounded: "{rounded.sm}"
    padding: "0 8px"
    height: "32px (44px hit area)"
  button-header:
    backgroundColor: "{colors.soil}"
    textColor: "{colors.wood}"
    rounded: "{rounded.sm}"
    padding: "8px 24px"
  vote:
    textColor: "{colors.soil}"
    border: "inset 1px {colors.hairline}"
    activeTint: "10% {colors.sceptre}"
    rounded: "{rounded.sm}"
    height: "32px (44px hit area)"
  tag-matched:
    backgroundColor: "{colors.cerulean}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  tag-plain:
    backgroundColor: "{colors.wood-soft}"
    textColor: "{colors.ink}"
    border: "inset 1px {colors.hairline}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-solved:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-dark}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-open:
    backgroundColor: "{colors.wood}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  row:
    backgroundColor: "transparent"
    hoverBackground: "{colors.wood-soft}"
    divider: "1px {colors.hairline}"
    padding: "16px 8px (16px on desktop)"
  panel:
    backgroundColor: "{colors.wood-soft}"
    rounded: "{rounded.sm}"
    padding: "24px"
  fix-pinned:
    backgroundColor: "{colors.cerulean-mist}"
    rounded: "{rounded.sm}"
    padding: "16px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    border: "1px {colors.control}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-dark}"
    rounded: "{rounded.sm}"
    shadow: "0 8px 24px rgb(35 24 21 / 0.28)"
---

# Design System: Common Ground

## Overview

A repair café, not a help desk. The site should feel like walking into a community workshop on a Saturday: a striped awning over the door, a pinboard of handwritten questions, tea-coloured paper, people in aprons who've fixed this exact thing before. Warm and unhurried, but tidy and trustworthy. It is never cute, and never corporate.

The look is **calm and printed**: soft 4px corners, solid fills, no gradients, and almost no shadows. Things are grouped by **space, hairline dividers and two warm tints**, not by boxes. Colour comes from the Pantone palette (Java Brown, Potting Soil, Sceptre Red, Cerulean, Transparent Yellow). The one decorative flourish is the **awning header**: cerulean fabric panels with a scalloped edge.

Hierarchy comes from contrast between weights and colours: titles are bold, names semibold, and meta (times, counts) regular in Potting Soil. Each area has **one** loud action; everything else is quiet.

Readability beats everything. Many users have dyslexia, low vision, limited hand movement, or are new to tech. Every decision below is checked against WCAG 2.2 AA and the British Dyslexia Association style guide.

## Colors

### Primary
- **Sceptre Red `#4D0E12`**: the colour of doing things. The one primary button in an area ("Share a fix", "Post reply", "Show 24 posts"), checked controls, the current-tab underline, a vote you have given, and links inside sentences. White text on it is about 13:1.

### Secondary
- **Potting Soil `#4A2E27`**: brand brown. Logo mark, the header "Ask a question" button (with Transparent Yellow text), secondary text, counts and meta lines (about 12:1 on the page).
- **Cerulean `#A5BCD6`**: tags that match your filters, active filter chips, and the awning. Always with Java Brown text (about 9:1). Never used for text itself.

### Neutral
- **Java Brown `#231815`**: all headings and body text (about 16:1 on the page).
- **Page `#F8F6EF`**, **Card `#FFFEFA`**, **Hairline `#E6E0CE`**: warm off-whites. Pure white `#FFFFFF` is never a page or card background.
- **Transparent Yellow `#F5EFC6`** and **Wood-soft `#FAF4DC`**: the tints that group things instead of borders: the filter panel, empty states, notes, the screenshot frame, row hover, quiet-button hover, skeletons.
- **Cerulean mist `#E1E9F3`**: "this is the answer / this worked": the chosen fix, success notes, role badges, the picked reply type.

### Named Rules
- **Red means act.** Sceptre Red appears only on things you can click to do something. Never use it for decoration or for errors-as-decoration.
- **Blue means matched.** A cerulean tag means "this matches what you filtered for". Unmatched tags are outlined.
- **Colour is never alone.** Every state that colour shows also has a word or icon: "✓ Solved", "Open", "Selected", "3 new".

## Typography

One family: **Atkinson Hyperlegible Next** (Google Fonts), designed by the Braille Institute so similar letters (I l 1, O 0) stay distinct. No italics for body text and no all-caps.

### Hierarchy
| Role | Size / line height | Weight | Colour | Used for |
|---|---|---|---|---|
| Display | 36 / 1.15 | 700 | Java | Page titles: "Discover", "Groups" |
| Post title | 28 / 1.25 | 700 | Java | A post's own title (balanced wrapping) |
| Section | 24 / 1.3 | 700 | Java | "3 replies", "How it works", "About you" |
| Rail heading | 18 / 1.45 | 700 | Java | Side-column headings: "Your groups", "Your interests" |
| Title | 18 / 1.45 | 600 | Java | Row titles in lists |
| Body | 16 / 1.6 | 400 | Java | Everything people read in sentences |
| Meta | 14 / 1.45 | 400 | Soil | Times, counts, "6 views", tab descriptions |
| Label | 14 / 1.4 | 600 | Java or Soil | Badges, tags, quiet buttons, filter group names |

- Names (authors, the person you're replying to) are 16px / 600.
- **Never under 16px for sentences.** 14px is only for meta and labels; 12px only for the initial in a 24px avatar.
- Use `font-semibold` (600) for emphasis, not bold. Bold (700) is reserved for display, post-title and section headings.

### Named Rules
- **Text must reflow.** Everything has to survive 200% zoom and the user's own text-size, font and line-spacing choices from `profile_prefs`. No fixed heights on anything containing text.
- **Left-aligned, ragged-right.** Never justified. Measure capped at about 70 characters.

## Layout

- Max content width is about 1200px, centred. The post page is 768px wide.
- Desktop Discover is two columns: a filter panel (300px) on the left and the results on the right.
- Home (signed in) is three columns: groups and interests rail, the feed, and a suggestions rail.
- **On phones** the filter panel becomes a full-screen sheet opened by a "Filters · 3 on" button, with a sticky bar holding "Clear all" and "Show 24 posts". Rails stack below the feed. Side margins are 16px.
- **Spacing scale: 4, 8, 16, 24, 32, 48.** No other values. Row padding 16px; between threads 16px plus a hairline; between page sections 48px; panel padding 24px.
- Every clickable thing has at least a 44×44px hit area, with 8px or more between neighbouring targets. Quiet buttons and votes *look* 32px tall but stretch their hit area to 44px.

## Elevation & Depth

Flat. Depth comes from tints and hairlines, not shadows or borders. The only shadows allowed are:
- under the awning's scalloped edge, so it reads as fabric;
- on dialogs and bottom sheets over a dimmed page;
- on toasts and the account menu, which float over content;
- a 1px lift on the selected option of a segmented control (Guides sort).

## Shapes

**4px corners** on buttons, inputs, tags, badges, panels, rows and dialogs. **Circles only for avatars** and small numbered markers. Never pill-shaped buttons, never radii above 4px.

## Motion

- Hover, pressed and colour changes: 150ms ease-out.
- Opening and closing (reply box, "Show more replies"), and things arriving (a new vote count, a toast): 160–180ms, ease-out, a 4px rise at most. Nothing bounces or overshoots.
- A reply you just posted or followed a link to gets a 1.6s warm highlight that fades.
- **All motion switches off** with `prefers-reduced-motion` or the Reading settings "reduce motion" choice (global rule in `globals.css`).

## Components

### Navigation: the awning
- Full-width header of vertical cerulean fabric panels (alternating `#A5BCD6` / `#97AEC9`, about 60px wide), ending in a row of semicircle scallops with a soft shadow.
- Contents: logo (a Potting Soil square) with the site name; nav links Home, Discover, Groups, Guides, Insights; search field; Help; "+ Ask a question" (Potting Soil block, Transparent Yellow text); Sign in or the avatar.
- The current page link has a 2px underline and `aria-current="page"`.
- With reduced motion or high contrast set, the awning becomes a flat cerulean band.

### Buttons (`src/components/ui/styles.ts`)
- **Primary**: Sceptre fill, white text, 44px. **One per area**: "Share a fix", "Post reply", "Show 12 posts", "Mark as solved" for the asker.
- **Secondary**: transparent, 1px Control border, Java text, Wood-soft on hover. For alternatives: "Cancel", "Sort", "Search".
- **Quiet**: 16px icon + 14px/600 text in Soil, no border, no underline; Java text on a Wood-soft tint on hover and focus, Wood when pressed. Reply, Save, Report, Edit, "I have this too", "Show 3 more replies", "Clear all", "Undo".
- **Danger (quiet)**: like quiet, turns Sceptre on hover. Delete. The confirm dialog then uses a filled button.
- **Header**: Potting Soil block, Transparent Yellow text.
- Links stay underlined **only inside sentences**.
- **Focus**: a 3px Sceptre outline with 2px offset on every control, always visible.

### Tabs
Full width, equal columns, 48px tall. The current tab is Java 600 with a 3px Sceptre underline; the others are Soil 400. A hairline runs underneath. Counts sit in a small Wood-soft chip and are hidden from screen readers, which hear "Fix, 1 fix" instead. Fix and Resources count only top-level fixes and resources; Talk counts every message.

### Votes
A small inline control: ↑ and the count, inset hairline, 32px tall. On fixes it reads "✓ Worked for me · 3". It changes the moment you press it, then quietly puts itself back with a message if saving fails. A vote you've given gets a 10% Sceptre tint and Sceptre text, and `aria-pressed`.

### Avatars
A circle with the person's initial on one of four warm tints (picked from the name), 24px in lists and 32px in replies. "?" on a hairline tint for Anonymous. Always decorative: the name is written next to it.

### Post and guide rows
No box. Rows are split by hairlines and get a Wood-soft tint on hover; the whole row opens the post (a stretched title link), with buttons sitting above it.
- Top line: avatar, author (600), role badge, group, time (meta). Status badge and Save on the right.
- Title (18/600), a two-line excerpt in Soil, tags, then a meta line: vote, "✓ Has a fix" / "2 fixes shared" / "No fixes yet", replies, views.
- Loading skeletons match this shape: round avatar, title bar, two lines, tag chips.

### Replies and threads (post page)
- **Author line**: 32px avatar, name (600), role badge, "Asked this" badge for the asker, time. Then the reply text, then the action row: vote, Reply, "Mark as the fix" (asker only, top-level fixes only), and Report or Delete on the right.
- **Nesting**: one indent level. Replies sit 40px in, with a 2px hairline running down from the parent's avatar. Replies to replies stay at that level with "↳ Replying to kra". After two replies the rest collapse behind "Show 3 more replies".
- **The chosen fix** is pinned first in Fix on a Cerulean mist tint, headed "✓ This fixed it · Chosen by the person who asked". With no chosen fix, the top-voted fix gets "Most people say this worked".
- **Reply box**: one "Write a reply…" field that opens into the full form: "What are you sharing?" (three choice chips), the text box with a hint, "Post anonymously", then "Post reply" and "Cancel". "Share a fix" and "I have this too" open it with the right choice picked.

### Badges and chips
- **Status**: "✓ Solved" is a Java block with white text; "Open" is a Wood tint with a hollow dot.
- **Role**: Cerulean mist tint.
- **Tags**: Wood-soft with an inset hairline; **matched tags are solid Cerulean** with "Matches your filter" for screen readers.
- **Active filter chips** above results: Cerulean block with "×"; a hidden-tag chip ("Hiding Tablets ×") has a 1px Sceptre border. Each is a real link named "Remove filter: Dyslexia".

### Panels, notes and empty states
- **Panels** (filter panel, "Our promises", suggestions rail, guide notes): Wood-soft tint, 4px corners, 24px padding, no border.
- **Success notes**: Cerulean mist tint with a ✓. **Errors**: Card background with a 1px Sceptre border all round, so they stand out more than anything else.
- **Empty states**: Wood-soft tint, a small round icon, a one-line reason, and one action ("Share a fix", "Ask this question"). Say *why* it's empty and what would help.
- **Set cards** that sit side by side as a collection (groups, insight numbers, admin reports, the reading preview) keep a 1px hairline border on Card.

### Toasts
Small Java block at the bottom centre with a ✓, the message and a Dismiss button. "Saved to Banking help", "Reply posted", "Marked as the fix", "Marked as solved", "Reply deleted". They sit in a polite live region, fade after 4 seconds (errors 8), and never carry the only copy of important information.

### Inputs / Fields
- Card background, 1px Control border (Java on hover), 4px corners, visible label above (never placeholder-only).
- Checkboxes and radios are 16–20px, Sceptre when checked, with the label and count on the same row; the whole row is clickable and tints on hover.

### Signature Component: Save to a folder (bottom sheet)
"Saved to All saved" heading, then optional folders as checkboxes, a "New folder" field with a Create button, then "Done" (primary) and "Unsave" (quiet). On desktop it's a small dialog; on phones a bottom sheet. Closing it shows a toast saying where the item was saved.

## Do's and Don'ts

### Do:
- Keep every page usable with keyboard only, with a screen reader, at 200% zoom and at 320px wide.
- Give each area one primary action and make the rest quiet.
- Group with space, hairlines and tints before reaching for a border.
- Write in plain words ("My banking app ignores the font size I set"), the way users talk.
- Show counts next to filters so people know what a choice will do before they pick it.
- Mark anonymous posters as "Anonymous" and never show their name anywhere.

### Don't:
- Don't box everything. No cards inside cards, no bordered empty states.
- Don't put rows of underlined red links or outlined buttons side by side.
- Don't use pure white backgrounds, gradients, glassmorphism, pill buttons or corners above 4px.
- Don't use italics, all-caps or justified text.
- Don't show state with colour only, or hide meaning in hover-only tooltips.
- Don't add motion that can't be turned off, or anything slower than 200ms for an interaction.
- Don't invent fake members, stats or testimonials; sample data is clearly sample data.

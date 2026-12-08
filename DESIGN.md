---
name: "Common Ground"
description: "A peer-help forum for fixing everyday tech, with a repair café feel"
colors:
  ink: "#231815"              # Java Brown: all body text and headings
  soil: "#4A2E27"             # Potting Soil: logo, header button, secondary text
  sceptre: "#4D0E12"          # Sceptre Red: primary actions, checked controls, links
  cerulean: "#A5BCD6"         # Cerulean Blue: matched tags, awning stripe A
  cerulean-deep: "#97AEC9"    # awning stripe B
  cerulean-mist: "#E1E9F3"    # selected / current card
  wood: "#F5EFC6"             # Transparent Yellow: highlight surfaces
  wood-soft: "#FAF4DC"        # filter panel, sheets
  page: "#F8F6EF"             # page background (never pure white)
  card: "#FFFEFA"             # cards, inputs
  hairline: "#E6E0CE"         # card borders, dividers
  on-dark: "#FFFFFF"
typography:
  display:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  title:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.35
  body:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'Atkinson Hyperlegible Next', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  none: "0px"
  sm: "2px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.sceptre}"
    textColor: "{colors.on-dark}"
    rounded: "{rounded.sm}"
    padding: "14px 24px"
  button-header:
    backgroundColor: "{colors.soil}"
    textColor: "{colors.wood}"
    rounded: "{rounded.none}"
    padding: "14px 24px"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "12px 20px"
  tag-matched:
    backgroundColor: "{colors.cerulean}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "3px 10px"
  tag-plain:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "3px 10px"
  badge-solved:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-dark}"
    rounded: "{rounded.sm}"
    padding: "2px 10px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "24px 28px"
  card-selected:
    backgroundColor: "{colors.cerulean-mist}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "24px 28px"
  filter-panel:
    backgroundColor: "{colors.wood-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "28px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "12px 16px"
---

# Design System: Common Ground

## Overview

A repair café, not a help desk. The site should feel like walking into a community workshop on a Saturday: a striped awning over the door, a pinboard of handwritten questions, tea-coloured paper, people in aprons who've fixed this exact thing before. Warm and unhurried, but tidy and trustworthy. It is never cute, and never corporate.

The look is **flat and printed**: square or nearly square corners, hairline borders, solid fills, no gradients and almost no shadows. Colour comes from the Pantone palette (Java Brown, Potting Soil, Sceptre Red, Cerulean, Transparent Yellow). The one decorative flourish is the **awning header**: cerulean fabric panels with a scalloped edge.

Readability beats everything. Many users have dyslexia, low vision, limited hand movement, or are new to tech. Every decision below is checked against WCAG 2.2 AA and the British Dyslexia Association style guide.

## Colors

### Primary
- **Sceptre Red `#4D0E12`**: the colour of doing things. Primary buttons ("Show 24 posts", "Post question", "Done"), checked checkboxes and radios, text links. White text on it is about 13:1.

### Secondary
- **Potting Soil `#4A2E27`**: brand brown. Logo mark, the header "Ask a question" button (with Transparent Yellow text), secondary text, counts and meta lines (about 12:1 on the page).
- **Cerulean `#A5BCD6`**: tags that match your filters, active filter chips, and the awning. Always with Java Brown text (about 9:1). Never used for text itself.

### Neutral
- **Java Brown `#231815`**: all headings and body text (about 16:1 on the page).
- **Page `#F8F6EF`**, **Card `#FFFEFA`**, **Hairline `#E6E0CE`**: warm off-whites. Pure white `#FFFFFF` is never a page or card background.
- **Transparent Yellow `#F5EFC6`** and **Wood-soft `#FAF4DC`**: the filter panel, bottom sheets, loading skeletons and "highlight" surfaces.
- **Cerulean mist `#E1E9F3`**: the selected or current card.

### Named Rules
- **Red means act.** Sceptre Red appears only on things you can click to do something. Never use it for decoration or for errors-as-decoration.
- **Blue means matched.** A cerulean tag means "this matches what you filtered for". Unmatched tags are outlined.
- **Colour is never alone.** Every state that colour shows also has a word or icon: "✓ Solved", "Open", "Selected", "3 new".

## Typography

One family: **Atkinson Hyperlegible Next** (Google Fonts), designed by the Braille Institute so similar letters (I l 1, O 0) stay distinct. No italics for body text and no all-caps paragraphs.

### Hierarchy
- **Display** (page titles such as "Discover", "Phone settings"): 36px / 700.
- **Title** (post titles in lists): 18px / 700. Post title on its own page: 28px / 700.
- **Body**: 16px / 400 / line-height 1.6. Never smaller than 16px for anything people read in sentences.
- **Label** (tags, meta, badges, filter headings): 14px / 600. Minimum 13px, and only for single-word badges.

### Named Rules
- **Text must reflow.** Everything has to survive 200% zoom and the user's own text-size, font and line-spacing choices from `profile_prefs`. No fixed heights on anything containing text.
- **Left-aligned, ragged-right.** Never justified. Measure capped at about 70 characters.

## Layout

- Max content width is about 1200px, centred. Desktop Discover is a two-column layout: a filter panel (280–300px) on the left and the results list on the right.
- Home (signed in) is three columns: groups and interests rail, the feed, and a "Recommended for you" rail.
- **On phones** the filter panel becomes a full-screen sheet opened by a "Filters · 3" button, with sticky "Clear all" and "Show 24 posts" at the bottom. Rails stack below the feed.
- Spacing scale: 4, 8, 16, 24, 32, 48. Cards have 24–28px padding, and the list gap is 16–20px.
- Every clickable thing is at least 44×44px, with 8px or more between neighbouring targets.

## Elevation & Depth

Flat. Depth comes from colour and hairlines, not shadows. The only shadows allowed are:
- a soft shadow under the awning's scalloped edge, so it reads as fabric hanging over the page;
- a shadow on bottom sheets and dialogs over a dimmed page.

## Shapes

Square by default (`0px`); small elements (tags, badges, buttons, checkboxes) get `2px`. No pills and no large radii. Shape tells you the job: outlined box means a control, filled block means a status.

## Components

### Navigation: the awning
- Full-width header of vertical cerulean fabric panels (alternating `#A5BCD6` / `#97AEC9`, about 60px wide), ending in a row of semicircle scallops with a soft shadow.
- Contents: logo (a Potting Soil square) with the site name; nav links Home, Discover, Groups, Guides, Insights; search field (Card background, 1px Potting Soil border); Help; "+ Ask a question" (Potting Soil block, Transparent Yellow text); Sign in (underlined) or the avatar.
- The current page link is bold Potting Soil with a 2px underline and `aria-current="page"`.
- The stripes are decorative: text sits on the lighter stripe colour and keeps at least 4.5:1 everywhere. With reduced motion or high contrast set, the awning becomes a flat cerulean band.

### Buttons
- **Primary**: Sceptre Red, white text, 2px corners.
- **Header**: Potting Soil, Transparent Yellow text.
- **Secondary**: Card background, 1.5px Java border.
- **Text button**: Sceptre Red, underlined ("Clear all", "Unsave").
- **Focus**: a 3px Sceptre Red outline with 2px offset on every control, always visible.

### Chips
- **Active filter chips** above results: Cerulean block with "×"; a hidden-tag chip ("Hiding Tablets ×") is outlined in Sceptre Red. Each is a real `<button>` named "Remove filter: Dyslexia".

### Cards / Containers
- **Post card**: Card background, 1px hairline, square corners. Contents: an upvote box (outlined square with ↑ and the count), a meta line (community · author · role badge), title, two-line excerpt, tags, and stats (replies · views · updated · Guide).
- **Selected card**: Cerulean mist fill, no border change, plus a "Selected" badge.
- **Status badges**: "✓ Solved" is a Java block with white text; "Open" is outlined.
- **Loading**: Wood-soft skeleton blocks in the card shape, with the text "Finding posts…" for screen readers.
- **Empty state**: says why there are no results ("No posts match all three tags yet"), offers which filter to remove and how many posts that would show, and an "Ask this question" button with the tags already filled in.

### Inputs / Fields
- Card background, 1px Potting Soil border, square corners, visible label above (never placeholder-only).
- Checkboxes and radios are 20px, Sceptre Red when checked, with the label and count on the same row; the whole row is clickable.

### Signature Component: Save to a folder (bottom sheet)
"✓ Saved to All saved" confirmation, then optional folders as checkboxes, a "New folder" field with a Create button, then "Done" (primary) and "Unsave" (text button). On desktop it's a small dialog; on phones it's a bottom sheet.

## Do's and Don'ts

### Do:
- Keep every page usable with keyboard only, with a screen reader, at 200% zoom and at 320px wide.
- Write in plain words ("My banking app ignores the font size I set"), the way users talk.
- Show counts next to filters so people know what a choice will do before they pick it.
- Mark anonymous posters as "Anonymous" and never show their name anywhere.

### Don't:
- Don't use pure white backgrounds, gradients, glassmorphism, pill buttons or big rounded corners.
- Don't use italics, all-caps sentences or justified text.
- Don't show state with colour only, or hide meaning in hover-only tooltips.
- Don't add motion that can't be turned off; respect `prefers-reduced-motion` and the `reduce_motion` preference.
- Don't invent fake members, stats or testimonials; sample data is clearly sample data.

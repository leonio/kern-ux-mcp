---
name: kern-theme
description: Load this skill first whenever a task asks to give KERN another colour scheme, such as a Bundesland's, a city's or an agency's brand colours, in HTML or in the KERN Figma kit. It says how to make the theme with the KERN UX MCP server's create_theme tool, read its contrast checks, use its CSS in a page, and put it into a copy of the KERN 2 Foundations in Figma with Figma's MCP server.
license: EUPL-1.2
compatibility: Needs the KERN UX MCP server (@leonio/kern-ux-mcp).
---

# KERN themes

The Figma part also needs Figma's MCP server, with `use_figma`.

A KERN theme keeps KERN's components, spacing and type and changes its colours. The tools are named here without the prefix your client adds: `create_theme` may show as `mcp__kern-ux__create_theme`.

## What a theme changes

- **The brand's exact colours.** `create_theme` builds a 20-step ramp from each colour, 025 to 950, with KERN's contrast at every step. The brand colour sits in it unchanged, at the step whose contrast it has (`anchors`).
- **Links and buttons** take the action colour: the brand colour itself where it passes KERN's contrast, otherwise the nearest step of its ramp that does. `warnings` says when that happened. Pass `action: "secondary"` for the second colour, or `"kern"` to keep KERN's dark blue.
- **The decorative brand colour** is the brand colour, for ornament only: never a background for text.
- **`neutral`** tints KERN's greys (text, borders, backgrounds) at KERN's steps.
- **Feedback colours** (danger, warning, success, info), the focus colour and the visited colour stay KERN's: they carry meaning.

## Work in this order

1. **Colours:** get the brand's colours as `#rrggbb` from its style guide, or ask. Don't guess a brand's colours: say where they came from.
2. **Theme:** call `create_theme` with `name` and `primary`, and `secondary` or `neutral` if given.
3. **Checks:** `ok` is true when every contrast check passed in light and dark: text 4.5:1, borders and focus 3:1. Report every entry of `checks.failed` and of `warnings` to the person, with the ratio. Don't hide a failure by changing colours they gave you: offer `action: "secondary"` or `"kern"` instead.
4. **HTML:** put `css` in a `<style>` after KERN's stylesheets, or in a file loaded after `kern.css`. A page from `render_page` with `document: true` takes it in its `<head>`, after the two `<link>` elements. `data-kern-theme="light"` or `"dark"` on `<html>` picks the mode; without it the system setting does.
5. **Figma:** follow `figma.steps`. The person duplicates "KERN 2 Foundations (Community)" and "KERN 2 Design-Kit (Community)" into their team and gives you the Foundations copy's link; Figma's MCP server can't copy files. Load Figma's `figma-use` skill, then run `figma.script` with `use_figma` in that copy. Read its report: `errors`, `missing`, and `modes`. If Figma refused a new mode, call `create_theme` again with `figma: "replace"` and run that script. On a plan that can't publish libraries, such as Starter, give the designer `figma.kitPlugin` instead: its `manifest` and `code` saved as manifest.json and code.js in one folder, which they import in the Figma desktop app (Plugins → Development → Import plugin from manifest) and run in their copy of the Design-Kit. It makes the kit's colours local to that file, rebinds every page and sets the theme in light mode.

Answer with the ramps' hex values, the roles the theme changed, the checks, and the CSS in one ```css block.

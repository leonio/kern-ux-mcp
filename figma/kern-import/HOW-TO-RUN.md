# Run KERN Import in Figma

Builds a KERN screen from the KERN 2 Design-Kit's own components. Needs the Figma desktop app (development plugins can't be imported in the browser). Works on the free Starter plan and makes no Figma MCP calls.

1. Download this folder (manifest.json, code.js and ui.html).
2. Open your themed copy of the KERN 2 Design-Kit in the Figma desktop app, and go to an empty page (or make one).
3. Menu: Plugins → Development → Import plugin from manifest…, and pick manifest.json.
4. Run it: Plugins → Development → KERN Import.
5. The window holds a sample screen, "Wohngeld beantragen". Click Build screen.
6. Read the report under the button, and look at the screen it selects.

What to expect:

- The screen is made of instances of the kit's components, so it takes the copy's theme colours with it. Run the Bundesland theme plugin first if the copy isn't themed yet.
- Content inside cards, fieldsets and grid columns is built on a second frame, "Wohngeld beantragen / slots", and swapped into the instances, as the kit's slots work.
- A component the file doesn't have is drawn as a red dashed box, and the report names it.
- Running it again replaces the screen of the same name.

To build another screen, paste its plan (a kern-figma-plan JSON file) into the window instead of the sample.

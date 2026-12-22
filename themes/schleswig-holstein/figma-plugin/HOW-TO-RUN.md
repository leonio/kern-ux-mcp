# Run the KERN Schleswig-Holstein theme in Figma

Needs the Figma desktop app (development plugins can't be imported in the browser). Works on the free Starter plan.

1. Download this folder (manifest.json and code.js).
2. Open your copy of the KERN 2 Design-Kit in the Figma desktop app.
3. Menu: Plugins → Development → Import plugin from manifest…, and pick manifest.json.
4. Run it: Plugins → Development → KERN Bundesland theme (Schleswig-Holstein).
5. Wait for the message at the bottom ("Schleswig-Holstein: … colours rebound on … pages, … roles set"). It can take a minute on a big kit.

What it does:

- Makes the KERN library colours local in the file, one mode each (Light, Level-0, High fidelity), if that isn't done yet.
- Rebinds every fill and stroke on every page to those local colours.
- Adds Schleswig-Holstein's ramps to 01_Fidelity, points KERN's blue and grey ramps at them, and sets the light-mode roles.

Running it again is safe, and so is running another Land's plugin in the same copy: only the colours change. Save a version first (File → Save to version history) so you can go back.

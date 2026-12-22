/**
 * The Figma plugin that themes a copy of the KERN 2 Design-Kit, on any plan,
 * Starter included. Written and run in Stephen's SH copy on 2026-12-22 (see
 * docs/figma-and-theming.md, 4.2). It runs as a development plugin in the
 * Figma desktop app, which has no MCP call limit:
 *
 * 1. Mirrors each library collection the kit uses as a local one-mode
 *    collection of the same name (its default mode: Light, Level-0, High),
 *    with the same variable names and the aliases kept. The library has two
 *    03_Theme-Mode collections; the one with an Accent mode is mirrored as
 *    "03_Theme-Mode Accent".
 * 2. Rebinds every fill and stroke on every page, text ranges included, to the
 *    local variables. use_figma refuses figma.loadAllPagesAsync, so pages load
 *    one by one.
 * 3. Applies THEME: the theme's ramps as primitives in 01_Fidelity, every alias
 *    to a remapped KERN ramp moved to the same step of the theme's, then the
 *    light-mode roles.
 *
 * Run again, it finishes what's left and re-applies the colours, so the next
 * Land is the same code with another THEME. Light mode only: Starter allows one
 * mode per local collection. Tested against a fake of the Plugin API
 * (figma-kit.test.ts).
 */
export const FIGMA_PLUGIN_RUNTIME = String.raw`// KERN Bundesland theme: makes the KERN 2 library colours local in this copy of the
// KERN 2 Design-Kit, rebinds every page to them, then applies THEME.
// Safe to run again: it only finishes what is left and re-applies the colours.

const key = s => String(s).toLowerCase().replace(/[^a-z0-9/-]/g, '').replace(/\//g, '-');
const report = { pages: 0, nodes: 0, rebound: 0, collections: 0, primitives: 0, remapped: 0, roles: 0, missingRoles: [], errors: [] };

const localCols = {};
for (const c of await figma.variables.getLocalVariableCollectionsAsync()) localCols[c.name] = c;
const localVars = {}; // collectionName|varName -> variable
async function indexLocals() {
  const byId = {}; for (const n in localCols) byId[localCols[n].id] = n;
  for (const v of await figma.variables.getLocalVariablesAsync()) if (byId[v.variableCollectionId]) localVars[byId[v.variableCollectionId] + '|' + v.name] = v;
}
await indexLocals();

// --- 1. mirror library collections as local one-mode collections (default mode) ---
const mirrored = {}; // remote collection id -> local name
const usedNames = {};
async function localName(rc) {
  if (mirrored[rc.id]) return mirrored[rc.id];
  // The library has two 03_Theme-Mode collections; the one with an Accent mode gets its own name.
  let name = rc.modes.some(m => m.name === 'Accent') ? rc.name + ' Accent' : rc.name;
  if (usedNames[name] && usedNames[name] !== rc.id) name = rc.name + ' ' + rc.modes.map(m => m.name).join('-');
  usedNames[name] = rc.id; return name;
}
async function mirror(rcId) {
  if (mirrored[rcId]) return mirrored[rcId];
  const rc = await figma.variables.getVariableCollectionByIdAsync(rcId);
  const name = await localName(rc);
  mirrored[rcId] = name;
  let lc = localCols[name];
  if (!lc) { lc = figma.variables.createVariableCollection(name); lc.renameMode(lc.modes[0].modeId, rc.modes[0].name); localCols[name] = lc; report.collections++; }
  const mode = lc.modes[0].modeId, rmode = rc.modes[0].modeId;
  const remote = [];
  for (const id of rc.variableIds) { const rv = await figma.variables.getVariableByIdAsync(id); if (rv) remote.push(rv); }
  for (const rv of remote) {
    if (!localVars[name + '|' + rv.name]) {
      const lv = figma.variables.createVariable(rv.name, lc, rv.resolvedType);
      try { lv.scopes = rv.scopes; } catch (e) {}
      if (rv.description) lv.description = rv.description;
      localVars[name + '|' + rv.name] = lv;
    }
  }
  for (const rv of remote) {
    const lv = localVars[name + '|' + rv.name]; const val = rv.valuesByMode[rmode];
    try {
      if (val && val.type === 'VARIABLE_ALIAS') {
        const t = await figma.variables.getVariableByIdAsync(val.id);
        if (!t) continue;
        const tn = await mirror(t.variableCollectionId);
        const lt = localVars[tn + '|' + t.name];
        if (lt) lv.setValueForMode(mode, figma.variables.createVariableAlias(lt));
      } else if (val !== undefined) lv.setValueForMode(mode, val);
    } catch (e) { if (report.errors.length < 20) report.errors.push(name + '/' + rv.name + ': ' + e.message); }
  }
  return name;
}

// --- 2. rebind every page ---
const cache = {};
async function localFor(id) {
  if (id in cache) return cache[id];
  const rv = await figma.variables.getVariableByIdAsync(id); let lv = null;
  if (rv && rv.remote) { const n = await mirror(rv.variableCollectionId); lv = localVars[n + '|' + rv.name] || null; }
  return (cache[id] = lv);
}
async function remap(paints) {
  let changed = false; const out = [];
  for (const p of paints) {
    const b = p.type === 'SOLID' && p.boundVariables && p.boundVariables.color;
    if (b) { const lv = await localFor(b.id); if (lv) { out.push(figma.variables.setBoundVariableForPaint(p, 'color', lv)); changed = true; report.rebound++; continue; } }
    out.push(p);
  }
  return changed ? out : null;
}
for (const page of figma.root.children) {
  figma.notify('Rebinding ' + page.name.trim() + ' …', { timeout: 1500 });
  await page.loadAsync();
  report.pages++;
  for (const n of page.findAll(() => true)) {
    report.nodes++;
    try {
      for (const k of ['fills', 'strokes']) {
        if (!(k in n)) continue; const v = n[k];
        if (Array.isArray(v)) { const r = await remap(v); if (r) n[k] = r; }
        else if (k === 'fills' && n.type === 'TEXT' && v === figma.mixed) {
          for (const s of n.getStyledTextSegments(['fills', 'fontName'])) {
            const r = await remap(s.fills);
            if (r) { await figma.loadFontAsync(s.fontName); n.setRangeFills(s.start, s.end, r); }
          }
        }
      }
    } catch (e) { if (report.errors.length < 20) report.errors.push(page.name.trim() + ' / ' + n.name + ': ' + e.message); }
  }
}
await indexLocals();

// --- 3. apply the theme ---
const fid = localCols['01_Fidelity'];
if (!fid) throw new Error('No 01_Fidelity collection: is this a copy of the KERN 2 Design-Kit?');
const fmode = fid.modes[0].modeId;
const prim = {};
for (const name in localVars) if (name.startsWith('01_Fidelity|')) prim[key(name.slice(12))] = localVars[name];
for (const p of THEME.primitives) {
  let v = prim[key(p.name)];
  if (!v) { v = figma.variables.createVariable(p.name, fid, 'COLOR'); v.scopes = ['ALL_FILLS', 'STROKE_COLOR', 'EFFECT_COLOR']; prim[key(p.name)] = v; }
  v.setValueForMode(fmode, { r: p.rgb.r, g: p.rgb.g, b: p.rgb.b, a: 1 }); report.primitives++;
}
const primitive = css => { const m = css.match(/^(.*)-(\d{3})$/); return prim[key(m ? 'color/' + m[1] + '/' + m[2] : 'color/' + css)] || null; };
const all = await figma.variables.getLocalVariablesAsync('COLOR');
const byId = {}; for (const v of all) byId[v.id] = v;
for (const v of all) {
  if (v.variableCollectionId === fid.id) continue;
  for (const modeId in v.valuesByMode) {
    const val = v.valuesByMode[modeId];
    if (!val || val.type !== 'VARIABLE_ALIAS' || !byId[val.id]) continue;
    const m = byId[val.id].name.match(/(?:^|\/)color\/([a-z0-9-]+)\/(\d{3})$/);
    if (!m || !THEME.remap[m[1]]) continue;
    const to = primitive(THEME.remap[m[1]] + '-' + m[2]);
    if (to) { v.setValueForMode(modeId, figma.variables.createVariableAlias(to)); report.remapped++; }
  }
}
const themeCols = Object.values(localCols).filter(c => c.name.startsWith('03_Theme-Mode')).map(c => c.id);
const found = {};
for (const v of all) {
  if (!themeCols.includes(v.variableCollectionId)) continue;
  for (const role in THEME.roles) {
    if (key('color/' + role) !== key(v.name)) continue;
    found[role] = true;
    const t = primitive(THEME.roles[role]);
    const modeId = Object.keys(v.valuesByMode)[0];
    if (t) { v.setValueForMode(modeId, figma.variables.createVariableAlias(t)); report.roles++; }
    else if (THEME.roles[role] === 'white') { v.setValueForMode(modeId, { r: 1, g: 1, b: 1, a: 1 }); report.roles++; }
    else report.errors.push('No primitive ' + THEME.roles[role] + ' for ' + role);
  }
}
for (const role in THEME.roles) if (!found[role]) report.missingRoles.push(role);

const summary = THEME.name + ': ' + report.rebound + ' colours rebound on ' + report.pages + ' pages, ' + report.roles + ' roles set' + (report.errors.length ? ', ' + report.errors.length + ' errors' : '');
console.log(JSON.stringify(report, null, 2));
figma.closePlugin(summary);

} catch (e) { figma.closePlugin('Stopped: ' + e.message); }
})();
`;

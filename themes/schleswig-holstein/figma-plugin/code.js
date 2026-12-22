(async () => {
try {
const THEME = {"name":"Schleswig-Holstein","primitives":[{"name":"color/schleswig-holstein-primary/025","rgb":{"r":0.9443,"g":0.9552,"b":0.9694}},{"name":"color/schleswig-holstein-primary/050","rgb":{"r":0.9012,"g":0.9194,"b":0.9432}},{"name":"color/schleswig-holstein-primary/100","rgb":{"r":0.8583,"g":0.8869,"b":0.9243}},{"name":"color/schleswig-holstein-primary/150","rgb":{"r":0.7862,"g":0.8289,"b":0.8847}},{"name":"color/schleswig-holstein-primary/200","rgb":{"r":0.7155,"g":0.7718,"b":0.8451}},{"name":"color/schleswig-holstein-primary/250","rgb":{"r":0.6569,"g":0.7242,"b":0.8119}},{"name":"color/schleswig-holstein-primary/300","rgb":{"r":0.6155,"g":0.6918,"b":0.7911}},{"name":"color/schleswig-holstein-primary/350","rgb":{"r":0.5481,"g":0.6364,"b":0.7511}},{"name":"color/schleswig-holstein-primary/400","rgb":{"r":0.4922,"g":0.591,"b":0.7191}},{"name":"color/schleswig-holstein-primary/450","rgb":{"r":0.4363,"g":0.5444,"b":0.6841}},{"name":"color/schleswig-holstein-primary/500","rgb":{"r":0.3498,"g":0.4722,"b":0.6299}},{"name":"color/schleswig-holstein-primary/550","rgb":{"r":0.2995,"g":0.4306,"b":0.5987}},{"name":"color/schleswig-holstein-primary/600","rgb":{"r":0.2582,"g":0.3948,"b":0.5692}},{"name":"color/schleswig-holstein-primary/650","rgb":{"r":0.2116,"g":0.3543,"b":0.5352}},{"name":"color/schleswig-holstein-primary/700","rgb":{"r":0.1503,"g":0.3035,"b":0.4941}},{"name":"color/schleswig-holstein-primary/750","rgb":{"r":0.1012,"g":0.2617,"b":0.4563}},{"name":"color/schleswig-holstein-primary/800","rgb":{"r":0.0339,"g":0.2119,"b":0.4111}},{"name":"color/schleswig-holstein-primary/850","rgb":{"r":0,"g":0.1882,"b":0.3922}},{"name":"color/schleswig-holstein-primary/900","rgb":{"r":0,"g":0.1279,"b":0.2829}},{"name":"color/schleswig-holstein-primary/950","rgb":{"r":0,"g":0.0854,"b":0.2056}},{"name":"color/schleswig-holstein-secondary/025","rgb":{"r":1,"g":0.9407,"b":0.944}},{"name":"color/schleswig-holstein-secondary/050","rgb":{"r":1,"g":0.8925,"b":0.8991}},{"name":"color/schleswig-holstein-secondary/100","rgb":{"r":1,"g":0.8477,"b":0.8577}},{"name":"color/schleswig-holstein-secondary/150","rgb":{"r":1,"g":0.7659,"b":0.7837}},{"name":"color/schleswig-holstein-secondary/200","rgb":{"r":1,"g":0.6813,"b":0.7097}},{"name":"color/schleswig-holstein-secondary/250","rgb":{"r":0.9979,"g":0.608,"b":0.6481}},{"name":"color/schleswig-holstein-secondary/300","rgb":{"r":0.9926,"g":0.5573,"b":0.6067}},{"name":"color/schleswig-holstein-secondary/350","rgb":{"r":0.9725,"g":0.4721,"b":0.5388}},{"name":"color/schleswig-holstein-secondary/400","rgb":{"r":0.9544,"g":0.3965,"b":0.4829}},{"name":"color/schleswig-holstein-secondary/450","rgb":{"r":0.929,"g":0.3152,"b":0.4273}},{"name":"color/schleswig-holstein-secondary/500","rgb":{"r":0.8739,"g":0.1753,"b":0.346}},{"name":"color/schleswig-holstein-secondary/550","rgb":{"r":0.8314,"g":0,"b":0.2941}},{"name":"color/schleswig-holstein-secondary/600","rgb":{"r":0.7765,"g":0,"b":0.2723}},{"name":"color/schleswig-holstein-secondary/650","rgb":{"r":0.7024,"g":0,"b":0.2431}},{"name":"color/schleswig-holstein-secondary/700","rgb":{"r":0.6102,"g":0,"b":0.2068}},{"name":"color/schleswig-holstein-secondary/750","rgb":{"r":0.5352,"g":0,"b":0.1772}},{"name":"color/schleswig-holstein-secondary/800","rgb":{"r":0.4474,"g":0,"b":0.1425}},{"name":"color/schleswig-holstein-secondary/850","rgb":{"r":0.3696,"g":0,"b":0.1118}},{"name":"color/schleswig-holstein-secondary/900","rgb":{"r":0.2928,"g":0,"b":0.0814}},{"name":"color/schleswig-holstein-secondary/950","rgb":{"r":0.2126,"g":0,"b":0.0496}},{"name":"color/schleswig-holstein-neutral/025","rgb":{"r":0.9496,"g":0.9546,"b":0.9596}},{"name":"color/schleswig-holstein-neutral/050","rgb":{"r":0.91,"g":0.9184,"b":0.9268}},{"name":"color/schleswig-holstein-neutral/100","rgb":{"r":0.8723,"g":0.8855,"b":0.8989}},{"name":"color/schleswig-holstein-neutral/150","rgb":{"r":0.8073,"g":0.827,"b":0.8468}},{"name":"color/schleswig-holstein-neutral/200","rgb":{"r":0.7433,"g":0.7694,"b":0.7955}},{"name":"color/schleswig-holstein-neutral/250","rgb":{"r":0.6905,"g":0.7217,"b":0.753}},{"name":"color/schleswig-holstein-neutral/300","rgb":{"r":0.6431,"g":0.6784,"b":0.7137}},{"name":"color/schleswig-holstein-neutral/350","rgb":{"r":0.5927,"g":0.6338,"b":0.6748}},{"name":"color/schleswig-holstein-neutral/400","rgb":{"r":0.5427,"g":0.5886,"b":0.6342}},{"name":"color/schleswig-holstein-neutral/450","rgb":{"r":0.4921,"g":0.5422,"b":0.5921}},{"name":"color/schleswig-holstein-neutral/500","rgb":{"r":0.4143,"g":0.471,"b":0.5271}},{"name":"color/schleswig-holstein-neutral/550","rgb":{"r":0.3698,"g":0.4301,"b":0.4896}},{"name":"color/schleswig-holstein-neutral/600","rgb":{"r":0.3322,"g":0.395,"b":0.4567}},{"name":"color/schleswig-holstein-neutral/650","rgb":{"r":0.2905,"g":0.3556,"b":0.4194}},{"name":"color/schleswig-holstein-neutral/700","rgb":{"r":0.2382,"g":0.3065,"b":0.3732}},{"name":"color/schleswig-holstein-neutral/750","rgb":{"r":0.1966,"g":0.2664,"b":0.3341}},{"name":"color/schleswig-holstein-neutral/800","rgb":{"r":0.1481,"g":0.2194,"b":0.2878}},{"name":"color/schleswig-holstein-neutral/850","rgb":{"r":0.1051,"g":0.1773,"b":0.2456}},{"name":"color/schleswig-holstein-neutral/900","rgb":{"r":0.0657,"g":0.1357,"b":0.2008}},{"name":"color/schleswig-holstein-neutral/950","rgb":{"r":0.0393,"g":0.0916,"b":0.1404}}],"remap":{"darkblue":"schleswig-holstein-primary","neutral":"schleswig-holstein-neutral"},"roles":{"layout-border":"schleswig-holstein-neutral-500","layout-border-level-1":"schleswig-holstein-neutral-600","layout-border-level-2":"schleswig-holstein-neutral-500","layout-text-default":"schleswig-holstein-neutral-950","layout-text-muted":"schleswig-holstein-neutral-650","layout-text-inverse":"schleswig-holstein-neutral-025","layout-background-hued":"schleswig-holstein-neutral-025","layout-background-default-surface":"schleswig-holstein-neutral-025","layout-background-level-1":"schleswig-holstein-neutral-025","layout-background-level-1-surface":"white","layout-background-level-2":"white","layout-background-level-2-surface":"schleswig-holstein-neutral-025","action-default":"schleswig-holstein-primary-850","action-focus-default":"schleswig-holstein-neutral-700","form-input-border":"schleswig-holstein-neutral-900","feedback-default":"schleswig-holstein-neutral-700","feedback-default-background":"schleswig-holstein-neutral-100","decorative-brand-default":"schleswig-holstein-secondary-550","decorative-border-default":"schleswig-holstein-neutral-200","decorative-border-level-1":"schleswig-holstein-neutral-300","decorative-border-level-2":"schleswig-holstein-neutral-200","form-input-background":"schleswig-holstein-neutral-025"}};
// KERN Bundesland theme: makes the KERN 2 library colours local in this copy of the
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

(async () => {
try {
const THEME = {"name":"Hamburg","primitives":[{"name":"color/hamburg-primary/025","rgb":{"r":0.9444,"g":0.9552,"b":0.9692}},{"name":"color/hamburg-primary/050","rgb":{"r":0.9014,"g":0.9194,"b":0.9426}},{"name":"color/hamburg-primary/100","rgb":{"r":0.8584,"g":0.8869,"b":0.9237}},{"name":"color/hamburg-primary/150","rgb":{"r":0.7864,"g":0.829,"b":0.8838}},{"name":"color/hamburg-primary/200","rgb":{"r":0.7157,"g":0.7717,"b":0.8438}},{"name":"color/hamburg-primary/250","rgb":{"r":0.6572,"g":0.7243,"b":0.8105}},{"name":"color/hamburg-primary/300","rgb":{"r":0.6159,"g":0.6919,"b":0.7894}},{"name":"color/hamburg-primary/350","rgb":{"r":0.5486,"g":0.6366,"b":0.7492}},{"name":"color/hamburg-primary/400","rgb":{"r":0.4928,"g":0.5912,"b":0.717}},{"name":"color/hamburg-primary/450","rgb":{"r":0.4367,"g":0.5446,"b":0.6821}},{"name":"color/hamburg-primary/500","rgb":{"r":0.3504,"g":0.4724,"b":0.6273}},{"name":"color/hamburg-primary/550","rgb":{"r":0.3002,"g":0.4309,"b":0.5959}},{"name":"color/hamburg-primary/600","rgb":{"r":0.2587,"g":0.3951,"b":0.5665}},{"name":"color/hamburg-primary/650","rgb":{"r":0.2123,"g":0.3547,"b":0.5323}},{"name":"color/hamburg-primary/700","rgb":{"r":0.151,"g":0.3038,"b":0.491}},{"name":"color/hamburg-primary/750","rgb":{"r":0.102,"g":0.2621,"b":0.4531}},{"name":"color/hamburg-primary/800","rgb":{"r":0.0347,"g":0.2125,"b":0.408}},{"name":"color/hamburg-primary/850","rgb":{"r":0,"g":0.1882,"b":0.3882}},{"name":"color/hamburg-primary/900","rgb":{"r":0,"g":0.1284,"b":0.2809}},{"name":"color/hamburg-primary/950","rgb":{"r":0,"g":0.0858,"b":0.204}},{"name":"color/hamburg-secondary/025","rgb":{"r":1,"g":0.9417,"b":0.9337}},{"name":"color/hamburg-secondary/050","rgb":{"r":1,"g":0.8946,"b":0.8802}},{"name":"color/hamburg-secondary/100","rgb":{"r":1,"g":0.8504,"b":0.8303}},{"name":"color/hamburg-secondary/150","rgb":{"r":1,"g":0.7701,"b":0.7405}},{"name":"color/hamburg-secondary/200","rgb":{"r":1,"g":0.6874,"b":0.6496}},{"name":"color/hamburg-secondary/250","rgb":{"r":1,"g":0.6146,"b":0.5714}},{"name":"color/hamburg-secondary/300","rgb":{"r":1,"g":0.5616,"b":0.5161}},{"name":"color/hamburg-secondary/350","rgb":{"r":0.9914,"g":0.4693,"b":0.424}},{"name":"color/hamburg-secondary/400","rgb":{"r":0.9751,"g":0.3913,"b":0.3507}},{"name":"color/hamburg-secondary/450","rgb":{"r":0.9513,"g":0.3061,"b":0.2763}},{"name":"color/hamburg-secondary/500","rgb":{"r":0.8978,"g":0.1512,"b":0.1609}},{"name":"color/hamburg-secondary/550","rgb":{"r":0.8824,"g":0,"b":0.098}},{"name":"color/hamburg-secondary/600","rgb":{"r":0.7874,"g":0,"b":0.0822}},{"name":"color/hamburg-secondary/650","rgb":{"r":0.7124,"g":0,"b":0.0699}},{"name":"color/hamburg-secondary/700","rgb":{"r":0.619,"g":0,"b":0.0546}},{"name":"color/hamburg-secondary/750","rgb":{"r":0.5431,"g":0,"b":0.0421}},{"name":"color/hamburg-secondary/800","rgb":{"r":0.4542,"g":0,"b":0.0283}},{"name":"color/hamburg-secondary/850","rgb":{"r":0.3751,"g":0,"b":0.0187}},{"name":"color/hamburg-secondary/900","rgb":{"r":0.2974,"g":0,"b":0.0113}},{"name":"color/hamburg-secondary/950","rgb":{"r":0.216,"g":0,"b":0.0057}}],"remap":{"darkblue":"hamburg-primary"},"roles":{"action-default":"hamburg-primary-850","decorative-brand-default":"hamburg-secondary-550"}};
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

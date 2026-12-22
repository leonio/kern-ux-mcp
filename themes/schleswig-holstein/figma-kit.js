// Themes this copy of the KERN 2 Design-Kit as "Schleswig-Holstein", made by kern-ux's create_theme. Its first run makes the kit's library colours local and rebinds every component to them; later runs only change the colours.
const PLAN = {"name":"Schleswig-Holstein","primitives":[{"name":"color/schleswig-holstein-primary/025","high":{"r":0.9443,"g":0.9552,"b":0.9694},"low":{"r":0.9538,"g":0.9538,"b":0.9538}},{"name":"color/schleswig-holstein-primary/050","high":{"r":0.9012,"g":0.9194,"b":0.9432},"low":{"r":0.9171,"g":0.9171,"b":0.9171}},{"name":"color/schleswig-holstein-primary/100","high":{"r":0.8583,"g":0.8869,"b":0.9243},"low":{"r":0.8833,"g":0.8833,"b":0.8833}},{"name":"color/schleswig-holstein-primary/150","high":{"r":0.7862,"g":0.8289,"b":0.8847},"low":{"r":0.8238,"g":0.8238,"b":0.8238}},{"name":"color/schleswig-holstein-primary/200","high":{"r":0.7155,"g":0.7718,"b":0.8451},"low":{"r":0.7653,"g":0.7653,"b":0.7653}},{"name":"color/schleswig-holstein-primary/250","high":{"r":0.6569,"g":0.7242,"b":0.8119},"low":{"r":0.7169,"g":0.7169,"b":0.7169}},{"name":"color/schleswig-holstein-primary/300","high":{"r":0.6155,"g":0.6918,"b":0.7911},"low":{"r":0.6838,"g":0.6838,"b":0.6838}},{"name":"color/schleswig-holstein-primary/350","high":{"r":0.5481,"g":0.6364,"b":0.7511},"low":{"r":0.6277,"g":0.6277,"b":0.6277}},{"name":"color/schleswig-holstein-primary/400","high":{"r":0.4922,"g":0.591,"b":0.7191},"low":{"r":0.582,"g":0.582,"b":0.582}},{"name":"color/schleswig-holstein-primary/450","high":{"r":0.4363,"g":0.5444,"b":0.6841},"low":{"r":0.5353,"g":0.5353,"b":0.5353}},{"name":"color/schleswig-holstein-primary/500","high":{"r":0.3498,"g":0.4722,"b":0.6299},"low":{"r":0.4636,"g":0.4636,"b":0.4636}},{"name":"color/schleswig-holstein-primary/550","high":{"r":0.2995,"g":0.4306,"b":0.5987},"low":{"r":0.4226,"g":0.4226,"b":0.4226}},{"name":"color/schleswig-holstein-primary/600","high":{"r":0.2582,"g":0.3948,"b":0.5692},"low":{"r":0.3877,"g":0.3877,"b":0.3877}},{"name":"color/schleswig-holstein-primary/650","high":{"r":0.2116,"g":0.3543,"b":0.5352},"low":{"r":0.3485,"g":0.3485,"b":0.3485}},{"name":"color/schleswig-holstein-primary/700","high":{"r":0.1503,"g":0.3035,"b":0.4941},"low":{"r":0.2999,"g":0.2999,"b":0.2999}},{"name":"color/schleswig-holstein-primary/750","high":{"r":0.1012,"g":0.2617,"b":0.4563},"low":{"r":0.2604,"g":0.2604,"b":0.2604}},{"name":"color/schleswig-holstein-primary/800","high":{"r":0.0339,"g":0.2119,"b":0.4111},"low":{"r":0.2143,"g":0.2143,"b":0.2143}},{"name":"color/schleswig-holstein-primary/850","high":{"r":0,"g":0.1882,"b":0.3922},"low":{"r":0.1931,"g":0.1931,"b":0.1931}},{"name":"color/schleswig-holstein-primary/900","high":{"r":0,"g":0.1279,"b":0.2829},"low":{"r":0.1318,"g":0.1318,"b":0.1318}},{"name":"color/schleswig-holstein-primary/950","high":{"r":0,"g":0.0854,"b":0.2056},"low":{"r":0.0886,"g":0.0886,"b":0.0886}},{"name":"color/schleswig-holstein-secondary/025","high":{"r":1,"g":0.9407,"b":0.944},"low":{"r":0.9565,"g":0.9565,"b":0.9565}},{"name":"color/schleswig-holstein-secondary/050","high":{"r":1,"g":0.8925,"b":0.8991},"low":{"r":0.922,"g":0.922,"b":0.922}},{"name":"color/schleswig-holstein-secondary/100","high":{"r":1,"g":0.8477,"b":0.8577},"low":{"r":0.8905,"g":0.8905,"b":0.8905}},{"name":"color/schleswig-holstein-secondary/150","high":{"r":1,"g":0.7659,"b":0.7837},"low":{"r":0.835,"g":0.835,"b":0.835}},{"name":"color/schleswig-holstein-secondary/200","high":{"r":1,"g":0.6813,"b":0.7097},"low":{"r":0.7807,"g":0.7807,"b":0.7807}},{"name":"color/schleswig-holstein-secondary/250","high":{"r":0.9979,"g":0.608,"b":0.6481},"low":{"r":0.7359,"g":0.7359,"b":0.7359}},{"name":"color/schleswig-holstein-secondary/300","high":{"r":0.9926,"g":0.5573,"b":0.6067},"low":{"r":0.7051,"g":0.7051,"b":0.7051}},{"name":"color/schleswig-holstein-secondary/350","high":{"r":0.9725,"g":0.4721,"b":0.5388},"low":{"r":0.6522,"g":0.6522,"b":0.6522}},{"name":"color/schleswig-holstein-secondary/400","high":{"r":0.9544,"g":0.3965,"b":0.4829},"low":{"r":0.6091,"g":0.6091,"b":0.6091}},{"name":"color/schleswig-holstein-secondary/450","high":{"r":0.929,"g":0.3152,"b":0.4273},"low":{"r":0.5645,"g":0.5645,"b":0.5645}},{"name":"color/schleswig-holstein-secondary/500","high":{"r":0.8739,"g":0.1753,"b":0.346},"low":{"r":0.495,"g":0.495,"b":0.495}},{"name":"color/schleswig-holstein-secondary/550","high":{"r":0.8314,"g":0,"b":0.2941},"low":{"r":0.4491,"g":0.4491,"b":0.4491}},{"name":"color/schleswig-holstein-secondary/600","high":{"r":0.7765,"g":0,"b":0.2723},"low":{"r":0.4178,"g":0.4178,"b":0.4178}},{"name":"color/schleswig-holstein-secondary/650","high":{"r":0.7024,"g":0,"b":0.2431},"low":{"r":0.3756,"g":0.3756,"b":0.3756}},{"name":"color/schleswig-holstein-secondary/700","high":{"r":0.6102,"g":0,"b":0.2068},"low":{"r":0.3232,"g":0.3232,"b":0.3232}},{"name":"color/schleswig-holstein-secondary/750","high":{"r":0.5352,"g":0,"b":0.1772},"low":{"r":0.2805,"g":0.2805,"b":0.2805}},{"name":"color/schleswig-holstein-secondary/800","high":{"r":0.4474,"g":0,"b":0.1425},"low":{"r":0.2305,"g":0.2305,"b":0.2305}},{"name":"color/schleswig-holstein-secondary/850","high":{"r":0.3696,"g":0,"b":0.1118},"low":{"r":0.1862,"g":0.1862,"b":0.1862}},{"name":"color/schleswig-holstein-secondary/900","high":{"r":0.2928,"g":0,"b":0.0814},"low":{"r":0.1425,"g":0.1425,"b":0.1425}},{"name":"color/schleswig-holstein-secondary/950","high":{"r":0.2126,"g":0,"b":0.0496},"low":{"r":0.0967,"g":0.0967,"b":0.0967}},{"name":"color/schleswig-holstein-neutral/025","high":{"r":0.9496,"g":0.9546,"b":0.9596},"low":{"r":0.9538,"g":0.9538,"b":0.9538}},{"name":"color/schleswig-holstein-neutral/050","high":{"r":0.91,"g":0.9184,"b":0.9268},"low":{"r":0.9171,"g":0.9171,"b":0.9171}},{"name":"color/schleswig-holstein-neutral/100","high":{"r":0.8723,"g":0.8855,"b":0.8989},"low":{"r":0.8835,"g":0.8835,"b":0.8835}},{"name":"color/schleswig-holstein-neutral/150","high":{"r":0.8073,"g":0.827,"b":0.8468},"low":{"r":0.8239,"g":0.8239,"b":0.8239}},{"name":"color/schleswig-holstein-neutral/200","high":{"r":0.7433,"g":0.7694,"b":0.7955},"low":{"r":0.7653,"g":0.7653,"b":0.7653}},{"name":"color/schleswig-holstein-neutral/250","high":{"r":0.6905,"g":0.7217,"b":0.753},"low":{"r":0.717,"g":0.717,"b":0.717}},{"name":"color/schleswig-holstein-neutral/300","high":{"r":0.6431,"g":0.6784,"b":0.7137},"low":{"r":0.6731,"g":0.6731,"b":0.6731}},{"name":"color/schleswig-holstein-neutral/350","high":{"r":0.5927,"g":0.6338,"b":0.6748},"low":{"r":0.6277,"g":0.6277,"b":0.6277}},{"name":"color/schleswig-holstein-neutral/400","high":{"r":0.5427,"g":0.5886,"b":0.6342},"low":{"r":0.5819,"g":0.5819,"b":0.5819}},{"name":"color/schleswig-holstein-neutral/450","high":{"r":0.4921,"g":0.5422,"b":0.5921},"low":{"r":0.535,"g":0.535,"b":0.535}},{"name":"color/schleswig-holstein-neutral/500","high":{"r":0.4143,"g":0.471,"b":0.5271},"low":{"r":0.4632,"g":0.4632,"b":0.4632}},{"name":"color/schleswig-holstein-neutral/550","high":{"r":0.3698,"g":0.4301,"b":0.4896},"low":{"r":0.422,"g":0.422,"b":0.422}},{"name":"color/schleswig-holstein-neutral/600","high":{"r":0.3322,"g":0.395,"b":0.4567},"low":{"r":0.3867,"g":0.3867,"b":0.3867}},{"name":"color/schleswig-holstein-neutral/650","high":{"r":0.2905,"g":0.3556,"b":0.4194},"low":{"r":0.3473,"g":0.3473,"b":0.3473}},{"name":"color/schleswig-holstein-neutral/700","high":{"r":0.2382,"g":0.3065,"b":0.3732},"low":{"r":0.2982,"g":0.2982,"b":0.2982}},{"name":"color/schleswig-holstein-neutral/750","high":{"r":0.1966,"g":0.2664,"b":0.3341},"low":{"r":0.2583,"g":0.2583,"b":0.2583}},{"name":"color/schleswig-holstein-neutral/800","high":{"r":0.1481,"g":0.2194,"b":0.2878},"low":{"r":0.2117,"g":0.2117,"b":0.2117}},{"name":"color/schleswig-holstein-neutral/850","high":{"r":0.1051,"g":0.1773,"b":0.2456},"low":{"r":0.1702,"g":0.1702,"b":0.1702}},{"name":"color/schleswig-holstein-neutral/900","high":{"r":0.0657,"g":0.1357,"b":0.2008},"low":{"r":0.1295,"g":0.1295,"b":0.1295}},{"name":"color/schleswig-holstein-neutral/950","high":{"r":0.0393,"g":0.0916,"b":0.1404},"low":{"r":0.0869,"g":0.0869,"b":0.0869}}],"remap":{"darkblue":"schleswig-holstein-primary","neutral":"schleswig-holstein-neutral"},"roles":{"light":{"layout-border":"schleswig-holstein-neutral-500","layout-border-level-1":"schleswig-holstein-neutral-600","layout-border-level-2":"schleswig-holstein-neutral-500","layout-text-default":"schleswig-holstein-neutral-950","layout-text-muted":"schleswig-holstein-neutral-650","layout-text-inverse":"schleswig-holstein-neutral-025","layout-background-hued":"schleswig-holstein-neutral-025","layout-background-default-surface":"schleswig-holstein-neutral-025","layout-background-level-1":"schleswig-holstein-neutral-025","layout-background-level-1-surface":"white","layout-background-level-2":"white","layout-background-level-2-surface":"schleswig-holstein-neutral-025","action-default":"schleswig-holstein-primary-850","action-focus-default":"schleswig-holstein-neutral-700","form-input-border":"schleswig-holstein-neutral-900","feedback-default":"schleswig-holstein-neutral-700","feedback-default-background":"schleswig-holstein-neutral-100","decorative-brand-default":"schleswig-holstein-secondary-550","decorative-border-default":"schleswig-holstein-neutral-200","decorative-border-level-1":"schleswig-holstein-neutral-300","decorative-border-level-2":"schleswig-holstein-neutral-200","form-input-background":"schleswig-holstein-neutral-025"},"dark":{"layout-border":"schleswig-holstein-neutral-500","layout-border-level-1":"schleswig-holstein-neutral-450","layout-border-level-2":"schleswig-holstein-neutral-400","layout-text-default":"schleswig-holstein-neutral-025","layout-text-muted":"schleswig-holstein-neutral-250","layout-text-inverse":"schleswig-holstein-neutral-950","layout-background-hued":"schleswig-holstein-neutral-950","layout-background-default-surface":"schleswig-holstein-neutral-950","layout-background-level-1":"schleswig-holstein-neutral-950","layout-background-level-1-surface":"schleswig-holstein-neutral-900","layout-background-level-2":"schleswig-holstein-neutral-900","layout-background-level-2-surface":"schleswig-holstein-neutral-950","action-default":"schleswig-holstein-primary-150","action-focus-default":"schleswig-holstein-neutral-300","form-input-border":"schleswig-holstein-neutral-050","feedback-default":"schleswig-holstein-neutral-050","feedback-default-background":"schleswig-holstein-neutral-700","decorative-brand-default":"schleswig-holstein-secondary-550","decorative-border-default":"schleswig-holstein-neutral-700","decorative-border-level-1":"schleswig-holstein-neutral-650","decorative-border-level-2":"schleswig-holstein-neutral-600","form-input-background":"schleswig-holstein-neutral-900"}},"themeModes":{"light":"Dachmarke-Light","dark":"Dachmarke-Dark"},"fidelity":"High","themeOnly":false};
async function themeKernKit(plan) {
var report = { nodes: 0, rebound: 0, localized: 0, remapped: 0, roles: 0, primitives: 0, textRanges: 0, skipped: [], missingRoles: [], errors: [] };
function key(name) { return String(name).toLowerCase().replace(/[^a-z0-9/-]/g, "").replace(/\//g, "-"); }
function message(error) { return error && error.message ? error.message : String(error); }
function skip(text) { if (report.skipped.indexOf(text) < 0 && report.skipped.length < 50) report.skipped.push(text); }
var localCollections = {};
var existing = await figma.variables.getLocalVariableCollectionsAsync();
for (var i = 0; i < existing.length; i++) localCollections[existing[i].name] = existing[i];
function localCollection(name) {
if (!localCollections[name]) localCollections[name] = figma.variables.createVariableCollection(name);
return localCollections[name];
}
var localVariables = {};
var locals = await figma.variables.getLocalVariablesAsync("COLOR");
for (var j = 0; j < locals.length; j++) localVariables[locals[j].variableCollectionId + ":" + locals[j].name] = locals[j];
function localVariable(collection, name) {
var id = collection.id + ":" + name;
if (!localVariables[id]) localVariables[id] = figma.variables.createVariable(name, collection, "COLOR");
return localVariables[id];
}
var remoteCache = {};
async function variable(id) {
if (!remoteCache[id]) remoteCache[id] = await figma.variables.getVariableByIdAsync(id);
return remoteCache[id];
}
var collectionCache = {};
async function collectionOf(v) {
var id = v.variableCollectionId;
if (!collectionCache[id]) collectionCache[id] = await figma.variables.getVariableCollectionByIdAsync(id);
return collectionCache[id];
}
function modeName(collection, modeId) {
for (var i = 0; i < collection.modes.length; i++) if (collection.modes[i].modeId === modeId) return collection.modes[i].name;
return null;
}
var made = {};
async function localize(v, modes) {
if (!v.remote) return v;
var collection = await collectionOf(v);
var modeId = (modes && modes[collection.id]) || collection.defaultModeId;
var name = collection.modes.length > 1 ? modeName(collection, modeId) + "/" + v.name : v.name;
var target = localCollection(collection.name);
var signature = v.id + "|" + modeId;
var value = v.valuesByMode[modeId];
var aliasTarget = null;
if (value && value.type === "VARIABLE_ALIAS") {
aliasTarget = await localize(await variable(value.id), modes);
signature += ">" + aliasTarget.id;
}
var local = localVariable(target, name);
for (var copy = 2; made[local.id] && made[local.id] !== signature; copy++) {
local = localVariable(target, name + " (" + copy + ")");
}
if (!made[local.id]) {
local.setValueForMode(target.modes[0].modeId, aliasTarget ? figma.variables.createVariableAlias(aliasTarget) : value);
made[local.id] = signature;
report.localized++;
}
return local;
}
async function rebindPaints(node, paints) {
var changed = false;
var out = [];
for (var i = 0; i < paints.length; i++) {
var paint = paints[i];
var bound = paint.boundVariables && paint.boundVariables.color;
if (paint.type === "SOLID" && bound) {
var v = await variable(bound.id);
if (v && v.remote) {
var local = await localize(v, node.resolvedVariableModes);
paint = figma.variables.setBoundVariableForPaint(paint, "color", local);
changed = true;
report.rebound++;
}
} else if (paint.type && paint.type.indexOf("GRADIENT") === 0 && paint.gradientStops && paint.gradientStops.some(function (s) { return s.boundVariables && s.boundVariables.color; })) {
skip(node.name + ": a gradient bound to variables");
}
out.push(paint);
}
return changed ? out : null;
}
if (!plan.themeOnly) {
await figma.loadAllPagesAsync();
var nodes = figma.root.findAll(function () { return true; });
for (var n = 0; n < nodes.length; n++) {
var node = nodes[n];
report.nodes++;
try {
if ("fills" in node) {
if (Array.isArray(node.fills)) {
var fills = await rebindPaints(node, node.fills);
if (fills) node.fills = fills;
} else if (node.type === "TEXT" && node.getStyledTextSegments) {
var segments = node.getStyledTextSegments(["fills"]);
for (var s = 0; s < segments.length; s++) {
var segmentFills = await rebindPaints(node, segments[s].fills);
if (segmentFills) { node.setRangeFills(segments[s].start, segments[s].end, segmentFills); report.textRanges++; }
}
}
}
if ("strokes" in node && Array.isArray(node.strokes)) {
var strokes = await rebindPaints(node, node.strokes);
if (strokes) node.strokes = strokes;
}
if (node.fillStyleId && typeof node.fillStyleId === "string" && node.fillStyleId.indexOf("S:") === 0) skip(node.name + ": a library fill style");
} catch (error) {
if (report.errors.length < 20) report.errors.push(node.name + ": " + message(error));
}
}
}
var fidelity = localCollection("01_Fidelity");
var primitiveByKey = {};
var all = await figma.variables.getLocalVariablesAsync("COLOR");
for (var a = 0; a < all.length; a++) if (all[a].variableCollectionId === fidelity.id) primitiveByKey[key(all[a].name)] = all[a];
for (var p = 0; p < plan.primitives.length; p++) {
var prim = plan.primitives[p];
var primName = plan.fidelity + "/" + prim.name;
var pv = primitiveByKey[key(primName)] || localVariable(fidelity, primName);
pv.setValueForMode(fidelity.modes[0].modeId, { r: prim.high.r, g: prim.high.g, b: prim.high.b, a: 1 });
primitiveByKey[key(primName)] = pv;
report.primitives++;
}
function primitive(cssName) {
var m = cssName.match(/^(.*)-(\d{3})$/);
var name = m ? "color/" + m[1] + "/" + m[2] : "color/" + cssName;
return primitiveByKey[key(plan.fidelity + "/" + name)] || primitiveByKey[key(name)] || null;
}
all = await figma.variables.getLocalVariablesAsync("COLOR");
var byId = {};
for (var b = 0; b < all.length; b++) byId[all[b].id] = all[b];
for (var c = 0; c < all.length; c++) {
var lv = all[c];
if (lv.variableCollectionId === fidelity.id) continue;
for (var modeId in lv.valuesByMode) {
var value = lv.valuesByMode[modeId];
if (!value || value.type !== "VARIABLE_ALIAS" || !byId[value.id]) continue;
var m2 = byId[value.id].name.match(/(?:^|\/)color\/([a-z0-9-]+)\/(\d{3})$/);
if (!m2 || !plan.remap[m2[1]]) continue;
var to = primitive(plan.remap[m2[1]] + "-" + m2[2]);
if (to) { lv.setValueForMode(modeId, figma.variables.createVariableAlias(to)); report.remapped++; }
}
}
var themeMode = localCollections["03_Theme-Mode"];
var modes = ["light", "dark"];
var found = {};
if (themeMode) {
for (var d = 0; d < all.length; d++) {
var rv = all[d];
if (rv.variableCollectionId !== themeMode.id) continue;
for (var mm = 0; mm < modes.length; mm++) {
var prefix = plan.themeModes[modes[mm]] + "/";
if (rv.name.indexOf(prefix) !== 0) continue;
var roleKey = key(rv.name.slice(prefix.length));
var roles = plan.roles[modes[mm]];
for (var role in roles) {
if (key("color/" + role) !== roleKey) continue;
var target = primitive(roles[role]);
found[modes[mm] + ":" + role] = true;
if (target) { rv.setValueForMode(themeMode.modes[0].modeId, figma.variables.createVariableAlias(target)); report.roles++; }
else report.errors.push("No primitive " + roles[role] + " for " + role + ".");
}
}
}
}
for (var x = 0; x < modes.length; x++) {
for (var r in plan.roles[modes[x]]) if (!found[modes[x] + ":" + r]) report.missingRoles.push(plan.themeModes[modes[x]] + "/color/" + r.replace(/-/g, "/"));
}
return report;
}
return await themeKernKit(PLAN);

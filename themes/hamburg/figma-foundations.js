// Applies the KERN theme "Hamburg" (how: replace), made by kern-ux's create_theme. Run it in the team's copy of the KERN 2 Foundations.
const PLAN = {"name":"Hamburg","how":"replace","primitives":[{"name":"color/hamburg-primary/025","high":{"r":0.9444,"g":0.9552,"b":0.9692},"low":{"r":0.9538,"g":0.9538,"b":0.9538}},{"name":"color/hamburg-primary/050","high":{"r":0.9014,"g":0.9194,"b":0.9426},"low":{"r":0.9171,"g":0.9171,"b":0.9171}},{"name":"color/hamburg-primary/100","high":{"r":0.8584,"g":0.8869,"b":0.9237},"low":{"r":0.8833,"g":0.8833,"b":0.8833}},{"name":"color/hamburg-primary/150","high":{"r":0.7864,"g":0.829,"b":0.8838},"low":{"r":0.8238,"g":0.8238,"b":0.8238}},{"name":"color/hamburg-primary/200","high":{"r":0.7157,"g":0.7717,"b":0.8438},"low":{"r":0.7652,"g":0.7652,"b":0.7652}},{"name":"color/hamburg-primary/250","high":{"r":0.6572,"g":0.7243,"b":0.8105},"low":{"r":0.7169,"g":0.7169,"b":0.7169}},{"name":"color/hamburg-primary/300","high":{"r":0.6159,"g":0.6919,"b":0.7894},"low":{"r":0.6838,"g":0.6838,"b":0.6838}},{"name":"color/hamburg-primary/350","high":{"r":0.5486,"g":0.6366,"b":0.7492},"low":{"r":0.6277,"g":0.6277,"b":0.6277}},{"name":"color/hamburg-primary/400","high":{"r":0.4928,"g":0.5912,"b":0.717},"low":{"r":0.582,"g":0.582,"b":0.582}},{"name":"color/hamburg-primary/450","high":{"r":0.4367,"g":0.5446,"b":0.6821},"low":{"r":0.5353,"g":0.5353,"b":0.5353}},{"name":"color/hamburg-primary/500","high":{"r":0.3504,"g":0.4724,"b":0.6273},"low":{"r":0.4635,"g":0.4635,"b":0.4635}},{"name":"color/hamburg-primary/550","high":{"r":0.3002,"g":0.4309,"b":0.5959},"low":{"r":0.4225,"g":0.4225,"b":0.4225}},{"name":"color/hamburg-primary/600","high":{"r":0.2587,"g":0.3951,"b":0.5665},"low":{"r":0.3876,"g":0.3876,"b":0.3876}},{"name":"color/hamburg-primary/650","high":{"r":0.2123,"g":0.3547,"b":0.5323},"low":{"r":0.3484,"g":0.3484,"b":0.3484}},{"name":"color/hamburg-primary/700","high":{"r":0.151,"g":0.3038,"b":0.491},"low":{"r":0.2997,"g":0.2997,"b":0.2997}},{"name":"color/hamburg-primary/750","high":{"r":0.102,"g":0.2621,"b":0.4531},"low":{"r":0.2602,"g":0.2602,"b":0.2602}},{"name":"color/hamburg-primary/800","high":{"r":0.0347,"g":0.2125,"b":0.408},"low":{"r":0.2141,"g":0.2141,"b":0.2141}},{"name":"color/hamburg-primary/850","high":{"r":0,"g":0.1882,"b":0.3882},"low":{"r":0.1923,"g":0.1923,"b":0.1923}},{"name":"color/hamburg-primary/900","high":{"r":0,"g":0.1284,"b":0.2809},"low":{"r":0.1317,"g":0.1317,"b":0.1317}},{"name":"color/hamburg-primary/950","high":{"r":0,"g":0.0858,"b":0.204},"low":{"r":0.0885,"g":0.0885,"b":0.0885}},{"name":"color/hamburg-secondary/025","high":{"r":1,"g":0.9417,"b":0.9337},"low":{"r":0.9563,"g":0.9563,"b":0.9563}},{"name":"color/hamburg-secondary/050","high":{"r":1,"g":0.8946,"b":0.8802},"low":{"r":0.9216,"g":0.9216,"b":0.9216}},{"name":"color/hamburg-secondary/100","high":{"r":1,"g":0.8504,"b":0.8303},"low":{"r":0.8898,"g":0.8898,"b":0.8898}},{"name":"color/hamburg-secondary/150","high":{"r":1,"g":0.7701,"b":0.7405},"low":{"r":0.8339,"g":0.8339,"b":0.8339}},{"name":"color/hamburg-secondary/200","high":{"r":1,"g":0.6874,"b":0.6496},"low":{"r":0.7793,"g":0.7793,"b":0.7793}},{"name":"color/hamburg-secondary/250","high":{"r":1,"g":0.6146,"b":0.5714},"low":{"r":0.7344,"g":0.7344,"b":0.7344}},{"name":"color/hamburg-secondary/300","high":{"r":1,"g":0.5616,"b":0.5161},"low":{"r":0.7037,"g":0.7037,"b":0.7037}},{"name":"color/hamburg-secondary/350","high":{"r":0.9914,"g":0.4693,"b":0.424},"low":{"r":0.6516,"g":0.6516,"b":0.6516}},{"name":"color/hamburg-secondary/400","high":{"r":0.9751,"g":0.3913,"b":0.3507},"low":{"r":0.6086,"g":0.6086,"b":0.6086}},{"name":"color/hamburg-secondary/450","high":{"r":0.9513,"g":0.3061,"b":0.2763},"low":{"r":0.5643,"g":0.5643,"b":0.5643}},{"name":"color/hamburg-secondary/500","high":{"r":0.8978,"g":0.1512,"b":0.1609},"low":{"r":0.495,"g":0.495,"b":0.495}},{"name":"color/hamburg-secondary/550","high":{"r":0.8824,"g":0,"b":0.098},"low":{"r":0.4701,"g":0.4701,"b":0.4701}},{"name":"color/hamburg-secondary/600","high":{"r":0.7874,"g":0,"b":0.0822},"low":{"r":0.4168,"g":0.4168,"b":0.4168}},{"name":"color/hamburg-secondary/650","high":{"r":0.7124,"g":0,"b":0.0699},"low":{"r":0.3748,"g":0.3748,"b":0.3748}},{"name":"color/hamburg-secondary/700","high":{"r":0.619,"g":0,"b":0.0546},"low":{"r":0.3224,"g":0.3224,"b":0.3224}},{"name":"color/hamburg-secondary/750","high":{"r":0.5431,"g":0,"b":0.0421},"low":{"r":0.2799,"g":0.2799,"b":0.2799}},{"name":"color/hamburg-secondary/800","high":{"r":0.4542,"g":0,"b":0.0283},"low":{"r":0.23,"g":0.23,"b":0.23}},{"name":"color/hamburg-secondary/850","high":{"r":0.3751,"g":0,"b":0.0187},"low":{"r":0.1857,"g":0.1857,"b":0.1857}},{"name":"color/hamburg-secondary/900","high":{"r":0.2974,"g":0,"b":0.0113},"low":{"r":0.1421,"g":0.1421,"b":0.1421}},{"name":"color/hamburg-secondary/950","high":{"r":0.216,"g":0,"b":0.0057},"low":{"r":0.0963,"g":0.0963,"b":0.0963}}],"roles":{"light":{"action-default":"hamburg-primary-850","decorative-brand-default":"hamburg-secondary-550"},"dark":{"action-default":"hamburg-primary-150","decorative-brand-default":"hamburg-secondary-550"}},"modes":{"light":"Dachmarke-Light","dark":"Dachmarke-Dark"}};
const COLLECTIONS = {"primitives":"01_Fidelity","roles":"03_Theme-Mode","kern":{"light":"Dachmarke-Light","dark":"Dachmarke-Dark"},"fidelity":{"high":"High","low":"Low"}};
async function applyKernTheme(plan, collections) {
var report = { collection: null, modes: {}, created: 0, updated: 0, aliased: 0, missing: [], errors: [] };
function key(name) { return String(name).toLowerCase().replace(/[^a-z0-9/-]/g, "").replace(/\//g, "-"); }
var all = await figma.variables.getLocalVariableCollectionsAsync();
function collection(name) {
for (var i = 0; i < all.length; i++) if (key(all[i].name) === key(name)) return all[i];
return null;
}
var fidelity = collection(collections.primitives);
var themeMode = collection(collections.roles);
if (!fidelity || !themeMode) {
report.errors.push("This file has no local collections " + collections.primitives + " and " + collections.roles + ": run the script in the team's copy of the KERN 2 Foundations.");
return report;
}
report.collection = themeMode.name;
var variables = await figma.variables.getLocalVariablesAsync("COLOR");
var byKey = {};
for (var i = 0; i < variables.length; i++) {
var v = variables[i];
if (v.variableCollectionId === fidelity.id || v.variableCollectionId === themeMode.id) byKey[v.variableCollectionId + ":" + key(v.name)] = v;
}
function modeId(col, name) {
for (var i = 0; i < col.modes.length; i++) if (key(col.modes[i].name) === key(name)) return col.modes[i].modeId;
return null;
}
var high = modeId(fidelity, collections.fidelity.high) || fidelity.defaultModeId;
var low = modeId(fidelity, collections.fidelity.low);
for (var p = 0; p < plan.primitives.length; p++) {
var prim = plan.primitives[p];
var existing = byKey[fidelity.id + ":" + key(prim.name)];
var variable = existing || figma.variables.createVariable(prim.name, fidelity, "COLOR");
if (existing) report.updated++; else report.created++;
variable.setValueForMode(high, { r: prim.high.r, g: prim.high.g, b: prim.high.b, a: 1 });
if (low) variable.setValueForMode(low, { r: prim.low.r, g: prim.low.g, b: prim.low.b, a: 1 });
byKey[fidelity.id + ":" + key(prim.name)] = variable;
}
var roleVariables = variables.filter(function (v) { return v.variableCollectionId === themeMode.id; });
var modes = ["light", "dark"];
for (var m = 0; m < modes.length; m++) {
var mode = modes[m];
var id = modeId(themeMode, plan.modes[mode]);
if (!id && plan.how === "add") {
var source = modeId(themeMode, collections.kern[mode]);
if (!source) { report.errors.push("03_Theme-Mode has no mode " + collections.kern[mode] + " to copy."); continue; }
try {
id = themeMode.addMode(plan.modes[mode]);
} catch (error) {
report.errors.push("Figma refused a new mode (" + (error && error.message ? error.message : error) + "). Modes need a Professional plan or higher; run the theme again with how: replace.");
continue;
}
for (var r = 0; r < roleVariables.length; r++) {
var value = roleVariables[r].valuesByMode[source];
if (value !== undefined) roleVariables[r].setValueForMode(id, value);
}
}
if (!id) { report.errors.push("03_Theme-Mode has no mode " + plan.modes[mode] + "."); continue; }
report.modes[mode] = plan.modes[mode];
var roles = plan.roles[mode];
for (var role in roles) {
var target = byKey[themeMode.id + ":" + key("color/" + role)];
var primitive = byKey[fidelity.id + ":" + key("color/" + roles[role])];
if (!target) { if (report.missing.indexOf("color/" + role) < 0) report.missing.push("color/" + role); continue; }
if (!primitive) { report.errors.push("No primitive " + roles[role] + " for " + role + "."); continue; }
target.setValueForMode(id, figma.variables.createVariableAlias(primitive));
report.aliased++;
}
}
return report;
}
return await applyKernTheme(PLAN, COLLECTIONS);

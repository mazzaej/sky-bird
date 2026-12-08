const M = require('../match.js'), C = require('../data.js');
const cats = Object.fromEntries(C.map(c => [c.p, M.parseCategory(c)]));
let fail = 0;
// Every entry: no stray digit-only names, and every alias matches itself exactly.
for (const c of Object.values(cats)) for (const e of c.entries) {
  // A name ending in a number needs an explicit pop, or the number is read as the pop.
  if (e.pop > 40) { console.log('BAD POP', c.p, e.name, e.pop); fail++; }
  if (!e.name.trim()) { console.log('EMPTY NAME', c.p); fail++; }
  for (const k of e.keys) { const r = M.match(c, k); if (r.kind !== 'exact' || r.entry !== e) { console.log('ALIAS', c.p, k, r.kind, r.entry && r.entry.name); fail++; } }
}
const T = (p, input, kind, name) => {
  const r = M.match(cats[p], input);
  const got = r.entry ? r.entry.name : r.options ? r.options.map(o => o.name).join(',') : '';
  const ok = r.kind === kind && (!name || got.split(',').includes(name) || got === name);
  if (!ok) fail++;
  console.log((ok ? 'ok  ' : 'FAIL') + ` [${p.replace('Name a','').trim()}] "${input}" -> ${r.kind} ${got}`);
};
T('Name a fruit', 'Apples', 'exact', 'Apple');
T('Name a fruit', 'BANANA!', 'exact', 'Banana');
T('Name a fruit', 'pomegranite', 'fixed', 'Pomegranate');
T('Name a fruit', 'stawberry', 'fixed', 'Strawberry');
T('Name a fruit', 'cherries', 'exact', 'Cherry');
T('Name a fruit', 'lichee', 'fixed', 'Lychee');
T('Name a fruit', 'rambootan', 'fixed', 'Rambutan');
T('Name a fruit', 'chair', 'miss');
T('Name a vegetable', 'brocolli', 'fixed', 'Broccoli');
T('Name a vegetable', 'zuchini', 'fixed', 'Zucchini');
T('Name a vegetable', 'brussel sprouts', 'exact', 'Brussels Sprout');
T('Name a US state', 'Massachusets', 'fixed', 'Massachusetts');
T('Name a US state', 'missisippi', 'fixed', 'Mississippi');
T('Name a US state', 'conneticut', 'fixed', 'Connecticut');
T('Name a US state', 'massachu', 'suggest', 'Massachusetts');
T('Name a US state', 'iowa', 'exact', 'Iowa');
T('Name a US state', 'ohoi', 'fixed', 'Ohio');
T('Name a dinosaur', 'T-Rex', 'exact', 'Tyrannosaurus Rex');
T('Name a dinosaur', 'trycerotops', 'fixed', 'Triceratops');
T('Name a dinosaur', 'pachycephlosaurus', 'fixed', 'Pachycephalosaurus');
T('Name a Shakespeare play', "A Midsummer Night's Dream", 'exact');
T('Name a Shakespeare play', 'Romeo & Juliet', 'exact', 'Romeo And Juliet');
T('Name a Shakespeare play', 'mackbeth', 'fixed', 'Macbeth');
T('Name a cheese', 'gruyère', 'exact', 'Gruyere');
T('Name a cheese', 'parmesean', 'fixed', 'Parmesan');
T('Name a chemical element', 'aluminium', 'exact', 'Aluminum');
T('Name a chemical element', 'molybdenum', 'exact');
T('Name a chemical element', 'tungstun', 'fixed', 'Tungsten');
T('Name a planet or dwarf planet', 'jupitor', 'fixed', 'Jupiter');
T('Name a planet or dwarf planet', 'sun', 'miss');
T('Name a color', 'grey', 'exact', 'Gray');
T('Name a color', 'lime', 'exact');
T('Name a bird', 'flamingoes', 'exact', 'Flamingo');
T('Name a bird', 'hummingbrid', 'fixed', 'Hummingbird');
T('Name a dog breed', 'chiuaua', 'fixed', 'Chihuahua');
T('Name a dog breed', 'golden', 'suggest', 'Golden Retriever');
T('Name a dog breed', 'retriever', 'suggest', 'Labrador');
T('Name a capital city in Europe', 'vatican', 'suggest', 'Vatican City');
T('Name a dog breed', 'dachsund', 'fixed', 'Dachshund');
T('Name a US president', 'Lincon', 'fixed', 'Abraham Lincoln');
T('Name a US president', 'jfk', 'exact');
T('Name a greek god or goddess'.replace('greek','Greek'), 'persephonee', 'fixed', 'Persephone');
T('Name a gemstone', "tiger's eye", 'exact', 'Tigers Eye');
T('Name a word from the NATO phonetic alphabet', 'X-ray', 'exact', 'X Ray');
console.log(fail ? `\n${fail} FAILED` : '\nall passed', '| categories:', C.length, '| answers:', Object.values(cats).reduce((s, c) => s + c.entries.length, 0));
process.exit(fail ? 1 : 0);

/* ---------- 🏷️ Produits (magasins suisses) & compositeur de repas ----------
 * Produits saisis par Killian : prix en CHF, taille du paquet, macros pour 100 g / 100 ml.
 * Stockés à part (coachKillian.produits), synchronisés comme une liste (fusion par id + suppressions).
 * Les produits de base Lidl/Aldi sont pré-remplis avec des prix relevés en ligne. Pour pré-remplir des produits envoyés en photo,
 * ajoute-les à DEFAULT_PRODUCTS puis augmente PRODUCTS_REV (ils sont ajoutés une seule fois). */
const PRODUCTS_KEY = 'coachKillian.produits';
const COMPOSE_KEY = 'coachKillian.compositeur';
const PRODUCT_STORES = ['Coop', 'Migros', 'Lidl', 'Aldi', 'Denner', 'Autre'];
const PRODUCTS_REV = 2;
// Prix relevés le 27.12.2026 sur les sites Lidl Suisse (sortiment.lidl.ch) et Aldi Suisse (aldi-suisse.ch / aldi-now.ch).
// Macros pour 100 g / 100 ml : table Ciqual 2025 (chocolat 90 % : valeurs d’étiquette J.D. Gross ; whey : USDA),
// kcal = 4 × protéines + 4 × glucides + 9 × lipides. Prix indicatifs, modifiables dans la fiche produit.
const DEFAULT_PRODUCTS = [
  { id: 'dp-lidl-lait-entier', name: 'Lait entier', store: 'Lidl', price: 1.39, packQty: 1000, unit: 'ml', kcal100: 62, p100: 3.3, g100: 4.8, l100: 3.3, notes: 'Prix indicatif Lidl Suisse (modifiable) · lait entier 3,5 % pasteurisé, 1 l' },
  { id: 'dp-lidl-lait-demi', name: 'Lait demi-écrémé', store: 'Lidl', price: 1.39, packQty: 1000, unit: 'ml', kcal100: 46, p100: 3.19, g100: 4.9, l100: 1.54, notes: 'Prix indicatif Lidl Suisse (modifiable) · lait drink 2,5 % pasteurisé, 1 l' },
  { id: 'dp-lidl-avoine', name: 'Flocons d’avoine fins', store: 'Lidl', price: 0.69, packQty: 500, unit: 'g', kcal100: 344, p100: 10.6, g100: 57.7, l100: 7.82, notes: 'Prix indicatif Lidl Suisse (modifiable) · Crownfield, 500 g' },
  { id: 'dp-lidl-oeufs', name: 'Œufs', store: 'Lidl', price: 3.29, packQty: null, unit: 'g', kcal100: 140, p100: 12.8, g100: 0.06, l100: 9.83, notes: 'Prix indicatif Lidl Suisse (modifiable) · 6 œufs suisses plein air, 3,29 CHF la boîte' },
  { id: 'dp-lidl-fromage-blanc', name: 'Fromage blanc', store: 'Lidl', price: 1.29, packQty: 500, unit: 'g', kcal100: 74, p100: 7.28, g100: 3.86, l100: 3.23, notes: 'Prix indicatif Lidl Suisse (modifiable) · séré maigre, 500 g' },
  { id: 'dp-lidl-yaourt-grec', name: 'Yaourt grec', store: 'Lidl', price: 2.19, packQty: 500, unit: 'g', kcal100: 100, p100: 3.02, g100: 3.73, l100: 8.16, notes: 'Prix indicatif Lidl Suisse (modifiable) · yogourt grec nature, 500 g' },
  { id: 'dp-lidl-cacahuete', name: 'Beurre de cacahuète', store: 'Lidl', price: 2.75, packQty: 350, unit: 'g', kcal100: 621, p100: 22.2, g100: 17.3, l100: 51.4, notes: 'Prix indicatif Lidl Suisse (modifiable) · 350 g' },
  { id: 'dp-lidl-bananes', name: 'Bananes', store: 'Lidl', price: 1.19, packQty: 1000, unit: 'g', kcal100: 88, p100: 1.06, g100: 19.7, l100: 0.5, notes: 'Prix indicatif Lidl Suisse (modifiable) · 1 kg' },
  { id: 'dp-lidl-miel', name: 'Miel', store: 'Lidl', price: 3.45, packQty: 500, unit: 'g', kcal100: 331, p100: 0.65, g100: 82.1, l100: 0, notes: 'Prix indicatif Lidl Suisse (modifiable) · miel de fleurs, 500 g' },
  { id: 'dp-lidl-riz', name: 'Riz', store: 'Lidl', price: 2.99, packQty: 1000, unit: 'g', kcal100: 348, p100: 7.08, g100: 78.4, l100: 0.63, notes: 'Prix indicatif Lidl Suisse (modifiable) · riz basmati fairtrade, 1 kg, cru' },
  { id: 'dp-lidl-pates', name: 'Pâtes', store: 'Lidl', price: 1.19, packQty: 1000, unit: 'g', kcal100: 353, p100: 12, g100: 72.7, l100: 1.6, notes: 'Prix indicatif Lidl Suisse (modifiable) · spaghetti, 1 kg, crus' },
  { id: 'dp-lidl-poulet', name: 'Filets de poulet', store: 'Lidl', price: 7.49, packQty: 500, unit: 'g', kcal100: 107, p100: 23.4, g100: 0, l100: 1.5, notes: 'Prix indicatif Lidl Suisse (modifiable) · blanc de poulet, 500 g' },
  { id: 'dp-lidl-steak', name: 'Steak haché', store: 'Lidl', price: 7.99, packQty: 500, unit: 'g', kcal100: 130, p100: 21.9, g100: 0.3, l100: 4.59, notes: 'Prix indicatif Lidl Suisse (modifiable) · viande hachée de bœuf, 500 g · macros bœuf haché 5 %' },
  { id: 'dp-lidl-saumon', name: 'Saumon', store: 'Lidl', price: 2.99, packQty: 250, unit: 'g', kcal100: 194, p100: 20.5, g100: 0, l100: 12.4, notes: 'Prix indicatif Lidl Suisse (modifiable) · filet de saumon sauvage, 250 g' },
  { id: 'dp-lidl-thon', name: 'Thon au naturel', store: 'Lidl', price: 1.29, packQty: 150, unit: 'g', kcal100: 143, p100: 26.8, g100: 0, l100: 3.94, notes: 'Prix indicatif Lidl Suisse (modifiable) · MSC thon au naturel, 150 g égoutté' },
  { id: 'dp-lidl-pdt', name: 'Pommes de terre', store: 'Lidl', price: 2.45, packQty: 1500, unit: 'g', kcal100: 74, p100: 2.02, g100: 16.2, l100: 0.09, notes: 'Prix indicatif Lidl Suisse (modifiable) · pommes de terre suisses, 1,5 kg' },
  { id: 'dp-lidl-huile', name: 'Huile d’olive', store: 'Lidl', price: 6.99, packQty: 1000, unit: 'ml', kcal100: 900, p100: 0.25, g100: 0, l100: 99.9, notes: 'Prix indicatif Lidl Suisse (modifiable) · huile d’olive vierge, 1 l' },
  { id: 'dp-lidl-lentilles', name: 'Lentilles vertes', store: 'Lidl', price: 1.29, packQty: 260, unit: 'g', kcal100: 82, p100: 6.83, g100: 12.3, l100: 0.64, notes: 'Prix indicatif Lidl Suisse (modifiable) · lentilles en boîte, 260 g égoutté (déjà cuites)' },
  { id: 'dp-lidl-avocat', name: 'Avocat', store: 'Lidl', price: 1.79, packQty: 700, unit: 'g', kcal100: 192, p100: 1.56, g100: 0, l100: 20.6, notes: 'Prix indicatif Lidl Suisse (modifiable) · filet de 700 g' },
  { id: 'dp-lidl-amandes', name: 'Amandes', store: 'Lidl', price: 1.99, packQty: 200, unit: 'g', kcal100: 575, p100: 18.8, g100: 9.51, l100: 51.3, notes: 'Prix indicatif Lidl Suisse (modifiable) · amandes entières, 200 g' },
  { id: 'dp-lidl-creme', name: 'Crème fraîche', store: 'Lidl', price: 2.25, packQty: 200, unit: 'g', kcal100: 284, p100: 2.32, g100: 1.38, l100: 29.9, notes: 'Prix indicatif Lidl Suisse (modifiable) · crème fraîche nature, 200 g' },
  { id: 'dp-lidl-fromage-rape', name: 'Fromage râpé', store: 'Lidl', price: 3.49, packQty: 250, unit: 'g', kcal100: 396, p100: 29.7, g100: 0, l100: 30.8, notes: 'Prix indicatif Lidl Suisse (modifiable) · emmentaler AOP râpé, 250 g' },
  { id: 'dp-lidl-pain', name: 'Pain complet', store: 'Lidl', price: 1.19, packQty: 500, unit: 'g', kcal100: 215, p100: 8.66, g100: 41.2, l100: 1.7, notes: 'Prix indicatif Lidl Suisse (modifiable) · toast blé complet, 500 g' },
  { id: 'dp-lidl-beurre', name: 'Beurre', store: 'Lidl', price: 3.95, packQty: 250, unit: 'g', kcal100: 752, p100: 0.64, g100: 0.71, l100: 83, notes: 'Prix indicatif Lidl Suisse (modifiable) · 250 g' },
  { id: 'dp-lidl-farine', name: 'Farine', store: 'Lidl', price: 0.99, packQty: 1000, unit: 'g', kcal100: 335, p100: 10, g100: 71.5, l100: 1, notes: 'Prix indicatif Lidl Suisse (modifiable) · farine blanche, 1 kg' },
  { id: 'dp-lidl-sucre', name: 'Sucre', store: 'Lidl', price: 1.49, packQty: 1000, unit: 'g', kcal100: 399, p100: 0, g100: 99.7, l100: 0, notes: 'Prix indicatif Lidl Suisse (modifiable) · sucre cristallisé fin, 1 kg' },
  { id: 'dp-lidl-coco', name: 'Lait de coco', store: 'Lidl', price: 1.39, packQty: 400, unit: 'ml', kcal100: 198, p100: 1.94, g100: 4.29, l100: 19.2, notes: 'Prix indicatif Lidl Suisse (modifiable) · 400 ml' },
  { id: 'dp-lidl-sauce-tomate', name: 'Sauce tomate', store: 'Lidl', price: 0.83, packQty: 400, unit: 'ml', kcal100: 34, p100: 2.04, g100: 4.71, l100: 0.75, notes: 'Prix indicatif Lidl Suisse (modifiable) · 400 ml' },
  { id: 'dp-lidl-oignons', name: 'Oignons', store: 'Lidl', price: 1.69, packQty: 1000, unit: 'g', kcal100: 35, p100: 1.1, g100: 6.25, l100: 0.62, notes: 'Prix indicatif Lidl Suisse (modifiable) · oignons jaunes suisses, 1 kg' },
  { id: 'dp-lidl-carottes', name: 'Carottes', store: 'Lidl', price: 1.95, packQty: 1000, unit: 'g', kcal100: 28, p100: 0.78, g100: 5.16, l100: 0.5, notes: 'Prix indicatif Lidl Suisse (modifiable) · carottes suisses, 1 kg' },
  { id: 'dp-lidl-pommes', name: 'Pommes', store: 'Lidl', price: 2.19, packQty: 1000, unit: 'g', kcal100: 50, p100: 0.25, g100: 11.6, l100: 0.25, notes: 'Prix indicatif Lidl Suisse (modifiable) · pommes rouges suisses, 1 kg' },
  { id: 'dp-lidl-haricots-verts', name: 'Haricots verts', store: 'Lidl', price: 3.85, packQty: 1000, unit: 'g', kcal100: 28, p100: 1.79, g100: 4.76, l100: 0.21, notes: 'Prix indicatif Lidl Suisse (modifiable) · haricots verts suisses, 1 kg' },
  { id: 'dp-lidl-whey', name: 'Whey', store: 'Lidl', price: 17.99, packQty: 420, unit: 'g', kcal100: 352, p100: 78.13, g100: 6.25, l100: 1.56, notes: 'Prix indicatif Lidl Suisse (modifiable) · whey protein, 420 g' },
  { id: 'dp-lidl-chocolat-90', name: 'Chocolat noir 90 %', store: 'Lidl', price: 2.29, packQty: 125, unit: 'g', kcal100: 562, p100: 11.5, g100: 16.6, l100: 50, notes: 'Prix indicatif Lidl Suisse (modifiable) · J.D. Gross, tablette 125 g' },
  { id: 'dp-aldi-lait-entier', name: 'Lait entier', store: 'Aldi', price: 1.39, packQty: 1000, unit: 'ml', kcal100: 62, p100: 3.3, g100: 4.8, l100: 3.3, notes: 'Prix indicatif Aldi Suisse (modifiable) · Milfina lait entier 3,5 % pasteurisé, 1 l' },
  { id: 'dp-aldi-avoine', name: 'Flocons d’avoine fins', store: 'Aldi', price: 0.69, packQty: 500, unit: 'g', kcal100: 344, p100: 10.6, g100: 57.7, l100: 7.82, notes: 'Prix indicatif Aldi Suisse (modifiable) · Golden Bridge flocons fermes, 500 g' },
  { id: 'dp-aldi-beurre', name: 'Beurre', store: 'Aldi', price: 3.95, packQty: 250, unit: 'g', kcal100: 752, p100: 0.64, g100: 0.71, l100: 83, notes: 'Prix indicatif Aldi Suisse (modifiable) · 250 g' },
  { id: 'dp-aldi-riz', name: 'Riz', store: 'Aldi', price: 1.99, packQty: 500, unit: 'g', kcal100: 348, p100: 7.08, g100: 78.4, l100: 0.63, notes: 'Prix indicatif Aldi Suisse (modifiable) · riz basmati bio, 500 g, cru' },
  { id: 'dp-aldi-huile', name: 'Huile d’olive', store: 'Aldi', price: 5.49, packQty: 500, unit: 'ml', kcal100: 900, p100: 0.25, g100: 0, l100: 99.9, notes: 'Prix indicatif Aldi Suisse (modifiable) · Lyttos huile d’olive vierge extra de Grèce, 500 ml' },
  { id: 'dp-aldi-yaourt-grec', name: 'Yaourt grec', store: 'Aldi', price: 2.19, packQty: 500, unit: 'g', kcal100: 100, p100: 3.02, g100: 3.73, l100: 8.16, notes: 'Prix indicatif Aldi Suisse (modifiable) · yogourt à la grecque nature, 500 g' },
  { id: 'dp-aldi-steak', name: 'Steak haché', store: 'Aldi', price: 9.99, packQty: 650, unit: 'g', kcal100: 130, p100: 21.9, g100: 0.3, l100: 4.59, notes: 'Prix indicatif Aldi Suisse (modifiable) · viande hachée de bœuf, 650 g · macros bœuf haché 5 %' },
  { id: 'dp-aldi-miel', name: 'Miel', store: 'Aldi', price: 2.39, packQty: 500, unit: 'g', kcal100: 331, p100: 0.65, g100: 82.1, l100: 0, notes: 'Prix indicatif Aldi Suisse (modifiable) · miel forêt en flacon doseur, 500 g' },
  { id: 'dp-aldi-poulet', name: 'Filets de poulet', store: 'Aldi', price: 6.99, packQty: 300, unit: 'g', kcal100: 107, p100: 23.4, g100: 0, l100: 1.5, notes: 'Prix indicatif Aldi Suisse (modifiable) · poitrine de poulet suisse, 300 g' },
  { id: 'dp-aldi-cacahuete', name: 'Beurre de cacahuète', store: 'Aldi', price: 2.65, packQty: 250, unit: 'g', kcal100: 621, p100: 22.2, g100: 17.3, l100: 51.4, notes: 'Prix indicatif Aldi Suisse (modifiable) · purée de cacahuètes creamy bio, 250 g' }
];
const PRODUCTS_ADDED = { 2: DEFAULT_PRODUCTS.map(p => p.id) };

const pNum = v => { if (v === '' || v == null) return null; const n = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : null; };
const chf = n => (Math.round((n || 0) * 100) / 100).toFixed(2).replace('.', ',') + ' CHF';
const chfShort = n => (Math.round((n || 0) * 100) / 100).toFixed(2).replace('.', ',');

function productSanitize(p) {
  if (!p || !p.id || !String(p.name || '').trim()) return null;
  return {
    id: String(p.id), name: String(p.name).trim().slice(0, 80),
    store: PRODUCT_STORES.includes(p.store) ? p.store : 'Autre',
    price: pNum(p.price), packQty: pNum(p.packQty) || null, unit: p.unit === 'ml' ? 'ml' : 'g',
    kcal100: pNum(p.kcal100) ?? 0, p100: pNum(p.p100) ?? 0, g100: pNum(p.g100) ?? 0, l100: pNum(p.l100) ?? 0,
    notes: String(p.notes || '').slice(0, 200), updatedAt: +p.updatedAt || 0,
    userEdited: !!p.userEdited
  };
}
function productsFresh() { return { rev: PRODUCTS_REV, items: DEFAULT_PRODUCTS.map(p => productSanitize(p)).filter(Boolean) }; }
function productsMigrate(d) {
  const st = { rev: +d.rev || 1, items: (Array.isArray(d.items) ? d.items : []).map(productSanitize).filter(Boolean) };
  for (let v = st.rev + 1; v <= PRODUCTS_REV; v++) {
    for (const id of PRODUCTS_ADDED[v] || []) {
      const def = DEFAULT_PRODUCTS.find(p => p.id === id);
      const existing = st.items.find(x => x.id === id);
      // Un prix (ou une fiche) modifié par Killian n'est jamais réécrit par le catalogue.
      if (existing && existing.userEdited) continue;
      if (!existing) st.items.push(productSanitize(def));
    }
  }
  st.rev = PRODUCTS_REV;
  return st;
}
function productsLoad() {
  try { const raw = localStorage.getItem(PRODUCTS_KEY); if (raw) return productsMigrate(JSON.parse(raw)); } catch (e) { console.warn('produits', e); }
  return productsFresh();
}
let PR = productsLoad();
function productsSave() {
  try { localStorage.setItem(PRODUCTS_KEY, JSON.stringify(PR)); } catch { toast('Stockage plein'); }
  scheduleSync();
}
const productById = id => PR.items.find(p => p.id === id);

/* prix pour 100 g/ml et pour 1 kg/L ; null si prix ou taille du paquet manquant */
function productPer100(p) { return p && p.price != null && p.packQty > 0 ? p.price / p.packQty * 100 : null; }
function productCost(p, qty) { const per = productPer100(p); return per == null ? null : per * (qty || 0) / 100; }

function saveProduct(data, id) {
  const prev = id ? productById(id) : null;
  const clean = productSanitize({ ...data, id: id || 'p-' + uid(), updatedAt: Date.now(), userEdited: true });
  if (!clean) return null;
  if (prev && !prev.userEdited && prev.price === clean.price && prev.name === clean.name) clean.userEdited = true;
  const i = PR.items.findIndex(p => p.id === clean.id);
  if (i >= 0) PR.items[i] = clean; else PR.items.push(clean);
  productsSave();
  return clean;
}
function updateProductPrice(id, raw) {
  const p = productById(id);
  const price = pNum(raw);
  if (!p || price == null) return null;
  p.price = Math.round(price * 100) / 100;
  p.updatedAt = Date.now();
  p.userEdited = true;
  productsSave();
  return p;
}

function deleteProduct(id) {
  PR.items = PR.items.filter(p => p.id !== id);
  COMP.lines = COMP.lines.filter(l => l.productId !== id);
  composeSave(); productsSave();
}

/* ---------- Compositeur ---------- */
function composeFresh() { return { name: '', portions: 1, lines: [] }; }
function composeLoad() {
  try {
    const d = JSON.parse(localStorage.getItem(COMPOSE_KEY) || 'null');
    if (d && Array.isArray(d.lines)) return { name: String(d.name || ''), portions: Math.max(1, Math.round(+d.portions || 1)), lines: d.lines.filter(l => l && l.productId).map(l => ({ productId: String(l.productId), qty: pNum(l.qty) ?? 0 })) };
  } catch { }
  return composeFresh();
}
let COMP = composeLoad();
function composeSave() { try { localStorage.setItem(COMPOSE_KEY, JSON.stringify(COMP)); } catch { } }

function composeAdd(productId, qty) {
  if (!productById(productId)) return;
  const line = COMP.lines.find(l => l.productId === productId);
  if (line) { if (qty) line.qty = (+line.qty || 0) + qty; }
  else COMP.lines.push({ productId, qty: qty ?? 100 });
  composeSave();
}
function composeTotals(comp = COMP) {
  const portions = Math.max(1, Math.round(+comp.portions || 1));
  const t = { kcal: 0, p: 0, g: 0, l: 0, cost: 0, priced: 0, unpriced: 0, count: 0, portions };
  for (const l of comp.lines) {
    const p = productById(l.productId); if (!p) continue;
    const q = pNum(l.qty) || 0, f = q / 100;
    t.count++;
    t.kcal += p.kcal100 * f; t.p += p.p100 * f; t.g += p.g100 * f; t.l += p.l100 * f;
    const c = productCost(p, q);
    if (c == null) t.unpriced++; else { t.cost += c; t.priced++; }
  }
  t.per = { kcal: t.kcal / portions, p: t.p / portions, g: t.g / portions, l: t.l / portions, cost: t.cost / portions };
  return t;
}
const composeName = () => (COMP.name || '').trim() || 'Repas composé';
const qtyLabel = (q, unit) => `${nb(Math.round(q * 10) / 10)} ${unit}`;

function composeToJournal() {
  const t = composeTotals();
  if (!t.count) return toast('Ajoute au moins un produit');
  const per = t.portions > 1;
  const m = per ? t.per : t;
  return addEntry({ name: composeName(), kcal: m.kcal, p: m.p, g: m.g, l: m.l }, per ? `1 portion sur ${t.portions}` : 'repas composé');
}
function composeToRecipes() {
  const t = composeTotals();
  if (!t.count) return null;
  const portions = t.portions;
  const ing = COMP.lines.map(l => { const p = productById(l.productId); return p ? [Math.round((pNum(l.qty) || 0) / portions * 10) / 10, p.unit, p.name + (p.store !== 'Autre' ? ` (${p.store})` : '')] : null; }).filter(Boolean);
  const costNote = t.priced ? `Coût estimé : ≈ ${chf(t.per.cost)} par portion${t.unpriced ? ` (${t.unpriced} produit${t.unpriced > 1 ? 's' : ''} sans prix)` : ''}.` : '';
  const r = {
    id: 'm-' + uid(), mine: true, cat: 'mine', type: 'repas', source: 'produits', name: composeName(), e: '🏷️', time: '—',
    kcal: r0(t.per.kcal), p: r1(t.per.p), g: r1(t.per.g), l: r1(t.per.l),
    ing, steps: ['Recette composée à partir de tes produits (onglet Produits).'],
    note: [`Ingrédients pour 1 portion${portions > 1 ? ` (recette composée pour ${portions} portions)` : ''}.`, costNote].filter(Boolean).join(' '),
    created: todayKey()
  };
  (S.myRecipes ||= []).push(r); save();
  return r;
}
function shopUpsertExact(name, amount) {
  const n = shopNorm(name);
  let it = C.items.find(i => shopNorm(i.name) === n);
  if (!it) {
    it = { id: uid(), name: name.charAt(0).toUpperCase() + name.slice(1), cat: shopGuessCat(name), qty: '', done: false };
    if (!C.cats.some(c => c.id === it.cat)) it.cat = 'autre';
    C.items.push(it);
  }
  if (it.done) { it.done = false; it.qty = ''; }
  if (amount) it.qty = mergeQty(it.qty, amount);
  return it;
}
function composeToShop() {
  const lines = COMP.lines.map(l => ({ p: productById(l.productId), qty: pNum(l.qty) || 0 })).filter(x => x.p);
  if (!lines.length) return 0;
  const parts = [];
  for (const { p, qty } of lines) {
    const amount = qty > 0 ? { dim: p.unit, v: qty } : null;
    // nom exact du produit : ne pas le fusionner avec un article générique (« Ailes de poulet » ≠ « Filets de poulet »)
    const it = shopUpsertExact(p.name, amount);
    parts.push({ itemId: it.id, amount: amount ? { dim: amount.dim, v: amount.v, lbl: '' } : null });
  }
  C.menus ||= [];
  C.menus.push({ id: 'm-' + uid(), recipeId: 'compose-' + uid(), name: composeName(), mult: 1, parts });
  shopSave(); renderShop();
  return parts.length;
}

/* ---------- Courses : prix estimés depuis Mes produits ---------- */
function cheapestProduct(list) {
  const priced = list.filter(p => productPer100(p) != null);
  if (!priced.length) return list[0] || null;
  return priced.slice().sort((a, b) => productPer100(a) - productPer100(b))[0];
}
function productForShopItem(name) {
  const n = shopNorm(name);
  const exact = PR.items.filter(p => shopNorm(p.name) === n);
  if (exact.length) return cheapestProduct(exact);
  // « Riz » (liste) ↔ « Riz basmati » (produit) : même début de nom.
  // Si Lidl et Aldi ont le même produit, on garde le moins cher aux 100 g.
  const loose = PR.items.filter(p => { const pn = shopNorm(p.name); return n.length >= 3 && (pn.startsWith(n + ' ') || n.startsWith(pn + ' ')); });
  if (!loose.length) return null;
  const names = new Set(loose.map(p => shopNorm(p.name)));
  if (names.size === 1) return cheapestProduct(loose);
  return loose.length === 1 ? loose[0] : null;
}
function shopItemEstimate(it) {
  const p = productForShopItem(it.name);
  if (!p || productPer100(p) == null) return null;
  const q = it.qty ? parseQtyText(it.qty) : null;
  if (q && (q.dim === 'g' || q.dim === 'ml') && q.dim === p.unit) return { cost: productCost(p, q.v), kind: 'qty', product: p };
  if (q && q.dim !== 'n' && q.dim !== p.unit) return { cost: p.price, kind: 'pack', product: p };
  if (!q || q.dim === 'n') {
    const packs = q && q.dim === 'n' && q.v >= 1 && !q.word ? Math.round(q.v) : 1;
    return { cost: p.price * packs, kind: 'pack', product: p, packs };
  }
  return { cost: p.price, kind: 'pack', product: p };
}
function shopBudget() {
  let total = 0, n = 0;
  for (const it of C.items) { const e = shopItemEstimate(it); if (e) { total += e.cost; n++; } }
  return { total, n };
}

/* ---------- Rendu ---------- */
let productStore = 'all', productQuery = '', priceEditId = null;
function renderProducts() {
  const pane = $('#produitsPane'); if (!pane) return;
  const q = shopNorm(productQuery);
  const list = PR.items.filter(p => (productStore === 'all' || p.store === productStore) && (!q || shopNorm(p.name + ' ' + p.store + ' ' + p.notes).includes(q)))
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  $('#productStores').innerHTML = ['all', ...PRODUCT_STORES].map(s => `<button class="chip ${productStore === s ? 'active' : ''}" data-ps="${s}">${s === 'all' ? 'Tous' : s}</button>`).join('');
  $('#productCount').textContent = PR.items.length ? `${PR.items.length} produit${PR.items.length > 1 ? 's' : ''}` : '';
  $('#productList').innerHTML = list.length ? list.map(productCard).join('') : PR.items.length
    ? '<li class="empty">Aucun produit pour ce filtre.</li>'
    : `<li class="empty pr-empty"><b>Aucun produit pour l’instant.</b><br>Ajoute tes produits Coop, Migros, Lidl, Aldi ou Denner à la main avec le prix et les macros de l’étiquette, scanne l’étiquette, ou envoie les photos de tes produits à Coach.</li>`;
  renderComposer();
}
function productCard(p) {
  const u = p.unit, per = productPer100(p);
  const priceLabel = p.price != null ? chf(p.price) : 'Prix';
  const pack = p.packQty ? ` · ${qtyLabel(p.packQty, u)}` : '';
  const perTxt = per == null ? '' : `<span class="pr-per">≈ ${chfShort(per)} / 100 ${u} · ${chfShort(per * 10)} / ${u === 'ml' ? 'L' : 'kg'}</span>`;
  const inComp = COMP.lines.some(l => l.productId === p.id);
  const editing = priceEditId === p.id;
  const priceBlock = editing
    ? `<div class="pr-price-edit">
        <input class="pr-price-input" data-pprice-input="${esc(p.id)}" inputmode="decimal" enterkeyhint="done" value="${p.price != null ? chfShort(p.price) : ''}" aria-label="Nouveau prix en CHF">
        <button type="button" class="btn small" data-pok="${esc(p.id)}">OK</button>
        <button type="button" class="btn small ghost" data-pcancel="${esc(p.id)}">Annuler</button>
      </div>`
    : `<div class="pr-price"><button type="button" class="pr-price-btn" data-pprice="${esc(p.id)}" aria-label="Modifier le prix de ${esc(p.name)}">${priceLabel} ✎</button>${pack} ${perTxt}</div>`;
  return `<li class="pr-card" data-product="${esc(p.id)}">
    <div class="pr-top"><span class="pr-name">${esc(p.name)}</span><span class="pr-store pr-${p.store.toLowerCase()}">${esc(p.store)}</span></div>
    <div class="pr-macros"><span><b>${fmt(p.kcal100)}</b> kcal</span><span>P ${nb(r1(p.p100))}</span><span>G ${nb(r1(p.g100))}</span><span>L ${nb(r1(p.l100))}</span><small>/ 100 ${u}</small></div>
    ${priceBlock}
    ${p.notes ? `<div class="pr-notes">${esc(p.notes)}</div>` : ''}
    <div class="pr-actions">
      <button class="btn small" data-padd="${esc(p.id)}">${inComp ? '✓ Dans le repas' : '＋ Composer'}</button>
      <button class="btn small ghost" data-pedit="${esc(p.id)}">Modifier</button>
      <button class="btn small ghost danger-text" data-pdel="${esc(p.id)}">Supprimer</button>
    </div></li>`;
}
function composerTotalsHtml() {
  const t = composeTotals();
  const multi = t.portions > 1;
  const cost = t.priced ? `≈ ${chf(t.cost)}` : '—';
  return `<div class="macro-line cp-tot"><span class="pill"><b>${fmt(t.kcal)}</b> kcal</span><span class="pill">P ${nb(r1(t.p))} g</span><span class="pill">G ${nb(r1(t.g))} g</span><span class="pill">L ${nb(r1(t.l))} g</span></div>
    <p class="cp-cost">Coût estimé : <b>${cost}</b>${t.unpriced ? ` <small class="muted">(${t.unpriced} produit${t.unpriced > 1 ? 's' : ''} sans prix)</small>` : ''}</p>
    ${multi ? `<p class="cp-per">Par portion (${t.portions}) : <b>${fmt(t.per.kcal)} kcal</b> · P ${nb(r1(t.per.p))} · G ${nb(r1(t.per.g))} · L ${nb(r1(t.per.l))}${t.priced ? ` · ≈ ${chf(t.per.cost)}` : ''}</p>` : ''}`;
}
function renderComposer() {
  const box = $('#composer'); if (!box) return;
  COMP.lines = COMP.lines.filter(l => productById(l.productId));
  const opts = id => PR.items.slice().sort((a, b) => a.name.localeCompare(b.name, 'fr')).map(p => `<option value="${esc(p.id)}"${p.id === id ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
  box.innerHTML = `<div class="card-head"><h2>🥣 Composer un repas / une recette</h2></div>
    <p class="hint">Choisis tes produits et les quantités : calories, macros et coût en CHF se calculent tout seuls.</p>
    ${COMP.lines.length ? `<ul class="cp-lines">${COMP.lines.map((l, i) => { const p = productById(l.productId); return `<li>
        <select data-cp-prod="${i}" aria-label="Produit">${opts(p.id)}</select>
        <span class="cp-qty"><input type="text" inputmode="decimal" data-cp-qty="${i}" value="${l.qty ? nb(l.qty) : ''}" aria-label="Quantité de ${esc(p.name)}"><small>${p.unit}</small></span>
        <button type="button" class="shop-del" data-cp-del="${i}" aria-label="Retirer ${esc(p.name)}">×</button></li>`; }).join('')}</ul>`
      : `<p class="hint cp-none">${PR.items.length ? 'Touche « ＋ Composer » sur un produit, ou ajoute-en un ci-dessous.' : 'Ajoute d’abord des produits dans « Mes produits ».'}</p>`}
    ${PR.items.length ? `<button class="btn ghost small" id="cpAddLine">＋ Ajouter un produit</button>` : ''}
    <div class="row mt12">
      <label class="grow">Nom du repas<input id="cpName" value="${esc(COMP.name)}" placeholder="ex. Poulet riz" autocomplete="off"></label>
      <label class="cp-port">Portions<input id="cpPortions" type="number" inputmode="numeric" min="1" step="1" value="${COMP.portions}"></label>
    </div>
    <div id="cpTotals" class="cp-totals">${composerTotalsHtml()}</div>
    <button class="btn block" id="cpJournal">＋ Ajouter au journal${COMP.portions > 1 ? ' (1 portion)' : ''}</button>
    <button class="btn ghost block mt8" id="cpRecipe">💾 Enregistrer dans Mes recettes</button>
    <button class="btn ghost block mt8" id="cpShop">🛒 Ajouter à la liste de courses</button>`;
}
function refreshComposerTotals() {
  const el = $('#cpTotals'); if (el) el.innerHTML = composerTotalsHtml();
  const j = $('#cpJournal'); if (j) j.textContent = '＋ Ajouter au journal' + (COMP.portions > 1 ? ' (1 portion)' : '');
}

/* ---------- Fiche produit ---------- */
function openProductForm(id) {
  const p = id ? productById(id) : null;
  const v = (x, d = '') => (x == null ? d : nb(x));
  openSheet(`<h3>${p ? 'Modifier le produit' : 'Nouveau produit'}</h3>
    <button type="button" class="btn ghost block" id="pfScan">📷 Scanner l’étiquette (IA)</button>
    <input type="file" id="pfScanFile" accept="image/*" hidden>
    <p class="hint" id="pfScanMsg" style="margin:6px 0 0">Photo de l’étiquette nutritionnelle ou du prix : les champs se remplissent tout seuls. Tu peux aussi tout saisir à la main.</p>
    <form id="pfForm" autocomplete="off">
      <label class="mt12">Nom du produit<input id="pfName" value="${esc(p?.name || '')}" placeholder="ex. Ailes de poulet marinées" required></label>
      <div class="row mt12">
        <label class="grow">Magasin<select id="pfStore">${PRODUCT_STORES.map(s => `<option${(p?.store || 'Coop') === s ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
        <label class="grow">Prix (CHF)<input id="pfPrice" inputmode="decimal" value="${v(p?.price)}" placeholder="ex. 5,95"></label>
      </div>
      <div class="row mt12">
        <label class="grow">Poids / volume du paquet<input id="pfPack" inputmode="decimal" value="${v(p?.packQty)}" placeholder="ex. 500"></label>
        <label class="cp-port">Unité<select id="pfUnit"><option value="g"${p?.unit !== 'ml' ? ' selected' : ''}>g</option><option value="ml"${p?.unit === 'ml' ? ' selected' : ''}>ml</option></select></label>
      </div>
      <p class="hint mt12" style="margin-bottom:4px">Valeurs pour 100 <span id="pfUnitLbl">${p?.unit === 'ml' ? 'ml' : 'g'}</span> (sur l’étiquette)</p>
      <div class="pf-macros">
        <label>kcal<input id="pfKcal" inputmode="decimal" value="${v(p?.kcal100)}"></label>
        <label>Protéines<input id="pfP" inputmode="decimal" value="${v(p?.p100)}"></label>
        <label>Glucides<input id="pfG" inputmode="decimal" value="${v(p?.g100)}"></label>
        <label>Lipides<input id="pfL" inputmode="decimal" value="${v(p?.l100)}"></label>
      </div>
      <label class="mt12">Note (optionnel)<input id="pfNotes" value="${esc(p?.notes || '')}" placeholder="ex. barquette 500 g"></label>
      <button class="btn block mt12" type="submit">${p ? 'Enregistrer' : 'Ajouter le produit'}</button>
    </form>
    <button class="btn ghost block mt8" data-close>Annuler</button>`);
  $('#pfUnit').onchange = () => { $('#pfUnitLbl').textContent = $('#pfUnit').value; };
  $('#pfScan').onclick = () => {
    if (!openaiKey()) {
      $('#pfScanMsg').textContent = 'Ajoute ta clé API OpenAI dans Réglages → Clé API OpenAI pour scanner l’étiquette. Tu peux aussi saisir les valeurs à la main.';
      return;
    }
    $('#pfScanFile').click();
  };
  $('#pfScanFile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    $('#pfScanMsg').textContent = 'Lecture de l’étiquette…';
    try {
      const img = await resizeImage(f, 1400, 0.85);
      const data = await scanLabel(img);
      fillProductForm(data);
      $('#pfScanMsg').textContent = 'Champs pré-remplis : vérifie-les avant d’enregistrer.';
    } catch (err) { $('#pfScanMsg').textContent = 'Lecture impossible (' + (err?.message || 'erreur') + '). Saisis les valeurs à la main.'; }
  };
  $('#pfForm').onsubmit = e => {
    e.preventDefault();
    const name = $('#pfName').value.trim(); if (!name) return toast('Donne un nom au produit');
    const kcal = pNum($('#pfKcal').value), pr = pNum($('#pfP').value), g = pNum($('#pfG').value), l = pNum($('#pfL').value);
    const saved = saveProduct({
      name, store: $('#pfStore').value, price: pNum($('#pfPrice').value), packQty: pNum($('#pfPack').value), unit: $('#pfUnit').value,
      kcal100: kcal ?? (pr != null || g != null || l != null ? 4 * (pr || 0) + 4 * (g || 0) + 9 * (l || 0) : 0),
      p100: pr ?? 0, g100: g ?? 0, l100: l ?? 0, notes: $('#pfNotes').value.trim()
    }, p?.id);
    closeSheet(); renderProducts(); toast(p ? 'Produit modifié' : `✓ ${saved.name} ajouté`);
  };
}
function fillProductForm(d) {
  const set = (sel, val) => { if (val != null && val !== '' && $(sel)) $(sel).value = typeof val === 'number' ? nb(val) : String(val); };
  set('#pfName', d.name); if (PRODUCT_STORES.includes(d.store)) $('#pfStore').value = d.store;
  set('#pfPrice', pNum(d.price)); set('#pfPack', pNum(d.packQty));
  if (d.unit === 'ml' || d.unit === 'g') { $('#pfUnit').value = d.unit; $('#pfUnitLbl').textContent = d.unit; }
  set('#pfKcal', pNum(d.kcal100)); set('#pfP', pNum(d.p100)); set('#pfG', pNum(d.g100)); set('#pfL', pNum(d.l100));
}
async function scanLabel(dataUrl) {
  const text = await callOpenAI({
    prompt: 'Lis cette photo d’étiquette de produit (tableau nutritionnel et/ou prix, magasin suisse). Réponds uniquement en JSON : {"name":"","store":"Coop|Migros|Lidl|Aldi|Denner|Autre","price":null,"packQty":null,"unit":"g|ml","kcal100":null,"p100":null,"g100":null,"l100":null}. Valeurs nutritionnelles pour 100 g ou 100 ml. price en CHF. packQty = poids ou volume du paquet. Mets null si une valeur n’est pas lisible, n’invente rien.',
    images: [dataUrl],
    maxTokens: 500
  });
  return extractJSON(text);
}

/* ---------- Liaisons ---------- */
function commitInlinePrice(id) {
  const inp = document.querySelector(`[data-pprice-input="${CSS.escape(id)}"]`);
  const saved = updateProductPrice(id, inp ? inp.value : '');
  if (!saved) { toast('Indique un prix en CHF'); inp?.focus(); return; }
  priceEditId = null;
  renderProducts();
  renderShop();
  toast(`Prix enregistré : ${chf(saved.price)}`);
}

function bindProducts() {
  if (!$('#produitsPane')) return;
  $('#productNew').onclick = () => openProductForm();
  $('#productSearch').addEventListener('input', e => { productQuery = e.target.value; renderProducts(); });
  $('#productList').addEventListener('keydown', e => {
    const inp = e.target.closest('[data-pprice-input]');
    if (!inp) return;
    if (e.key === 'Enter') { e.preventDefault(); commitInlinePrice(inp.dataset.ppriceInput); }
    if (e.key === 'Escape') { e.preventDefault(); priceEditId = null; renderProducts(); }
  });
  $('#productStores').addEventListener('click', e => { const b = e.target.closest('[data-ps]'); if (b) { productStore = b.dataset.ps; renderProducts(); } });
  $('#productList').addEventListener('click', e => {
    const priceBtn = e.target.closest('[data-pprice]');
    if (priceBtn) {
      priceEditId = priceBtn.dataset.pprice;
      renderProducts();
      const inp = document.querySelector(`[data-pprice-input="${CSS.escape(priceEditId)}"]`);
      if (inp) { inp.focus(); inp.select(); }
      return;
    }
    const ok = e.target.closest('[data-pok]');
    if (ok) { commitInlinePrice(ok.dataset.pok); return; }
    const cancel = e.target.closest('[data-pcancel]');
    if (cancel) { priceEditId = null; renderProducts(); return; }
    const add = e.target.closest('[data-padd]');
    if (add) { composeAdd(add.dataset.padd); renderProducts(); $('#composer').scrollIntoView({ behavior: 'smooth', block: 'start' }); toast('Ajouté au compositeur'); return; }
    const ed = e.target.closest('[data-pedit]'); if (ed) return openProductForm(ed.dataset.pedit);
    const del = e.target.closest('[data-pdel]');
    if (del) { const p = productById(del.dataset.pdel); if (p && confirm(`Supprimer « ${p.name} » de tes produits ?`)) { deleteProduct(p.id); renderProducts(); toast('Produit supprimé'); } }
  });
  const box = $('#composer');
  box.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.cpQty != null) { const l = COMP.lines[+t.dataset.cpQty]; if (l) { l.qty = pNum(t.value) ?? 0; composeSave(); refreshComposerTotals(); } }
    else if (t.id === 'cpName') { COMP.name = t.value; composeSave(); }
    else if (t.id === 'cpPortions') { COMP.portions = Math.max(1, Math.round(+t.value || 1)); composeSave(); refreshComposerTotals(); }
  });
  box.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.cpProd != null) { const l = COMP.lines[+t.dataset.cpProd]; if (l) { l.productId = t.value; composeSave(); renderProducts(); } }
  });
  box.addEventListener('click', e => {
    const del = e.target.closest('[data-cp-del]');
    if (del) { COMP.lines.splice(+del.dataset.cpDel, 1); composeSave(); renderProducts(); return; }
    if (e.target.closest('#cpAddLine')) { const used = new Set(COMP.lines.map(l => l.productId)); const p = PR.items.find(x => !used.has(x.id)) || PR.items[0]; if (p) { COMP.lines.push({ productId: p.id, qty: 100 }); composeSave(); renderComposer(); } return; }
    if (e.target.closest('#cpJournal')) { composeToJournal(); return; }
    if (e.target.closest('#cpRecipe')) { const r = composeToRecipes(); if (!r) return toast('Ajoute au moins un produit'); renderRecipes(); toast(`💾 « ${r.name} » enregistré dans Mes recettes`); return; }
    if (e.target.closest('#cpShop')) { const n = composeToShop(); toast(n ? `🛒 ${n} produit${n > 1 ? 's' : ''} ajouté${n > 1 ? 's' : ''} à ta liste de courses` : 'Ajoute au moins un produit'); }
  });
}

/* Synchro : les produits sont une liste fusionnée par id */
SYNC_COLL.products = 'id';
const _localDocs = localDocs;
localDocs = function () { return { ..._localDocs(), products: PR.items }; };
const _applyDoc = applyDoc;
applyDoc = function (k, v) {
  if (k === 'products') { if (Array.isArray(v)) PR.items = v.map(productSanitize).filter(Boolean); return; }
  return _applyDoc(k, v);
};
const _persistLocal = persistLocal;
persistLocal = function () { _persistLocal(); try { localStorage.setItem(PRODUCTS_KEY, JSON.stringify(PR)); } catch { } };
const _backupPayload = backupPayload;
backupPayload = function (photos) { return { ..._backupPayload(photos), produits: PR }; };
const _applyBackup = applyBackup;
applyBackup = function (d) {
  _applyBackup(d);
  if (d && d.produits && Array.isArray(d.produits.items)) { PR = productsMigrate(d.produits); try { localStorage.setItem(PRODUCTS_KEY, JSON.stringify(PR)); } catch { } renderProducts(); }
};

/* Onglet Produits */
const _setRecipeMode = setRecipeMode;
setRecipeMode = function (mode) {
  if (mode !== 'produits') { _setRecipeMode(mode); return; }
  recipeMode = 'produits';
  $$('#recipeSeg button').forEach(b => b.classList.toggle('active', b.dataset.rm === 'produits'));
  $('#recipesPane').hidden = true; $('#coursesPane').hidden = true; $('#frigoPane').hidden = true; $('#produitsPane').hidden = false;
  if ($('#view-recipes').classList.contains('active')) { $('#datenav').style.visibility = 'visible'; history.replaceState(null, '', '#produits'); }
  renderProducts();
};
const _renderShopProducts = renderShop;
renderShop = function () {
  _renderShopProducts();
  $$('#shopList li[data-item]').forEach(li => {
    const it = C.items.find(i => i.id === li.dataset.item); const e = it && shopItemEstimate(it); if (!e) return;
    const tag = document.createElement('span'); tag.className = 'shop-chf';
    tag.textContent = e.kind === 'qty' ? `≈ ${chf(e.cost)}` : `${chf(e.cost)}${e.packs > 1 ? '' : ' / paquet'}`;
    li.querySelector('.shop-txt')?.appendChild(tag);
  });
  const b = shopBudget(), sum = $('#shopSummary');
  let line = $('#shopBudget');
  if (!line && sum) { line = document.createElement('p'); line.id = 'shopBudget'; line.className = 'shop-budget'; sum.closest('.card').appendChild(line); }
  if (line) { line.hidden = !b.n; line.textContent = b.n ? `Budget estimé : ≈ ${chf(b.total)} (${b.n} article${b.n > 1 ? 's' : ''} avec un prix connu)` : ''; }
};

bindProducts();
if ((location.hash || '') === '#produits') { recipeMode = 'produits'; setRecipeMode('produits'); show('recipes'); }

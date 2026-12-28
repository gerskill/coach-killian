/* Coach Killian – suivi nutrition & entraînement (vanilla JS, données en localStorage) */
'use strict';

/* ---------- Données par défaut ---------- */
const STORE_KEY = 'coachKillian.v1';
const DEFAULT_GOALS = { kcal: 3150, p: 145, g: 440, l: 85 };

// valeurs par portion ; kcal ≈ 4P + 4G + 9L
const DEFAULT_PRESETS = [
  { id: 'riz-poulet-curry', e: '🍛', name: 'Riz poulet curry', kcal: 790, p: 40, g: 117, l: 18, cat: 'plat' },
  { id: 'pates-thon-tomate', e: '🍝', name: 'Pâtes thon tomate', kcal: 750, p: 43, g: 109, l: 16, cat: 'plat' },
  { id: 'couscous-poulet', e: '🥘', name: 'Couscous poulet légumes', kcal: 780, p: 42, g: 115, l: 17, cat: 'plat' },
  { id: 'chili', e: '🌶️', name: 'Chili steak haché lentilles riz', kcal: 800, p: 45, g: 110, l: 20, cat: 'plat' },
  { id: 'poulet-pates-legumes', e: '🍝', name: 'Poulet pâtes légumes', kcal: 780, p: 42, g: 112, l: 18, cat: 'plat' },
  { id: 'hachis', e: '🥔', name: 'Hachis parmentier', kcal: 760, p: 40, g: 92, l: 26, cat: 'plat' },
  { id: 'curry-coco', e: '🥥', name: 'Curry poulet patate douce lait de coco', kcal: 790, p: 40, g: 94, l: 28, cat: 'plat' },
  { id: 'poulet-riz-legumes', e: '🍚', name: 'Poulet riz légumes', kcal: 760, p: 43, g: 115, l: 14, cat: 'plat' },
  { id: 'shaker', e: '🥤', name: 'Shaker maison', kcal: 609, p: 30, g: 66, l: 25, cat: 'shaker',
    desc: '30 cl lait, 1 banane, 30 g beurre de cacahuète, 150 g fromage blanc, 1 c.s. miel' },
  { id: 'crepes', e: '🥞', name: 'Crêpes protéinées (recette entière)', kcal: 660, p: 40, g: 82, l: 19, cat: 'petit-dej',
    desc: '2 œufs, 200 g fromage blanc, 80 g farine, 150 ml lait, miel. ½ = 8-9 petites crêpes' },
  { id: 'omelette', e: '🍳', name: 'Petit-déj omelette', kcal: 690, p: 24, g: 110, l: 17, cat: 'petit-dej',
    desc: '2 œufs, 100 g pain complet, miel, banane, jus d\u2019orange' },
  { id: 'on-banane-pb', e: '🍌', name: 'Overnight banane beurre de cacahuète', kcal: 600, p: 30, g: 80, l: 18, cat: 'petit-dej' },
  { id: 'on-chocolat', e: '🍫', name: 'Overnight chocolat', kcal: 550, p: 30, g: 80, l: 12, cat: 'petit-dej' },
  { id: 'on-fruits-rouges', e: '🫐', name: 'Overnight fruits rouges', kcal: 500, p: 28, g: 68, l: 13, cat: 'petit-dej' },
  { id: 'wraps-poulet', e: '🌯', name: 'Wraps poulet', kcal: 780, p: 45, g: 100, l: 22, cat: 'plat',
    desc: '2 grandes tortillas, 110 g poulet, crème fraîche, 20 g emmental, crudités + 1 pomme' },
  { id: 'tortilla-espagnole', e: '🥚', name: 'Tortilla espagnole', kcal: 780, p: 37, g: 86, l: 32, cat: 'plat',
    desc: '3 œufs, 350 g pommes de terre, oignon, 20 g emmental, 1 tranche de pain' },
  { id: 'jus-carotte-betterave', e: '🧃', name: 'Jus carotte, betterave, citron & gingembre', kcal: 103, p: 3.1, g: 16, l: 0.9, cat: 'jus',
    desc: '150 g carotte, 100 g betterave, 8 g gingembre frais, 2 g curcuma, ½ citron. Macros estimées pour la préparation mixée non filtrée.' },
  { id: 'entree-salade-avocat-thon-mais', e: '🥗', name: 'Salade avocat-thon-maïs', kcal: 370, p: 28, g: 15, l: 22, cat: 'entree' },
  { id: 'entree-tartines-avocat-oeuf-feta', e: '🥑', name: 'Tartines avocat-œuf-feta', kcal: 509, p: 27, g: 35, l: 29, cat: 'entree' },
  { id: 'entree-salade-pates-pesto-mozza', e: '🍝', name: 'Salade pâtes-pesto-mozzarella', kcal: 579, p: 23, g: 61, l: 27, cat: 'entree' },
  { id: 'entree-veloute-potimarron', e: '🥣', name: 'Velouté potimarron-crème-croûtons', kcal: 445, p: 11, g: 53, l: 21, cat: 'entree' },
  { id: 'entree-houmous-pita', e: '🫓', name: 'Houmous, pain pita et huile d’olive', kcal: 506, p: 13, g: 55, l: 26, cat: 'entree' },
  { id: 'entree-oeufs-mayo-pain', e: '🥚', name: 'Œufs durs mayo et pain complet', kcal: 481, p: 21, g: 34, l: 29, cat: 'entree' },
  { id: 'plat-risotto-poulet', e: '🍚', name: 'Risotto poulet-champignons-parmesan', kcal: 740, p: 49, g: 82, l: 24, cat: 'plat' },
  { id: 'plat-wraps-boeuf', e: '🌯', name: 'Wraps bœuf-cheddar-avocat', kcal: 769, p: 47, g: 62, l: 37, cat: 'plat' },
  { id: 'plat-gnocchis-poulet', e: '🥔', name: 'Gnocchis crème-poulet-épinards', kcal: 718, p: 48, g: 82, l: 22, cat: 'plat' },
  { id: 'plat-saumon-teriyaki', e: '🐟', name: 'Saumon teriyaki riz-brocolis', kcal: 760, p: 41, g: 95, l: 24, cat: 'plat' },
  { id: 'plat-nouilles-poulet', e: '🍜', name: 'Nouilles sautées poulet-cacahuètes', kcal: 771, p: 50, g: 91, l: 23, cat: 'plat' },
  { id: 'plat-boulettes-boeuf', e: '🍝', name: 'Boulettes de bœuf, sauce tomate et pâtes', kcal: 781, p: 50, g: 98, l: 21, cat: 'plat' },
  { id: 'plat-poulet-basquaise', e: '🍗', name: 'Poulet basquaise et riz', kcal: 743, p: 48, g: 104, l: 15, cat: 'plat' },
  { id: 'dessert-mug-cake', e: '🍫', name: 'Mug cake choco-beurre de cacahuète', kcal: 376, p: 15, g: 43, l: 16, cat: 'dessert' },
  { id: 'dessert-bowl-fb', e: '🍌', name: 'Bowl fromage blanc-granola-banane-miel', kcal: 477, p: 20, g: 70, l: 13, cat: 'dessert' },
  { id: 'dessert-riz-au-lait', e: '🍚', name: 'Riz au lait crémeux vanille', kcal: 414, p: 12, g: 69, l: 10, cat: 'dessert' },
  { id: 'dessert-tiramisu', e: '🍰', name: 'Tiramisu express fromage blanc-spéculoos', kcal: 407, p: 19, g: 49, l: 15, cat: 'dessert' },
  { id: 'dessert-banane-choco', e: '🍌', name: 'Banane poêlée chocolat noir et amandes', kcal: 390, p: 6, g: 42, l: 22, cat: 'dessert' },
  { id: 'dessert-creme-choco', e: '🍮', name: 'Crème chocolat maison', kcal: 428, p: 11, g: 51, l: 20, cat: 'dessert' },
  { id: 'shaker-choco-banane-pb', e: '🥤', name: 'Shaker choco-banane-beurre de cacahuète', kcal: 679, p: 42, g: 58, l: 31, cat: 'shaker',
    desc: 'Avec whey : 30 cl lait entier, 1 banane, 30 g beurre de cacahuète, 10 g cacao, 25 g whey, 20 g flocons d’avoine' },
  { id: 'shaker-fraise-avoine', e: '🍓', name: 'Shaker fraise-avoine-fromage blanc', kcal: 672, p: 31, g: 74, l: 28, cat: 'shaker',
    desc: 'Sans whey : 30 cl lait entier, 100 g fraises, 50 g flocons, 150 g fromage blanc, miel, 15 g beurre de cacahuète' },
  { id: 'shaker-cafe-glace', e: '☕', name: 'Café glacé protéiné', kcal: 648, p: 44, g: 64, l: 24, cat: 'shaker',
    desc: 'Avec whey : 35 cl lait entier, 30 g whey, 100 g banane, 40 g flocons, 15 g beurre de cacahuète, café' },
  { id: 'shaker-mangue-coco', e: '🥭', name: 'Shaker mangue-coco-lait entier', kcal: 676, p: 19, g: 78, l: 32, cat: 'shaker',
    desc: 'Sans whey : 35 cl lait entier, 150 g mangue, 8 cl lait de coco, 40 g flocons, miel' },
  { id: 'shaker-speculoos', e: '🍪', name: 'Shaker spéculoos-miel-avoine', kcal: 524, p: 22, g: 73, l: 16, cat: 'shaker',
    desc: 'Sans whey : 25 cl lait, 30 g spéculoos, miel, 40 g flocons, 100 g fromage blanc' },
  { id: 'shaker-fruits-rouges', e: '🫐', name: 'Shaker fruits rouges-amandes-yaourt grec', kcal: 557, p: 20, g: 54, l: 29, cat: 'shaker',
    desc: 'Sans whey : 150 g yaourt grec, 100 g fruits rouges, 20 g amandes, 20 cl lait, miel, 30 g flocons' },
  { id: 'shaker-avoine-banane-cannelle', e: '🍌', name: 'Shaker avoine-banane-cannelle', kcal: 697, p: 30, g: 97, l: 21, cat: 'shaker',
    desc: 'Sans whey : 70 g flocons d’avoine, 30 cl lait entier, 1 banane, 150 g fromage blanc 3 %, 15 g miel, cannelle' },
  { id: 'shaker-gainer-avoine-choco-noisette', e: '🍫', name: 'Shaker gainer avoine-choco-noisette', kcal: 765, p: 49, g: 68, l: 33, cat: 'shaker',
    desc: 'Avec whey : 80 g flocons d’avoine, 35 cl lait entier, 30 g whey, 20 g noisettes, 10 g cacao' },
  { id: 'shaker-avoine-pomme-pb', e: '🍎', name: 'Shaker avoine-pomme-beurre de cacahuète', kcal: 700, p: 34, g: 78, l: 28, cat: 'shaker',
    desc: 'Sans whey : 60 g flocons d’avoine, 30 cl lait demi-écrémé, 1 pomme, 25 g beurre de cacahuète, 150 g fromage blanc 3 %, cannelle' },
  { id: 'shaker-avoine-vanille-amandes', e: '🥛', name: 'Shaker avoine-vanille-miel-amandes', kcal: 691, p: 41, g: 71, l: 27, cat: 'shaker',
    desc: 'Avec whey : 70 g flocons d’avoine, 30 cl lait entier, 25 g whey vanille, 20 g amandes, 15 g miel' },
  { id: 'shaker-avoine-dattes-cacao', e: '🌴', name: 'Shaker avoine-dattes-cacao', kcal: 794, p: 28, g: 85, l: 38, cat: 'shaker',
    desc: 'Sans whey : 60 g flocons d’avoine, 30 cl lait entier, 40 g dattes, 150 g yaourt grec, 10 g cacao, 15 g beurre de cacahuète' },
  { id: 'plat-steak-puree', e: '🥩', name: 'Steak haché 5 %, purée maison et haricots verts', kcal: 714, p: 53, g: 85, l: 18, cat: 'plat' },
  { id: 'plat-boeuf-carottes', e: '🥕', name: 'Bœuf mijoté aux carottes et riz', kcal: 762, p: 50, g: 91, l: 22, cat: 'plat' },
  { id: 'plat-stroganoff', e: '🍄', name: 'Émincé de bœuf façon Stroganoff et tagliatelles', kcal: 753, p: 55, g: 86, l: 21, cat: 'plat' },
  { id: 'plat-porc-curry-coco', e: '🍛', name: 'Sauté de porc au curry-coco et riz basmati', kcal: 783, p: 48, g: 96, l: 23, cat: 'plat' },
  { id: 'plat-cotes-porc', e: '🍖', name: 'Côtes de porc sauce moutarde-crème et pommes de terre rôties', kcal: 770, p: 48, g: 59, l: 38, cat: 'plat' },
  { id: 'plat-veau-champignons', e: '🍄', name: 'Escalope de veau à la crème-champignons et riz', kcal: 749, p: 49, g: 91, l: 21, cat: 'plat' },
  { id: 'plat-porc-lentilles', e: '🍲', name: 'Sauté de porc, lentilles et pommes de terre', kcal: 729, p: 54, g: 99, l: 13, cat: 'plat' },
];
// repas rapides ajoutés après la v1 : injectés une seule fois dans les données existantes
const PRESETS_REV = 6;
const PRESETS_ADDED = { 2: ['wraps-poulet', 'tortilla-espagnole'], 3: ['jus-carotte-betterave'], 4: [
  'entree-salade-avocat-thon-mais', 'entree-tartines-avocat-oeuf-feta', 'entree-salade-pates-pesto-mozza',
  'entree-veloute-potimarron', 'entree-houmous-pita', 'entree-oeufs-mayo-pain',
  'plat-risotto-poulet', 'plat-wraps-boeuf', 'plat-gnocchis-poulet', 'plat-saumon-teriyaki',
  'plat-nouilles-poulet', 'plat-boulettes-boeuf', 'plat-poulet-basquaise',
  'dessert-mug-cake', 'dessert-bowl-fb', 'dessert-riz-au-lait', 'dessert-tiramisu',
  'dessert-banane-choco', 'dessert-creme-choco',
  'shaker-choco-banane-pb', 'shaker-fraise-avoine', 'shaker-cafe-glace', 'shaker-mangue-coco',
  'shaker-speculoos', 'shaker-fruits-rouges'
], 5: [
  'shaker-avoine-banane-cannelle', 'shaker-gainer-avoine-choco-noisette', 'shaker-avoine-pomme-pb',
  'shaker-avoine-vanille-amandes', 'shaker-avoine-dattes-cacao'
], 6: [
  'plat-steak-puree', 'plat-boeuf-carottes', 'plat-stroganoff', 'plat-porc-curry-coco',
  'plat-cotes-porc', 'plat-veau-champignons', 'plat-porc-lentilles'
] };
// macros des shakers recalculées (Ciqual 2025, whey USDA) : mises à jour seulement si l’utilisateur ne les a pas modifiées
const SHAKER_MACRO_FIX = {
  shaker: { from: [600, 30, 64, 25], to: [609, 30, 66, 25] },
  'shaker-choco-banane-pb': { from: [675, 42, 57, 31], to: [679, 42, 58, 31] },
  'shaker-fraise-avoine': { from: [663, 32, 73, 27], to: [672, 31, 74, 28] },
  'shaker-cafe-glace': { from: [657, 44, 64, 25], to: [648, 44, 64, 24] },
  'shaker-mangue-coco': { from: [646, 19, 75, 30], to: [676, 19, 78, 32] },
  'shaker-speculoos': { from: [519, 23, 73, 15], to: [524, 22, 73, 16] },
  'shaker-fruits-rouges': { from: [591, 23, 55, 31], to: [557, 20, 54, 29] }
};


// aliments de base, pour 100 g (valeurs moyennes type table CIQUAL)
const BASE_FOODS = [
  ['Riz blanc cru', 357, 7, 78, 0.6], ['Riz blanc cuit', 130, 2.7, 28, 0.3],
  ['Pâtes crues', 357, 12.5, 72, 1.5], ['Pâtes cuites', 150, 5, 30, 0.9],
  ['Semoule crue', 360, 12, 73, 1.5], ['Flocons d\u2019avoine', 370, 13.5, 58, 7],
  ['Blanc de poulet cru', 110, 23, 0, 2], ['Blanc de poulet cuit', 150, 31, 0, 3],
  ['Steak haché 5 % cru', 125, 21, 0, 5], ['Steak haché 15 % cru', 215, 18, 0, 15],
  ['Thon au naturel (égoutté)', 115, 26, 0, 1], ['Œuf entier (≈ 55 g sans coquille)', 140, 12.5, 0.7, 10],
  ['Lait demi-écrémé', 46, 3.3, 4.8, 1.6], ['Fromage blanc 3 %', 75, 7.5, 4, 3],
  ['Fromage blanc 0 %', 46, 7.5, 4, 0.2], ['Yaourt grec (10 %)', 125, 5, 4, 10],
  ['Skyr nature', 60, 10, 4, 0.2], ['Emmental râpé', 380, 28, 0, 30],
  ['Banane', 90, 1.1, 20, 0.3], ['Pomme', 54, 0.3, 12, 0.2], ['Fruits rouges surgelés', 45, 1, 8, 0.3],
  ['Jus d\u2019orange', 45, 0.7, 10, 0.2], ['Pain complet', 245, 9, 41, 3.3], ['Pain blanc (baguette)', 270, 9, 55, 1.2],
  ['Farine de blé T55', 345, 10, 72, 1.2], ['Beurre de cacahuète', 600, 25, 13, 50], ['Miel', 310, 0.4, 80, 0],
  ['Huile d\u2019olive', 900, 0, 0, 100], ['Beurre', 740, 0.7, 0.6, 82], ['Lentilles cuites', 116, 9, 17, 0.4],
  ['Pois chiches cuits', 140, 8, 20, 2.5], ['Pomme de terre cuite', 80, 2, 17, 0.1], ['Patate douce cuite', 86, 1.6, 20, 0.1],
  ['Lait de coco', 180, 1.6, 3, 18], ['Sauce tomate', 40, 1.5, 6, 1], ['Brocoli cuit', 35, 2.8, 4, 0.4],
  ['Haricots verts cuits', 30, 2, 4, 0.2], ['Amandes', 600, 21, 9, 52], ['Cacao non sucré', 360, 20, 13, 20],
  ['Graines de chia', 490, 17, 8, 31], ['Saumon cru', 200, 20, 0, 13], ['Jambon blanc', 115, 20, 1, 3.5],
  // Repères pour le jus, d’après Ciqual 2025 (ANSES) ; valeurs arrondies par 100 g.
  ['Carotte crue', 30.2, 0.78, 5.16, 0.3], ['Betterave rouge crue', 40, 1.6, 6.3, 0.2],
  ['Gingembre frais', 33, 1.1, 3.4, 1.1], ['Gingembre en poudre', 335, 9, 58.3, 4.2],
  ['Curcuma en poudre', 291, 9.7, 44.4, 3.2], ['Jus de citron maison', 29, 0.3, 2.5, 0.2]
].map(([name, kcal, p, g, l]) => ({ name, kcal, p, g, l }));

const WORKOUTS = {
  A: [
    { name: 'Développé couché haltères', sets: 4, target: '6-10' },
    { name: 'Rowing barre buste penché', sets: 4, target: '6-10' },
    { name: 'Squat bulgare', sets: 3, target: '8-10 / jambe' },
    { name: 'Développé militaire barre', sets: 3, target: '6-10' },
    { name: 'Curl haltères', sets: 3, target: '8-12' }
  ],
  B: [
    { name: 'Soulevé de terre', sets: 4, target: '5-8' },
    { name: 'Dips buste penché', sets: 4, target: '6-10' },
    { name: 'Tractions prise large', sets: 4, target: 'max' },
    { name: 'Hip thrust barre', sets: 3, target: '8-12' },
    { name: 'Barre au front', sets: 3, target: '8-12' }
  ]
};

/* ---------- Recettes ----------
 * Quantités pour 1 portion (poids cru), reprises du plan alimentaire / batch cooking.
 * ing : [quantité, unité, nom (singulier|pluriel), note]  · unités : g, cl, ml, pc (pièce), cs, cc ; si quantité null, l'unité est le texte affiché (« au goût »)
 * Les macros affichées viennent du repas rapide de même id (S.presets) pour rester cohérentes. */
const RECIPES = [
  { id: 'riz-poulet-curry', cat: 'plat', time: '30 min', ing: [
      [120, 'g', 'Blanc de poulet'], [130, 'g', 'Riz (cru)'], [200, 'g', 'Légumes', 'surgelés OK : poêlée, haricots verts, brocolis'],
      [5, 'cl', 'Lait de coco'], [5, 'g', 'Huile', '1 c. à c. par portion'], [1 / 3, 'pc', 'Oignon|Oignons'], [null, 'au goût', 'Curry', '≈ 1 c. à s. pour 3-4 portions']],
    steps: ['Cuis le riz 12 min dans un grand volume d\u2019eau salée, égoutte et étale-le pour qu\u2019il refroidisse vite.',
      'Fais dorer l\u2019oignon émincé et le poulet en dés dans l\u2019huile, 6-8 min.',
      'Ajoute le curry, les légumes et le lait de coco, puis laisse mijoter 10 min à couvert.',
      'Répartis le riz et le curry dans les boîtes.'],
    keep: '3-4 jours au frigo. Le curry se congèle très bien (2 mois). Refroidis le riz vite et réchauffe-le bien chaud partout.' },
  { id: 'pates-thon-tomate', cat: 'plat', time: '15 min', ing: [
      [140, 'g', 'Pâtes (crues)'], [1, 'pc', 'Boîte de thon au naturel|Boîtes de thon au naturel', '≈ 90 g égoutté par boîte'],
      [150, 'g', 'Sauce tomate'], [10, 'g', 'Huile d\u2019olive', '1 c. à s. par portion'], [null, 'au goût', 'Ail, herbes de Provence']],
    steps: ['Cuis les pâtes 1 min de moins qu\u2019indiqué, égoutte et ajoute un filet d\u2019huile pour qu\u2019elles ne collent pas.',
      'Chauffe la sauce tomate avec le reste de l\u2019huile, l\u2019ail et les herbes.',
      'Hors du feu, ajoute le thon égoutté et mélange avec les pâtes.'],
    keep: '3-4 jours au frigo. Ajoute 1 c. à s. d\u2019eau avant de réchauffer au micro-ondes pour que les pâtes ne sèchent pas.' },
  { id: 'couscous-poulet', cat: 'plat', time: '35 min', name: 'Couscous poulet légumes sauce tomate', ing: [
      [100, 'g', 'Blanc de poulet'], [130, 'g', 'Semoule (crue)'], [250, 'g', 'Légumes couscous', 'courgette, carotte, oignon (surgelés OK)'],
      [100, 'g', 'Sauce tomate'], [10, 'g', 'Huile', '1 c. à s. par portion'], [null, 'au goût', 'Ras el hanout + bouillon de volaille', '1 c. à s. + ½ cube pour 3-4 portions']],
    steps: ['Fais dorer le poulet en dés dans l\u2019huile (garde 1 c. à c. pour la semoule).',
      'Ajoute les légumes, la sauce tomate, le ras el hanout, le bouillon et un peu d\u2019eau (≈ 5 cl par portion). Laisse mijoter 20 min.',
      'Semoule : verse le même volume d\u2019eau bouillante salée avec 1 c. à c. d\u2019huile, couvre 5 min puis égrène à la fourchette.',
      'Mets en boîtes : la semoule d\u2019un côté, la viande et les légumes de l\u2019autre.'],
    keep: '3-4 jours au frigo, la sauce se congèle très bien. Réchauffe la semoule 1 min avec 1 c. à s. d\u2019eau, puis verse la sauce chaude dessus.' },
  { id: 'chili', cat: 'plat', time: '40 min', ing: [
      [100, 'g', 'Steak haché 5 %'], [60, 'g', 'Lentilles vertes sèches', '= 150 g cuites par portion'], [100, 'g', 'Riz (cru)'],
      [100, 'g', 'Sauce tomate'], [1 / 3, 'pc', 'Oignon|Oignons'], [10, 'g', 'Huile', '1 c. à s. par portion'], [null, 'au goût', 'Cumin + paprika', '1 c. à c. de chaque pour 3 portions']],
    steps: ['Rince les lentilles et cuis-les 20-25 min dans 3 fois leur volume d\u2019eau froide, sans sel (sale à la fin). Égoutte.',
      'En même temps, cuis le riz 12 min, égoutte et étale-le pour qu\u2019il refroidisse vite.',
      'Fais revenir l\u2019oignon dans l\u2019huile, ajoute le steak haché en l\u2019émiettant, puis le cumin et le paprika.',
      'Ajoute la sauce tomate et les lentilles, laisse mijoter 10 min, puis mets en boîtes avec le riz.'],
    keep: '3-4 jours au frigo, se congèle très bien, et c\u2019est encore meilleur le lendemain. Steak haché surgelé : décongèle-le au frigo la veille.' },
  { id: 'poulet-pates-legumes', cat: 'plat', time: '25 min', ing: [
      [110, 'g', 'Blanc de poulet'], [135, 'g', 'Pâtes (crues)'], [200, 'g', 'Légumes', 'poêlée, courgettes, brocolis'],
      [10, 'g', 'Huile', '1 c. à s. par portion'], [null, 'au goût', 'Ail, paprika ou herbes', 'change chaque semaine']],
    steps: ['Cuis les pâtes al dente et égoutte-les.',
      'Fais dorer le poulet en dés dans l\u2019huile avec l\u2019ail et les épices.',
      'Ajoute les légumes et fais cuire 8-10 min, puis mélange avec les pâtes.'],
    keep: '3-4 jours au frigo. Ajoute 1 c. à s. d\u2019eau avant de réchauffer.' },
  { id: 'hachis', cat: 'plat', time: '50 min', ing: [
      [120, 'g', 'Steak haché 5 %'], [500, 'g', 'Pommes de terre'], [8, 'cl', 'Lait demi-écrémé', 'pour la purée'],
      [10, 'g', 'Beurre'], [20, 'g', 'Emmental râpé'], [1 / 3, 'pc', 'Oignon|Oignons'], [null, 'au goût', 'Sel, poivre, muscade']],
    steps: ['Épluche les pommes de terre, coupe-les en morceaux et mets-les dans l\u2019eau froide salée : 20-25 min après l\u2019ébullition.',
      'Fais revenir l\u2019oignon, ajoute le steak haché en l\u2019émiettant, sale et poivre.',
      'Écrase les pommes de terre avec le lait chaud et le beurre (une pincée de muscade si tu aimes).',
      'Dans des boîtes qui passent au micro-ondes : la viande au fond, la purée dessus, puis l\u2019emmental.',
      'Si tu veux, fais gratiner 10 min au four à 200 °C.'],
    keep: '3-4 jours au frigo, se congèle parfaitement en portions (2 mois). Réchauffe 3-4 min au micro-ondes, couvercle entrouvert, jusqu\u2019à ce que ce soit bien chaud au centre.' },
  { id: 'curry-coco', cat: 'plat', time: '40 min', ing: [
      [120, 'g', 'Blanc de poulet'], [150, 'g', 'Patate douce', 'en dés de 1 cm'], [100, 'g', 'Riz (cru)'], [5, 'cl', 'Lait de coco'],
      [100, 'g', 'Légumes', 'poivrons, haricots verts…'], [5, 'g', 'Huile', '1 c. à c. par portion'], [1 / 3, 'pc', 'Oignon|Oignons'], [null, 'au goût', 'Curry']],
    steps: ['Cuis le riz 12 min, égoutte et étale-le pour qu\u2019il refroidisse vite.',
      'Fais revenir l\u2019oignon et le poulet en dés dans l\u2019huile, puis ajoute le curry.',
      'Ajoute la patate douce en petits dés, le lait de coco et un peu d\u2019eau (≈ 3 cl par portion). Laisse mijoter 20 min à couvert.',
      'Quand la patate douce est fondante, écrase-la un peu à la fourchette pour épaissir la sauce : on ne sent plus sa texture.',
      'Ajoute les légumes 5 min avant la fin, puis mets en boîtes avec le riz.'],
    keep: '3-4 jours au frigo, le curry se congèle très bien. Si tu congèles, garde le riz à part, il se réchauffe mieux.' },
  { id: 'poulet-riz-legumes', cat: 'plat', time: '25 min', ing: [
      [120, 'g', 'Blanc de poulet'], [130, 'g', 'Riz (cru)'], [200, 'g', 'Légumes', 'poêlée, brocolis'],
      [10, 'g', 'Huile', '1 c. à s. par portion'], [null, 'au goût', 'Paprika, herbes ou sauce soja']],
    steps: ['Cuis le riz 12 min, égoutte et étale-le pour qu\u2019il refroidisse vite.',
      'Fais dorer le poulet en lanières dans l\u2019huile avec les épices.',
      'Ajoute les légumes et fais sauter 8 min, puis mets en boîtes avec le riz.'],
    keep: '3-4 jours au frigo. Le riz doit être bien chaud partout au réchauffage.' },
  { id: 'wraps-poulet', cat: 'plat', time: '15 min', ing: [
      [2, 'pc', 'Grande tortilla de blé|Grandes tortillas de blé'], [110, 'g', 'Blanc de poulet'], [1, 'cs', 'Crème fraîche'],
      [20, 'g', 'Emmental râpé'], [null, 'une poignée', 'Crudités', 'salade, tomate, carotte râpée'], [1, 'pc', 'Pomme|Pommes', 'en dessert'], [null, 'au goût', 'Paprika, sel, poivre']],
    steps: ['Coupe le poulet en lanières et fais-le cuire 6-8 min dans une poêle antiadhésive avec le paprika, le sel et le poivre.',
      'Chauffe les tortillas 20 s par face à la poêle (ou 15 s au micro-ondes).',
      'Étale la crème fraîche, ajoute le poulet, l\u2019emmental et les crudités.',
      'Replie les bords et roule bien serré. La pomme en dessert.'],
    keep: 'À monter le jour même (10 min). Tu peux cuire le poulet à l\u2019avance (3 jours au frigo) et assembler au moment de manger pour que la tortilla ne ramollisse pas.' },
  { id: 'tortilla-espagnole', cat: 'plat', time: '30 min', name: 'Tortilla espagnole (omelette pommes de terre)', ing: [
      [3, 'pc', 'Œuf|Œufs'], [350, 'g', 'Pommes de terre'], [1 / 2, 'pc', 'Oignon|Oignons'], [10, 'g', 'Huile d\u2019olive', '1 c. à s. par portion'],
      [20, 'g', 'Emmental râpé'], [1, 'pc', 'Tranche de pain|Tranches de pain'], [null, 'au goût', 'Sel, poivre']],
    steps: ['Épluche les pommes de terre et coupe-les en fines tranches (3 mm).',
      'Fais-les cuire avec l\u2019oignon émincé dans l\u2019huile, à feu moyen et à couvert, 15 min jusqu\u2019à ce qu\u2019elles soient tendres.',
      'Bats les œufs avec le sel, le poivre et l\u2019emmental, puis ajoute les pommes de terre.',
      'Reverse dans la poêle, 5 min à feu doux et à couvert. Retourne avec une assiette et cuis encore 3-4 min : elle doit être bien prise au centre.',
      'Sers avec la tranche de pain.'],
    keep: '2-3 jours au frigo. Se mange froide ou tiède, pratique à emporter.' },
  { id: 'shaker', cat: 'shaker', time: '2 min', ing: [
      [30, 'cl', 'Lait demi-écrémé'], [1, 'pc', 'Banane|Bananes'], [30, 'g', 'Beurre de cacahuète'], [150, 'g', 'Fromage blanc 3 %'], [1, 'cs', 'Miel']],
    steps: ['Mets tout dans le mixeur.', 'Mixe 30 secondes et bois tout de suite.'],
    keep: 'À boire de préférence tout de suite, ou 24 h maximum au frigo dans une bouteille fermée (secoue avant).',
    note: 'Si tu prends de la créatine, ajoute tes 3-5 g dans un des shakers de la journée. Macros recalculées ingrédient par ingrédient (Ciqual 2025) : 1 banane ≈ 120 g, 1 c. à s. de miel ≈ 20 g.' },
  { id: 'jus-carotte-betterave', cat: 'jus', time: '5 min', ing: [
      [150, 'g', 'Carottes'], [100, 'g', 'Betterave rouge crue'], [8, 'g', 'Gingembre frais', '8 à 10 g selon le goût ; ou ¼ à ½ c. à c. de gingembre en poudre'],
      [2, 'g', 'Curcuma en poudre', 'environ ½ c. à c.'], [1 / 2, 'pc', 'Citron|Citrons', 'pressé, environ 30 g de jus ; ajuste selon le goût'],
      [null, '1 pincée', 'Poivre noir', 'facultatif']],
    steps: ['Lave les carottes, la betterave et le gingembre, puis coupe-les en morceaux.',
      'Mixe les légumes et le gingembre frais avec un peu d’eau, ou passe-les à l’extracteur. Pour garder les fibres, préfère le mixeur sans filtrer.',
      'Ajoute le citron pressé et le curcuma, ainsi que le gingembre si tu utilises de la poudre à la place du frais. Le poivre noir et les glaçons sont facultatifs.',
      'Mélange et sers frais. Tu peux le boire au petit-déjeuner ou dans l’après-midi, selon tes préférences.'],
    note: 'Macros indicatives calculées pour les ingrédients mixés non filtrés (½ citron ≈ 30 g de jus). À l’extracteur, les valeurs varient selon la pulpe retirée. Ce jus ne remplace pas un repas ni un traitement.',
    keep: 'Prépare de préférence au moment de boire. Si tu le prépares la veille, conserve-le immédiatement dans une bouteille propre et fermée au réfrigérateur (4 °C ou moins), puis consomme-le le lendemain.' },
  { id: 'crepes', cat: 'petit-dej', time: '25 min', name: 'Crêpes protéinées', unit: 'recette entière (6 crêpes ou 15-18 petites)', ing: [
      [2, 'pc', 'Œuf|Œufs'], [200, 'g', 'Fromage blanc 3 %'], [80, 'g', 'Farine'], [150, 'ml', 'Lait'], [1, 'cc', 'Miel'], [null, '1 pincée', 'Sel']],
    steps: ['Mixe tous les ingrédients jusqu\u2019à obtenir une pâte lisse.', 'Laisse reposer 10 min.',
      'Fais chauffer une poêle légèrement huilée, verse une petite louche de pâte et cuis environ 1 min par face.'],
    keep: '3 jours au frigo, filmées ou en boîte. Réchauffe 20 s au micro-ondes.',
    note: 'Machine crêpe party : 15-18 petites crêpes avec la même pâte. 1 c. à s. de pâte par emplacement, environ 1 min par face (quand des bulles apparaissent). Huile la plaque avant la 1re fournée, et ajoute 2-3 c. à s. de lait si la pâte s\u2019étale mal. Mange la moitié au petit-déj et l\u2019autre moitié en collation, ou garde-la pour le lendemain. Avec beurre de cacahuète + banane dessus : ≈ +300 kcal.' },
  { id: 'omelette', cat: 'petit-dej', time: '10 min', ing: [
      [2, 'pc', 'Œuf|Œufs', 'en omelette, ou à la coque'], [5, 'g', 'Beurre'], [100, 'g', 'Pain complet', '≈ 3 tranches par portion'],
      [15, 'g', 'Miel'], [1, 'pc', 'Banane|Bananes'], [25, 'cl', 'Jus d\u2019orange']],
    steps: ['Bats les œufs avec une pincée de sel.',
      'Fais fondre le beurre dans une poêle à feu moyen, verse les œufs et cuis 2-3 min en ramenant les bords vers le centre, jusqu\u2019à ce que l\u2019omelette soit prise.',
      'Toaste le pain et tartine-le de miel. Avec la banane et le verre de jus d\u2019orange.'],
    keep: 'À préparer minute. Le pain complet se congèle en tranches et passe directement au grille-pain.' },
  { id: 'on-banane-pb', cat: 'petit-dej', time: '5 min + 1 nuit', unit: 'bocal', ing: [
      [60, 'g', 'Flocons d\u2019avoine fins', 'ou mixés en poudre pour ne plus sentir la texture'], [200, 'ml', 'Lait'], [150, 'g', 'Yaourt grec'],
      [1, 'pc', 'Banane écrasée|Bananes écrasées'], [1, 'cs', 'Beurre de cacahuète'], [1, 'cc', 'Miel']],
    steps: ['Écrase la banane au fond d\u2019un bocal.', 'Ajoute tous les autres ingrédients et mélange bien.',
      'Ferme et laisse au frigo toute la nuit (6 h minimum).', 'Le matin, mélange et ajoute un peu de lait si c\u2019est trop épais.'],
    keep: '2 jours maximum au frigo, bocal fermé.', oats: true },
  { id: 'on-chocolat', cat: 'petit-dej', time: '5 min + 1 nuit', unit: 'bocal', ing: [
      [60, 'g', 'Flocons d\u2019avoine fins', 'ou mixés en poudre'], [200, 'ml', 'Lait'], [150, 'g', 'Fromage blanc'],
      [1, 'cs', 'Cacao non sucré'], [1, 'cs', 'Miel'], [1 / 2, 'pc', 'Banane|Bananes']],
    steps: ['Mélange le lait, le cacao et le miel dans un bocal jusqu\u2019à ce qu\u2019il n\u2019y ait plus de grumeaux.',
      'Ajoute les flocons, le fromage blanc et la banane en rondelles, puis mélange.',
      'Ferme et laisse au frigo toute la nuit (6 h minimum).'],
    keep: '2 jours maximum au frigo, bocal fermé.', oats: true },
  { id: 'on-fruits-rouges', cat: 'petit-dej', time: '5 min + 1 nuit', unit: 'bocal', ing: [
      [60, 'g', 'Flocons d\u2019avoine fins', 'ou mixés en poudre'], [200, 'ml', 'Lait'], [150, 'g', 'Yaourt grec'],
      [100, 'g', 'Fruits rouges surgelés'], [1, 'cs', 'Graines de chia'], [1, 'cc', 'Miel']],
    steps: ['Mélange les flocons, le lait, le yaourt grec, les graines de chia et le miel dans un bocal.',
      'Ajoute les fruits rouges encore surgelés par-dessus : ils décongèlent pendant la nuit.',
      'Ferme et laisse au frigo toute la nuit (6 h minimum), puis mélange le matin.'],
    keep: '2 jours maximum au frigo, bocal fermé.', oats: true },

  { id: 'entree-salade-avocat-thon-mais', cat: 'entree', time: '10 min', ing: [
      [1, 'pc', 'Boîte de thon au naturel|Boîtes de thon au naturel', '≈ 90 g égoutté'], [70, 'g', 'Avocat', '≈ ½ avocat'],
      [80, 'g', 'Maïs', 'en boîte, égoutté'], [10, 'g', 'Huile d’olive', '1 c. à s.'], [40, 'g', 'Salade'],
      [null, 'au goût', 'Citron, sel, poivre']],
    steps: ['Égoutte le thon et le maïs.', 'Coupe l’avocat en dés et la salade.', 'Mélange le tout, ajoute l’huile d’olive, le citron, le sel et le poivre.'],
    note: 'Macros estimées à partir de valeurs moyennes.',
    keep: 'À manger le jour même. Sans l’avocat déjà coupé, le reste se garde 1 jour au frigo.' },
  { id: 'entree-tartines-avocat-oeuf-feta', cat: 'entree', time: '15 min', ing: [
      [80, 'g', 'Pain complet', '2 tranches'], [60, 'g', 'Avocat'], [2, 'pc', 'Œuf|Œufs'], [30, 'g', 'Feta'],
      [null, 'au goût', 'Sel, poivre, citron']],
    steps: ['Fais cuire les œufs 9 min dans l’eau bouillante, passe-les sous l’eau froide et écale-les.', 'Toaste le pain complet.', 'Écrase l’avocat avec un peu de citron, sel et poivre, étale sur le pain.', 'Ajoute les œufs en tranches et la feta émiettée.'],
    note: 'Macros estimées à partir de valeurs moyennes.' },
  { id: 'entree-salade-pates-pesto-mozza', cat: 'entree', time: '15 min', ing: [
      [80, 'g', 'Pâtes (crues)'], [20, 'g', 'Pesto'], [60, 'g', 'Mozzarella'], [80, 'g', 'Tomates cerises'], [5, 'g', 'Huile d’olive'],
      [null, 'au goût', 'Sel, poivre']],
    steps: ['Cuis les pâtes, égoutte-les et laisse-les tiédir.', 'Coupe la mozzarella et les tomates.', 'Mélange les pâtes, le pesto, la mozzarella, les tomates et l’huile. Sale et poivre.'],
    note: 'Macros estimées à partir de valeurs moyennes.',
    keep: '2 jours au frigo, dans une boîte fermée.' },
  { id: 'entree-veloute-potimarron', cat: 'entree', time: '30 min', ing: [
      [300, 'g', 'Potimarron', 'poids sans pépins'], [40, 'g', 'Crème fraîche'], [40, 'g', 'Oignon|Oignons'],
      [25, 'g', 'Croûtons'], [5, 'g', 'Huile d’olive'], [40, 'g', 'Pain complet', '1 tranche, pour accompagner'],
      [null, 'au goût', 'Sel, poivre, muscade']],
    steps: ['Épluche si besoin, épépine et coupe le potimarron. Émince l’oignon.', 'Fais revenir l’oignon dans l’huile, ajoute le potimarron et de l’eau à hauteur. Laisse cuire 20 min.', 'Mixe avec la crème, sale, poivre, ajoute une pincée de muscade.', 'Sers avec les croûtons et le pain complet.'],
    note: 'Macros estimées à partir de valeurs moyennes.',
    keep: '3 jours au frigo. Se réchauffe à feu doux.' },
  { id: 'entree-houmous-pita', cat: 'entree', time: '5 min', ing: [
      [80, 'g', 'Houmous'], [80, 'g', 'Pain pita', '1 pain'], [10, 'g', 'Huile d’olive'], [60, 'g', 'Tomate|Tomates']],
    steps: ['Fais tiédir le pain pita.', 'Sers le houmous avec un filet d’huile d’olive, le pain pita et la tomate coupée.'],
    note: 'Macros estimées à partir de valeurs moyennes.' },
  { id: 'entree-oeufs-mayo-pain', cat: 'entree', time: '15 min', ing: [
      [2, 'pc', 'Œuf|Œufs'], [20, 'g', 'Mayonnaise'], [80, 'g', 'Pain complet', '2 tranches'],
      [null, 'au goût', 'Sel, poivre']],
    steps: ['Cuis les œufs 9 min dans l’eau bouillante, refroidis-les et écale-les.', 'Coupe-les en deux, ajoute la mayonnaise, le sel et le poivre.', 'Sers avec le pain complet.'],
    note: 'Macros estimées à partir de valeurs moyennes.',
    keep: 'Œufs durs : 2 jours au frigo.' },

  { id: 'plat-risotto-poulet', cat: 'plat', time: '35 min', ing: [
      [100, 'g', 'Riz à risotto (cru)'], [140, 'g', 'Blanc de poulet'], [100, 'g', 'Champignons'],
      [20, 'g', 'Parmesan'], [40, 'g', 'Oignon|Oignons'], [8, 'g', 'Huile d’olive'], [8, 'g', 'Beurre'],
      [null, 'au goût', 'Bouillon, sel, poivre']],
    steps: ['Coupe le poulet en dés et les champignons en lamelles.', 'Fais revenir l’oignon dans l’huile, ajoute le poulet et les champignons, puis le riz. Nacre 1 min.', 'Ajoute le bouillon chaud louche par louche en remuant, environ 18 min, jusqu’à ce que le riz soit tendre.', 'Hors du feu, incorpore le beurre et le parmesan.'],
    note: 'Macros estimées à partir de valeurs moyennes.',
    keep: '3 jours au frigo. Réchauffe avec un peu d’eau pour détendre le riz.' },
  { id: 'plat-wraps-boeuf', cat: 'plat', time: '20 min', ing: [
      [2, 'pc', 'Tortilla|Tortillas', '≈ 120 g'], [140, 'g', 'Steak haché 5 %'], [25, 'g', 'Cheddar'],
      [50, 'g', 'Avocat'], [30, 'g', 'Salade'], [5, 'g', 'Huile'], [null, 'au goût', 'Sel, poivre']],
    steps: ['Fais cuire le steak haché dans l’huile, sale et poivre.', 'Réchauffe les tortillas.', 'Garnis de bœuf, cheddar, avocat en lamelles et salade, puis roule.'],
    note: 'Macros estimées à partir de valeurs moyennes.' },
  { id: 'plat-gnocchis-poulet', cat: 'plat', time: '25 min', ing: [
      [250, 'g', 'Gnocchis'], [140, 'g', 'Blanc de poulet'], [30, 'g', 'Crème fraîche'], [80, 'g', 'Épinards'],
      [10, 'g', 'Parmesan'], [5, 'g', 'Huile'], [null, 'au goût', 'Sel, poivre']],
    steps: ['Fais dorer le poulet en dés dans l’huile.', 'Cuis les gnocchis selon le paquet, égoutte.', 'Ajoute les épinards et la crème au poulet, laisse fondre 3 min.', 'Mélange avec les gnocchis, ajoute le parmesan, sale et poivre.'],
    note: 'Macros estimées à partir de valeurs moyennes.',
    keep: '2 jours au frigo.' },
  { id: 'plat-saumon-teriyaki', cat: 'plat', time: '25 min', ing: [
      [140, 'g', 'Saumon'], [110, 'g', 'Riz (cru)'], [150, 'g', 'Brocolis'], [20, 'g', 'Sauce teriyaki'], [5, 'g', 'Huile']],
    steps: ['Cuis le riz.', 'Cuis les brocolis à la vapeur 8 min.', 'Saisis le saumon dans l’huile, ajoute la sauce teriyaki en fin de cuisson.', 'Sers le saumon avec le riz et les brocolis.'],
    note: 'Macros estimées à partir de valeurs moyennes.',
    keep: '2 jours au frigo.' },
  { id: 'plat-nouilles-poulet', cat: 'plat', time: '20 min', ing: [
      [120, 'g', 'Nouilles (crues)'], [120, 'g', 'Blanc de poulet'], [20, 'g', 'Beurre de cacahuète'],
      [15, 'g', 'Sauce soja'], [8, 'g', 'Huile'], [80, 'g', 'Brocolis'], [null, 'au goût', 'Ail']],
    steps: ['Cuis les nouilles et les brocolis.', 'Fais sauter le poulet en lamelles dans l’huile avec l’ail.', 'Délaye le beurre de cacahuète avec la sauce soja et un peu d’eau chaude.', 'Mélange nouilles, brocolis, poulet et sauce.'],
    note: 'Macros estimées à partir de valeurs moyennes. La sauce est au beurre de cacahuète.',
    keep: '2 jours au frigo.' },
  { id: 'plat-boulettes-boeuf', cat: 'plat', time: '30 min', ing: [
      [140, 'g', 'Steak haché 5 %'], [120, 'g', 'Pâtes (crues)'], [150, 'g', 'Sauce tomate'],
      [40, 'g', 'Oignon|Oignons'], [10, 'g', 'Parmesan'], [8, 'g', 'Huile d’olive'],
      [null, 'au goût', 'Sel, poivre, herbes']],
    steps: ['Mélange le steak haché avec un peu d’oignon, sel et poivre, forme des boulettes.', 'Fais-les dorer dans l’huile, ajoute le reste de l’oignon et la sauce tomate, mijote 12 min.', 'Cuis les pâtes, égoutte, sers avec les boulettes et le parmesan.'],
    note: 'Macros estimées à partir de valeurs moyennes.',
    keep: '3 jours au frigo. La sauce se congèle.' },
  { id: 'plat-poulet-basquaise', cat: 'plat', time: '40 min', ing: [
      [160, 'g', 'Blanc de poulet'], [120, 'g', 'Riz (cru)'], [120, 'g', 'Poivrons'], [100, 'g', 'Tomates'],
      [40, 'g', 'Oignon|Oignons'], [10, 'g', 'Huile d’olive'], [null, 'au goût', 'Ail, piment d’Espelette, sel, poivre']],
    steps: ['Cuis le riz.', 'Fais dorer le poulet en morceaux dans l’huile, réserve.', 'Fais revenir l’oignon, les poivrons et les tomates 10 min.', 'Remets le poulet, ajoute l’ail et le piment, mijote 15 min. Sers avec le riz.'],
    note: 'Macros estimées à partir de valeurs moyennes.',
    keep: '3 jours au frigo, se congèle.' },

  { id: 'dessert-mug-cake', cat: 'dessert', time: '5 min', ing: [
      [30, 'g', 'Farine'], [10, 'g', 'Cacao non sucré'], [20, 'g', 'Beurre de cacahuète'], [40, 'ml', 'Lait'],
      [15, 'g', 'Sucre'], [1, 'pc', 'Œuf', '≈ 30 g battu, ou ½ œuf']],
    steps: ['Mélange tous les ingrédients dans un mug.', 'Cuis 1 min 30 à 2 min au micro-ondes, jusqu’à ce que le dessus soit pris.'],
    note: 'Macros estimées à partir de valeurs moyennes.' },
  { id: 'dessert-bowl-fb', cat: 'dessert', time: '5 min', ing: [
      [200, 'g', 'Fromage blanc 3 %'], [40, 'g', 'Granola'], [1, 'pc', 'Banane|Bananes', '≈ 120 g'], [15, 'g', 'Miel']],
    steps: ['Verse le fromage blanc dans un bol.', 'Ajoute la banane en rondelles, le granola et le miel.'],
    note: 'Macros estimées à partir de valeurs moyennes.' },
  { id: 'dessert-riz-au-lait', cat: 'dessert', time: '35 min', ing: [
      [45, 'g', 'Riz rond (cru)'], [280, 'ml', 'Lait entier'], [20, 'g', 'Sucre'], [null, 'au goût', 'Vanille']],
    steps: ['Porte le lait à frémissement avec la vanille.', 'Ajoute le riz et cuis 25 à 30 min à feu doux en remuant.', 'Ajoute le sucre en fin de cuisson. Sers tiède ou froid.'],
    note: 'Macros estimées à partir de valeurs moyennes.',
    keep: '2 jours au frigo.' },
  { id: 'dessert-tiramisu', cat: 'dessert', time: '10 min + 1 h au frais', ing: [
      [200, 'g', 'Fromage blanc 3 %'], [40, 'g', 'Spéculoos'], [5, 'g', 'Cacao non sucré'], [10, 'g', 'Sucre'], [30, 'ml', 'Lait']],
    steps: ['Mélange le fromage blanc et le sucre.', 'Trempe rapidement les spéculoos dans le lait et dispose-les au fond d’un verre.', 'Alterne crème et biscuits, termine par le cacao. Laisse 1 h au frigo.'],
    note: 'Macros estimées à partir de valeurs moyennes. Version express sans mascarpone ni œuf cru.',
    keep: '1 jour au frigo.' },
  { id: 'dessert-banane-choco', cat: 'dessert', time: '10 min', ing: [
      [1, 'pc', 'Banane|Bananes', '≈ 120 g'], [20, 'g', 'Chocolat noir'], [15, 'g', 'Amandes'], [8, 'g', 'Beurre'], [10, 'g', 'Miel']],
    steps: ['Fais fondre le beurre dans une poêle, fais dorer la banane coupée en deux dans la longueur, 2 min par face.', 'Ajoute le miel.', 'Parsème de chocolat noir en morceaux et d’amandes concassées.'],
    note: 'Macros estimées à partir de valeurs moyennes.' },
  { id: 'dessert-creme-choco', cat: 'dessert', time: '15 min + 1 h au frais', ing: [
      [250, 'ml', 'Lait entier'], [30, 'g', 'Chocolat noir'], [15, 'g', 'Sucre'], [15, 'g', 'Farine']],
    steps: ['Délaye la farine et le sucre dans un peu de lait froid.', 'Fais chauffer le reste du lait, ajoute le chocolat et laisse fondre.', 'Verse le mélange farine-sucre, remue jusqu’à épaississement.', 'Verse en ramequin et laisse refroidir au frigo.'],
    note: 'Macros estimées à partir de valeurs moyennes.',
    keep: '2 jours au frigo.' },

  { id: 'shaker-choco-banane-pb', cat: 'shaker', time: '3 min', ing: [
      [30, 'cl', 'Lait entier'], [1, 'pc', 'Banane|Bananes'], [30, 'g', 'Beurre de cacahuète'], [10, 'g', 'Cacao non sucré'],
      [25, 'g', 'Whey'], [20, 'g', 'Flocons d’avoine']],
    steps: ['Mets tout dans le mixeur.', 'Mixe 30 secondes.'],
    note: 'Avec whey. Macros recalculées ingrédient par ingrédient (Ciqual 2025, whey USDA).',
    keep: 'À boire tout de suite, ou 24 h au frigo.' },
  { id: 'shaker-fraise-avoine', cat: 'shaker', time: '3 min', ing: [
      [30, 'cl', 'Lait entier'], [100, 'g', 'Fraises'], [50, 'g', 'Flocons d’avoine'], [150, 'g', 'Fromage blanc 3 %'],
      [20, 'g', 'Miel'], [15, 'g', 'Beurre de cacahuète']],
    steps: ['Mets tout dans le mixeur.', 'Mixe 30 à 40 secondes, jusqu’à ce que les flocons soient mixés.'],
    note: 'Sans whey. Macros recalculées ingrédient par ingrédient (Ciqual 2025).',
    keep: 'À boire tout de suite, ou 24 h au frigo.' },
  { id: 'shaker-cafe-glace', cat: 'shaker', time: '3 min', ing: [
      [35, 'cl', 'Lait entier'], [30, 'g', 'Whey'], [100, 'g', 'Banane', '≈ 1 petite banane'], [40, 'g', 'Flocons d’avoine'],
      [15, 'g', 'Beurre de cacahuète'], [null, '1 café', 'Café', 'expresso refroidi, ou 1 c. à c. de café soluble']],
    steps: ['Prépare le café et laisse-le refroidir.', 'Mixe le lait, la whey, la banane, les flocons, le beurre de cacahuète et le café.', 'Sers bien frais, avec des glaçons si tu veux.'],
    note: 'Avec whey. Macros recalculées ingrédient par ingrédient (Ciqual 2025, whey USDA).',
    keep: 'À boire tout de suite, ou 24 h au frigo.' },
  { id: 'shaker-mangue-coco', cat: 'shaker', time: '3 min', ing: [
      [35, 'cl', 'Lait entier'], [150, 'g', 'Mangue', 'fraîche ou surgelée'], [8, 'cl', 'Lait de coco'],
      [40, 'g', 'Flocons d’avoine'], [15, 'g', 'Miel']],
    steps: ['Mets tout dans le mixeur.', 'Mixe 30 secondes.'],
    note: 'Sans whey. Macros recalculées ingrédient par ingrédient (Ciqual 2025).',
    keep: 'À boire tout de suite, ou 24 h au frigo.' },
  { id: 'shaker-speculoos', cat: 'shaker', time: '3 min', ing: [
      [25, 'cl', 'Lait demi-écrémé'], [30, 'g', 'Spéculoos'], [15, 'g', 'Miel'], [40, 'g', 'Flocons d’avoine'], [100, 'g', 'Fromage blanc 3 %']],
    steps: ['Mets tout dans le mixeur.', 'Mixe 40 secondes, jusqu’à ce que les spéculoos soient mixés.'],
    note: 'Sans whey. Macros recalculées ingrédient par ingrédient (Ciqual 2025).',
    keep: 'À boire tout de suite, ou 24 h au frigo.' },
  { id: 'shaker-fruits-rouges', cat: 'shaker', time: '3 min', ing: [
      [150, 'g', 'Yaourt grec'], [100, 'g', 'Fruits rouges surgelés'], [20, 'g', 'Amandes'], [20, 'cl', 'Lait demi-écrémé'],
      [15, 'g', 'Miel'], [30, 'g', 'Flocons d’avoine']],
    steps: ['Mets tout dans le mixeur.', 'Mixe 40 secondes.'],
    note: 'Sans whey. Macros recalculées ingrédient par ingrédient (Ciqual 2025).',
    keep: 'À boire tout de suite, ou 24 h au frigo.' },


  { id: 'shaker-avoine-banane-cannelle', cat: 'shaker', time: '3 min', ing: [
      [70, 'g', 'Flocons d’avoine'], [30, 'cl', 'Lait entier'], [1, 'pc', 'Banane|Bananes', '≈ 120 g'],
      [150, 'g', 'Fromage blanc 3 %'], [15, 'g', 'Miel'], [null, 'au goût', 'Cannelle']],
    steps: ['Mets tout dans le mixeur.', 'Mixe 40 secondes, jusqu’à ce que les flocons soient mixés.'],
    note: 'Sans whey. Macros calculées ingrédient par ingrédient (Ciqual 2025). 1 banane comptée pour 120 g de pulpe.',
    keep: 'À boire tout de suite, ou 24 h au frigo.' },
  { id: 'shaker-gainer-avoine-choco-noisette', cat: 'shaker', time: '3 min', ing: [
      [80, 'g', 'Flocons d’avoine'], [35, 'cl', 'Lait entier'], [30, 'g', 'Whey', 'chocolat ou vanille'],
      [20, 'g', 'Noisette|Noisettes', 'ou 20 g de purée de noisette'], [10, 'g', 'Cacao non sucré']],
    steps: ['Mets tout dans le mixeur.', 'Mixe 40 à 50 secondes, jusqu’à ce que les flocons et les noisettes soient mixés.'],
    note: 'Avec whey. Macros calculées ingrédient par ingrédient (Ciqual 2025, whey USDA).',
    keep: 'À boire tout de suite, ou 24 h au frigo.' },
  { id: 'shaker-avoine-pomme-pb', cat: 'shaker', time: '4 min', ing: [
      [60, 'g', 'Flocons d’avoine'], [30, 'cl', 'Lait demi-écrémé'], [1, 'pc', 'Pomme|Pommes', '≈ 150 g, ou 100 g de compote'],
      [25, 'g', 'Beurre de cacahuète'], [150, 'g', 'Fromage blanc 3 %'], [null, 'au goût', 'Cannelle']],
    steps: ['Coupe la pomme en morceaux, sans le trognon.', 'Mets tout dans le mixeur.', 'Mixe 40 secondes, jusqu’à ce que les flocons et la pomme soient mixés.'],
    note: 'Sans whey. Macros calculées ingrédient par ingrédient (Ciqual 2025) pour 1 pomme d’environ 150 g.',
    keep: 'À boire tout de suite, ou 24 h au frigo.' },
  { id: 'shaker-avoine-vanille-amandes', cat: 'shaker', time: '3 min', ing: [
      [70, 'g', 'Flocons d’avoine'], [30, 'cl', 'Lait entier'], [25, 'g', 'Whey', 'vanille'],
      [20, 'g', 'Amandes'], [15, 'g', 'Miel']],
    steps: ['Mets tout dans le mixeur.', 'Mixe 40 secondes, jusqu’à ce que les flocons et les amandes soient mixés.'],
    note: 'Avec whey. Macros calculées ingrédient par ingrédient (Ciqual 2025, whey USDA).',
    keep: 'À boire tout de suite, ou 24 h au frigo.' },
  { id: 'shaker-avoine-dattes-cacao', cat: 'shaker', time: '4 min', ing: [
      [60, 'g', 'Flocons d’avoine'], [30, 'cl', 'Lait entier'], [40, 'g', 'Dattes', 'dénoyautées'],
      [150, 'g', 'Yaourt grec'], [10, 'g', 'Cacao non sucré'], [15, 'g', 'Beurre de cacahuète']],
    steps: ['Dénoyaute les dattes et coupe-les en morceaux.', 'Mets tout dans le mixeur.', 'Mixe 40 à 50 secondes, jusqu’à ce que les dattes et les flocons soient mixés.'],
    note: 'Sans whey. Macros calculées ingrédient par ingrédient (Ciqual 2025).',
    keep: 'À boire tout de suite, ou 24 h au frigo.' },


  { id: 'plat-steak-puree', cat: 'plat', time: '35 min', ing: [
      [170, 'g', 'Steak haché 5 %'], [450, 'g', 'Pommes de terre'], [150, 'g', 'Haricots verts', 'surgelés'],
      [10, 'cl', 'Lait demi-écrémé'], [10, 'g', 'Beurre'], [null, 'au goût', 'Sel, poivre, muscade']],
    steps: ['Épluche les pommes de terre, coupe-les et cuis-les 20 min dans l’eau.', 'Cuis les haricots verts 8 min.', 'Écrase les pommes de terre avec le lait chaud et le beurre. Sale, poivre, muscade.', 'Cuis le steak haché 3 à 4 min par face. Sers avec la purée et les haricots.'],
    note: 'Bœuf. Macros calculées ingrédient par ingrédient (Ciqual 2025).',
    keep: '3 jours au frigo. La purée se réchauffe avec un peu de lait.' },
  { id: 'plat-boeuf-carottes', cat: 'plat', time: '1 h 30', ing: [
      [170, 'g', 'Bœuf à mijoter', 'paleron, macreuse ou gîte'], [200, 'g', 'Carottes'], [50, 'g', 'Oignon|Oignons'],
      [100, 'g', 'Riz (cru)'], [8, 'g', 'Huile d’olive'], [null, 'au goût', 'Sel, poivre, thym']],
    steps: ['Coupe le bœuf en morceaux, les carottes en rondelles et émince l’oignon.', 'Fais dorer la viande dans l’huile, ajoute l’oignon et les carottes.', 'Couvre d’eau, sale, poivre, ajoute le thym et mijote 1 h 15 à feu doux.', 'Cuis le riz et sers avec le bœuf aux carottes.'],
    note: 'Bœuf. Macros calculées ingrédient par ingrédient (Ciqual 2025).',
    keep: '3 jours au frigo, se congèle.' },
  { id: 'plat-stroganoff', cat: 'plat', time: '30 min', ing: [
      [160, 'g', 'Bœuf', 'rumsteck ou steak à émincer'], [110, 'g', 'Tagliatelles (crues)'], [150, 'g', 'Champignons'],
      [40, 'g', 'Oignon|Oignons'], [30, 'g', 'Crème fraîche'], [5, 'g', 'Huile'], [null, 'au goût', 'Sel, poivre, moutarde']],
    steps: ['Émince le bœuf, les champignons et l’oignon.', 'Saisis le bœuf dans l’huile, réserve.', 'Fais revenir l’oignon et les champignons, remets le bœuf, ajoute la crème et un peu de moutarde.', 'Cuis les tagliatelles et mélange avec la sauce.'],
    note: 'Bœuf. Macros calculées ingrédient par ingrédient (Ciqual 2025).',
    keep: '2 jours au frigo.' },
  { id: 'plat-porc-curry-coco', cat: 'plat', time: '30 min', ing: [
      [180, 'g', 'Filet mignon de porc'], [110, 'g', 'Riz basmati (cru)'], [5, 'cl', 'Lait de coco'],
      [80, 'g', 'Carottes'], [40, 'g', 'Oignon|Oignons'], [5, 'g', 'Huile'], [null, 'au goût', 'Curry, sel, poivre']],
    steps: ['Cuis le riz basmati.', 'Coupe le porc en morceaux, les carottes en rondelles, émince l’oignon.', 'Fais dorer le porc dans l’huile, ajoute l’oignon, les carottes et le curry.', 'Verse le lait de coco et un peu d’eau, mijote 15 min. Sers avec le riz.'],
    note: 'Porc. Macros calculées ingrédient par ingrédient (Ciqual 2025).',
    keep: '3 jours au frigo, se congèle.' },
  { id: 'plat-cotes-porc', cat: 'plat', time: '40 min', ing: [
      [200, 'g', 'Côte|Côtes de porc', '1 à 2 côtes'], [350, 'g', 'Pommes de terre'], [15, 'g', 'Moutarde'],
      [30, 'g', 'Crème fraîche'], [8, 'g', 'Huile d’olive'], [null, 'au goût', 'Sel, poivre']],
    steps: ['Coupe les pommes de terre, mélange-les avec l’huile, sel et poivre, et enfourne 30 min à 200 °C.', 'Saisis les côtes de porc 4 à 5 min par face.', 'Dans la même poêle, mélange la moutarde, la crème et un peu d’eau. Laisse épaissir 2 min.', 'Sers les côtes nappées de sauce avec les pommes de terre.'],
    note: 'Porc. Macros calculées ingrédient par ingrédient (Ciqual 2025).',
    keep: '2 jours au frigo.' },
  { id: 'plat-veau-champignons', cat: 'plat', time: '30 min', ing: [
      [180, 'g', 'Escalope de veau'], [110, 'g', 'Riz (cru)'], [150, 'g', 'Champignons'],
      [30, 'g', 'Crème fraîche'], [30, 'g', 'Oignon|Oignons'], [5, 'g', 'Beurre'], [null, 'au goût', 'Sel, poivre']],
    steps: ['Cuis le riz.', 'Émince les champignons et l’oignon.', 'Fais dorer l’escalope dans le beurre, réserve.', 'Fais revenir l’oignon et les champignons, ajoute la crème, remets le veau 3 min. Sers avec le riz.'],
    note: 'Veau. Macros calculées ingrédient par ingrédient (Ciqual 2025).',
    keep: '2 jours au frigo.' },
  { id: 'plat-porc-lentilles', cat: 'plat', time: '40 min', ing: [
      [140, 'g', 'Filet mignon de porc'], [60, 'g', 'Lentilles vertes (crues)'], [400, 'g', 'Pommes de terre'],
      [80, 'g', 'Carottes'], [40, 'g', 'Oignon|Oignons'], [5, 'g', 'Huile'], [null, 'au goût', 'Sel, poivre, thym']],
    steps: ['Cuis les lentilles 25 min avec les carottes et l’oignon.', 'Cuis les pommes de terre 20 min.', 'Coupe le porc et fais-le dorer dans l’huile.', 'Mélange le porc avec les lentilles, sers avec les pommes de terre.'],
    note: 'Porc. Macros calculées ingrédient par ingrédient (Ciqual 2025).',
    keep: '3 jours au frigo.' },

  /* Recettes de maman — carnet manuscrit (signé « À Landerneau le 13.01.25 »),
   * transcrit le 6 décembre 2026. Quantités et cuisson telles quelles.
   * noMacros : pas de valeurs nutritionnelles, pour ne pas fausser le suivi 3150 kcal. */
  { id: 'flan-papi', cat: 'maman', kind: 'sucré', e: '🥧', name: 'Flan (Papi)', time: '40 min · th. 8 [≈ 240 °C]', unit: 'recette', noMacros: true, ing: [
      [1, 'l', 'Lait entier'], [3, 'pc', 'Œuf entier|Œufs entiers'], [80, 'g', 'Sucre'],
      [200, 'g', 'Maïzena', '[chiffre corrigé à la main dans le carnet, 100 ou 200 ; 200 semble le chiffre final]'],
      [null, '2 à 3 sachets', 'Sucre vanillé'], [1, 'pc', 'Fond de tarte', '[pâte, voir « Pâte minute »]']],
    steps: ['Tout mettre dans une casserole, bien mélanger au fouet.',
      'Mettre sur le feu jusqu\u2019à ébullition en remuant au fouet (feu doux).',
      'Mettre le fond de tarte, ajouter le mélange dessus.',
      'Cuire 40 min, th. 8 [≈ 240 °C].'] },
  { id: 'flan-poisson', cat: 'maman', kind: 'salé', e: '🦀', name: 'Flan de poisson', time: '50 min à 200 °C', unit: 'recette', noMacros: true, ing: [
      [400, 'g', 'Chair de crabe'], [200, 'g', 'Petits légumes', 'genre macédoine'], [6, 'pc', 'Œuf entier|Œufs entiers'],
      [30, 'cl', 'Crème fraîche'], [null, 'au goût', 'Sel, poivre'],
      [null, 'sauce', 'Rillettes de crabe mélangées avec crème épaisse, sel, poivre']],
    steps: ['Battre les œufs en omelette, ajouter les ingrédients, verser dans un moule beurré.',
      'Cuire 50 min à 200 °C, sans bain-marie.'] },
  { id: 'tourte-saumon', cat: 'maman', kind: 'salé', e: '🐟', name: 'Tourte saumon', time: '30 min à 240 °C', unit: 'recette', noMacros: true, ing: [
      [null, 'pâte feuilletée épaisse', 'Pâte feuilletée'], [1, 'kg', 'Épinards ou blettes'], [3, 'pc', 'Œuf|Œufs'],
      [20, 'cl', 'Crème fraîche épaisse'], [null, 'au goût', 'Sel, poivre'], [3, 'pc', 'Pavé de saumon|Pavés de saumon']],
    steps: ['Cuire les légumes dans l\u2019eau, bien égoutter.',
      'Pâte dans le moule, déposer le saumon, puis les légumes.',
      'Ajouter les œufs mélangés à la crème, sel, poivre.',
      'Cuisson 30 min à 240 °C.'] },
  { id: 'gateau-lutin', cat: 'maman', kind: 'sucré', e: '🍰', name: 'Gâteau Lutin', time: '45 min à 150 °C', unit: 'recette', noMacros: true, ing: [
      [1, 'pc', 'Pot de crème fraîche', '20 cl [le pot sert de mesure]'], [3, 'pc', 'Pot de farine|Pots de farine'],
      [2, 'pc', 'Pot de sucre|Pots de sucre'], [1, 'cc', 'Levure'], [3, 'pc', 'Œuf battu en omelette|Œufs battus en omelette']],
    steps: ['Tout mélanger, cuire 45 min à 150 °C.'] },
  { id: 'creme-brulee', cat: 'maman', kind: 'sucré', e: '🍮', name: 'Crème brûlée', serves: '6 ramequins', time: '30 min au bain-marie, 180 °/210 °', unit: 'recette', noMacros: true, ing: [
      [6, 'pc', 'Jaune d\u2019œuf|Jaunes d\u2019œufs'], [80, 'g', 'Sucre semoule'],
      [2, 'pc', 'Sachet de sucre vanillé|Sachets de sucre vanillé'], [40, 'cl', 'Crème liquide 30 %'],
      [30, 'cl', 'Lait'], [null, 'pour le dessus', 'Cassonade']],
    steps: ['Cuire 30 min au bain-marie, 180 °/210 °.',
      'Recouvrir de cassonade à la fin de la cuisson, passer le chalumeau.'] },
  { id: 'potiron-four', cat: 'maman', kind: 'salé', e: '🎃', name: 'Potiron au four', time: '« 1 h 30 au four 30 min » [environ 1 h 30]', unit: 'recette', noMacros: true, ing: [
      [1, 'pc', 'Potiron'], [200, 'g', 'Lardons fumés'], [200, 'g', 'Gruyère en morceaux'],
      [20, 'cl', 'Crème fraîche épaisse'], [null, 'au goût', 'Ail, oignons ou échalotes'],
      [null, 'au goût', 'Muscade, poivre, sel']],
    steps: ['Faire un chapeau, enlever les pépins.',
      'Faire dorer les lardons, les mettre dans le potiron avec le gruyère, la crème, l\u2019ail/oignons/échalotes et les épices.',
      'Remettre le chapeau.',
      'Four : « 1 h 30 au four 30 min » [noté ainsi ; environ 1 h 30].'] },
  { id: 'pate-foie-porc', cat: 'maman', kind: 'salé', e: '🥩', name: 'Pâté de foie de porc', time: '1 h 45 au bain-marie, th. 6/7 [≈ 180-210 °C]', unit: 'recette', noMacros: true, ing: [
      [1, 'kg', 'Foie de porc'], [1.5, 'kg', 'Gorge de porc'], [1.5, 'kg', 'Lard'],
      [null, '14 g par kilo (≈ 56 g pour 4 kg)', 'Sel'],
      [3, 'pc', 'Gousse d\u2019ail|Gousses d\u2019ail'], [3, 'pc', 'Échalote|Échalotes'], [1 / 2, 'pc', 'Bouquet de persil']],
    steps: ['Couper en morceaux, passer tout au hachoir, malaxer.',
      'Ajouter le sel, remalaxer avec ail/échalotes/persil, mettre en terrine.',
      'Cuire au bain-marie 1 h 45, th. 6/7 [≈ 180-210 °C], vérifier l\u2019eau pendant la cuisson.'] },
  { id: 'quiche-sans-pate', cat: 'maman', kind: 'salé', e: '🥧', name: 'Quiche sans pâte', time: '30 min à 200 °C', unit: 'recette', noMacros: true, ing: [
      [20, 'cl', 'Crème'], [20, 'cl', 'Lait'], [100, 'g', 'Farine'], [4, 'pc', 'Œuf|Œufs'],
      [100, 'g', 'Gruyère râpé'], [200, 'g', 'Jambon en morceaux OU poitrine fumée en morceaux'],
      [null, 'au goût', 'Sel, poivre']],
    steps: ['Tout mélanger, ajouter le jambon ou la poitrine.', 'Cuire 30 min à 200 °C.'] },
  { id: 'pancakes', cat: 'maman', kind: 'sucré', e: '🥞', name: 'Pancakes', time: 'non noté', unit: 'recette', noMacros: true, ing: [
      [1, 'pc', 'Sachet de levure'], [1, 'pc', 'Œuf battu'], [150, 'g', 'Farine'],
      [170, 'ml', 'Lait'], [25, 'g', 'Beurre', 'fondu'], [25, 'g', 'Sucre']],
    steps: ['Mélanger levure, farine, sucre.', 'Ajouter le lait, le beurre fondu puis l\u2019œuf battu.'] },
  { id: 'cookies', cat: 'maman', kind: 'sucré', e: '🍪', name: 'Cookies', time: '9 min à 150 °C', unit: 'recette', noMacros: true, ing: [
      [110, 'g', 'Beurre'], [90, 'g', 'Sucre'], [90, 'g', 'Cassonade'], [1, 'cc', 'Arôme vanille'],
      [200, 'g', 'Farine'], [1, 'cc', 'Fleur de sel'], [1 / 2, 'cc', 'Levure chimique'],
      [1, 'pc', 'Tablette de chocolat', 'pour les pépites + un carré sur chaque cookie']],
    steps: ['Mélanger beurre, sucre, cassonade à la main ou à la spatule.',
      'Ajouter la vanille, mélanger.',
      'Ajouter farine, fleur de sel, levure, mélanger.',
      'Ajouter les pépites.',
      'Cuisson 9 min à 150 °C.',
      'Ajouter un carré de chocolat dessus « et c\u2019est carré !!! »'] },
  { id: 'fondant-chocolat', cat: 'maman', kind: 'sucré', e: '🍫', name: 'Fondant au chocolat (moules individuels)', time: '10-15 min, th. 210 [≈ 210 °C]', unit: 'recette', noMacros: true, ing: [
      [3, 'pc', 'Œuf|Œufs'], [200, 'g', 'Sucre'], [200, 'g', 'Farine'],
      [1, 'pc', 'Tablette de chocolat noir'], [100, 'g', 'Beurre']],
    steps: ['Mélanger œufs et sucre dans un saladier.',
      'Fondre beurre et chocolat au micro-ondes.',
      'Réunir les 2 mélanges, puis ajouter la farine.',
      'Moules individuels, cuisson 10-15 min th. 210 [noté ainsi, ≈ 210 °C].'] },
  { id: 'gateau-yaourt', cat: 'maman', kind: 'sucré', e: '🧁', name: 'Gâteau au yaourt', time: '160 °C [temps non noté]', unit: 'recette', noMacros: true, ing: [
      [1, 'pc', 'Yaourt nature ou aromatisé', '[le pot sert de mesure]'],
      [3, 'pc', 'Pot de farine|Pots de farine', 'la recette dit 2 pots de farine + 1 pot de Maïzena, mais la maman a noté : « Pas de Maïzena !! Rajoute un pot de farine »'],
      [3, 'pc', 'Œuf|Œufs'], [1 / 2, 'pc', 'Pot d\u2019huile'], [1, 'pc', 'Sachet de levure'], [2, 'pc', 'Pot de sucre|Pots de sucre']],
    steps: ['Tout mélanger.', 'Cuisson à 160 °C.'] },
  { id: 'cake-franc-comtois', cat: 'maman', kind: 'salé', e: '🥖', name: 'Cake franc-comtois (ou jambon)', time: '25 min (saucisse) + 35 min au four à 200 °C', unit: 'recette', noMacros: true, ing: [
      [1, 'pc', 'Saucisse de Morteau (ou du jambon)'], [200, 'g', 'Farine'], [1, 'pc', 'Sachet de levure'],
      [3, 'pc', 'Œuf|Œufs'], [10, 'cl', 'Lait'], [10, 'cl', 'Huile de tournesol'],
      [50, 'g', 'Comté râpé'], [80, 'g', 'Munster ou livarot'], [null, 'au goût', 'Sel, poivre']],
    steps: ['Cuire la saucisse 25 min dans l\u2019eau sans la percer.',
      'Préchauffer le four à 200 °C.',
      'Couper le fromage en dés.',
      'Dans un saladier, mélanger tous les ingrédients et finir par le fromage et la saucisse (ou jambon) en cubes.',
      'Verser dans un moule à cake huilé et fariné, 35 min au four.'] },
  { id: 'crumble-pommes', cat: 'maman', kind: 'sucré', e: '🍎', name: 'Crumble aux pommes (ou autres fruits)', time: 'non noté', unit: 'recette', noMacros: true, ing: [
      [4, 'pc', 'Pomme|Pommes'], [250, 'g', 'Beurre'], [150, 'g', 'Farine'],
      [150, 'g', 'Sucre'], [50, 'g', 'Cassonade'], [125, 'g', 'Poudre d\u2019amande']],
    steps: ['Mélanger tous les ingrédients sauf les fruits, émietter sur les fruits dans un plat allant au four. [Pas de temps/température notés.]'] },
  { id: 'boeuf-bourguignon', cat: 'maman', kind: 'salé', e: '🍷', name: 'Bœuf bourguignon', serves: '4 personnes', time: 'marinade 12 h + mijoter au moins 2 h 30', unit: 'recette', noMacros: true, ing: [
      [1, 'kg', 'Bœuf à mijoter', 'macreuse, gîte, paleron'], [50, 'cl', 'Vin rouge de Bourgogne'],
      [2, 'pc', 'Carotte|Carottes'], [null, 'quantité non notée', 'Oignons', '[cités dans les étapes, quantité non notée]'],
      [100, 'g', 'Lardons'], [2, 'pc', 'Gousse d\u2019ail|Gousses d\u2019ail'], [1, 'pc', 'Bouquet garni'],
      [20, 'g', 'Farine'], [null, 'au goût', 'Sel, poivre, huile d\u2019olive'],
      [null, 'pour servir, à la vapeur', 'Pommes de terre']],
    steps: ['Peler les carottes, les couper en morceaux.',
      'Peler et ciseler les oignons, couper la viande en morceaux.',
      'Mélanger dans un plat avec le vin, le bouquet garni et un filet d\u2019huile. Poivrer, couvrir, mariner 12 h minimum.',
      'Égoutter et éponger la viande, réserver marinade et garniture.',
      'Dans un faitout, colorer la viande avec les lardons dans l\u2019huile.',
      'Saupoudrer la farine, mélanger 2 min.',
      'Verser marinade et garniture, saler, poivrer.',
      'Peler l\u2019ail, l\u2019écraser, l\u2019ajouter.',
      'Couvrir et mijoter au moins 2 h 30 à feu doux.',
      'Servir avec des pommes de terre vapeur. Bonne dégustation !'] },
  { id: 'pate-minute', cat: 'maman', kind: 'pâte', e: '🥟', name: 'Pâte minute (Tupperware)', time: 'sans cuisson', unit: 'recette', noMacros: true, ing: [
      [250, 'g', 'Farine'], [8, 'cs', 'Huile'], [8, 'cs', 'Eau chaude'],
      [null, '1 pincée de sel (pâte salée) OU 30 g de sucre (pâte sucrée)', 'Sel ou sucre']],
    steps: ['Tout mettre dans un grand bol hermétique bien fermé et secouer !! La pâte est prête.',
      'L\u2019étaler dans un plat à tarte avec la paume de la main.',
      'Doubler les doses pour une pâte plus épaisse.'] },
  { id: 'cocotte-mijoter', cat: 'maman', kind: 'base', e: '🍲', name: 'Cuisson en cocotte ou faitout pour mijoter (Cookeo « le top »)', time: 'non noté', unit: 'recette', noMacros: true, ing: [
      [null, 'à mijoter', 'Viande à mijoter', 'un doute ? demande à ton boucher une viande à mijoter'],
      [null, 'huile et beurre', 'Huile et beurre', '« le beurre c\u2019est la vie !! »'],
      [null, 'si tu aimes', 'Oignons et carottes'],
      [null, 'au choix, très important', 'Épices', 'herbes de Provence, origan…'],
      [null, 'au goût', 'Sel, poivre'],
      [null, 'à hauteur de la viande', 'Eau'],
      [null, '', 'Pommes de terre et champignons'],
      [null, 'pour la sauce', 'Moutarde et crème']],
    steps: ['Dorer la viande dans huile + beurre sur toutes les faces.',
      'Ajouter oignons, carottes, épices, sel, poivre.',
      'Ajouter de l\u2019eau à hauteur de la viande.',
      'Quand la viande est cuite, ajouter pommes de terre et champignons 15 min avant la fin.',
      'Finir avec moutarde et crème pour une belle sauce.',
      'PS : carottes et poireaux sont plus longs à cuire, les mettre en début de cuisson.'] }
];
const RECIPE_CATS = { entree: 'Entrées', plat: 'Plats', dessert: 'Desserts', 'petit-dej': 'Petit-déj', shaker: 'Shakers', jus: 'Jus', maman: 'Recettes de maman', mine: 'Mes recettes' };
const MAMAN_PORTIONS = [1, 2, 3, 4];
const MAMAN_INTRO = 'Carnet de ta maman, transcrit le 6 décembre 2026 (signé « À Landerneau le 13.01.25 »). Quantités et cuisson telles quelles — « non noté » quand le carnet ne le dit pas.';
const RECIPE_PORTIONS = [1, 3, 4, 7];
const SANS_AVOINE = 'Version sans avoine : remplace les 60 g de flocons par 2 tranches de pain complet émiettées ou 60 g de semoule fine. Ça fait un pudding de nuit avec la même texture.';
const recipeById = id => RECIPES.find(r => r.id === id) || (S.myRecipes || []).find(r => r.id === id);
const allRecipes = () => RECIPES.concat(S.myRecipes || []);

/* ---------- État & stockage ---------- */
function freshState() {
  return {
    version: 1,
    plus: { level: 'regular', hidden: [] },
    presetsRev: PRESETS_REV,
    goals: { ...DEFAULT_GOALS },
    profile: { startW: 64, goalW: 75 },
    presets: DEFAULT_PRESETS.map(p => ({ ...p })),
    log: {},          // { 'AAAA-MM-JJ': [entrée] }
    workouts: [],     // [{ id, date, type, ex:[{name, sets:[{w,r}]}] }]
    weights: [],      // [{ date, kg }]
    draft: null,
    ai: {},
    myRecipes: [],    // recettes enregistrées depuis le Frigo
    favs: [],         // repas favoris (1 tap dans Ajouter)
    shakerId: 'shaker', // repas du bouton « shaker en 1 tap »
    rest: null,       // minuteur de repos en cours { end, total, label }
    lastBackup: 0, backupSnooze: 0, kcalBump: '',
    cardAlbum: []   // instantanés mensuels de la carte coach
  };
}
let freshStart = false;
let S = load();
let curDate = todayKey();
let portion = 1;

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) { freshStart = true; return freshState(); }
    return migrate(JSON.parse(raw));
  } catch (e) { console.warn('load', e); return freshState(); }
}
function migrate(d) {
  const st = Object.assign(freshState(), d);
  if (!st.plus || typeof st.plus !== 'object' || Array.isArray(st.plus)) st.plus = freshState().plus;
  const rev = +d.presetsRev || 1;
  for (let v = rev + 1; v <= PRESETS_REV; v++) {
    for (const id of PRESETS_ADDED[v] || []) {
      if (!st.presets.some(p => p.id === id)) st.presets.push({ ...DEFAULT_PRESETS.find(p => p.id === id) });
    }
  }
  if (rev < 5) {
    for (const [id, fix] of Object.entries(SHAKER_MACRO_FIX)) {
      const p = st.presets.find(x => x.id === id);
      if (p && p.kcal === fix.from[0] && p.p === fix.from[1] && p.g === fix.from[2] && p.l === fix.from[3]) {
        [p.kcal, p.p, p.g, p.l] = fix.to;
      }
    }
  }
  st.presetsRev = PRESETS_REV;
  return st;
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch (e) { toast('Stockage plein : exporte puis supprime d\u2019anciennes photos'); }
  scheduleSnapshot(); scheduleSync();
}

/* ---------- Utilitaires ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const r0 = n => Math.round(n || 0);
const r1 = n => Math.round((n || 0) * 10) / 10;
const fmt = n => r0(n).toLocaleString('fr-FR');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function keyOf(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function todayKey() { return keyOf(new Date()); }
function parseKey(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
function addDays(k, n) { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); }
function dateLabel(k) {
  const t = todayKey();
  if (k === t) return 'Aujourd\u2019hui';
  if (k === addDays(t, -1)) return 'Hier';
  if (k === addDays(t, 1)) return 'Demain';
  return parseKey(k).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}
const dayShort = k => parseKey(k).toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 2);
function kcalOf(p, g, l) { return 4 * p + 4 * g + 9 * l; }
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 2200);
}

/* ---------- Journal alimentaire ---------- */
function entries(k = curDate) { return S.log[k] || []; }
function totals(k = curDate) {
  return entries(k).reduce((a, e) => ({ kcal: a.kcal + e.kcal, p: a.p + e.p, g: a.g + e.g, l: a.l + e.l }), { kcal: 0, p: 0, g: 0, l: 0 });
}
function addEntry(item, qtyLabel, photo) {
  const e = { id: uid(), t: Date.now(), name: item.name, kcal: r0(item.kcal), p: r1(item.p), g: r1(item.g), l: r1(item.l), qty: qtyLabel || '' };
  if (item.micro) e.micro = item.micro;
  if (photo) e.photo = photo;
  (S.log[curDate] ||= []).push(e);
  save(); renderToday();
  toast(`✓ ${item.name} ajouté (${fmt(e.kcal)} kcal)`);
  return e;
}
function delEntry(id) {
  S.log[curDate] = entries().filter(e => e.id !== id);
  if (!S.log[curDate].length) delete S.log[curDate];
  save(); renderToday();
}
function scaled(item, m) {
  const micro = item.micro && Object.fromEntries(Object.entries(item.micro).map(([key, value]) => [key, value * m]));
  return { name: item.name, kcal: item.kcal * m, p: item.p * m, g: item.g * m, l: item.l * m, micro };
}
const portionLabel = m => (m === 1 ? '1 portion' : m === 0.5 ? '½ portion' : `${String(m).replace('.', ',')} portions`);

/* ---------- Rendu : Aujourd'hui ---------- */
function renderToday() {
  $('#dateLabel').textContent = dateLabel(curDate);
  const t = totals(), G = S.goals;
  const C = 2 * Math.PI * 52, ratio = G.kcal ? t.kcal / G.kcal : 0;
  const ring = $('#kcalRing');
  $('#energyPct').textContent = Math.round(ratio * 100) + ' %';
  ring.style.strokeDasharray = C;
  ring.style.strokeDashoffset = C * (1 - Math.min(ratio, 1));
  ring.classList.toggle('over', ratio > 1.05);
  $('#kcalVal').textContent = fmt(t.kcal);
  $('#kcalGoal').textContent = `/ ${fmt(G.kcal)} kcal`;
  const left = G.kcal - t.kcal;
  $('#kcalLeft').textContent = left >= 0 ? `reste ${fmt(left)}` : `+${fmt(-left)} au-dessus`;
  for (const k of ['p', 'g', 'l']) {
    const bar = $(`.bar[data-k=${k}]`);
    bar.querySelector('.fill').style.width = Math.min(100, (G[k] ? t[k] / G[k] : 0) * 100) + '%';
    bar.querySelector('.bar-num').textContent = `${r0(t[k])} / ${r0(G[k])} g`;
  }
  const list = $('#entries');
  const es = entries();
  list.innerHTML = es.length ? es.map(e => `
    <li data-id="${e.id}">
      ${e.photo ? `<img class="thumb" src="${e.photo}" alt="" data-photo="${e.id}">` : ''}
      <div class="e-main"><div class="e-name">${esc(e.name)}</div>
        <div class="e-sub">${new Date(e.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}${e.qty ? ' · ' + esc(e.qty) : ''}</div>
        <div class="mchips"><span class="mc p">P ${r0(e.p)}</span><span class="mc g">G ${r0(e.g)}</span><span class="mc l">L ${r0(e.l)}</span></div></div>
      <div class="e-kcal">${fmt(e.kcal)}<small>kcal</small></div>
      <button class="star ${isFav(e) ? 'on' : ''}" data-star="${e.id}" aria-label="${isFav(e) ? 'Retirer des favoris' : 'Ajouter aux favoris'}">${isFav(e) ? '★' : '☆'}</button>
      <button class="del" data-del="${e.id}" aria-label="Supprimer">✕</button>
    </li>`).join('') : '<li class="empty"><span class="empty-ic"><svg class=\"i\" aria-hidden=\"true\"><use href=\"#i-book\"/></svg></span><b>Rien pour l\u2019instant</b><span>Ajoute ton premier repas avec l\u2019onglet Ajouter.</span></li>';
  renderWeekChart('#weekChart', curDate);
  renderShakerBtn(); renderBackupBanner(); renderFavs(); renderTrainHome($('#trainHome'));
  $('#addFor').textContent = `Ajout pour : ${dateLabel(curDate).toLowerCase()} (${parseKey(curDate).toLocaleDateString('fr-FR')})`;
  window.refreshStudio?.('today');
}

function weekData(endKey) {
  const out = [];
  for (let i = 6; i >= 0; i--) { const k = addDays(endKey, -i); out.push({ k, ...totals(k) }); }
  return out;
}
function renderWeekChart(sel, endKey) {
  const data = weekData(endKey), G = S.goals;
  const W = 320, H = 150, top = 18, bottom = 22, ch = H - top - bottom;
  const maxR = Math.max(1.2, ...data.map(d => Math.max(d.kcal / G.kcal, d.p / G.p)));
  const y = r => top + ch - (r / maxR) * ch;
  const slot = W / 7, bw = slot * 0.3;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="kcal et protéines sur 7 jours">`;
  s += `<line x1="0" x2="${W}" y1="${y(1)}" y2="${y(1)}" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="4 4"/>`;
  s += `<text x="2" y="${y(1) - 3}" text-anchor="start">objectif</text>`;
  data.forEach((d, i) => {
    const x = i * slot + slot / 2;
    const rk = d.kcal / G.kcal, rp = d.p / G.p;
    s += `<rect x="${x - bw - 1}" y="${y(rk)}" width="${bw}" height="${Math.max(0, top + ch - y(rk))}" rx="3" fill="var(--kcal)"/>`;
    s += `<rect x="${x + 1}" y="${y(rp)}" width="${bw}" height="${Math.max(0, top + ch - y(rp))}" rx="3" fill="var(--p)"/>`;
    if (d.kcal) s += `<text x="${x}" y="${Math.min(y(rk), y(rp)) - 4}" text-anchor="middle">${(d.kcal / 1000).toFixed(1)}k</text>`;
    s += `<text x="${x}" y="${H - 6}" text-anchor="middle" font-weight="${d.k === endKey ? 700 : 400}">${dayShort(d.k)}</text>`;
  });
  $(sel).innerHTML = s + '</svg>';
}

/* ---------- Rendu : Recettes ---------- */
let recipeCat = 'all';
function recipeMacros(r) {
  if (r.mine) return { e: r.e, name: r.name, kcal: r.kcal, p: r.p, g: r.g, l: r.l };
  const p = S.presets.find(x => x.id === r.id) || DEFAULT_PRESETS.find(x => x.id === r.id);
  return p ? { e: p.e, name: r.name || p.name, kcal: p.kcal, p: p.p, g: p.g, l: p.l } : { e: r.e || '🍽️', name: r.name || r.id, kcal: 0, p: 0, g: 0, l: 0 };
}
const recipeHasMacros = r => !r.noMacros && !!(r.mine || (S.presets || []).find(x => x.id === r.id) || DEFAULT_PRESETS.find(x => x.id === r.id));
function fmtRich(s) {
  return esc(s).replace(/\[([^\]]+)\]/g, '<small class="r-trans">[$1]</small>');
}
const nb = n => String(n).replace('.', ',');
function fmtCount(q) {
  const i = Math.floor(q + 1e-6), f = q - i;
  const fr = [[0, ''], [1 / 3, '⅓'], [1 / 2, '½'], [2 / 3, '⅔'], [1, '']].reduce((a, b) => (Math.abs(b[0] - f) < Math.abs(a[0] - f) ? b : a));
  const whole = fr[0] === 1 ? i + 1 : i;
  if (Math.abs(fr[0] - f) > 0.09) return '≈ ' + nb(Math.round(q * 10) / 10);
  return whole && fr[1] ? `${whole} ${fr[1]}` : fr[1] || String(whole);
}
function fmtQty(q, u, m) {
  if (q == null) return '';
  const v = q * m;
  if (u === 'g') return v >= 1000 ? `${nb(Math.round(v / 10) / 100)} kg` : `${r0(v)} g`;
  if (u === 'kg') return `${nb(Math.round(v * 100) / 100)} kg`;
  if (u === 'l') return `${nb(Math.round(v * 100) / 100)} L`;
  if (u === 'cl') return v >= 100 ? `${nb(Math.round(v) / 100)} L` : `${nb(r1(v))} cl`;
  if (u === 'ml') return v >= 1000 ? `${nb(Math.round(v / 10) / 100)} L` : `${r0(v)} ml`;
  if (u === 'cs') return `${fmtCount(v)} c. à s.`;
  if (u === 'cc') return `${fmtCount(v)} c. à c.`;
  return fmtCount(v);
}
function ingName(name, q, u, m) {
  const [one, many] = name.split('|');
  return u === 'pc' && many && q * m > 1.01 ? many : one;
}
function renderRecipes() {
  const q = norm($('#recipeFilter').value.trim());
  $$('#recipeCats .chip').forEach(c => c.classList.toggle('active', c.dataset.rc === recipeCat));
  const intro = $('#mamanIntro'); if (intro) intro.hidden = recipeCat !== 'maman';
  const hint = $('#recipesHint'); if (hint) hint.hidden = recipeCat === 'maman';
  const list = allRecipes().filter(r => (recipeCat === 'all' || r.cat === recipeCat) &&
    (!q || norm([recipeMacros(r).name, RECIPE_CATS[r.cat] || '', r.kind || '', r.ing.map(i => i[2]).join(' ')].join(' ')).includes(q)));
  $('#recipeList').innerHTML = list.length ? list.map(r => {
    const m = recipeMacros(r);
    const sub = r.mine
      ? (r.source === 'produits' ? '🏷️ Produits · ' : '🧊 Frigo · ') + esc((MEAL_TYPES[r.type] || MEAL_TYPES.repas).label) + ' · ⏱ ' + esc(r.time)
      : r.cat === 'maman'
        ? esc(RECIPE_CATS.maman) + (r.kind ? ' · ' + esc(r.kind) : '') + (r.serves ? ' · ' + esc(r.serves) : '') + ' · ⏱ ' + esc(r.time)
        : esc(RECIPE_CATS[r.cat]) + ' · ⏱ ' + esc(r.time) + ' · ' + r0(m.p) + ' g prot.';
    const right = recipeHasMacros(r) ? `${fmt(m.kcal)} kcal` : `<span class="r-kind">${esc(r.kind || '')}</span>`;
    return `<li data-recipe="${r.id}"><span class="r-emoji">${esc(m.e || '🍽️')}</span>
      <div class="e-main"><div class="e-name">${esc(m.name)}</div>
      <div class="e-sub">${sub}</div></div>
      <div class="e-kcal">${right}</div></li>`;
  }).join('') : `<li class="empty">${recipeCat === 'mine' ? 'Pas encore de recette perso : utilise 🧊 Frigo puis « Enregistrer dans mes recettes ».' : 'Aucune recette trouvée.'}</li>`;
}
function openRecipe(id, mult = 1) {
  const r = recipeById(id); if (!r) return;
  const m = recipeMacros(r), unit = r.unit || 'portion';
  const unitN = n => (n > 1 ? (unit === 'bocal' ? 'bocaux' : unit === 'portion' ? 'portions' : 'fois la recette') : unit === 'portion' || unit === 'bocal' ? unit : 'recette');
  const isToday = curDate === todayKey();
  const macros = recipeHasMacros(r);
  const portions = r.cat === 'maman' ? MAMAN_PORTIONS : r.cat === 'jus' ? [1, 2, 3, 4] : RECIPE_PORTIONS;
  const ingNote = note => note ? `<small>${fmtRich(note)}</small>` : '';
  openSheet(`
    <h3>${esc(m.e || '')} ${esc(m.name)}</h3>
    <p class="hint">${r.cat === 'maman' ? esc(RECIPE_CATS.maman) + (r.kind ? ' · ' + esc(r.kind) : '') + (r.serves ? ' · ' + esc(r.serves) : '') + ' · ' : ''}⏱ ${fmtRich(r.time)}${macros ? ' · valeurs pour 1 ' + esc(unit) : ''}</p>
    ${r.cat === 'maman' ? `<p class="hint r-src">${esc(MAMAN_INTRO)}</p>` : ''}
    ${macros ? `<div class="macro-line"><span class="pill"><b>${fmt(m.kcal)}</b> kcal</span><span class="pill">P ${r0(m.p)} g</span><span class="pill">G ${r0(m.g)} g</span><span class="pill">L ${r0(m.l)} g</span></div>` : '<p class="hint">Pas de macros estimées : cette fiche ne s\u2019ajoute pas au suivi 3 150 kcal.</p>'}
    <div class="chips" id="rPortions"><span class="chips-label">${unit === 'bocal' ? 'Bocaux' : unit === 'portion' ? 'Portions' : 'Recettes'}</span>
      ${portions.map(n => `<button class="chip ${n === mult ? 'active' : ''}" data-rp="${n}">${n}</button>`).join('')}</div>
    ${r.cat === 'plat' ? '<p class="hint r-tip">Batch cooking : 3 = session du dimanche, 4 = mercredi soir, 7 = toute la semaine.</p>' : ''}
    <h4>Ingrédients <small class="muted">· ${mult} ${esc(unitN(mult))}${macros && mult > 1 ? ` · ${fmt(m.kcal * mult)} kcal au total` : ''}</small></h4>
    <ul class="ing">${r.ing.map(([q, u, name, note]) => `<li><span class="q">${esc(q == null ? u : fmtQty(q, u, mult))}</span>
      <span class="n">${esc(ingName(name, q, u, mult))}${ingNote(note)}</span></li>`).join('')}</ul>
    <h4>Étapes</h4>
    <ol class="steps">${r.steps.map(st => `<li>${fmtRich(st)}</li>`).join('')}</ol>
    ${r.note ? `<p class="r-note">${fmtRich(r.note)}</p>` : ''}
    ${r.oats ? `<p class="r-note">🔄 ${esc(SANS_AVOINE)}</p>` : ''}
    ${r.keep ? `<p class="r-keep">🧊 <b>Conservation :</b> ${esc(r.keep)}</p>` : ''}
    ${r.mine ? `<p class="hint">🧊 Créée avec le Frigo le ${esc(parseKey(r.created || todayKey()).toLocaleDateString('fr-FR'))}.</p>` : ''}
    ${macros ? `<button class="btn block" id="rAdd">＋ Ajouter ${isToday ? 'à aujourd\u2019hui' : 'au ' + esc(parseKey(curDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }))} (1 ${esc(unit === 'portion' || unit === 'bocal' ? unit : 'recette')})</button>
    <button class="btn ghost block mt8" id="rFav">${isFav(m) ? '★ Dans mes favoris' : '☆ Ajouter aux favoris'}</button>` : ''}
    <button class="btn ghost block ${macros ? 'mt8' : ''}" id="rShop">🛒 Ajouter les ingrédients à la liste (${mult} ${esc(unitN(mult))})</button>
    ${shopMenusForRecipe(r.id).length ? `<p class="hint" id="rShopState">✓ Cette recette est dans ta liste de courses (${shopMenusForRecipe(r.id).length} fois).</p>
    <button class="btn ghost block mt8 danger-text" id="rShopRemove">× Retirer cette recette de la liste</button>` : ''}
    ${r.mine ? '<button class="btn ghost block mt8 danger-text" id="rDelMine">🗑 Supprimer de mes recettes</button>' : ''}
    <button class="btn ghost block r-close" data-close>Fermer</button>`);
  if (r.mine) $('#rDelMine').onclick = () => {
    if (!confirm(`Supprimer « ${r.name} » de tes recettes ?`)) return;
    S.myRecipes = S.myRecipes.filter(x => x.id !== r.id); save(); closeSheet(); renderRecipes(); toast('Recette supprimée');
  };
  $('#rPortions').onclick = e => { const b = e.target.closest('[data-rp]'); if (b) { const top = $('.sheet').scrollTop; openRecipe(id, +b.dataset.rp); $('.sheet').scrollTop = top; } };
  $('#rShop').onclick = () => {
    const n = addRecipeToShop(r, mult), b = $('#rShop');
    b.textContent = `✓ ${n} ingrédients ajoutés à la liste`; b.disabled = true;
    toast(`🛒 ${n} ingrédients ajoutés à ta liste de courses`);
    const top = $('.sheet') ? $('.sheet').scrollTop : 0;
    openRecipe(id, mult);
    if ($('.sheet')) $('.sheet').scrollTop = top;
  };
  if ($('#rShopRemove')) $('#rShopRemove').onclick = () => {
    const menus = shopMenusForRecipe(r.id);
    if (!menus.length) return;
    removeShopMenu(menus[menus.length - 1].id);
    toast('Recette retirée de la liste de courses');
    openRecipe(id, mult);
  };
  if (macros) {
    $('#rFav').onclick = () => { toggleFav({ ...m, qty: '1 ' + (unit === 'portion' || unit === 'bocal' ? unit : 'recette') }, m.e); $('#rFav').textContent = isFav(m) ? '★ Dans mes favoris' : '☆ Ajouter aux favoris'; };
    $('#rAdd').onclick = () => { addEntry({ name: m.name, kcal: m.kcal, p: m.p, g: m.g, l: m.l }, '1 ' + (unit === 'portion' || unit === 'bocal' ? unit : 'recette')); closeSheet(); };
  }
}

/* ---------- Liste de courses ---------- */
// stockée à part (clé séparée) pour ne pas toucher aux données existantes ; incluse dans l'export JSON
const SHOP_KEY = 'coachKillian.courses';
const SHOP_CATS = [
  { id: 'viande', e: '🥩', name: 'Viandes & poissons' },
  { id: 'feculents', e: '🍚', name: 'Féculents' },
  { id: 'legumes', e: '🥦', name: 'Légumes' },
  { id: 'laitiers', e: '🥛', name: 'Produits laitiers & œufs' },
  { id: 'fruits', e: '🍎', name: 'Fruits' },
  { id: 'epicerie', e: '🫙', name: 'Épicerie' },
  { id: 'epices', e: '🧂', name: 'Épices' },
  { id: 'complement', e: '💊', name: 'Complément' },
  { id: 'autre', e: '🛒', name: 'Autre' }
];
// [clé, nom, catégorie, reconnaissance (texte sans accents), unité de comptage singulier|pluriel]
const SHOP_DEFAULTS = [
  ['poulet', 'Filets de poulet', 'viande', /poulet/],
  ['steak', 'Steak haché 5 %', 'viande', /steak|viande hachee|boeuf hache/],
  ['thon', 'Thon au naturel (boîtes)', 'viande', /thon/, 'boîte|boîtes'],
  ['riz', 'Riz', 'feculents', /\briz\b/],
  ['pates', 'Pâtes', 'feculents', /^pates?\b|spaghetti|penne|coquillette/],
  ['semoule', 'Semoule de couscous', 'feculents', /semoule/],
  ['lentilles', 'Lentilles vertes', 'feculents', /lentille/],
  ['pdt', 'Pommes de terre', 'feculents', /pommes? de terre/],
  ['patate', 'Patate douce', 'feculents', /patates? douces?/],
  ['pain', 'Pain complet', 'feculents', /\bpain\b/, 'tranche|tranches'],
  ['farine', 'Farine', 'feculents', /farine/],
  ['tortillas', 'Tortillas (wraps)', 'feculents', /tortilla|wrap/, 'tortilla|tortillas'],
  ['legsurg', 'Légumes surgelés (poêlée, brocolis, haricots verts)', 'legumes', /^legumes|poelee|brocoli|haricots? verts?/],
  ['courgettes', 'Courgettes', 'legumes', /courgette/],
  ['carottes', 'Carottes', 'legumes', /carotte/],
  ['betterave', 'Betterave rouge', 'legumes', /betterave/],
  ['gingembre-frais', 'Gingembre frais', 'legumes', /gingembre frais/],
  ['poivrons', 'Poivrons', 'legumes', /poivron/],
  ['oignons', 'Oignons', 'legumes', /oignon/],
  ['ail', 'Ail', 'legumes', /^ail\b/],
  ['oeufs', 'Œufs', 'laitiers', /\boeufs?\b/],
  ['lait', 'Lait demi-écrémé', 'laitiers', /^lait\b(?! de coco)/],
  ['fblanc', 'Fromage blanc', 'laitiers', /fromage blanc/],
  ['ygrec', 'Yaourt grec', 'laitiers', /yaourt grec|yogourt grec/],
  ['beurre', 'Beurre', 'laitiers', /^beurre\b(?! de cacahuete)/],
  ['frape', 'Fromage râpé', 'laitiers', /emmental|fromage rape|gruyere/],
  ['bananes', 'Bananes', 'fruits', /banane/],
  ['pommes', 'Pommes', 'fruits', /^pommes?\b(?! de terre)/],
  ['frouges', 'Fruits rouges surgelés', 'fruits', /fruits rouges/],
  ['jus', 'Jus d’orange', 'fruits', /jus d.?orange/],
  ['citron', 'Citrons', 'fruits', /^citrons?\b/, 'citron|citrons'],
  ['stomate', 'Sauce tomate', 'epicerie', /sauce tomate|coulis|tomates? concassee|passata/],
  ['coco', 'Lait de coco', 'epicerie', /lait de coco/],
  ['pb', 'Beurre de cacahuète', 'epicerie', /beurre de cacahuete/],
  ['miel', 'Miel', 'epicerie', /\bmiel\b/],
  ['huile', 'Huile d’olive', 'epicerie', /^huile/],
  ['cacao', 'Cacao non sucré', 'epicerie', /cacao/],
  ['chia', 'Graines de chia', 'epicerie', /chia/],
  ['flocons', 'Flocons d’avoine fins', 'epicerie', /flocons|avoine/],
  ['curry', 'Curry', 'epices', /^curry\b/],
  ['raz', 'Ras el hanout', 'epices', /ras el hanout/],
  ['cumin', 'Cumin', 'epices', /cumin/],
  ['paprika', 'Paprika', 'epices', /paprika/],
  ['piment', 'Piment / chili', 'epices', /piment|^chili\b/],
  ['sel', 'Sel', 'epices', /^sel\b/],
  ['poivre', 'Poivre', 'epices', /^poivre\b/],
  ['curcuma', 'Curcuma en poudre', 'epices', /curcuma/],
  ['herbes', 'Herbes de Provence', 'epices', /herbes/],
  ['creatine', 'Créatine monohydrate', 'complement', /creatine/]
].map(([k, name, cat, re, cnt]) => ({ k, name, cat, re, cnt }));
// catégorie devinée pour un article perso (« skyr » → produits laitiers…)
const SHOP_GUESS = [
  ['viande', /jambon|dinde|saumon|poisson|cabillaud|sardine|maquereau|crevette|boeuf|porc|viande|merguez|saucisse|lardon|crabe|foie|gorge de porc|\blard\b/],
  ['laitiers', /creme|fromage|yaourt|skyr|mozza|parmesan|comte|feta|ricotta|kefir|oeuf|lait\b/],
  ['legumes', /salade|tomate|crudite|epinard|champignon|poireau|concombre|aubergine|chou|petits? pois|mais|avocat|echalote|potiron|blettes?|macédoine|macedoine/],
  ['fruits', /fruit|orange|citron|kiwi|fraise|framboise|myrtille|raisin|poire|mangue|ananas|clementine|compote|datte/],
  ['feculents', /pain|biscotte|quinoa|boulgour|nouille|gnocchi|haricots? rouges|pois chiches|cereale|muesli|granola/],
  ['epices', /epice|muscade|cannelle|thym|laurier|basilic|persil|gingembre|curcuma|origan|moutarde/],
  ['epicerie', /sauce|bouillon|soja|vinaigre|ketchup|mayo|confiture|sucre|chocolat|amande|noix|cacahuete|noisette|conserve|sirop|cafe|the\b|whey/],
  ['complement', /creatine|vitamine|omega|magnesium|complement/]
];
const shopNorm = s => norm(String(s || '')).replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’'`]/g, ' ').replace(/\s+/g, ' ').trim();
const shopDefOf = name => { const n = shopNorm(name); return SHOP_DEFAULTS.find(d => d.re.test(n)); };
function shopGuessCat(name) {
  const d = shopDefOf(name); if (d) return d.cat;
  const n = shopNorm(name), g = SHOP_GUESS.find(([, re]) => re.test(n));
  return g ? g[0] : 'autre';
}
function shopFresh() {
  return { version: 1, cats: SHOP_CATS.map(c => ({ ...c })),
    items: SHOP_DEFAULTS.map(d => ({ id: 'd-' + d.k, k: d.k, name: d.name, cat: d.cat, qty: '', done: false })), menus: [] };
}
function shopSanitize(d) {
  if (!d || !Array.isArray(d.items)) return null;
  const cats = (Array.isArray(d.cats) ? d.cats : []).filter(c => c && c.id && c.name).map(c => ({ id: String(c.id), e: String(c.e || '🏷️'), name: String(c.name) }));
  for (const c of SHOP_CATS) if (!cats.some(x => x.id === c.id)) cats.splice(c.id === 'autre' ? cats.length : SHOP_CATS.indexOf(c), 0, { ...c });
  const items = d.items.filter(i => i && i.name).map(i => ({ id: String(i.id || uid()), k: i.k || undefined, name: String(i.name),
    cat: cats.some(c => c.id === i.cat) ? i.cat : 'autre', qty: String(i.qty || ''), done: !!i.done }));
  const menus = (Array.isArray(d.menus) ? d.menus : []).filter(m => m && m.id && m.recipeId).map(m => ({
    id: String(m.id), recipeId: String(m.recipeId), name: String(m.name || 'Recette'), mult: +m.mult || 1,
    parts: (Array.isArray(m.parts) ? m.parts : []).filter(x => x && x.itemId).map(x => ({
      itemId: String(x.itemId),
      amount: x.amount && typeof x.amount === 'object' ? { dim: x.amount.dim, v: +x.amount.v || 0, lbl: x.amount.lbl || '' } : null
    }))
  }));
  return { version: 1, cats, items, menus };
}
function shopLoad() {
  try { const raw = localStorage.getItem(SHOP_KEY); return (raw && shopSanitize(JSON.parse(raw))) || shopFresh(); }
  catch (e) { console.warn('courses', e); return shopFresh(); }
}
let C = shopLoad();
function shopSave() {
  // une catégorie perso vide disparaît d'elle-même
  C.cats = C.cats.filter(c => !c.id.startsWith('c-') || C.items.some(i => i.cat === c.id));
  try { localStorage.setItem(SHOP_KEY, JSON.stringify(C)); } catch { toast('Stockage plein'); }
  scheduleSync();
}
const shopLeft = () => C.items.filter(i => !i.done).length;

/* quantités : « 840 g » + « 360 g » = « 1,2 kg » ; formats différents → « 300 g + 1 tranche » */
function cntLabel(lbl, n) { if (!lbl) return ''; const [one, many] = lbl.split('|'); return n > 1 ? (many || one) : one; }
function qtyText(a) {
  if (a.dim === 'g') return a.v >= 1000 ? `${nb(Math.round(a.v / 10) / 100)} kg` : `${r0(a.v)} g`;
  if (a.dim === 'ml') return a.v >= 1000 ? `${nb(Math.round(a.v / 10) / 100)} L` : `${nb(r1(a.v / 10))} cl`;
  const n = Math.round(a.v * 10) / 10; return `${nb(n)}${a.lbl ? ' ' + cntLabel(a.lbl, n) : ''}`;
}
function parseQtyText(s) {
  const t = shopNorm(s).replace(/^≈\s*/, '');
  let m = t.match(/^(\d+(?:[.,]\d+)?)\s*(kg|g|l|cl|ml)$/);
  if (m) { const v = parseFloat(m[1].replace(',', '.')), u = m[2]; return u === 'kg' ? { dim: 'g', v: v * 1000 } : u === 'g' ? { dim: 'g', v } : { dim: 'ml', v: v * (u === 'l' ? 1000 : u === 'cl' ? 10 : 1) }; }
  m = t.match(/^(\d+(?:[.,]\d+)?)(?:\s+(.+))?$/);
  if (m) return { dim: 'n', v: parseFloat(m[1].replace(',', '.')), word: (m[2] || '').replace(/s$/, '') };
  return null;
}
function mergeQty(old, add) {
  if (!add) return old || '';
  if (!old || !old.trim()) return qtyText(add);
  const p = parseQtyText(old);
  if (p && p.dim === add.dim) {
    if (p.dim !== 'n') return qtyText({ dim: p.dim, v: p.v + add.v });
    const aw = shopNorm(cntLabel(add.lbl || '', 1));
    if (p.word === aw || (!p.word && !aw)) return qtyText({ ...add, v: p.v + add.v });
  }
  return `${old} + ${qtyText(add)}`;
}
function ingAmount([q, u], m, def) {
  if (q == null) return null;
  const v = q * m;
  if (u === 'g') return { dim: 'g', v };
  if (u === 'kg') return { dim: 'g', v: v * 1000 };
  if (u === 'cs') return { dim: 'g', v: v * 15 };
  if (u === 'cc') return { dim: 'g', v: v * 5 };
  if (u === 'l') return { dim: 'ml', v: v * 1000 };
  if (u === 'cl') return { dim: 'ml', v: v * 10 };
  if (u === 'ml') return { dim: 'ml', v };
  if (u === 'pc') return { dim: 'n', v: Math.ceil(v - 1e-6), lbl: def?.cnt || '' };
  return null;
}
function shopUpsert(name, catHint, amount) {
  const def = shopDefOf(name), n = shopNorm(name);
  let it = def ? C.items.find(i => i.k === def.k) : null;
  it ||= C.items.find(i => shopNorm(i.name) === n);
  if (!it) {
    it = def ? { id: 'd-' + def.k + '-' + uid(), k: def.k, name: def.name, cat: def.cat, qty: '', done: false }
      : { id: uid(), name: name.charAt(0).toUpperCase() + name.slice(1), cat: catHint || shopGuessCat(name), qty: '', done: false };
    if (!C.cats.some(c => c.id === it.cat)) it.cat = 'autre';
    C.items.push(it);
  }
  // déjà dans le caddie lors d'une course précédente → on repart de zéro pour cette quantité
  if (it.done) { it.done = false; it.qty = ''; }
  if (amount) it.qty = mergeQty(it.qty, amount);
  return it;
}
function addRecipeToShop(r, mult) {
  const touched = new Set();
  const parts = [];
  for (const ing of r.ing) {
    const [q, u, rawName] = ing, base = rawName.split('|')[0];
    if (q == null) {
      // « Sel, poivre, muscade » → un article par épice
      for (const part of base.split(/,|\+|\bou\b|\bet\b/).map(s => s.trim()).filter(Boolean)) {
        const it = shopUpsert(part, shopDefOf(part) ? null : (SHOP_GUESS.find(([c, re]) => c === 'epicerie' && re.test(shopNorm(part))) ? 'epicerie' : shopGuessCat(part) === 'autre' ? 'epices' : null), null);
        touched.add(it.id);
        parts.push({ itemId: it.id, amount: null });
      }
      continue;
    }
    const def = shopDefOf(base);
    const amount = ingAmount(ing, mult, def);
    const it = shopUpsert(base, null, amount);
    touched.add(it.id);
    parts.push({ itemId: it.id, amount: amount ? { dim: amount.dim, v: amount.v, lbl: amount.lbl || '' } : null });
  }
  C.menus ||= [];
  const name = recipeMacros(r).name || r.name || 'Recette';
  C.menus.push({ id: 'm-' + uid(), recipeId: r.id, name, mult, parts });
  shopSave(); renderShop();
  return touched.size;
}
function subtractQty(old, amount) {
  if (!amount || !old || !String(old).trim()) return old || '';
  const p = parseQtyText(old);
  if (p && p.dim === amount.dim) {
    if (p.dim !== 'n') {
      const v = p.v - amount.v;
      return v > 0.5 ? qtyText({ dim: p.dim, v }) : '';
    }
    const aw = shopNorm(cntLabel(amount.lbl || '', 1));
    if (p.word === aw || (!p.word && !aw)) {
      const v = p.v - amount.v;
      return v > 0.05 ? qtyText({ ...amount, v }) : '';
    }
  }
  const bits = String(old).split(' + ');
  if (bits.length > 1) {
    const want = qtyText(amount);
    const i = bits.findIndex(b => shopNorm(b) === shopNorm(want));
    if (i >= 0) { bits.splice(i, 1); return bits.join(' + '); }
    for (let j = 0; j < bits.length; j++) {
      const next = subtractQty(bits[j], amount);
      if (next !== bits[j]) { bits[j] = next; return bits.filter(Boolean).join(' + '); }
    }
  }
  return old;
}
function shopMenusUsing(itemId, exceptMenu) {
  return (C.menus || []).some(m => m.id !== exceptMenu && (m.parts || []).some(p => p.itemId === itemId));
}
function removeShopMenu(menuId) {
  C.menus ||= [];
  const menu = C.menus.find(m => m.id === menuId);
  if (!menu) return;
  for (const part of menu.parts || []) {
    const it = C.items.find(i => i.id === part.itemId);
    if (!it) continue;
    if (part.amount) it.qty = subtractQty(it.qty, part.amount);
    const still = shopMenusUsing(it.id, menuId);
    if (!still && (!it.qty || !String(it.qty).trim())) C.items = C.items.filter(i => i !== it);
  }
  C.menus = C.menus.filter(m => m.id !== menuId);
  shopSave(); renderShop();
}
function removeShopItem(id) {
  C.items = C.items.filter(i => i.id !== id);
  C.menus = (C.menus || []).map(m => ({ ...m, parts: (m.parts || []).filter(p => p.itemId !== id) }));
  shopSave(); renderShop();
}
function clearShopAll() {
  C.items = [];
  C.menus = [];
  shopSave(); renderShop();
}
function shopMenusForRecipe(recipeId) {
  return (C.menus || []).filter(m => m.recipeId === recipeId);
}

let recipeMode = 'recipes';
function setRecipeMode(mode) {
  recipeMode = ['courses', 'frigo', 'produits'].includes(mode) ? mode : 'recipes';
  $$('#recipeSeg button').forEach(b => b.classList.toggle('active', b.dataset.rm === recipeMode));
  $('#recipesPane').hidden = recipeMode !== 'recipes';
  $('#coursesPane').hidden = recipeMode !== 'courses';
  $('#frigoPane').hidden = recipeMode !== 'frigo';
  if ($('#produitsPane')) $('#produitsPane').hidden = recipeMode !== 'produits';
  if (recipeMode === 'produits') { $('#recipesPane').hidden = true; }
  if ($('#view-recipes').classList.contains('active')) {
    $('#datenav').style.visibility = recipeMode === 'courses' ? 'hidden' : 'visible';
    history.replaceState(null, '', '#' + (recipeMode === 'recipes' ? 'recipes' : recipeMode));
  }
  if (recipeMode === 'courses') renderShop(); else if (recipeMode === 'frigo') renderFrigo(); else renderRecipes();
}
function catOptions(sel) {
  return C.cats.map(c => `<option value="${esc(c.id)}"${c.id === sel ? ' selected' : ''}>${esc(c.e)} ${esc(c.name)}</option>`).join('') +
    '<option value="__new">＋ Nouvelle catégorie…</option>';
}
function resolveCat(val, newName) {
  if (val !== '__new') return C.cats.some(c => c.id === val) ? val : 'autre';
  const name = String(newName || '').trim(); if (!name) return null;
  const ex = C.cats.find(c => shopNorm(c.name) === shopNorm(name)); if (ex) return ex.id;
  const cat = { id: 'c-' + uid(), e: '🏷️', name: name.charAt(0).toUpperCase() + name.slice(1) };
  C.cats.splice(C.cats.findIndex(c => c.id === 'autre'), 0, cat);
  return cat.id;
}
function renderShopBadge() {
  const n = shopLeft(), b = $('#shopBadge');
  b.textContent = C.items.length && !n ? '✓' : n; b.classList.toggle('done', !!C.items.length && !n);
}
let shopCatTouched = false;
function renderShop() {
  renderShopBadge();
  const n = shopLeft(), done = C.items.length - n;
  $('#shopSummary').textContent = C.items.length ? `${n} à acheter · ${done} dans le caddie` : 'liste vide';
  const sel = $('#shopAddCat'), cur = sel.value;
  sel.innerHTML = catOptions(cur && cur !== '__new' && C.cats.some(c => c.id === cur) ? cur : (cur === '__new' ? '' : 'autre'));
  if (cur === '__new') sel.value = '__new';
  $('#shopAddNewCat').hidden = sel.value !== '__new';
  $('#shopClear').disabled = !done; $('#shopUncheck').disabled = !done;
  const emptyBtn = $('#shopEmpty'); if (emptyBtn) emptyBtn.disabled = !C.items.length && !(C.menus || []).length;
  const menusBox = $('#shopMenus');
  if (menusBox) {
    const menus = C.menus || [];
    menusBox.hidden = !menus.length;
    menusBox.innerHTML = menus.length ? `<div class="card-head"><h2>Menus sélectionnés</h2><span class="muted shop-sum">${menus.length}</span></div>
      <div class="shop-menus">${menus.map(m => `<span class="shop-menu">${esc(m.name)}${m.mult && m.mult !== 1 ? ' · ' + m.mult + ' portions' : ''}<button type="button" class="shop-menu-x" data-menudel="${esc(m.id)}" aria-label="Retirer ${esc(m.name)}">×</button></span>`).join('')}</div>
      <p class="hint" style="margin:8px 0 0">Touche × pour retirer une recette et les quantités qu’elle a ajoutées.</p>` : '';
  }
  const html = C.cats.map(c => {
    const its = C.items.filter(i => i.cat === c.id); if (!its.length) return '';
    const ord = its.filter(i => !i.done).concat(its.filter(i => i.done));
    const left = its.filter(i => !i.done).length;
    return `<div class="card shop-cat" data-cat="${esc(c.id)}"><div class="card-head"><h2>${esc(c.e)} ${esc(c.name)}</h2>
      <span class="shop-count${left ? '' : ' ok'}">${left ? `${left} / ${its.length}` : '✓ tout pris'}</span></div>
      <ul class="shop">${ord.map(i => `<li class="${i.done ? 'done' : ''}" data-item="${esc(i.id)}">
        <button class="shop-check" data-toggle="${esc(i.id)}" role="checkbox" aria-checked="${i.done}" aria-label="${esc(i.name)}"><span class="box">${i.done ? '✓' : ''}</span>
        <span class="shop-txt"><span class="shop-name">${esc(i.name)}</span>${i.qty ? `<span class="shop-qty">${esc(i.qty)}</span>` : ''}</span></button>
        <button class="shop-edit" data-shopedit="${esc(i.id)}" aria-label="Modifier ${esc(i.name)}">✎</button>
        <button class="shop-del" data-shopdel="${esc(i.id)}" aria-label="Supprimer ${esc(i.name)}">×</button></li>`).join('')}</ul></div>`;
  }).join('');
  $('#shopList').innerHTML = html || '<div class="card"><p class="hint center" style="margin:0">Ta liste est vide. Ajoute un article ou restaure la liste par défaut.</p></div>';
}
function openShopEditor(id) {
  const it = C.items.find(i => i.id === id); if (!it) return;
  openSheet(`<h3>Modifier l’article</h3>
    <form id="shEdit" autocomplete="off">
      <label>Article<input id="shName" value="${esc(it.name)}" required></label>
      <label class="mt12">Quantité (optionnel)<input id="shQty" value="${esc(it.qty)}" placeholder="ex. 7 boîtes, 1,4 kg, 2 L"></label>
      <label class="mt12">Catégorie<select id="shCat">${catOptions(it.cat)}</select></label>
      <input id="shNewCat" class="mt8" placeholder="Nom de la nouvelle catégorie" hidden>
      <button class="btn block mt12" type="submit">Enregistrer</button>
    </form>
    <div class="row mt8"><button class="btn ghost grow danger-text" id="shDel">🗑 Supprimer</button><button class="btn ghost grow" data-close>Annuler</button></div>`);
  $('#shCat').onchange = () => { $('#shNewCat').hidden = $('#shCat').value !== '__new'; if (!$('#shNewCat').hidden) $('#shNewCat').focus(); };
  $('#shEdit').onsubmit = e => {
    e.preventDefault();
    const name = $('#shName').value.trim(); if (!name) return toast('Donne un nom à l’article');
    const cat = resolveCat($('#shCat').value, $('#shNewCat').value); if (!cat) return toast('Donne un nom à la nouvelle catégorie');
    if (shopNorm(name) !== shopNorm(it.name)) { const d = shopDefOf(name); it.k = d && !C.items.some(x => x !== it && x.k === d.k) ? d.k : undefined; }
    Object.assign(it, { name, qty: $('#shQty').value.trim(), cat });
    shopSave(); closeSheet(); renderShop(); toast('Article modifié');
  };
  $('#shDel').onclick = () => {
    if (!confirm(`Supprimer « ${it.name} » de la liste ?`)) return;
    removeShopItem(it.id); closeSheet(); toast('Article supprimé');
  };
}
function bindShop() {
  $('#recipeSeg').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { setRecipeMode(b.dataset.rm); window.scrollTo(0, 0); } });
  $('#shopList').addEventListener('click', e => {
    const del = e.target.closest('[data-shopdel]');
    if (del) { removeShopItem(del.dataset.shopdel); toast('Article supprimé'); return; }
    const ed = e.target.closest('[data-shopedit]'); if (ed) return openShopEditor(ed.dataset.shopedit);
    const t = e.target.closest('[data-toggle]'); if (!t) return;
    const it = C.items.find(i => i.id === t.dataset.toggle); if (!it) return;
    it.done = !it.done; shopSave(); renderShop();
  });
  $('#shopAddName').addEventListener('input', () => {
    if (shopCatTouched) return;
    const v = $('#shopAddName').value.trim(); if (!v) return;
    const g = shopGuessCat(v); if (C.cats.some(c => c.id === g)) $('#shopAddCat').value = g;
  });
  $('#shopAddCat').onchange = () => {
    shopCatTouched = true; $('#shopAddNewCat').hidden = $('#shopAddCat').value !== '__new';
    if (!$('#shopAddNewCat').hidden) $('#shopAddNewCat').focus();
  };
  $('#shopAddForm').onsubmit = e => {
    e.preventDefault();
    const name = $('#shopAddName').value.trim(); if (!name) return toast('Écris le nom de l’article');
    const cat = resolveCat($('#shopAddCat').value, $('#shopAddNewCat').value); if (!cat) return toast('Donne un nom à la nouvelle catégorie');
    const qty = $('#shopAddQty').value.trim();
    const ex = C.items.find(i => shopNorm(i.name) === shopNorm(name));
    if (ex) {
      ex.done = false; if (qty) ex.qty = ex.qty ? `${ex.qty} + ${qty}` : qty;
      toast(`« ${ex.name} » était déjà dans la liste`);
    } else {
      C.items.push({ id: uid(), name: name.charAt(0).toUpperCase() + name.slice(1), cat, qty, done: false });
      toast(`✓ ${name} ajouté à la liste`);
    }
    $('#shopAddName').value = ''; $('#shopAddQty').value = ''; $('#shopAddNewCat').value = ''; shopCatTouched = false;
    $('#shopAddCat').value = 'autre'; $('#shopAddNewCat').hidden = true;
    shopSave(); renderShop();
  };
  $('#shopUncheck').onclick = () => {
    if (!confirm('Nouvelle course : décocher tous les articles ?')) return;
    C.items.forEach(i => (i.done = false)); shopSave(); renderShop(); toast('Tout est décoché');
  };
  $('#shopClear').onclick = () => {
    const n = C.items.filter(i => i.done).length; if (!n) return;
    if (!confirm(`Supprimer de la liste les ${n} article${n > 1 ? 's' : ''} coché${n > 1 ? 's' : ''} ?`)) return;
    C.items = C.items.filter(i => !i.done); shopSave(); renderShop(); toast('Articles cochés supprimés');
  };
  $('#shopMenus')?.addEventListener('click', e => {
    const b = e.target.closest('[data-menudel]'); if (!b) return;
    removeShopMenu(b.dataset.menudel); toast('Recette retirée de la liste');
  });
  $('#shopEmpty').onclick = () => {
    if (!C.items.length && !(C.menus || []).length) return;
    if (!confirm('Vider toute la liste de courses ? Les menus sélectionnés seront aussi retirés.')) return;
    clearShopAll(); toast('Liste de courses vidée');
  };
  $('#shopRestore').onclick = () => {
    if (!confirm('Restaurer la liste par défaut ? Tes articles perso, tes catégories et les quantités seront effacés.')) return;
    C = shopFresh(); shopSave(); renderShop(); toast('Liste par défaut restaurée');
  };
}

/* ---------- Rendu : Ajouter ---------- */
function renderPresets() {
  $('#presets').innerHTML = S.presets.map(p => {
    const m = portion;
    return `<button class="preset" data-preset="${p.id}" title="${esc(p.desc || '')}">
      <span class="cat">${esc(p.e || '🍽️')}</span>
      <b>${esc(p.name)}</b>
      <span>${fmt(p.kcal * m)} kcal · ${r0(p.p * m)} g prot.</span>
      ${recipeById(p.id) ? `<span class="rlink" data-recipe="${p.id}" role="button" aria-label="Voir la recette"><svg class="i" aria-hidden="true"><use href="#i-book"/></svg></span>` : ''}</button>`;
  }).join('');
  $('#presetAdmin').innerHTML = S.presets.map(p => `
    <li><div class="e-main"><div class="e-name">${esc(p.e || '')} ${esc(p.name)}</div>
      <div class="e-sub">${fmt(p.kcal)} kcal · P ${r0(p.p)} · G ${r0(p.g)} · L ${r0(p.l)}</div></div>
      <button class="btn small ghost" data-edit="${p.id}">Modifier</button></li>`).join('');
}

function renderBase() {
  const q = norm($('#baseFilter').value);
  const list = BASE_FOODS.filter(f => !q || norm(f.name).includes(q));
  $('#baseList').innerHTML = list.map(f => `
    <li data-base="${esc(f.name)}"><div class="e-main"><div class="e-name">${esc(f.name)}</div>
      <div class="e-sub">P ${f.p} · G ${f.g} · L ${f.l}</div></div><div class="e-kcal">${f.kcal} kcal</div></li>`).join('');
}
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/* Fiche « quantité en grammes » (aliment pour 100 g) */
function openGramsSheet(food, source) {
  const def = food.serving || 100;
  openSheet(`
    <h3>${esc(food.name)}</h3>
    <p class="hint">${esc(source || '')} · pour 100 g : ${r0(food.kcal)} kcal · P ${r1(food.p)} · G ${r1(food.g)} · L ${r1(food.l)}</p>
    <label>Quantité (g)<input type="number" id="gramsInput" inputmode="decimal" value="${def}" min="1"></label>
    <div class="chips" id="gramChips">${[30, 50, 100, 150, 200, 250].map(g => `<button class="chip" data-g="${g}">${g} g</button>`).join('')}</div>
    <div class="macro-line" id="gramsCalc"></div>
    <button class="btn block" id="gramsAdd">Ajouter au journal</button>`);
  const input = $('#gramsInput');
  const calc = () => {
    const m = (parseFloat(input.value) || 0) / 100;
    $('#gramsCalc').innerHTML = `<span class="pill"><b>${fmt(food.kcal * m)}</b> kcal</span><span class="pill">P ${r1(food.p * m)} g</span><span class="pill">G ${r1(food.g * m)} g</span><span class="pill">L ${r1(food.l * m)} g</span>`;
  };
  input.addEventListener('input', calc); calc();
  $('#gramChips').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { input.value = b.dataset.g; calc(); } });
  $('#gramsAdd').onclick = () => {
    const g = parseFloat(input.value) || 0;
    if (g <= 0) return toast('Entre une quantité');
    addEntry(scaled(food, g / 100), `${r0(g)} g`); closeSheet();
  };
}

/* ---------- Open Food Facts ---------- */
const OFF = 'https://world.openfoodfacts.org';
function offName(p) {
  const n = (p.product_name || '').trim(), b = (p.brands || '').split(',')[0].trim();
  if (!n) return b || `Produit ${p.code}`;
  return b && !norm(n).includes(norm(b)) ? `${n} – ${b}` : n;
}
function offToFood(p) {
  const n = p.nutriments || {};
  let kcal = n['energy-kcal_100g'];
  if (kcal == null && n.energy_100g != null) kcal = n.energy_100g / 4.184;
  const food = {
    micro: window.nutritionFromOFF?.(n),
    name: offName(p),
    kcal: +kcal || 0, p: +n.proteins_100g || 0, g: +n.carbohydrates_100g || 0, l: +n.fat_100g || 0, code: p.code
  };
  if (!food.kcal && (food.p || food.g || food.l)) food.kcal = kcalOf(food.p, food.g, food.l);
  const sq = parseFloat(p.serving_quantity); if (sq > 0 && sq < 1000) food.serving = sq;
  return food;
}
async function searchOFF(q) {
  const url = `${OFF}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=20&fields=product_name,brands,nutriments,code,serving_quantity`;
  // search.pl renvoie parfois un 503 (serveur chargé, sans en-tête CORS) : on réessaie 3 fois
  let data, err;
  for (let i = 0; i < 3 && !data; i++) {
    if (i) await new Promise(r => setTimeout(r, 900 * i));
    try { const res = await fetch(url); if (!res.ok) throw new Error('HTTP ' + res.status); data = await res.json(); }
    catch (e) { err = e; }
  }
  if (!data) throw err;
  return (data.products || []).filter(p => p.product_name && p.nutriments).map(offToFood).filter(f => f.kcal > 0);
}
async function productOFF(code) {
  const res = await fetch(`${OFF}/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,brands,nutriments,code,serving_quantity`);
  if (!res.ok && res.status !== 404) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  if (data.status !== 1 || !data.product) return null;
  return offToFood({ ...data.product, code: data.product.code || code });
}
let lastResults = [];
async function doSearch(q) {
  q = q.trim(); if (!q) return;
  const st = $('#searchStatus'); st.textContent = 'Recherche…'; $('#results').innerHTML = '';
  if (!navigator.onLine) { st.textContent = 'Hors ligne : utilise les aliments de base ci-dessous.'; return; }
  try {
    lastResults = await searchOFF(q);
    st.textContent = lastResults.length ? `${lastResults.length} résultat(s) · Open Food Facts · valeurs pour 100 g` : 'Aucun résultat. Essaie un autre mot.';
    $('#results').innerHTML = lastResults.map((f, i) => `
      <li data-res="${i}"><div class="e-main"><div class="e-name">${esc(f.name)}</div>
        <div class="e-sub">P ${r1(f.p)} · G ${r1(f.g)} · L ${r1(f.l)}</div></div><div class="e-kcal">${r0(f.kcal)} kcal</div></li>`).join('');
  } catch (e) { st.textContent = 'Recherche impossible (réseau ou Open Food Facts indisponible).'; }
}
async function lookupBarcode(code) {
  code = String(code).replace(/\D/g, '');
  if (code.length < 6) return toast('Code-barres invalide');
  const st = $('#searchStatus'); st.textContent = `Recherche du code ${code}…`;
  try {
    const f = await productOFF(code);
    if (!f) { st.textContent = `Produit ${code} introuvable dans Open Food Facts.`; return; }
    st.textContent = '';
    openGramsSheet(f, `Code ${code}`);
  } catch (e) { st.textContent = 'Recherche impossible (réseau ?).'; }
}

/* ---------- Dictée du code-barres (Web Speech API) ----------
 * iPhone : webkitSpeechRecognition marche dans Safari (Siri/Dictée activés) mais Apple ne l'active PAS
 * dans les web apps ajoutées à l'écran d'accueil (WebKit bug 225298) → on bascule alors sur le 🎤 du clavier iOS. */
const FR_UNITS = { zero: 0, 'zéro': 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9 };
const FR_TEENS = { dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16 };
const FR_TENS = { vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60 };
/* « trois zéro dix-sept soixante-deux » → "3017 62" sans espace → "301762" */
function parseSpokenDigits(text) {
  // on garde l'info « collé par un tiret » : « quatre-vingt-deux » = 82 mais « quatre vingt-deux » = 4 puis 22
  const toks = [], hy = [];
  String(text || '').toLowerCase().replace(/[’']/g, ' ').replace(/[‐–—_]/g, '-').replace(/[^\p{L}\d\s-]+/gu, ' ')
    .split(/\s+/).filter(Boolean).forEach(w => w.split('-').filter(Boolean).forEach((p, k) => { toks.push(p); hy.push(k > 0); }));
  let out = '', i = 0;
  const unitAt = k => (toks[k] in FR_UNITS ? FR_UNITS[toks[k]] : null);
  const teenAt = k => { // 10..19 : dix, onze..seize, dix-sept/huit/neuf ; renvoie [valeur, nb de mots]
    if (toks[k] in FR_TEENS && toks[k] !== 'dix') return [FR_TEENS[toks[k]], 1];
    if (toks[k] === 'dix') { const u = unitAt(k + 1); return u >= 7 ? [10 + u, 2] : [10, 1]; }
    return null;
  };
  while (i < toks.length) {
    const t = toks[i];
    if (/^\d+$/.test(t)) { out += t; i++; continue; }
    const d = t.replace(/\D/g, ''); // « 3e », « n°3 »…
    if (d && /\d/.test(t) && !/[a-zé]{3,}/.test(t)) { out += d; i++; continue; }
    let base = null, n = 0;
    if (t === 'quatre' && (toks[i + 1] === 'vingt' || toks[i + 1] === 'vingts') && (hy[i + 1] || !hy[i + 2] || i + 2 >= toks.length)) { base = 80; n = 2; }
    else if (t in FR_TENS) { base = FR_TENS[t]; n = 1; }
    if (base != null) {
      let j = i + n, v = base;
      if (toks[j] === 'et' && (toks[j + 1] === 'un' || toks[j + 1] === 'une' || toks[j + 1] === 'onze')) { v += toks[j + 1] === 'onze' ? 11 : 1; j += 2; }
      else if ((base === 60 || base === 80) && teenAt(j)) { const [tv, tn] = teenAt(j); v += tv; j += tn; }
      else if (unitAt(j) > 0) { v += unitAt(j); j++; }
      out += String(v); i = j; continue;
    }
    const te = teenAt(i); if (te) { out += String(te[0]); i += te[1]; continue; }
    const u = unitAt(i); if (u != null) { out += String(u); i++; continue; }
    i++; // « et », « euh », mots inconnus : ignorés
  }
  return out;
}
function eanValid(code) {
  if (!/^(\d{8}|\d{12}|\d{13})$/.test(code)) return false;
  const d = code.split('').map(Number), check = d.pop();
  const sum = d.reverse().reduce((a, x, k) => a + x * (k % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check;
}
const getSR = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;
const isIOSStandalone = () => navigator.standalone === true;
const speechAvailable = () => !!getSR() && !isIOSStandalone();
const KB_MIC_HINT = 'Astuce iPhone : touche le champ puis le 🎤 du clavier pour dicter les chiffres.';
let dict = null; // dictée en cours { rec, input, status, btn, timer }
function stopDictation(silent) {
  if (!dict) return;
  const d = dict; dict = null; clearTimeout(d.timer);
  try { d.rec.onresult = d.rec.onerror = d.rec.onend = d.rec.onstart = d.rec.onaudiostart = null; d.rec.abort(); } catch { }
  d.btn.classList.remove('listening'); d.btn.setAttribute('aria-pressed', 'false'); d.btn.textContent = '🎤';
  if (!silent && d.status.dataset.state === 'listening') setVoiceStatus(d.status, '', '');
}
function setVoiceStatus(el, state, html) { el.dataset.state = state; el.innerHTML = html; el.hidden = !html; }
function micFallback(input, status, why) {
  setVoiceStatus(status, 'info', `${why ? esc(why) + '<br>' : ''}${KB_MIC_HINT}`);
  input.setAttribute('inputmode', 'numeric'); input.focus();
}
/* btn 🎤 → écoute ; remplit input en direct ; onCode(code) quand un EAN valide est reconnu */
function startDictation(input, status, btn, onCode) {
  if (dict && dict.btn === btn) return stopDictation();
  stopDictation(true);
  const SR = getSR();
  if (!SR) return micFallback(input, status, 'La dictée n\u2019est pas disponible dans ce navigateur.');
  if (isIOSStandalone()) return micFallback(input, status, 'Dans l\u2019appli de l\u2019écran d\u2019accueil, iOS bloque la dictée web (elle marche dans Safari).');
  let rec;
  try { rec = new SR(); } catch { return micFallback(input, status, 'La dictée n\u2019a pas pu démarrer.'); }
  rec.lang = 'fr-FR'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
  const cur = input.value.replace(/\D/g, '');
  const base = cur && cur.length < 13 && !eanValid(cur) ? cur : ''; // on complète un code commencé
  let started = false, done = false, finalTxt = '';
  dict = { rec, input, status, btn, timer: null };
  btn.classList.add('listening'); btn.setAttribute('aria-pressed', 'true'); btn.textContent = '■';
  setVoiceStatus(status, 'listening', `<span class="rec-dot"></span> J\u2019écoute… dis les chiffres du code${base ? ` (suite de ${base})` : ''}`);
  const finish = code => {
    done = true; stopDictation(true);
    if (eanValid(code)) { setVoiceStatus(status, 'ok', `✓ Code ${code} reconnu`); onCode(code); }
    else if (code.length) setVoiceStatus(status, 'warn', `${code.length} chiffre${code.length > 1 ? 's' : ''} : ${code.length > 13 || [8, 12, 13].includes(code.length) ? 'code invalide (clé de contrôle)' : 'code incomplet'}. Corrige-le, ou touche 🎤 pour dicter la suite.`);
    else setVoiceStatus(status, 'warn', 'Je n\u2019ai pas reconnu de chiffres. Réessaie en parlant près du micro.');
  };
  const fill = (txt, final) => {
    const code = (base + parseSpokenDigits(txt)).slice(0, 14);
    input.value = code;
    if (!final) { setVoiceStatus(status, 'listening', `<span class="rec-dot"></span> « ${esc(txt.trim())} »`); if (code.length === 13 && eanValid(code)) finish(code); }
    return code;
  };
  rec.onstart = rec.onaudiostart = () => { started = true; };
  rec.onresult = e => {
    started = true;
    let interim = ''; finalTxt = '';
    for (let k = 0; k < e.results.length; k++) { const r = e.results[k]; if (r.isFinal) finalTxt += r[0].transcript + ' '; else interim += r[0].transcript + ' '; }
    if (done) return;
    const all = finalTxt + interim;
    const code = fill(all, !interim.trim());
    if (!done && !interim.trim() && finalTxt.trim()) finish(code);
  };
  rec.onerror = e => {
    if (done) return; done = true; stopDictation(true);
    const err = e.error || '';
    if (err === 'not-allowed' || err === 'service-not-allowed') micFallback(input, status, isIOSStandalone() || err === 'service-not-allowed'
      ? 'La dictée est refusée ici (micro ou Siri/Dictée désactivés).' : 'Micro refusé. Autorise le micro pour ce site (iPhone : Réglages › Safari › Micro).');
    else if (err === 'no-speech') setVoiceStatus(status, 'warn', 'Je n\u2019ai rien entendu. Touche 🎤 et dis les chiffres.');
    else if (err === 'network') setVoiceStatus(status, 'warn', 'La dictée a besoin d\u2019internet. Tape le code ou réessaie.');
    else if (err === 'aborted') setVoiceStatus(status, '', '');
    else micFallback(input, status, 'Erreur de dictée (' + err + ').');
  };
  rec.onend = () => { if (done || !dict || dict.rec !== rec) return; finish(input.value.replace(/\D/g, '')); };
  // sur un iPhone où l'API existe mais ne démarre jamais (web app écran d'accueil…), on ne reste pas bloqué
  dict.timer = setTimeout(() => { if (!started && dict && dict.rec === rec) { done = true; stopDictation(true); micFallback(input, status, 'La dictée ne répond pas ici.'); } }, 4000);
  try { rec.start(); }
  catch (e) { done = true; stopDictation(true); micFallback(input, status, 'La dictée n\u2019a pas pu démarrer.'); }
}
function micHint(status) { if (!speechAvailable()) setVoiceStatus(status, 'info', KB_MIC_HINT); }

/* ---------- Scanner code-barres ----------
 * Android/Chrome : BarcodeDetector natif. iPhone/Safari (et Firefox) : polyfill barcode-detector (MIT)
 * + zxing-wasm, servis depuis vendor/ (aucun CDN) et mis en cache par le service worker → marche hors ligne. */
const BD_JS = 'vendor/barcode-detector/barcode-detector.ponyfill.js';
const BD_WASM = 'vendor/barcode-detector/zxing_reader.wasm';
const SCAN_FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e'];
let bdPromise = null;
function loadBarcodePolyfill() {
  if (bdPromise) return bdPromise;
  bdPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script'); s.src = BD_JS; s.async = true;
    s.onload = async () => {
      try {
        const api = window.BarcodeDetectionAPI;
        if (!api || !api.BarcodeDetector) throw new Error('polyfill absent');
        const wasmUrl = new URL(BD_WASM, document.baseURI).href;
        // charge le .wasm local tout de suite (pas de CDN), pour que le 1er scan soit rapide
        await api.prepareZXingModule({ overrides: { locateFile: (path, prefix) => (path.endsWith('.wasm') ? wasmUrl : prefix + path) }, fireImmediately: true });
        resolve(api.BarcodeDetector);
      } catch (e) { bdPromise = null; reject(e); }
    };
    s.onerror = () => { bdPromise = null; s.remove(); reject(new Error('chargement du lecteur impossible')); };
    document.head.appendChild(s);
  });
  return bdPromise;
}
async function getBarcodeDetector() {
  if ('BarcodeDetector' in window) {
    try {
      const f = await window.BarcodeDetector.getSupportedFormats();
      if (f.includes('ean_13')) return { det: new window.BarcodeDetector({ formats: SCAN_FORMATS.filter(x => f.includes(x)) }), native: true };
    } catch { /* natif inutilisable → polyfill */ }
  }
  const Cls = await loadBarcodePolyfill();
  return { det: new Cls({ formats: SCAN_FORMATS }), native: false };
}
let scanStream = null, scanTimer = null, scanActive = false;
async function startScan() {
  if (!navigator.mediaDevices?.getUserMedia) {
    toast('Caméra indisponible ici : tape le code à la main');
    $('#barcodeInput').focus(); return;
  }
  scanActive = true;
  openSheet(`<h3>Scanner un code-barres</h3><p class="hint" id="scanStatus">Ouverture de la caméra…</p>
    <div class="scan-box"><video id="scanVideo" playsinline webkit-playsinline muted autoplay></video><div class="scan-frame"></div></div>
    <form class="row mt8" id="scanManual"><input type="text" inputmode="numeric" pattern="[0-9]*" id="scanManualInput" placeholder="ou tape / dicte le code" autocomplete="off"><button class="mic-btn" type="button" id="scanMic" aria-label="Dicter le code-barres" aria-pressed="false">🎤</button><button class="btn ghost" type="submit">OK</button></form>
    <p class="voice-status" id="scanVoiceStatus" role="status" aria-live="polite" hidden></p>
    <button class="btn ghost block" data-close>Annuler</button>`, stopScan);
  $('#scanManual').onsubmit = e => { e.preventDefault(); const c = $('#scanManualInput').value; closeSheet(); lookupBarcode(c); };
  $('#scanMic').onclick = () => startDictation($('#scanManualInput'), $('#scanVoiceStatus'), $('#scanMic'), code => { closeSheet(); lookupBarcode(code); });
  micHint($('#scanVoiceStatus'));
  const detP = getBarcodeDetector();
  detP.catch(() => {});
  try {
    scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    if (!scanActive) { stopScan(); return; }
    const v = $('#scanVideo'); v.setAttribute('playsinline', ''); v.muted = true; v.srcObject = scanStream; await v.play();
  } catch (e) { closeSheet(); toast('Caméra refusée ou indisponible : tape le code à la main'); $('#barcodeInput').focus(); return; }
  let det;
  try { $('#scanStatus').textContent = 'Préparation du lecteur…'; ({ det } = await getBarcodeDetector()); }
  catch (e) { if (scanActive) $('#scanStatus').textContent = 'Lecteur indisponible : tape le code ci-dessous.'; return; }
  if (!scanActive) return;
  $('#scanStatus').textContent = 'Vise le code-barres, bien à plat et éclairé.';
  const v = $('#scanVideo'), cv = document.createElement('canvas'), ctx = cv.getContext('2d', { willReadFrequently: true });
  const tick = async () => {
    if (!scanActive) return;
    try {
      if (v.readyState >= 2 && v.videoWidth) {
        const sc = Math.min(1, 960 / v.videoWidth);
        cv.width = Math.round(v.videoWidth * sc); cv.height = Math.round(v.videoHeight * sc);
        ctx.drawImage(v, 0, 0, cv.width, cv.height);
        const codes = await det.detect(cv);
        const hit = codes.find(c => /^\d{8,14}$/.test(c.rawValue));
        if (hit && scanActive) { if (navigator.vibrate) navigator.vibrate(60); closeSheet(); lookupBarcode(hit.rawValue); return; }
      }
    } catch { /* image pas prête */ }
    scanTimer = setTimeout(tick, 200);
  };
  tick();
}
function stopScan() {
  scanActive = false; stopDictation(true);
  clearTimeout(scanTimer); scanTimer = null;
  if (scanStream) { scanStream.getTracks().forEach(t => t.stop()); scanStream = null; }
}

const assistants = [
  { id: 'chatgpt', label: 'ChatGPT', url: 'https://chatgpt.com/' },
  { id: 'grok', label: 'Grok', url: 'https://grok.com/' }
];
const assistant = () => assistants.find(item => item.id === S.ai?.model) || assistants[0];
const AI_KEY_STORE = 'coachKillian.anthropicKey';
try { localStorage.removeItem(AI_KEY_STORE); } catch {}


const OPENAI_KEY_STORE = 'coachKillian.openaiKey';
const OPENAI_MODEL_STORE = 'coachKillian.openaiModel';
const OPENAI_MODELS = ['gpt-4o-mini', 'gpt-4o'];
function openaiKey() { try { return String(localStorage.getItem(OPENAI_KEY_STORE) || '').trim(); } catch { return ''; } }
function openaiModel() {
  try { const m = localStorage.getItem(OPENAI_MODEL_STORE); return OPENAI_MODELS.includes(m) ? m : 'gpt-4o-mini'; }
  catch { return 'gpt-4o-mini'; }
}
function saveOpenaiKey(value) {
  const key = String(value || '').trim();
  if (!key) return false;
  localStorage.setItem(OPENAI_KEY_STORE, key);
  return true;
}
function clearOpenaiKey() { try { localStorage.removeItem(OPENAI_KEY_STORE); } catch {} }
async function callOpenAI({ prompt, images = [], maxTokens = 1200 } = {}) {
  const key = openaiKey();
  if (!key) throw new Error('Ajoute ta clé API OpenAI dans Réglages → Clé API OpenAI.');
  const content = [{ type: 'text', text: String(prompt || '') }];
  for (const url of images || []) if (url) content.push({ type: 'image_url', image_url: { url, detail: 'auto' } });
  let res;
  try {
    res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify({ model: openaiModel(), max_tokens: maxTokens, messages: [{ role: 'user', content }] })
    });
  } catch {
    throw new Error('Connexion impossible. Vérifie le réseau et réessaie.');
  }
  if (res.status === 401 || res.status === 403) throw new Error('Clé API OpenAI refusée. Vérifie la clé dans Réglages.');
  if (res.status === 429) throw new Error('Quota ou facturation OpenAI atteint. Vérifie ton compte OpenAI.');
  if (!res.ok) throw new Error('OpenAI a répondu une erreur (' + res.status + '). Réessaie.');
  const j = await res.json();
  const msg = j?.choices?.[0]?.message?.content;
  if (typeof msg === 'string' && msg.trim()) return msg;
  if (Array.isArray(msg)) {
    const text = msg.map(part => part?.text || '').join('');
    if (text.trim()) return text;
  }
  throw new Error('Réponse OpenAI vide. Réessaie.');
}

function askAssistant(prompt, photos, field, accept, manual, images) {
  if (openaiKey()) { runOpenAIAssistant(prompt, images || [], field, accept, manual); return; }
  const provider = assistant();
  openSheet(`<h3>Avec ${provider.label}</h3>
    <p class="hint">Pour que l’appli analyse la photo toute seule, ajoute ta clé dans <button type="button" class="linkish" id="aiNeedKey">Réglages → Clé API OpenAI</button>.</p>
    <p class="hint">Vérifie le texte avant de le copier. Rien ne part automatiquement.</p>
    <textarea id="requestText" aria-label="Demande à copier" rows="4"></textarea>
    <div class="row mt8"><button class="btn grow" id="copyRequest">Copier</button>
    <a class="btn ghost grow" href="${provider.url}" target="_blank" rel="noopener noreferrer">Ouvrir ${provider.label} ↗</a></div>
    <p class="hint">Colle la demande dans la conversation${photos ? ' et joins ' + (photos === 1 ? 'la photo' : photos + ' photos dans l’ordre') + ' toi-même' : ''}. Reviens ici avec la réponse complète.</p>
    <label>Réponse de ${provider.label}<textarea id="assistantReply" rows="3" placeholder="Colle le JSON ici"></textarea></label>
    <p id="replyError" role="alert"></p>
    <button class="btn block" id="readReply">Vérifier la réponse</button>
    ${manual ? '<button class="btn ghost block mt8" id="withoutAI">Saisir sans IA</button>' : ''}
    <button class="btn ghost block mt8" data-close>Annuler</button>`);
  const need = $('#aiNeedKey');
  if (need) need.onclick = () => { closeSheet(); goAISettings(); };
  const request = $('#requestText');
  request.value = prompt;
  $('#copyRequest').onclick = async () => {
    try { await navigator.clipboard.writeText(request.value); toast('Demande copiée'); }
    catch { request.focus(); request.select(); toast('Copie le texte sélectionné'); }
  };
  if (manual) $('#withoutAI').onclick = manual;
  $('#readReply').onclick = () => {
    try {
      const result = extractJSON($('#assistantReply').value);
      if (!Array.isArray(result[field])) throw new Error();
      accept(result, provider.id);
    } catch {
      $('#replyError').textContent = 'Réponse incompatible. Vérifie le JSON ou demande une nouvelle réponse.';
    }
  };
}

async function runOpenAIAssistant(prompt, images, field, accept, manual) {
  openSheet(`<h3>Analyse avec ChatGPT</h3><p class="hint" id="aiRunStatus">Analyse en cours…</p><button class="btn ghost block mt8" data-close>Annuler</button>`);
  try {
    const text = await callOpenAI({ prompt, images, maxTokens: 1600 });
    const result = extractJSON(text);
    if (!Array.isArray(result[field])) throw new Error('Réponse incompatible. Réessaie.');
    accept(result, 'openai');
  } catch (err) {
    const box = $('#aiRunStatus');
    if (box) box.textContent = err?.message || 'Analyse impossible.';
    if (manual && !$('#withoutAI')) {
      const b = document.createElement('button');
      b.className = 'btn ghost block mt8'; b.id = 'withoutAI'; b.textContent = 'Saisir sans IA';
      b.onclick = manual;
      box?.parentElement?.appendChild(b);
    }
  }
}

class AIError extends Error {
  constructor(kind, msg, retry) { super(msg); this.kind = kind; this.retry = !!retry; }
}

function aiPrompt(precision) {
  const plats = S.presets.map(p => `- ${p.name} : ${r0(p.kcal)} kcal, P ${r0(p.p)} g, G ${r0(p.g)} g, L ${r0(p.l)} g par portion${p.desc ? ` (${p.desc})` : ''}`).join('\n');
  return `Tu es un nutritionniste français. Analyse la photo de ce repas.
1. Identifie chaque aliment visible dans l'assiette, le bol, le verre ou la boîte.
2. Estime le poids en grammes de chaque aliment TEL QU'IL EST DANS L'ASSIETTE (riz, pâtes, semoule, légumes = poids CUIT ; viande = poids cuit ; boissons en ml ≈ g).
3. Calcule pour chaque aliment kcal, protéines, glucides et lipides (g), avec des valeurs type table CIQUAL. Compte l'huile ou la matière grasse de cuisson probable (environ 5 à 10 g par plat poêlé ou en sauce).

Repères de portions françaises : assiette plate ≈ 26 cm de diamètre ; portion de riz ou de pâtes cuits ≈ 200 à 300 g ; blanc de poulet ≈ 120 à 150 g ; steak haché ≈ 100 à 125 g ; tranche de pain ≈ 30 à 40 g ; œuf ≈ 55 g sans coquille ; c. à soupe d'huile ≈ 10 g ; boîte de batch cooking ≈ 450 à 550 g.

Voici les plats habituels de l'utilisateur (il fait du batch cooking, ses boîtes ressemblent souvent à ça). Si le repas correspond à l'un d'eux, utilise son nom dans "plat" et inspire-toi de ses valeurs, ajustées à la quantité visible :
${plats}
${precision ? `\nPrécision donnée par l'utilisateur (prioritaire sur ton estimation visuelle) : « ${precision} »\n` : ''}
Réponds UNIQUEMENT avec un objet JSON valide, sans texte autour ni bloc de code, au format exact :
{"plat":"nom court du repas","aliments":[{"nom":"","grammes":0,"kcal":0,"proteines":0,"glucides":0,"lipides":0}],"total":{"grammes":0,"kcal":0,"proteines":0,"glucides":0,"lipides":0},"confiance":"faible|moyenne|haute","remarque":""}
Les nombres sont des nombres JSON (pas de texte, pas d'unité). "remarque" : une phrase courte en français (ce qui est incertain, ou un conseil pour mieux estimer). Si la photo ne montre pas de nourriture, renvoie "aliments": [] et explique-le dans "remarque".`;
}

/* Extrait le JSON d'une réponse texte (tolère ```json, texte autour, virgules finales) */
function extractJSON(text) {
  let t = String(text || '').replace(/```(?:json)?/gi, '').trim();
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b <= a) throw new AIError('parse', 'L’assistant n\u2019a pas renvoyé de résultat lisible. Réessaie (ou ajoute une précision).', true);
  t = t.slice(a, b + 1);
  try { return JSON.parse(t); } catch { /* on tente une réparation */ }
  try { return JSON.parse(t.replace(/,\s*([}\]])/g, '$1').replace(/[“”]/g, '"')); }
  catch { throw new AIError('parse', 'Réponse IA mal formée. Réessaie.', true); }
}
const num = v => { const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : 0; };
function normalizeAI(j) {
  const items = (Array.isArray(j?.aliments) ? j.aliments : []).map(a => {
    const it = { nom: String(a.nom || a.name || 'Aliment').slice(0, 60), grammes: r0(num(a.grammes ?? a.g ?? a.poids)),
      kcal: num(a.kcal ?? a.calories), p: num(a.proteines ?? a['protéines']), g: num(a.glucides), l: num(a.lipides) };
    if (!it.kcal) it.kcal = kcalOf(it.p, it.g, it.l);
    return it;
  }).filter(it => it.grammes || it.kcal);
  const conf = String(j?.confiance || '').toLowerCase();
  return { plat: String(j?.plat || '').slice(0, 60), items, confiance: ['faible', 'moyenne', 'haute'].includes(conf) ? conf : 'moyenne', remarque: String(j?.remarque || '').slice(0, 300) };
}

/* Redimensionne/compresse côté téléphone */
function resizeImage(file, max = 360, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = e => { URL.revokeObjectURL(url); reject(e); };
    img.src = url;
  });
}

async function onPhoto(file) {
  if (!file) return;
  let thumb;
  try { thumb = await resizeImage(file); } catch { return toast('Image illisible'); }
  const precision = ($('#photoPrecision')?.value || '').trim();
  runAnalysis({ thumb, precision });
}

function runAnalysis(ctx) {
  askAssistant(aiPrompt(ctx.precision), 1, 'aliments', (response, model) => {
    ctx.model = model;
    openAIResult(ctx, normalizeAI(response));
  }, () => openPhotoJournal(ctx.thumb), [ctx.thumb]);
}
function goAISettings() { show('settings'); setTimeout(() => ($('#openaiCard') || $('#aiCard'))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }

/* Écran de résultat : liste modifiable */
function openAIResult(ctx, res) {
  // chaque ligne garde ses valeurs « par gramme » pour recalculer quand on change le poids
  const rows = res.items.map(it => ({ nom: it.nom, grammes: it.grammes || 100, per: perGram(it, it.grammes || 100) }));
  const confLbl = { faible: 'Confiance faible', moyenne: 'Confiance moyenne', haute: 'Confiance haute' }[res.confiance];
  const dayLbl = curDate === todayKey() ? 'Ajouter à aujourd\u2019hui' : `Ajouter (${dateLabel(curDate).toLowerCase()})`;
  openSheet(`
    <h3>Résultat de l'analyse</h3>
    <div class="ai-head"><img class="thumb big" src="${ctx.thumb}" alt="">
      <div><span class="conf conf-${res.confiance}">${confLbl}</span>
      ${res.remarque ? `<p class="hint ai-rem">${esc(res.remarque)}</p>` : ''}</div></div>
    <label>Nom du repas<input id="aiName" value="${esc(res.plat || (res.items[0] ? res.items.map(i => i.nom).slice(0, 3).join(', ') : 'Repas (photo)'))}"></label>
    <h4>Aliments détectés <small class="muted">(modifie les grammes)</small></h4>
    <ul class="ai-items" id="aiItems"></ul>
    <button class="btn ghost block small" id="aiAddRow">+ Ajouter un aliment</button>
    <datalist id="baseFoodsDL">${BASE_FOODS.map(f => `<option value="${esc(f.name)}">`).join('')}</datalist>
    <div class="ai-total" id="aiTotal"></div>
    <details class="ai-redo"><summary>Pas juste ? Ajoute une précision et relance</summary>
      <input id="aiPrecision" placeholder="ex. il y a 150 g de riz" value="${esc(ctx.precision || '')}">
      <button class="btn ghost block small mt8" id="aiRedo">↻ Relancer l'analyse</button></details>
    <button class="btn block" id="aiSave">${dayLbl}</button>
    <button class="btn ghost block mt8" id="aiCancelRes">Annuler</button>`);
  const list = $('#aiItems');
  const render = () => {
    list.innerHTML = rows.length ? rows.map((r, i) => {
      const m = macrosOf(r);
      return `<li data-i="${i}">
        <div class="ai-row1"><input class="ai-nom" data-f="nom" value="${esc(r.nom)}" list="baseFoodsDL" aria-label="Aliment">
          <label class="ai-g"><input type="number" data-f="grammes" inputmode="decimal" min="0" value="${r0(r.grammes)}" aria-label="Grammes"><span>g</span></label>
          <button class="del" data-rm="${i}" aria-label="Supprimer la ligne">✕</button></div>
        <div class="ai-row2">
          <label>kcal<input type="number" data-f="kcal" inputmode="numeric" value="${r0(m.kcal)}"></label>
          <label>P<input type="number" data-f="p" inputmode="decimal" value="${r1(m.p)}"></label>
          <label>G<input type="number" data-f="g" inputmode="decimal" value="${r1(m.g)}"></label>
          <label>L<input type="number" data-f="l" inputmode="decimal" value="${r1(m.l)}"></label></div></li>`;
    }).join('') : '<li class="empty">Aucun aliment. Ajoute-en un.</li>';
    renderTotal();
  };
  const renderTotal = () => {
    const t = sumRows(rows);
    $('#aiTotal').innerHTML = `<b>Total</b><span class="pill"><b>${fmt(t.kcal)}</b> kcal</span><span class="pill">P ${r0(t.p)} g</span><span class="pill">G ${r0(t.g)} g</span><span class="pill">L ${r0(t.l)} g</span>`;
  };
  const syncRow = li => { // met à jour les champs macros d'une ligne sans reconstruire la liste (garde le focus)
    const r = rows[+li.dataset.i], m = macrosOf(r);
    li.querySelector('[data-f=kcal]').value = r0(m.kcal); li.querySelector('[data-f=p]').value = r1(m.p);
    li.querySelector('[data-f=g]').value = r1(m.g); li.querySelector('[data-f=l]').value = r1(m.l);
  };
  list.addEventListener('input', e => {
    const inp = e.target.closest('[data-f]'), li = e.target.closest('li[data-i]'); if (!inp || !li) return;
    const r = rows[+li.dataset.i], f = inp.dataset.f, v = parseFloat(String(inp.value).replace(',', '.')) || 0;
    if (f === 'nom') r.nom = inp.value;
    else if (f === 'grammes') { r.grammes = v; syncRow(li); }
    else { // modification directe d'une macro : on recalcule la valeur par gramme
      const g = r.grammes || 100; if (!r.grammes) { r.grammes = 100; li.querySelector('[data-f=grammes]').value = 100; }
      r.per[f] = v / g;
      if (f !== 'kcal') { r.per.kcal = kcalOf(r.per.p, r.per.g, r.per.l); li.querySelector('[data-f=kcal]').value = r0(r.per.kcal * r.grammes); }
    }
    renderTotal();
  });
  list.addEventListener('change', e => { // nom choisi dans les aliments de base → remplit les macros si la ligne est vide
    const inp = e.target.closest('[data-f=nom]'), li = e.target.closest('li[data-i]'); if (!inp || !li) return;
    const r = rows[+li.dataset.i], bf = BASE_FOODS.find(f => f.name === inp.value);
    if (bf && !macrosOf(r).kcal) { r.per = perGram(bf, 100); syncRow(li); renderTotal(); }
  });
  list.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { rows.splice(+b.dataset.rm, 1); render(); } });
  $('#aiAddRow').onclick = () => { rows.push({ nom: '', grammes: 100, per: { kcal: 0, p: 0, g: 0, l: 0 } }); render(); list.querySelector('li:last-child .ai-nom')?.focus(); };
  $('#aiRedo').onclick = () => { ctx.precision = $('#aiPrecision').value.trim(); runAnalysis(ctx); };
  $('#aiCancelRes').onclick = closeSheet;
  $('#aiSave').onclick = () => {
    const kept = rows.filter(r => macrosOf(r).kcal > 0 || r.grammes > 0);
    if (!kept.length) return toast('Ajoute au moins un aliment');
    const t = sumRows(kept);
    const items = kept.map(r => { const m = macrosOf(r); return { nom: r.nom.trim() || 'Aliment', grammes: r0(r.grammes), kcal: r0(m.kcal), p: r1(m.p), g: r1(m.g), l: r1(m.l) }; });
    const en = addEntry({ name: $('#aiName').value.trim() || 'Repas (photo)', ...t }, `📷 IA · ${r0(kept.reduce((a, r) => a + (+r.grammes || 0), 0))} g`, ctx.thumb);
    en.items = items; en.ai = { model: ctx.model, confiance: res.confiance }; save();
    closeSheet();
  };
  render();
}
function perGram(it, grams) { const g = grams || 100; return { kcal: (it.kcal || 0) / g, p: (it.p || 0) / g, g: (it.g || 0) / g, l: (it.l || 0) / g }; }
function macrosOf(r) { const q = +r.grammes || 0; return { kcal: r.per.kcal * q, p: r.per.p * q, g: r.per.g * q, l: r.per.l * q }; }
function sumRows(rows) { return rows.reduce((a, r) => { const m = macrosOf(r); return { kcal: a.kcal + m.kcal, p: a.p + m.p, g: a.g + m.g, l: a.l + m.l }; }, { kcal: 0, p: 0, g: 0, l: 0 }); }

function openPhotoJournal(thumb) {
  openSheet(`
    <h3>Photo du repas</h3>
    <img class="photo-preview" src="${thumb}" alt="">
    <label>Repas rapide<select id="phPreset"><option value="">— aucun —</option>${S.presets.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label>
    <div class="grid2" style="margin-top:10px">
      <label class="span2">Nom<input id="phName" placeholder="ex. Assiette du midi"></label>
      <label>Kcal<input type="number" id="phK" inputmode="numeric"></label>
      <label>Protéines (g)<input type="number" id="phP" inputmode="decimal"></label>
      <label>Glucides (g)<input type="number" id="phG" inputmode="decimal"></label>
      <label>Lipides (g)<input type="number" id="phL" inputmode="decimal"></label>
    </div>
    <button class="btn block" id="phSave">Ajouter au journal</button>`);
  $('#phPreset').onchange = e => { const p = S.presets.find(x => x.id === e.target.value); if (p) fillPhoto(scaled(p, portion)); };
  $('#phSave').onclick = () => {
    const p = +$('#phP').value || 0, g = +$('#phG').value || 0, l = +$('#phL').value || 0;
    const kcal = +$('#phK').value || kcalOf(p, g, l);
    addEntry({ name: $('#phName').value.trim() || 'Repas (photo)', kcal, p, g, l }, '📷', thumb);
    closeSheet();
  };
}
function fillPhoto(x) { $('#phName').value = x.name; $('#phK').value = r0(x.kcal); $('#phP').value = r1(x.p); $('#phG').value = r1(x.g); $('#phL').value = r1(x.l); }

/* Détail d'une entrée photo dans le journal */
function openEntryPhoto(en) {
  openSheet(`<h3>${esc(en.name)}</h3><img class="photo-preview" src="${en.photo}" alt="">
    ${en.items?.length ? `<ul class="ing">${en.items.map(i => `<li><span class="q">${r0(i.grammes)} g</span><span class="n">${esc(i.nom)}<small>${fmt(i.kcal)} kcal · P ${r0(i.p)} · G ${r0(i.g)} · L ${r0(i.l)}</small></span></li>`).join('')}</ul>` : ''}
    <div class="macro-line"><span class="pill"><b>${fmt(en.kcal)}</b> kcal</span><span class="pill">P ${r0(en.p)} g</span><span class="pill">G ${r0(en.g)} g</span><span class="pill">L ${r0(en.l)} g</span></div>
    <button class="btn ghost block" data-close>Fermer</button>`);
}


function renderOpenaiSettings() {
  const status = $('#openaiStatus');
  if (status) status.textContent = openaiKey() ? 'Clé enregistrée sur cet appareil.' : 'Aucune clé enregistrée.';
  const model = $('#openaiModel');
  if (model) model.value = openaiModel();
}
function bindOpenaiSettings() {
  const saveBtn = $('#openaiSave');
  if (!saveBtn) return;
  saveBtn.onclick = () => {
    const input = $('#openaiKey');
    if (!saveOpenaiKey(input.value)) { toast('Colle ta clé API OpenAI'); return; }
    input.value = '';
    renderOpenaiSettings();
    toast('Clé OpenAI enregistrée sur cet appareil');
  };
  $('#openaiClear').onclick = () => {
    clearOpenaiKey();
    const input = $('#openaiKey'); if (input) input.value = '';
    renderOpenaiSettings();
    toast('Clé OpenAI supprimée');
  };
  $('#openaiModel').onchange = e => {
    const m = OPENAI_MODELS.includes(e.target.value) ? e.target.value : 'gpt-4o-mini';
    localStorage.setItem(OPENAI_MODEL_STORE, m);
  };
  renderOpenaiSettings();
}

function renderAISettings() {
  $('#aiModel').value = assistant().id;
  $('#photoGoAI').textContent = assistant().label + ' · changer';
}
function bindAISettings() {
  $('#aiModel').onchange = event => {
    (S.ai ||= {}).model = event.target.value;
    save();
    renderAISettings();
  };
}

/* ---------- Saisie manuelle & repas perso ---------- */
function openManual() {
  openSheet(`<h3>Saisie manuelle</h3>
    <div class="grid2">
      <label class="span2">Nom<input id="mName" placeholder="ex. Sandwich"></label>
      <label>Kcal (auto si vide)<input type="number" id="mK" inputmode="numeric"></label>
      <label>Protéines (g)<input type="number" id="mP" inputmode="decimal"></label>
      <label>Glucides (g)<input type="number" id="mG" inputmode="decimal"></label>
      <label>Lipides (g)<input type="number" id="mL" inputmode="decimal"></label>
    </div><button class="btn block" id="mSave">Ajouter</button>`);
  $('#mSave').onclick = () => {
    const p = +$('#mP').value || 0, g = +$('#mG').value || 0, l = +$('#mL').value || 0;
    const kcal = +$('#mK').value || kcalOf(p, g, l);
    if (!kcal) return toast('Entre au moins les kcal ou les macros');
    addEntry({ name: $('#mName').value.trim() || 'Saisie manuelle', kcal, p, g, l }); closeSheet();
  };
}
function openPresetEditor(id) {
  const p = S.presets.find(x => x.id === id) || { e: '🍽️', name: '', kcal: '', p: '', g: '', l: '', desc: '' };
  openSheet(`<h3>${id ? 'Modifier le repas' : 'Nouveau repas rapide'}</h3>
    <div class="grid2">
      <label>Emoji<input id="pE" value="${esc(p.e || '')}" maxlength="4"></label>
      <label>Kcal (auto si vide)<input type="number" id="pK" value="${p.kcal}" inputmode="numeric"></label>
      <label class="span2">Nom<input id="pN" value="${esc(p.name)}"></label>
      <label>Protéines (g)<input type="number" id="pP" value="${p.p}" inputmode="decimal"></label>
      <label>Glucides (g)<input type="number" id="pG" value="${p.g}" inputmode="decimal"></label>
      <label>Lipides (g)<input type="number" id="pL" value="${p.l}" inputmode="decimal"></label>
      <label class="span2">Détail (optionnel)<input id="pD" value="${esc(p.desc || '')}"></label>
    </div>
    <button class="btn block" id="pSave">Enregistrer</button>
    ${id ? '<button class="btn danger block" id="pDel">Supprimer ce repas</button>' : ''}`);
  $('#pSave').onclick = () => {
    const name = $('#pN').value.trim(); if (!name) return toast('Donne un nom');
    const pp = +$('#pP').value || 0, g = +$('#pG').value || 0, l = +$('#pL').value || 0;
    const np = { id: id || 'u-' + uid(), e: $('#pE').value.trim(), name, p: pp, g, l, kcal: +$('#pK').value || r0(kcalOf(pp, g, l)), desc: $('#pD').value.trim() };
    if (id) Object.assign(S.presets.find(x => x.id === id), np); else S.presets.push(np);
    save(); renderPresets(); closeSheet(); toast('Repas enregistré');
  };
  if (id) $('#pDel').onclick = () => {
    if (!confirm('Supprimer ce repas rapide ?')) return;
    S.presets = S.presets.filter(x => x.id !== id); save(); renderPresets(); closeSheet();
  };
}

const FRIGO_KEY = 'coachKillian.frigo'; // session en cours (sans les photos), hors export
const FRIGO_MAX_PHOTOS = 3;
const MEAL_TYPES = {
  repas: { label: 'Repas', e: '🍽️', prompt: 'repas principal (déjeuner ou dîner)', kcal: [700, 900], p: [35, 40] },
  'petit-dej': { label: 'Petit-déj', e: '🥞', prompt: 'petit-déjeuner', kcal: [550, 750], p: [25, 30] },
  collation: { label: 'Collation / shaker', e: '🥤', prompt: 'collation ou shaker (à boire ou à manger vite entre deux repas)', kcal: [500, 650], p: [25, 30] }
};
const FRIGO_DISLIKES = [
  'jamais de fruits secs, pruneaux, pois chiches, haricots blancs, raviolis en boîte ni flocons d\u2019avoine, SAUF si l\u2019un d\u2019eux figure explicitement dans la liste de ses ingrédients',
  'les œufs uniquement en omelette ou à la coque (jamais durs, au plat ni pochés avec le jaune visible)',
  'la patate douce seulement si elle est cachée dans une sauce ou un curry (mixée ou écrasée), jamais en morceaux visibles'
];
const FRIGO_BASICS = 'sel, poivre, huile (olive ou tournesol), épices courantes (paprika, curry, cumin, herbes de Provence, ail en poudre, piment), eau';
let FR = frigoLoad(), frPhotos = [];
function frigoLoad() {
  try { const d = JSON.parse(localStorage.getItem(FRIGO_KEY) || 'null'); if (d && typeof d === 'object') return { type: MEAL_TYPES[d.type] ? d.type : 'repas', extra: String(d.extra || ''), ings: Array.isArray(d.ings) ? d.ings : null, remark: String(d.remark || ''), res: d.res || null, saved: d.saved || {} }; } catch { }
  return { type: 'repas', extra: '', ings: null, remark: '', res: null, saved: {} };
}
function frigoSave() { try { localStorage.setItem(FRIGO_KEY, JSON.stringify(FR)); } catch { } scheduleSync(); }
function remainingToday() {
  const t = totals(curDate), G = S.goals;
  return { kcal: Math.max(0, G.kcal - t.kcal), p: Math.max(0, G.p - t.p), g: Math.max(0, G.g - t.g), l: Math.max(0, G.l - t.l), eaten: t };
}
function frigoDetectPrompt(extra, nPhotos) {
  return `Tu es un assistant de cuisine français. ${nPhotos ? `Les ${nPhotos > 1 ? nPhotos + ' photos montrent' : 'photo montre'} ce que l'utilisateur a chez lui (frigo, placard, produits).` : 'L\u2019utilisateur n\u2019a pas envoyé de photo.'}
1. Liste chaque aliment ou produit alimentaire que tu identifies avec une certitude raisonnable (lis les étiquettes et emballages quand ils sont lisibles).
2. Estime la quantité disponible (ex. « 500 g », « 6 œufs », « 1 L », « 1 boîte de 400 g », « ½ paquet »).
3. Ignore ce qui n'est pas de la nourriture et ne devine pas ce qui est caché. Regroupe les doublons.
${extra ? `L'utilisateur précise qu'il a aussi : « ${extra} ». Ajoute ces éléments à la liste (avec la quantité qu'il donne).\n` : ''}
Réponds UNIQUEMENT avec un objet JSON valide, sans texte autour ni bloc de code, au format exact :
{"ingredients":[{"nom":"","quantite":""}],"remarque":""}
"nom" : en français, court (ex. « Blanc de poulet », « Riz basmati », « Yaourt grec »). "remarque" : une phrase courte sur ce qui était difficile à voir, ou "".`;
}
function frigoRecipePrompt(ings, type, rest) {
  const M = MEAL_TYPES[type] || MEAL_TYPES.repas, G = S.goals;
  return `Tu es un coach nutrition français spécialisé en prise de masse. L’utilisateur part de ${S.profile.startW} kg qui vise ${S.profile.goalW} kg (objectif : ${G.kcal} kcal et ${G.p} g de protéines par jour). Il cuisine simplement.

Ingrédients disponibles chez lui (quantités approximatives) :
${ings.map(i => `- ${i.nom}${i.qte ? ' : ' + i.qte : ''}`).join('\n')}

Ingrédients de base toujours disponibles : ${FRIGO_BASICS}.

Type de repas : ${M.prompt}.
Il lui reste pour la journée : ${r0(rest.kcal)} kcal, ${r0(rest.p)} g de protéines, ${r0(rest.g)} g de glucides, ${r0(rest.l)} g de lipides (objectif du jour moins ce qu'il a déjà mangé).

Propose 2 ou 3 recettes différentes, en français :
- avec UNIQUEMENT les ingrédients disponibles ci-dessus et les ingrédients de base, sans dépasser les quantités disponibles ;
- pour 1 portion : environ ${M.kcal[0]} à ${M.kcal[1]} kcal et au moins ${M.p[0]} à ${M.p[1]} g de protéines. Si ce qui lui reste aujourd'hui est nettement plus bas, vise plutôt ce reste, sans descendre sous ${M.p[0]} g de protéines si possible ;
- quantités en grammes CRUS pour 1 portion ; kcal et macros calculés avec des valeurs type table CIQUAL ;
- étapes numérotées courtes et simples, temps total réaliste.

Ses goûts, à respecter strictement :
${FRIGO_DISLIKES.map(d => '- ' + d).join(' ;\n')}.

Si les ingrédients ne permettent pas d'atteindre les protéines visées, dis-le dans "alerte_proteines" et donne dans "ajout_conseille" l'ajout le plus simple à acheter (ex. « 1 boîte de thon », « 200 g de fromage blanc »). "manquants" : pour chaque recette, les articles à acheter qui l'amélioreraient (vide si rien ne manque) ; la recette elle-même n'utilise que ce qui est disponible.

Réponds UNIQUEMENT avec un objet JSON valide, sans texte autour ni bloc de code, au format exact :
{"recettes":[{"nom":"","emoji":"🍳","temps":"20 min","ingredients":[{"nom":"","grammes":0,"texte":""}],"etapes":[""],"kcal":0,"proteines":0,"glucides":0,"lipides":0,"manquants":[{"nom":"","quantite":""}],"conseil":""}],"alerte_proteines":"","ajout_conseille":""}
Les nombres sont des nombres JSON (pas de texte, pas d'unité). "grammes" = poids pour 1 portion ; mets 0 si ça ne se pèse pas (épices, sel) et indique alors la quantité dans "texte" (ex. « 1 pincée »). "texte" peut aussi préciser (ex. « 3 œufs »). "conseil" : une phrase courte (conservation, variante) ou "".`;
}
function normalizeIngredients(j) {
  const seen = new Set();
  const ings = (Array.isArray(j?.ingredients) ? j.ingredients : []).map(i => ({ nom: String(i?.nom || i?.name || '').trim().slice(0, 60), qte: String(i?.quantite ?? i?.qte ?? i?.quantity ?? '').trim().slice(0, 40) }))
    .filter(i => i.nom && !seen.has(shopNorm(i.nom)) && seen.add(shopNorm(i.nom)));
  return { ings, remark: String(j?.remarque || '').slice(0, 300) };
}
function normalizeRecipes(j) {
  const recs = (Array.isArray(j?.recettes) ? j.recettes : []).slice(0, 3).map(r => {
    const x = { nom: String(r?.nom || 'Recette').slice(0, 80), e: String(r?.emoji || '🍽️').slice(0, 4), temps: String(r?.temps || '').slice(0, 20),
      ing: (Array.isArray(r?.ingredients) ? r.ingredients : []).map(i => ({ nom: String(i?.nom || '').slice(0, 60), grammes: r0(num(i?.grammes)), texte: String(i?.texte || '').slice(0, 40) })).filter(i => i.nom),
      etapes: (Array.isArray(r?.etapes) ? r.etapes : []).map(s => String(s).replace(/^\s*\d+[.)]\s*/, '').slice(0, 400)).filter(Boolean),
      kcal: num(r?.kcal), p: num(r?.proteines ?? r?.['protéines']), g: num(r?.glucides), l: num(r?.lipides),
      manquants: (Array.isArray(r?.manquants) ? r.manquants : []).map(m => (typeof m === 'string' ? { nom: m, quantite: '' } : { nom: String(m?.nom || ''), quantite: String(m?.quantite || '') })).filter(m => m.nom.trim()),
      conseil: String(r?.conseil || '').slice(0, 300) };
    if (!x.kcal) x.kcal = kcalOf(x.p, x.g, x.l);
    x.kcal = r0(x.kcal); x.p = r1(x.p); x.g = r1(x.g); x.l = r1(x.l);
    return x;
  }).filter(r => r.ing.length && r.etapes.length);
  if (!recs.length) throw new AIError('parse', 'L’assistant n\u2019a pas proposé de recette exploitable. Réessaie ou ajoute des ingrédients.', true);
  return { recs, alerte: String(j?.alerte_proteines || '').slice(0, 300), ajout: String(j?.ajout_conseille || '').slice(0, 120) };
}

function renderFrigo() {
  $('#frPhotos').innerHTML = frPhotos.map((p, i) => `<div class="fr-ph"><img src="${p.thumb}" alt="Photo ${i + 1}"><button class="fr-del" data-frdel="${i}" aria-label="Retirer la photo">✕</button></div>`).join('');
  $('#frAddPhoto').textContent = frPhotos.length ? `📷 Ajouter une photo (${frPhotos.length}/${FRIGO_MAX_PHOTOS})` : '📷 Prendre / choisir des photos (1 à 3)';
  $('#frAddPhoto').classList.toggle('disabled', frPhotos.length >= FRIGO_MAX_PHOTOS);
  if ($('#frExtra').value !== FR.extra && document.activeElement !== $('#frExtra')) $('#frExtra').value = FR.extra;
  $$('#frType [data-ft]').forEach(b => b.classList.toggle('active', b.dataset.ft === FR.type));
  $('#frDetect').disabled = (!frPhotos.length && !FR.extra.trim());
  // étape 1
  $('#frIngCard').hidden = !FR.ings;
  if (FR.ings) {
    $('#frIngCount').textContent = `${FR.ings.length} ingrédient${FR.ings.length > 1 ? 's' : ''}`;
    $('#frRemark').textContent = FR.remark; $('#frRemark').hidden = !FR.remark;
    $('#frIngList').innerHTML = FR.ings.length ? FR.ings.map((i, k) => `<li data-fri="${k}">
      <input class="fr-nom" data-f="nom" value="${esc(i.nom)}" aria-label="Ingrédient">
      <input class="fr-qte" data-f="qte" value="${esc(i.qte)}" placeholder="qté" aria-label="Quantité">
      <button class="del" data-frrm="${k}" aria-label="Retirer ${esc(i.nom)}">✕</button></li>`).join('') : '<li class="empty">Aucun ingrédient : ajoutes-en ci-dessous.</li>';
    $('#frRecipes').disabled = !FR.ings.length;
    $('#frRecipes').textContent = `② Proposer des recettes · ${MEAL_TYPES[FR.type].label.toLowerCase()}`;
  }
  renderFrigoResults();
}
function renderFrigoResults() {
  const R = FR.res, box = $('#frResults');
  if (!R) { box.innerHTML = ''; return; }
  const M = MEAL_TYPES[R.type] || MEAL_TYPES.repas, isToday = curDate === todayKey();
  box.innerHTML = `${R.alerte ? `<div class="fr-alert" role="alert">⚠️ ${esc(R.alerte)}${R.ajout ? `<br><b>Le plus simple :</b> ${esc(R.ajout)}` : ''}</div>` : ''}` +
    R.recs.map((r, k) => {
      const lowP = r.p < M.p[0], saved = FR.saved?.[r.nom];
      return `<div class="card fr-rec" data-frrec="${k}">
      <h2>${esc(r.e)} ${esc(r.nom)}</h2>
      <p class="hint" style="margin:0 0 6px">${r.temps ? '⏱ ' + esc(r.temps) + ' · ' : ''}1 portion · ${esc(M.label)}</p>
      <div class="macro-line"><span class="pill"><b>${fmt(r.kcal)}</b> kcal</span><span class="pill">P ${r0(r.p)} g</span><span class="pill">G ${r0(r.g)} g</span><span class="pill">L ${r0(r.l)} g</span></div>
      ${lowP ? `<div class="fr-warn">⚠️ Seulement ${r0(r.p)} g de protéines (objectif ≥ ${M.p[0]} g)${R.ajout ? ` : ajoute ${esc(R.ajout)}.` : '.'}</div>` : ''}
      <h4>Ingrédients</h4>
      <ul class="ing">${r.ing.map(i => `<li><span class="q">${i.grammes ? `${i.grammes} g` : esc(i.texte || 'au goût')}</span><span class="n">${esc(i.nom)}${i.grammes && i.texte ? `<small>${esc(i.texte)}</small>` : ''}</span></li>`).join('')}</ul>
      <h4>Étapes</h4>
      <ol class="steps">${r.etapes.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      ${r.conseil ? `<p class="r-note">${esc(r.conseil)}</p>` : ''}
      ${r.manquants.length ? `<p class="r-keep">🛒 <b>Pour l\u2019améliorer :</b> ${r.manquants.map(m => esc(m.nom + (m.quantite ? ` (${m.quantite})` : ''))).join(', ')}</p>
        <button class="btn ghost block" data-frmiss="${k}">🛒 Ajouter les manquants à la liste de courses</button>` : ''}
      <button class="btn block mt8" data-fradd="${k}">＋ Ajouter ${isToday ? 'à aujourd\u2019hui' : 'au ' + esc(parseKey(curDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }))}</button>
      <button class="btn ghost block mt8" data-frsave="${k}" ${saved ? 'disabled' : ''}>${saved ? '✓ Enregistrée dans mes recettes' : '💾 Enregistrer dans mes recettes'}</button>
    </div>`;
    }).join('') + `<button class="btn ghost block" id="frAgain">↻ Autres idées</button>`;
}
function frStatus(html) { $('#frStatus').innerHTML = html; }
function frigoDetect() {
  askAssistant(frigoDetectPrompt(FR.extra.trim(), frPhotos.length), frPhotos.length, 'ingredients', response => {
    const result = normalizeIngredients(response);
    FR.ings = result.ings;
    FR.remark = result.remark;
    FR.res = null;
    closeSheet();
    frigoSave();
    renderFrigo();
    $('#frIngCard').scrollIntoView({ block: 'start' });
  }, null, frPhotos.map(p => p.thumb));
}
function frigoRecipes() {
  frigoReadIngs();
  const ingredients = (FR.ings || []).filter(item => item.nom.trim());
  if (!ingredients.length) return toast('Ajoute au moins un ingrédient');
  const type = FR.type;
  askAssistant(frigoRecipePrompt(ingredients, type, remainingToday()), 0, 'recettes', response => {
    FR.res = { ...normalizeRecipes(response), type, at: Date.now() };
    FR.saved = {};
    closeSheet();
    frigoSave();
    renderFrigo();
    $('#frResults').scrollIntoView({ block: 'start' });
  });
}
function frigoReadIngs() {
  if (!FR.ings) return;
  $$('#frIngList li[data-fri]').forEach(li => { const k = +li.dataset.fri; if (FR.ings[k]) { FR.ings[k].nom = li.querySelector('[data-f=nom]').value.trim(); FR.ings[k].qte = li.querySelector('[data-f=qte]').value.trim(); } });
  FR.ings = FR.ings.filter(i => i.nom); frigoSave();
}
async function frigoAddPhotos(files) {
  const list = [...files].slice(0, FRIGO_MAX_PHOTOS - frPhotos.length);
  if (files.length > list.length) toast(`${FRIGO_MAX_PHOTOS} photos maximum`);
  for (const f of list) {
    try { frPhotos.push({ thumb: await resizeImage(f) }); }
    catch { toast('Image illisible'); }
  }
  renderFrigo();
}
function myRecipeFrom(r, type) {
  return { id: 'm-' + uid(), mine: true, cat: 'mine', type, name: r.nom, e: r.e, time: r.temps || '—', kcal: r.kcal, p: r.p, g: r.g, l: r.l,
    ing: r.ing.map(i => (i.grammes ? [i.grammes, 'g', i.nom, i.texte || undefined] : [null, i.texte || 'au goût', i.nom])),
    steps: r.etapes, note: r.conseil || '', missing: r.manquants, created: todayKey() };
}
function bindFrigo() {
  $('#frInput').onchange = e => { if (e.target.files.length) frigoAddPhotos(e.target.files); e.target.value = ''; };
  $('#frAddPhoto').addEventListener('click', e => { if (frPhotos.length >= FRIGO_MAX_PHOTOS) { e.preventDefault(); toast(`${FRIGO_MAX_PHOTOS} photos maximum : retires-en une`); } });
  $('#frPhotos').addEventListener('click', e => { const b = e.target.closest('[data-frdel]'); if (b) { frPhotos.splice(+b.dataset.frdel, 1); renderFrigo(); } });
  $('#frExtra').addEventListener('input', e => { FR.extra = e.target.value; frigoSave(); $('#frDetect').disabled = (!frPhotos.length && !FR.extra.trim()); });
  $('#frType').addEventListener('click', e => { const b = e.target.closest('[data-ft]'); if (b) { FR.type = b.dataset.ft; frigoSave(); renderFrigo(); } });
  $('#frGoKey').onclick = goAISettings;
  $('#frDetect').onclick = frigoDetect;
  $('#frRecipes').onclick = frigoRecipes;
  $('#frIngList').addEventListener('change', frigoReadIngs);
  $('#frIngList').addEventListener('click', e => { const b = e.target.closest('[data-frrm]'); if (b) { frigoReadIngs(); FR.ings.splice(+b.dataset.frrm, 1); frigoSave(); renderFrigo(); } });
  $('#frIngAdd').onsubmit = e => {
    e.preventDefault(); frigoReadIngs();
    const nom = $('#frIngName').value.trim(); if (!nom) return;
    (FR.ings ||= []).push({ nom, qte: $('#frIngQty').value.trim() }); $('#frIngName').value = ''; $('#frIngQty').value = '';
    frigoSave(); renderFrigo(); $('#frIngName').focus();
  };
  $('#frReset').onclick = () => { if (!confirm('Tout recommencer (photos, ingrédients et recettes) ?')) return; frPhotos = []; FR = { type: FR.type, extra: '', ings: null, remark: '', res: null, saved: {} }; frigoSave(); frStatus(''); renderFrigo(); window.scrollTo(0, 0); };
  $('#frResults').addEventListener('click', e => {
    if (e.target.closest('#frAgain')) return frigoRecipes();
    const R = FR.res; if (!R) return;
    const add = e.target.closest('[data-fradd]'), sv = e.target.closest('[data-frsave]'), ms = e.target.closest('[data-frmiss]');
    if (add) { const r = R.recs[+add.dataset.fradd]; addEntry({ name: r.nom, kcal: r.kcal, p: r.p, g: r.g, l: r.l }, '1 portion · 🧊 Frigo'); }
    if (sv) {
      const r = R.recs[+sv.dataset.frsave];
      (S.myRecipes ||= []).push(myRecipeFrom(r, R.type)); save(); renderRecipes();
      (FR.saved ||= {})[r.nom] = true; frigoSave(); renderFrigoResults(); toast('💾 Enregistrée dans Recettes → Mes recettes');
    }
    if (ms) {
      const r = R.recs[+ms.dataset.frmiss]; let n = 0;
      for (const m of r.manquants) { const it = shopUpsert(m.nom.trim(), null, null); if (m.quantite && !it.qty) it.qty = m.quantite; n++; }
      shopSave(); renderShop(); ms.disabled = true; ms.textContent = `✓ ${n} article${n > 1 ? 's' : ''} ajouté${n > 1 ? 's' : ''} à la liste`;
      toast(`🛒 ${n} article${n > 1 ? 's' : ''} ajouté${n > 1 ? 's' : ''} à ta liste de courses`);
    }
  });
}

/* ---------- Bibliothèque d'exercices ----------
 * Photos (début / fin du mouvement) et muscles : free-exercise-db (yuhonas, Unlicense / domaine public),
 * https://github.com/yuhonas/free-exercise-db – images copiées dans exercises/<id>/0.jpg et 1.jpg.
 * Technique : traduite et résumée en français. */
const MUSCLES_FR = { chest: 'pectoraux', shoulders: 'épaules', triceps: 'triceps', biceps: 'biceps', lats: 'grand dorsal', 'middle back': 'milieu du dos',
  'lower back': 'lombaires', quadriceps: 'quadriceps', hamstrings: 'ischio-jambiers', glutes: 'fessiers', calves: 'mollets', abdominals: 'abdos',
  forearms: 'avant-bras', traps: 'trapèzes' };
const EX_GROUPS = ['Pectoraux', 'Dos', 'Jambes', 'Épaules', 'Bras', 'Abdos'];
const EXERCISES = [
  { id: 'Dumbbell_Bench_Press', name: 'Développé couché haltères', grp: 'Pectoraux', prim: ['chest'], sec: ['shoulders', 'triceps'],
    tech: ['Allongé sur le banc, pieds bien à plat, haltères posés sur les cuisses puis amenés au-dessus de la poitrine, paumes vers les pieds.',
      'Serre les omoplates et garde un léger creux dans le bas du dos.',
      'Descends lentement les haltères sur les côtés de la poitrine, coudes à environ 45° du corps.',
      'Pousse vers le haut en soufflant jusqu\u2019à tendre les bras, sans cogner les haltères.'] },
  { id: 'Barbell_Bench_Press_-_Medium_Grip', name: 'Développé couché barre', grp: 'Pectoraux', prim: ['chest'], sec: ['shoulders', 'triceps'],
    tech: ['Allongé, yeux sous la barre, mains un peu plus larges que les épaules.', 'Décroche la barre bras tendus, au-dessus de la poitrine, omoplates serrées.',
      'Descends en inspirant jusqu\u2019à toucher le milieu de la poitrine.', 'Pousse en soufflant jusqu\u2019à bras tendus. Avec une charge lourde, fais-toi parer.'] },
  { id: 'Close-Grip_Barbell_Bench_Press', name: 'Développé couché prise serrée', grp: 'Bras', prim: ['triceps'], sec: ['chest', 'shoulders'],
    tech: ['Comme le développé couché, mais mains écartées de la largeur des épaules.', 'Garde les coudes près du corps pendant toute la descente.',
      'Descends la barre vers le bas de la poitrine.', 'Remonte en poussant avec les triceps jusqu\u2019à bras tendus.'] },
  { id: 'Incline_Dumbbell_Press', name: 'Développé incliné haltères', grp: 'Pectoraux', prim: ['chest'], sec: ['shoulders', 'triceps'],
    tech: ['Banc incliné à 30-45°, haltères au-dessus du haut de la poitrine, paumes vers l\u2019avant.', 'Descends lentement jusqu\u2019à sentir l\u2019étirement des pectoraux.',
      'Pousse en soufflant et rapproche les haltères en haut, sans les cogner.'] },
  { id: 'Bent_Over_Barbell_Row', name: 'Rowing barre buste penché', grp: 'Dos', prim: ['middle back'], sec: ['biceps', 'lats', 'shoulders'],
    tech: ['Barre en main, paumes vers toi, genoux légèrement fléchis.', 'Penche le buste vers l\u2019avant presque à l\u2019horizontale, dos bien droit, regard devant.',
      'Tire la barre vers le bas du ventre en serrant les omoplates, coudes près du corps.', 'Marque une pause en haut, puis redescends lentement bras tendus.'] },
  { id: 'One-Arm_Dumbbell_Row', name: 'Rowing haltère un bras', grp: 'Dos', prim: ['middle back'], sec: ['biceps', 'lats', 'shoulders'],
    tech: ['Main et genou du même côté sur le banc, dos plat parallèle au sol.', 'Haltère dans l\u2019autre main, bras tendu vers le sol.',
      'Tire l\u2019haltère vers la hanche en gardant le coude près du corps.', 'Serre le dos en haut, puis redescends lentement. Fais toutes les reps d\u2019un côté, puis change.'] },
  { id: 'Pullups', name: 'Tractions prise large', grp: 'Dos', prim: ['lats'], sec: ['biceps', 'middle back'],
    tech: ['Mains en pronation (paumes vers l\u2019avant), plus larges que les épaules.', 'Bras tendus, sors la poitrine et penche-toi légèrement en arrière.',
      'Tire en ramenant les coudes vers le bas et l\u2019arrière jusqu\u2019à ce que la barre arrive au haut de la poitrine.', 'Pause d\u2019une seconde, puis redescends lentement jusqu\u2019à bras tendus.'] },
  { id: 'V-Bar_Pullup', name: 'Tractions prise neutre', grp: 'Dos', prim: ['lats'], sec: ['biceps', 'middle back', 'shoulders'],
    tech: ['Paumes face à face, sur des poignées parallèles ou une poignée en V posée sur la barre.', 'Suspends-toi, sors la poitrine et penche-toi légèrement en arrière.',
      'Tire avec le dos jusqu\u2019à ce que la poitrine arrive presque aux poignées.', 'Redescends lentement jusqu\u2019à bras tendus.'] },
  { id: 'Dips_-_Chest_Version', name: 'Dips buste penché', grp: 'Pectoraux', prim: ['chest'], sec: ['shoulders', 'triceps'],
    tech: ['Aux barres parallèles, monte en appui, bras tendus.', 'Descends lentement en penchant le buste d\u2019environ 30° vers l\u2019avant, coudes légèrement écartés.',
      'Arrête-toi quand tu sens l\u2019étirement des pectoraux (épaules à hauteur des coudes environ).', 'Remonte en poussant et serre les pectoraux en haut.'] },
  { id: 'Barbell_Deadlift', name: 'Soulevé de terre', grp: 'Dos', prim: ['lower back'], sec: ['glutes', 'hamstrings', 'quadriceps', 'middle back', 'lats', 'traps', 'forearms', 'calves'],
    tech: ['Pieds largeur de hanches, barre au-dessus du milieu des pieds, tibias presque contre la barre.', 'Fléchis les genoux, attrape la barre juste à l\u2019extérieur des jambes, dos plat, poitrine sortie.',
      'Pousse dans le sol avec les jambes et monte en gardant la barre collée aux jambes jusqu\u2019à être droit.', 'Redescends en contrôle en poussant les fesses en arrière. Ne jamais arrondir le dos.'] },
  { id: 'Romanian_Deadlift', name: 'Soulevé de terre roumain', grp: 'Jambes', prim: ['hamstrings'], sec: ['glutes', 'lower back', 'calves'],
    tech: ['Debout, barre en main, genoux légèrement fléchis et bloqués dans cette position.', 'Pousse les fesses en arrière et descends la barre le long des cuisses, dos bien droit.',
      'Descends jusqu\u2019à sentir l\u2019étirement derrière les cuisses (sous les genoux environ).', 'Remonte en poussant les hanches vers l\u2019avant et en serrant les fessiers.'] },
  { id: 'Barbell_Squat', name: 'Squat barre', grp: 'Jambes', prim: ['quadriceps'], sec: ['glutes', 'hamstrings', 'lower back', 'calves'],
    tech: ['Dans un rack, barre sur le haut du dos (pas sur la nuque), pieds largeur d\u2019épaules, pointes légèrement ouvertes.', 'Garde le dos droit et la tête haute.',
      'Descends en fléchissant genoux et hanches jusqu\u2019à ce que les cuisses soient au moins parallèles au sol, genoux dans l\u2019axe des pieds.', 'Remonte en poussant dans les talons.'] },
  { id: 'Split_Squat_with_Dumbbells', name: 'Squat bulgare', grp: 'Jambes', prim: ['quadriceps'], sec: ['glutes', 'hamstrings'],
    tech: ['Pied arrière posé sur un banc, pied avant un grand pas devant, un haltère dans chaque main.', 'Descends en fléchissant le genou avant, buste droit, genou avant dans l\u2019axe du pied.',
      'Descends jusqu\u2019à ce que la cuisse avant soit parallèle au sol.', 'Remonte en poussant dans le talon avant. Fais toutes les reps d\u2019une jambe, puis change.'] },
  { id: 'Goblet_Squat', name: 'Goblet squat', grp: 'Jambes', prim: ['quadriceps'], sec: ['glutes', 'hamstrings', 'calves', 'shoulders'],
    tech: ['Tiens un haltère verticalement contre la poitrine, mains sous la tête de l\u2019haltère.', 'Pieds un peu plus larges que les épaules, pointes légèrement ouvertes.',
      'Descends en poussant les genoux vers l\u2019extérieur, coudes entre les genoux, dos droit.', 'Remonte en poussant dans les talons.'] },
  { id: 'Barbell_Hip_Thrust', name: 'Hip thrust barre', grp: 'Jambes', prim: ['glutes'], sec: ['hamstrings', 'calves'],
    tech: ['Haut du dos appuyé contre un banc, barre sur les hanches (mets une mousse pour le confort).', 'Pieds à plat, largeur des hanches, genoux fléchis.',
      'Pousse dans les talons pour monter les hanches jusqu\u2019à ce que le corps soit aligné des épaules aux genoux.', 'Serre fort les fessiers une seconde en haut, puis redescends lentement.'] },
  { id: 'Standing_Military_Press', name: 'Développé militaire barre', grp: 'Épaules', prim: ['shoulders'], sec: ['triceps'],
    tech: ['Debout, barre sur le haut de la poitrine, mains un peu plus larges que les épaules.', 'Gaine les abdos et serre les fessiers pour ne pas cambrer.',
      'Pousse la barre au-dessus de la tête jusqu\u2019à bras tendus, en reculant un peu la tête au passage.', 'Redescends lentement jusqu\u2019aux clavicules.'] },
  { id: 'Dumbbell_Shoulder_Press', name: 'Développé épaules haltères assis', grp: 'Épaules', prim: ['shoulders'], sec: ['triceps'],
    tech: ['Assis sur un banc avec dossier, haltères à hauteur des épaules, paumes vers l\u2019avant.', 'Pousse les haltères vers le haut en soufflant jusqu\u2019à ce qu\u2019ils se rejoignent presque.',
      'Redescends lentement à hauteur des épaules.'] },
  { id: 'Lying_Triceps_Press', name: 'Barre au front', grp: 'Bras', prim: ['triceps'], sec: [],
    tech: ['Allongé sur un banc, barre (EZ de préférence) tenue bras tendus au-dessus de la poitrine, prise moyenne.', 'Coudes serrés et fixes : seuls les avant-bras bougent.',
      'Descends lentement la barre vers le front en fléchissant les coudes.', 'Remonte en contractant les triceps.'] },
  { id: 'Dumbbell_Bicep_Curl', name: 'Curl haltères', grp: 'Bras', prim: ['biceps'], sec: ['forearms'],
    tech: ['Debout, un haltère dans chaque main, bras le long du corps, paumes vers l\u2019avant.', 'Coudes collés au corps, monte les haltères en contractant les biceps.',
      'Serre une seconde en haut, puis redescends lentement. Ne te balance pas.'] },
  { id: 'Hammer_Curls', name: 'Curl marteau', grp: 'Bras', prim: ['biceps'], sec: ['forearms'],
    tech: ['Debout, haltères le long du corps, paumes face à face (prise marteau).', 'Coudes fixes, monte les haltères vers les épaules sans tourner les poignets.',
      'Redescends lentement.'] },
  { id: 'Side_Lateral_Raise', name: 'Élévations latérales', grp: 'Épaules', prim: ['shoulders'], sec: [],
    tech: ['Debout, haltères le long du corps, buste très légèrement penché vers l\u2019avant.', 'Coudes légèrement fléchis, monte les bras sur les côtés jusqu\u2019à hauteur des épaules.',
      'Pause en haut, puis redescends lentement. Prends léger : ce sont les épaules qui travaillent, pas l\u2019élan.'] },
  { id: 'Hanging_Leg_Raise', name: 'Relevé de jambes suspendu', grp: 'Abdos', prim: ['abdominals'], sec: [],
    tech: ['Suspendu à une barre, bras tendus, jambes droites.', 'Monte les jambes en enroulant le bassin jusqu\u2019à former un angle de 90° avec le buste.',
      'Tiens une seconde, puis redescends lentement sans te balancer. Plus facile : genoux pliés.'] },
  { id: 'Plank', name: 'Gainage (planche)', grp: 'Abdos', prim: ['abdominals'], sec: [],
    tech: ['Appui sur les avant-bras et la pointe des pieds, coudes sous les épaules.', 'Corps bien droit de la tête aux talons : ni fesses en l\u2019air, ni dos creusé.',
      'Serre les abdos et les fessiers et respire normalement. Tiens le plus longtemps possible.'] }
];
function photoEquipment(id) {
  if (id === 'Split_Squat_with_Dumbbells' || id === 'Dumbbell_Bench_Press' || id === 'One-Arm_Dumbbell_Row') return 'Banc et haltères';
  if (/V-Bar/.test(id)) return 'Poignées parallèles';
  if (/Pullup|Hanging/.test(id)) return 'Barre de traction';
  if (/Dips/.test(id)) return 'Barres parallèles';
  if (/Incline/.test(id)) return 'Banc inclinable et haltères';
  if (/Dumbbell|Hammer|Lateral|Goblet/.test(id)) return 'Haltères';
  return id === 'Plank' ? 'Sans matériel' : 'Barre';
}
for (const item of EXERCISES) item.gear = photoEquipment(item.id);
// Les fiches sans photos ont leur propre mode de lecture et fonctionnent hors ligne.
const photoFolders = {
  DB_Reverse_Lunge: 'Dumbbell_Rear_Lunge',
  DB_Press: 'Standing_Dumbbell_Press',
  Pullup_Pronated: 'Pullups',
  Pullup_Chin: 'Chin-Up',
  DB_Split: 'Dumbbell_Lunges',
  DB_Row: 'Bent_Over_Two-Dumbbell_Row',
  Pushup: 'Pushups',
  Curl_Alternating: 'Dumbbell_Alternate_Bicep_Curl',
  Curl_Incline: 'Incline_Dumbbell_Curl',
  Curl_Concentration: 'Concentration_Curls',
  Curl_Reverse: 'Standing_Dumbbell_Reverse_Curl',
  Curl_Zottman: 'Zottman_Curl',
  Curl_Cable: 'Standing_Biceps_Cable_Curl',
  DB_Shrug: 'Dumbbell_Shrug',
  DB_Wrist: 'Seated_Dumbbell_Palms-Up_Wrist_Curl',
  Squat_Free: 'Bodyweight_Squat',
  Bridge: 'Butt_Lift_Bridge',
  Abs_Crunch: 'Crunches',
  Pushup_Close: 'Push-Ups_-_Close_Triceps_Position',
  Pulldown: 'Wide-Grip_Lat_Pulldown',
  Cable_Row: 'Seated_Cable_Rows',
  Press_Legs: 'Leg_Press',
  Press_Chest: 'Machine_Bench_Press',
  Tri_Cable: 'Triceps_Pushdown'
};
for (const [id, name, grp, muscle, gear, tech] of [
  ["Band_Bayesian", "Curl Bayesian à l’élastique", "Bras", "biceps", "Élastique", ["Vérifie la bande et sa notice. Il faut un ancrage bas fixe prévu pour cet usage. Sans cet ancrage, choisis le curl haltères.", "Dos à l’ancrage, tiens la bande dans une main, paume vers l’avant. Garde le coude légèrement derrière le buste, sans forcer l’épaule.", "Fléchis le coude sans avancer le bras. Reviens lentement puis change de côté."]],
  ["Curl_Alternating", "Curl alterné haltères", "Bras", "biceps", "Haltères", ["Debout, tiens un haltère dans chaque main, coudes près du buste.", "Monte un côté en tournant la paume vers toi. Redescends avant de changer de bras."]],
  ["Curl_Incline", "Curl incliné haltères", "Bras", "biceps", "Banc inclinable et haltères", ["Si ton banc est réglable, incline et verrouille le dossier. Garde le dos en appui, bras relâchés de chaque côté.", "Fléchis les coudes sans avancer les épaules. Redescends en contrôle."]],
  ["Curl_Concentration", "Curl concentration", "Bras", "biceps", "Banc et haltère", ["Assis, pieds écartés, cale le haut du bras contre l’intérieur de la cuisse.", "Ramène l’haltère vers l’épaule sans bouger le coude puis redescends doucement."]],
  ["Curl_Reverse", "Curl inversé haltères", "Bras", "biceps", "Haltères", ["Tiens les haltères paumes vers le bas, poignets droits, charge légère.", "Plie les coudes en gardant les bras fixes. Descends lentement."]],
  ["Curl_Zottman", "Curl Zottman", "Bras", "biceps", "Haltères", ["Monte les haltères paumes vers le haut, coudes près du corps.", "En haut, tourne progressivement les paumes vers le bas, puis redescends lentement et reprends la prise initiale."]],
  ["Curl_Band", "Curl debout à l’élastique", "Bras", "biceps", "Élastique", ["Si la notice le permet, place le milieu de la bande intacte sous tes deux pieds et tiens les extrémités fermement.", "Garde les coudes près du corps et fléchis-les sans élan. Accompagne le retour."]],
  ["DB_Reverse_Lunge", "Fentes arrière haltères", "Jambes", "quadriceps", "Haltères", ["Debout, pieds écartés à largeur du bassin, fais un pas vers l’arrière. Apprends le mouvement sans poids.", "Fléchis les deux genoux en gardant le pied avant à plat. Pousse sur ce pied pour revenir puis alterne."]],
  ["DB_Split", "Fentes statiques haltères", "Jambes", "quadriceps", "Haltères", ["Place un pied devant l’autre, avec assez de largeur pour garder l’équilibre.", "Fléchis les deux jambes puis remonte sans déplacer les pieds. Change de jambe."]],
  ["DB_Press", "Développé épaules debout haltères", "Épaules", "shoulders", "Haltères", ["Debout, pieds stables et abdos engagés, place les haltères au niveau des épaules.", "Pousse vers le haut sans creuser le dos, puis redescends avec contrôle."]],
  ["DB_Row", "Rowing deux haltères", "Dos", "middle back", "Haltères", ["Genoux souples, pousse les hanches en arrière et penche le buste, dos stable.", "Tire les coudes vers les hanches puis redescends les haltères sans élan."]],
  ["Pullup_Pronated", "Tractions pronation", "Dos", "lats", "Barre de traction", ["Vérifie que la barre est fixe. Prends-la à largeur d’épaules, paumes vers l’avant.", "Tire les coudes vers le bas sans te balancer. Redescends lentement. Tu peux t’aider des pieds sur un support fixe et stable."]],
  ["Pullup_Chin", "Tractions supination", "Dos", "lats", "Barre de traction", ["Sur une barre fixe, place tes mains à largeur d’épaules, paumes vers toi.", "Monte sans élan, puis redescends en contrôle. Utilise un appui stable sous les pieds si nécessaire."]],
  ["Dips_Supported", "Dips avec appui des pieds", "Pectoraux", "chest", "Barres parallèles", ["Utilise deux barres stables assez basses pour garder les pieds au sol.", "Fléchis les coudes dans une amplitude confortable, puis pousse en t’aidant des jambes."]],
  ["DB_Romanian", "Soulevé roumain haltères", "Jambes", "hamstrings", "Haltères", ["Debout, garde les haltères près des cuisses et les genoux légèrement fléchis.", "Recule les hanches en gardant le dos stable. Remonte en poussant les hanches vers l’avant."]],
  ["DB_Shrug", "Haussements d’épaules", "Dos", "traps", "Haltères", ["Tiens les haltères le long du corps, bras tendus.", "Monte puis abaisse les épaules sans les enrouler."]],
  ["DB_Wrist", "Flexion des poignets", "Bras", "forearms", "Haltères", ["Assis, pose les avant-bras sur les cuisses, paumes en haut et poignets libres.", "Avec une charge légère, fléchis les poignets puis reviens lentement."]],
  ["Pushup", "Pompes", "Pectoraux", "chest", "Sans matériel", ["Mains sous les épaules ou un peu plus larges, corps aligné.", "Plie les coudes pour descendre la poitrine puis repousse le sol."]],
  ["Pushup_Close", "Pompes serrées", "Bras", "triceps", "Sans matériel", ["Place les mains sous les épaules et garde le corps aligné.", "Descends en gardant les coudes près du buste puis repousse le sol."]],
  ["Squat_Free", "Squat libre", "Jambes", "quadriceps", "Sans matériel", ["Pieds stables, plie les hanches et les genoux en gardant les talons au sol.", "Remonte sans laisser les genoux rentrer."]],
  ["Bridge", "Pont fessier", "Jambes", "glutes", "Sans matériel", ["Sur le dos, genoux pliés et pieds au sol, pousse sur tes talons.", "Monte le bassin jusqu’à aligner cuisses et tronc, sans cambrer, puis redescends."]],
  ["Calf", "Mollets debout", "Jambes", "calves", "Sans matériel", ["Prends un appui fixe pour garder l’équilibre.", "Monte sur la pointe des pieds puis redescends lentement."]],
  ["Abs_Crunch", "Crunch", "Abdos", "abdominals", "Sans matériel", ["Sur le dos, jambes pliées et pieds au sol, croise les bras sur la poitrine.", "Expire et décolle légèrement les épaules sans tirer sur la nuque."]],
  ["Abs_Bug", "Dead bug", "Abdos", "abdominals", "Sans matériel", ["Sur le dos, bras en l’air et genoux à 90°, garde le bassin stable.", "Tends lentement un bras et la jambe opposée sans creuser le dos. Alterne."]],
  ["Superman", "Superman", "Dos", "lower back", "Sans matériel", ["À plat ventre, garde la tête dans l’axe du dos.", "Soulève légèrement un bras et la jambe opposée puis repose et alterne."]],
  ["Pike", "Pompes en V", "Épaules", "shoulders", "Sans matériel", ["Mains et pieds au sol, monte les hanches pour former un V inversé.", "Plie les coudes sans poser la tête au sol puis repousse lentement."]],
  ["Hamstring", "Flexion des ischios au sol", "Jambes", "hamstrings", "Sans matériel", ["Allongé sur le ventre, garde le bassin au sol.", "Ramène les talons vers les fesses puis reviens doucement."]],
  ["Pulldown", "Tirage vertical poulie", "Dos", "lats", "Machine", ["Assis, cuisses calées, tire la barre vers le haut de la poitrine.", "Laisse les bras remonter sans lâcher la tension."]],
  ["Cable_Row", "Rowing poulie", "Dos", "middle back", "Machine", ["Assis, buste stable, tire la poignée vers le ventre.", "Accompagne son retour sans arrondir le dos."]],
  ["Press_Legs", "Presse à cuisses", "Jambes", "quadriceps", "Machine", ["Règle le siège et les sécurités, garde le bassin contre le dossier.", "Fléchis les jambes puis pousse sans verrouiller les genoux."]],
  ["Leg_Curl", "Leg curl", "Jambes", "hamstrings", "Machine", ["Aligne les genoux avec l’axe de la machine.", "Plie les genoux puis contrôle le retour."]],
  ["Press_Chest", "Presse pectorale", "Pectoraux", "chest", "Machine", ["Règle les poignées à hauteur de poitrine.", "Pousse devant toi puis ramène lentement les coudes."]],
  ["Tri_Cable", "Extension triceps poulie", "Bras", "triceps", "Machine", ["Face à la poulie haute, garde les coudes au corps.", "Pousse vers le bas puis laisse remonter les avant-bras."]],
  ["Curl_Cable", "Curl poulie", "Bras", "biceps", "Machine", ["Face à la poulie basse, prends la poignée paumes vers le haut.", "Plie les coudes sans balancer le buste puis redescends."]]
]) EXERCISES.push({id, name, grp, prim: [muscle], sec: [], gear, tech, textOnly: !photoFolders[id]});
const exById = id => EXERCISES.find(e => e.id === id);
const exByName = name => EXERCISES.find(e => e.name === name);
const exImg = (e, i) => `exercises/${photoFolders[e.id] || e.id}/${i}.jpg`;
const musclesFr = l => l.map(m => MUSCLES_FR[m] || m);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function exMuscleLine(e) {
  return `🎯 <b>${esc(cap(musclesFr(e.prim).join(', ')))}</b>${e.sec.length ? ` <span class="muted">· aussi ${esc(musclesFr(e.sec).join(', '))}</span>` : ''}`;
}
function exInProgram(e) {
  return window.FullBody?.schedule().items.some(item => item.name === e.name) ? ['Full body'] : [];
}
function openExercise(id, img = 0) {
  const e = exById(id); if (!e) return;
  const prog = exInProgram(e);
  if (e.textOnly) {
    openSheet(`<h3>${esc(e.name)}</h3><p class="hint">${esc(e.gear)} · ${prog.length ? 'Dans ton programme' : 'Fiche facultative'}</p>
      <p class="ex-mus">${exMuscleLine(e)}</p><h4>Technique</h4>
      <ol class="steps">${e.tech.map(line => `<li>${esc(line)}</li>`).join('')}</ol>
      <button class="btn ghost block r-close" data-close>Fermer</button>`);
    return;
  }
  openSheet(`<h3>${esc(e.name)}</h3>
    <p class="hint">${esc(e.grp)}${prog.length ? ` · dans ta séance ${prog.join(' et ')}` : ''}</p>
    <div class="exv-seg seg" id="exvSeg"><button data-exi="0" class="${img === 0 ? 'active' : ''}">Début</button><button data-exi="1" class="${img === 1 ? 'active' : ''}">Fin</button></div>
    <img class="exv-img" id="exvImg" src="${exImg(e, img)}" alt="${esc(e.name)} – ${img ? 'fin' : 'début'} du mouvement">
    <button class="btn ghost block" id="exPlay">Alterner les deux positions</button>
    <p class="ex-mus">${exMuscleLine(e)}</p>
    <h4>Technique</h4>
    <ol class="steps">${e.tech.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <p class="hint">Photos : free-exercise-db (domaine public). Touche la photo pour voir l\u2019autre position.</p>
    <button class="btn ghost block r-close" data-close>Fermer</button>`);
  let cur = img;
  const set = i => { cur = i; $('#exvImg').src = exImg(e, i); $('#exvImg').alt = `${e.name} – ${i ? 'fin' : 'début'} du mouvement`; $$('#exvSeg button').forEach(b => b.classList.toggle('active', +b.dataset.exi === i)); };
  const play = $('#exPlay');
  let timer;
  const stop = () => {
    clearInterval(timer);
    timer = null;
    play.textContent = 'Alterner les deux positions';
  };
  play.onclick = () => {
    if (timer) return stop();
    play.textContent = 'Pause';
    timer = setInterval(() => play.isConnected ? set(1 - cur) : stop(), 1200);
  };
  $('#exvSeg').onclick = ev => { const button = ev.target.closest('[data-exi]'); if (button) { stop(); set(+button.dataset.exi); } };
  $('#exvImg').onclick = () => { stop(); set(1 - cur); };
}
let exLibGroup = 'all';
const searchExercise = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/bayas[ai]n|bayesan|bayasian|bayesien/g,'bayesian');
function filterExercises(group, query) {
  const words = searchExercise(query).trim().split(/\s+/);
  return EXERCISES.filter(e => {
    const gear = searchExercise(e.gear);
    const matches = group === 'all' || e.grp === group ||
      (group === 'home' && !['Barre','Machine','Poignées parallèles','Banc inclinable et haltères'].includes(e.gear)) ||
      (group === 'curl' && e.prim.includes('biceps') && e.name.startsWith('Curl')) ||
      (group === 'db' && gear.includes('haltere')) || (group === 'band' && gear.includes('elastique'));
    const haystack = searchExercise([e.name,e.gear,e.grp,...musclesFr(e.prim)].join(' '));
    return matches && words.every(word => haystack.includes(word));
  });
}
function renderExLib() {
  $$('#exLibChips .chip').forEach(c => {
    c.classList.toggle('active', c.dataset.g === exLibGroup);
    c.setAttribute('aria-pressed', String(c.dataset.g === exLibGroup));
  });
  const list = filterExercises(exLibGroup, $('#exerciseQuery').value || '');
  const current = new Set(window.FullBody?.schedule().items.map(item => item.name));
  $('#exerciseCount').textContent = list.length ? list.length + (list.length === 1 ? ' fiche' : ' fiches') : 'Aucun résultat. Essaie le filtre Tous ou une autre recherche.';
  $('#exLib').innerHTML = list.map(e => {
    const icon = e.textOnly ? '<span class="ex-thumb ex-guide" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg></span>' :
      `<img class="ex-thumb" src="${exImg(e, 0)}" alt="" loading="lazy">`;
    return `<li><button type="button" data-exo="${e.id}">${icon}
      <span class="e-main"><span class="e-name">${esc(e.name)}</span><span class="e-sub">${esc(cap(musclesFr(e.prim).join(', ')))} · ${esc(e.gear)}</span></span>
      ${current.has(e.name) ? '<span class="badge">Cycle</span>' : ''}<span aria-hidden="true">›</span></button></li>`;
  }).join('');
}

/* ---------- Entraînement ---------- */
function lastWorkout() { return S.workouts.slice().sort((a, b) => (a.date + a.t).localeCompare(b.date + b.t)).pop(); }
function suggestedType() {
  const previous = S.workouts.filter(item => ['A', 'B'].includes(item.type)).sort(byWDate).at(-1);
  return previous?.type === 'A' ? 'B' : 'A';
}
function newDraft(type) {
  return { type, ex: WORKOUTS[type].map(e => ({ name: e.name, sets: Array.from({ length: e.sets }, () => ({ w: '', r: '', ok: false })) })) };
}
function lastPerf(name) {
  const ws = S.workouts.slice().sort((a, b) => (b.date + b.t).localeCompare(a.date + a.t));
  for (const w of ws) {
    const ex = w.ex.find(e => e.name === name);
    if (ex && ex.sets.some(s => s.r)) return { date: w.date, sets: ex.sets.filter(s => s.r) };
  }
  return null;
}

/* ---------- ⏱ Durée estimée (échauffement + séance, repos compris) ----------
 * Hypothèses prudentes : 60 s par série (120 s pour un exercice unilatéral « / jambe »),
 * repos du minuteur après chaque série sauf la toute dernière, 90 s pour passer d'un exercice à l'autre. */
const EST = { set: 60, uniSet: 120, change: 90 };
function warmupSeconds() { return 300 + 2 * EST.set + 60 + 90 + EST.change; } // 5 min général + 2 séries d'approche + pauses
function sessionSeconds(type, draft, onlyLeft) {
  const ex = draft && draft.type === type ? draft.ex : WORKOUTS[type].map(e => ({ name: e.name, sets: Array.from({ length: e.sets }, () => ({ ok: false })) }));
  const def = WORKOUTS[type] || [];
  let t = 0, last = -1;
  ex.forEach((e, i) => e.sets.forEach(() => { last = i; }));
  ex.forEach((e, i) => {
    const uni = /jambe/.test((def[i] || {}).target || '');
    const sets = onlyLeft ? e.sets.filter(s => !s.ok) : e.sets;
    if (!sets.length) return;
    t += sets.length * (uni ? EST.uniSet : EST.set) + sets.length * restFor(e.name) + EST.change;
    if (i === last) t -= restFor(e.name);
  });
  return Math.max(0, t);
}
const hmin = s => { const m = Math.round(s / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
const setTxt = s => s.assisted ? s.r + ' reps assistées' : (s.w ? `${String(s.w).replace('.', ',')} kg×${s.r}` : `${s.r} reps`);
/* ---------- 🔥 Semaine, séance active, carte coach, amis ---------- */
const WD_LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const ATTRS = ['PEC', 'DOS', 'JAM', 'EPA', 'BRAS', 'REG'];
const ATTR_LABEL = { PEC: 'Pecs', DOS: 'Dos', JAM: 'Jambes', EPA: 'Épaules', BRAS: 'Bras', REG: 'Régularité' };
const CARD_RANKS = [
  { min: 90, name: 'Légende' }, { min: 80, name: 'Titan' }, { min: 70, name: 'Champion' },
  { min: 60, name: 'Guerrier' }, { min: 50, name: 'Combattant' }, { min: 0, name: 'Recrue' }
];
/* 1RM / poids de corps : débutant → élite. Haltères = 2 × charge d'une main. Dips / tractions = poids du corps + additionnel. */
const CARD_EX = {
  'Développé couché haltères': { attr: 'PEC', mode: 'db', beg: 0.50, elite: 1.80 },
  'Dips buste penché':         { attr: 'PEC', mode: 'bw', beg: 0.85, elite: 2.00 },
  'Rowing barre buste penché': { attr: 'DOS', mode: 'bar', beg: 0.50, elite: 1.80 },
  'Tractions prise large':     { attr: 'DOS', mode: 'bw', beg: 0.85, elite: 2.00 },
  'Soulevé de terre':          { attr: 'JAM', mode: 'bar', beg: 1.00, elite: 2.75 },
  'Squat bulgare':             { attr: 'JAM', mode: 'db', beg: 0.40, elite: 1.60 },
  'Hip thrust barre':          { attr: 'JAM', mode: 'bar', beg: 0.80, elite: 2.75 },
  'Développé militaire barre': { attr: 'EPA', mode: 'bar', beg: 0.40, elite: 1.40 },
  'Curl haltères':             { attr: 'BRAS', mode: 'db', beg: 0.20, elite: 0.85 },
  'Barre au front':            { attr: 'BRAS', mode: 'bar', beg: 0.20, elite: 0.80 }
};
const EX_BODY = {
  'Développé couché haltères': ['chest', 'shoulders', 'triceps'],
  'Rowing barre buste penché': ['lats', 'traps', 'biceps', 'lowerback'],
  'Squat bulgare': ['quads', 'glutes', 'hammies'],
  'Développé militaire barre': ['shoulders', 'triceps'],
  'Curl haltères': ['biceps'],
  'Soulevé de terre': ['hammies', 'glutes', 'lowerback', 'traps', 'lats'],
  'Dips buste penché': ['chest', 'triceps', 'shoulders'],
  'Tractions prise large': ['lats', 'biceps'],
  'Hip thrust barre': ['glutes', 'hammies'],
  'Barre au front': ['triceps']
};
function curBodyweight() {
  const ws = (S.weights || []).slice().sort((a, b) => a.date.localeCompare(b.date));
  return (ws.length ? +ws[ws.length - 1].kg : +S.profile.startW) || 64;
}
function weekStart(k = todayKey()) {
  const d = parseKey(k), n = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - n);
  return keyOf(d);
}
function daysBetween(a, b) { return Math.round((parseKey(b) - parseKey(a)) / 864e5); }
function workoutDays() { return [...new Set((S.workouts || []).map(w => w.date))].sort(); }
function sessionStreak(today = todayKey(), workouts) {
  const dates = workouts ? [...new Set(workouts.map(w => w.date))].sort() : workoutDays();
  if (!dates.length) return 0;
  const last = dates[dates.length - 1];
  if (daysBetween(last, today) > 2) return 0;
  let n = 1, cur = last;
  for (let i = dates.length - 2; i >= 0; i--) {
    const gap = daysBetween(dates[i], cur);
    if (gap === 0) continue;
    if (gap <= 2) { n++; cur = dates[i]; } else break;
  }
  return n;
}
function nextPlanned(today = todayKey()) {
  const dates = workoutDays(), nextType = suggestedType();
  if (!dates.length) return { date: today, type: nextType, overdue: false };
  const last = dates[dates.length - 1];
  if (last === today) return { date: addDays(today, 2), type: nextType, overdue: false };
  const due = addDays(last, 2);
  if (due >= today) return { date: due, type: nextType, overdue: false };
  return { date: today, type: nextType, overdue: true };
}
function plannedSet() {
  const dates = workoutDays(), today = todayKey(), out = new Set();
  const seed = dates.length ? dates[dates.length - 1] : today;
  for (let i = -28; i <= 28; i += 2) out.add(addDays(seed, i));
  if (dates.length && addDays(dates[dates.length - 1], 2) < today) out.add(today);
  return out;
}
function weekStatus(today = todayKey()) {
  const start = weekStart(today), done = new Set(workoutDays()), planned = plannedSet();
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i);
    let st = 'rest';
    if (done.has(date)) st = 'done';
    else if (planned.has(date)) st = date < today ? 'missed' : 'planned';
    return { date, letter: WD_LETTERS[i], st, today: date === today };
  });
}
function coachLine(today = todayKey()) {
  const next = nextPlanned(today), streak = sessionStreak(today), doneToday = workoutDays().includes(today);
  const when = d => d === today ? 'aujourd\u2019hui' : d === addDays(today, 1) ? 'demain' : dateLabel(d).toLowerCase();
  if (doneToday) return `Séance ${S.workouts.filter(w => w.date === today).pop().type} faite. Prochaine : ${when(next.date)} \u2013 séance ${next.type}.`;
  if (next.overdue) return `Séance ${next.type} en retard : on s\u2019y met aujourd\u2019hui.`;
  if (next.date === today) return `Aujourd\u2019hui : séance ${next.type}.`;
  if (next.date === addDays(today, 1)) return `Repos aujourd\u2019hui, demain on attaque la séance ${next.type}.`;
  return `Repos aujourd\u2019hui, séance ${next.type} ${when(next.date)}.`;
}
function renderTrainHome(el) {
  if (!el) return;
  if (el.id === 'trainHome' && window.FullBody) return window.FullBody.home(el);
  const today = todayKey(), streak = sessionStreak(), next = nextPlanned(), week = weekStatus();
  const nextLbl = next.date === today ? `Aujourd\u2019hui \u2013 Séance ${next.type}` : `${dateLabel(next.date)} \u2013 Séance ${next.type}`;
  const compact = el.id === 'trainHomeSess';
  el.innerHTML = `<div class="th-top"><div class="th-streak"><b>${streak}</b><span>🔥 série${streak > 1 ? 's' : ''} de séances</span></div></div>
    <p class="th-coach" id="${el.id}Coach">${esc(coachLine())}</p>
    ${compact ? '' : `<div class="th-week" aria-label="Ta semaine">${week.map(d => `<div class="wd ${d.st}${d.today ? ' today' : ''}" title="${esc(dateLabel(d.date))}">
      <span class="d">${d.letter}</span><span class="m">${d.st === 'done' ? '✓' : d.st === 'planned' ? '○' : d.st === 'missed' ? '×' : '–'}</span></div>`).join('')}</div>
    <p class="hint" style="margin:-8px 0 10px">Ta semaine : ✓ faite · ○ prévue · – repos</p>
    <button class="btn block th-next" data-goto="train" data-nextsess="${next.type}"><svg class="i" aria-hidden="true"><use href="#i-play"/></svg> Prochaine : ${esc(nextLbl)}</button>
    <button class="btn ghost block th-alt" data-othersess="${next.type === 'A' ? 'B' : 'A'}">Autre séance</button>`}`;
}

function bodySvg(side, on) {
  const H = m => `class="m${on.has(m) ? ' on' : ''}" data-m="${m}"`;
  if (side === 'front') return `<svg viewBox="0 0 80 160" aria-hidden="true">
    <circle cx="40" cy="14" r="10" fill="var(--card3)" stroke="var(--line)"/>
    <rect x="36" y="23" width="8" height="8" rx="2" fill="var(--card3)"/>
    <ellipse cx="22" cy="42" rx="9" ry="8" ${H('shoulders')}/>
    <ellipse cx="58" cy="42" rx="9" ry="8" ${H('shoulders')}/>
    <path d="M28 38h24l4 28H24z" ${H('chest')}/>
    <rect x="26" y="64" width="28" height="18" rx="3" ${H('abs')}/>
    <rect x="10" y="48" width="10" height="28" rx="5" ${H('biceps')}/>
    <rect x="60" y="48" width="10" height="28" rx="5" ${H('biceps')}/>
    <rect x="10" y="74" width="9" height="22" rx="4" fill="var(--card3)"/>
    <rect x="61" y="74" width="9" height="22" rx="4" fill="var(--card3)"/>
    <rect x="24" y="82" width="14" height="36" rx="6" ${H('quads')}/>
    <rect x="42" y="82" width="14" height="36" rx="6" ${H('quads')}/>
    <rect x="25" y="118" width="12" height="30" rx="5" fill="var(--card3)"/>
    <rect x="43" y="118" width="12" height="30" rx="5" fill="var(--card3)"/>
  </svg>`;
  return `<svg viewBox="0 0 80 160" aria-hidden="true">
    <circle cx="40" cy="14" r="10" fill="var(--card3)" stroke="var(--line)"/>
    <rect x="36" y="23" width="8" height="8" rx="2" fill="var(--card3)"/>
    <path d="M24 36h32l-4 16H28z" ${H('traps')}/>
    <path d="M20 48h40l-6 32H26z" ${H('lats')}/>
    <rect x="28" y="78" width="24" height="10" rx="3" ${H('lowerback')}/>
    <rect x="10" y="48" width="10" height="28" rx="5" ${H('triceps')}/>
    <rect x="60" y="48" width="10" height="28" rx="5" ${H('triceps')}/>
    <rect x="10" y="74" width="9" height="22" rx="4" fill="var(--card3)"/>
    <rect x="61" y="74" width="9" height="22" rx="4" fill="var(--card3)"/>
    <path d="M24 88h14l2 16H26z" ${H('glutes')}/>
    <path d="M42 88h14l-2 16H40z" ${H('glutes')}/>
    <rect x="24" y="104" width="14" height="22" rx="5" ${H('hammies')}/>
    <rect x="42" y="104" width="14" height="22" rx="5" ${H('hammies')}/>
    <rect x="25" y="126" width="12" height="22" rx="5" fill="var(--card3)"/>
    <rect x="43" y="126" width="12" height="22" rx="5" fill="var(--card3)"/>
  </svg>`;
}
function sessionMuscles(type) {
  const on = new Set();
  (WORKOUTS[type] || []).forEach(e => (EX_BODY[e.name] || []).forEach(m => on.add(m)));
  return on;
}
function renderSessOverview() {
  const el = $('#sessOverview'); if (!el) return;
  const d = S.draft, type = d.type, nSets = (WORKOUTS[type] || []).reduce((a, e) => a + e.sets, 0);
  const dur = warmupSeconds() + sessionSeconds(type);
  const on = sessionMuscles(type);
  el.innerHTML = `<div class="sess-meta"><span><b>${nSets}</b> séries</span><span><svg class="i" aria-hidden="true"><use href="#i-clock"/></svg> ≈ <b>${hmin(dur)}</b></span></div>
    <div class="sess-body"><figure>${bodySvg('front', on)}<figcaption>Face</figcaption></figure><figure>${bodySvg('back', on)}<figcaption>Dos</figcaption></figure></div>`;
}
function lastSetLine(name) {
  const lp = lastPerf(name);
  if (!lp || !lp.sets.length) return 'pas encore de perf';
  const s = lp.sets[0];
  return `${lp.sets.length} séries · ${setTxt(s)}${lp.sets.length > 1 ? '…' : ''}`;
}
function sessStarted() { return !!(S.draft && S.draft.t0); }
function sessElapsed() { return S.draft?.t0 ? Math.max(0, Math.floor((Date.now() - S.draft.t0) / 1000)) : 0; }
let sessTick = null;
function startSession(type) {
  if (type && S.draft?.type !== type) {
    const filled = S.draft?.ex?.some(x => x.sets.some(s => s.r !== '' || s.w !== ''));
    if (filled && !confirm('Changer de séance efface ce que tu as saisi. Continuer ?')) return;
    S.draft = newDraft(type);
  }
  if (!S.draft) S.draft = newDraft(suggestedType());
  if (!S.draft.t0) {
    S.draft.t0 = Date.now();
    S.draft.ex.forEach(ex => {
      const lp = lastPerf(ex.name);
      ex.sets.forEach((s, j) => {
        const ph = lp && lp.sets[j];
        if (ph && s.w === '' && s.r === '') { s.w = ph.w === undefined ? '' : ph.w; s.r = ph.r === undefined ? '' : ph.r; }
      });
    });
  }
  save(); show('train'); renderTrain();
}
function cancelSession() {
  if (!sessStarted()) return;
  if (!confirm('Annuler la séance en cours ? Les séries saisies sont gardées.')) return;
  delete S.draft.t0; S.rest = null; save(); renderTrain(); renderRest(); toast('Séance annulée');
}
function renderSessSticky() {
  const el = $('#sessSticky'); if (!el) return;
  const on = sessStarted(), train = $('#view-train')?.classList.contains('active');
  if (window.FullBody?.data().draft || $('#otherTraining')?.hidden || !train) {
    el.hidden = true; document.body.classList.remove('sess-on', 'sess-pad'); return;
  }
  el.hidden = false; document.body.classList.toggle('sess-on', on && train); document.body.classList.toggle('sess-pad', train);
  if (!on) {
    const n = nextPlanned();
    el.innerHTML = `<button class="btn block" id="startSession"><svg class="i" aria-hidden="true"><use href="#i-play"/></svg> Commencer</button>`;
    return;
  }
  el.innerHTML = `<div class="sess-chrono"><span>Séance ${esc(S.draft.type)}</span><b id="sessChrono">${mmss(sessElapsed())}</b>
    <span class="row" style="gap:6px"><button class="btn ghost small" id="cancelSession">Annuler</button></span></div>`;
}
function tickSessChrono() {
  clearInterval(sessTick); sessTick = null;
  if (!sessStarted()) return;
  const step = () => { const n = $('#sessChrono'); if (n) n.textContent = mmss(sessElapsed()); };
  step(); sessTick = setInterval(step, 250);
}

function ratioOfSet(name, w, r, bw) {
  const def = CARD_EX[name]; if (!def) return null;
  const ww = +w || 0, rr = +r || 0; if (rr <= 0) return null;
  let rm = 0;
  if (def.mode === 'db') rm = 2 * epley(ww, rr);
  else if (def.mode === 'bw') rm = epley(bw + ww, rr);
  else rm = epley(ww, rr);
  return { rm, ratio: rm / bw, def };
}
function scoreFromRatio(ratio, beg, elite) {
  const t = Math.max(0, Math.min(1, (ratio - beg) / (elite - beg)));
  return Math.round(40 + 59 * t);
}
function computeCard(workouts = S.workouts, opts = {}) {
  const bw = opts.bw || curBodyweight();
  const today = opts.today || todayKey();
  const best = {};
  (workouts || []).forEach(w => (w.ex || []).forEach(e => {
    const def = CARD_EX[e.name]; if (!def) return;
    (e.sets || []).forEach(s => {
      const x = ratioOfSet(e.name, s.w, s.r, bw); if (!x) return;
      const sc = scoreFromRatio(x.ratio, x.def.beg, x.def.elite);
      const cur = best[e.name];
      if (!cur || sc > cur.score) best[e.name] = { score: sc, ratio: x.ratio, rm: x.rm, date: w.date, w: +s.w || 0, r: +s.r, def };
    });
  }));
  const attrs = {}, detail = {};
  for (const k of ['PEC', 'DOS', 'JAM', 'EPA', 'BRAS']) {
    const parts = Object.entries(best).filter(([, v]) => v.def.attr === k);
    if (!parts.length) { attrs[k] = 40; detail[k] = { empty: true, score: 40 }; }
    else {
      const top = parts.reduce((a, b) => a[1].score >= b[1].score ? a : b);
      attrs[k] = top[1].score;
      detail[k] = { empty: false, score: top[1].score, ex: top[0], ...top[1] };
    }
  }
  const from = addDays(today, -27);
  const done = new Set((workouts || []).filter(w => w.date >= from && w.date <= today).map(w => w.date)).size;
  const streak = sessionStreak(today, workouts);
  const adh = Math.min(1, done / 14), stN = Math.min(1, streak / 14);
  attrs.REG = Math.round(40 + 59 * (0.7 * adh + 0.3 * stN));
  detail.REG = { score: attrs.REG, done, expected: 14, streak, adh, stN };
  const overall = Math.round(ATTRS.reduce((a, k) => a + attrs[k], 0) / ATTRS.length);
  const rank = CARD_RANKS.find(r => overall >= r.min);
  const weakest = ATTRS.slice().sort((a, b) => attrs[a] - attrs[b] || a.localeCompare(b))[0];
  const frac = overall + 1 - (ATTRS.reduce((a, k) => a + attrs[k], 0) / ATTRS.length);
  const toNext = Math.max(0, Math.min(1, 1 - frac));
  return {
    overall, attrs, detail, rank: rank.name, bw, weakest,
    nextNeed: Math.max(1, Math.ceil((overall + 1) * ATTRS.length - ATTRS.reduce((a, k) => a + attrs[k], 0))),
    toNext: (overall >= 99) ? 1 : (ATTRS.reduce((a, k) => a + attrs[k], 0) / ATTRS.length) - overall,
    starter: !(workouts || []).some(w => (w.ex || []).some(e => (e.sets || []).some(s => +s.r > 0)))
  };
}
function defaultPseudo() {
  const p = (S.profile.pseudo || '').trim();
  if (p) return p.slice(0, 24);
  const em = (typeof sbSession !== 'undefined' && sbSession?.user?.email) || '';
  const base = (em.split('@')[0] || 'Killian').replace(/[^a-zA-Z0-9àâäéèêëïîôùûüçÀÂÄÉÈÊËÏÎÔÙÛÜÇ_-]/g, '');
  return (base || 'Killian').slice(0, 24);
}
function friendCode() {
  if (S.profile.friendCode && /^[A-Z0-9]{6,8}$/.test(S.profile.friendCode)) return S.profile.friendCode;
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let i = 0; i < 6; i++) c += abc[Math.floor(Math.random() * abc.length)];
  S.profile.friendCode = c;
  return c;
}
function snapCardAlbum(card) {
  const ym = todayKey().slice(0, 7);
  S.cardAlbum = S.cardAlbum || [];
  const i = S.cardAlbum.findIndex(x => x.ym === ym);
  const row = { ym, at: Date.now(), overall: card.overall, attrs: { ...card.attrs }, rank: card.rank, bw: card.bw };
  if (i < 0) S.cardAlbum.push(row);
  else if (card.overall >= S.cardAlbum[i].overall) S.cardAlbum[i] = row;
  S.cardAlbum.sort((a, b) => a.ym.localeCompare(b.ym));
}
function initialsOf(name) {
  const p = String(name || 'K').trim().split(/\s+/);
  return ((p[0][0] || 'K') + (p[1] ? p[1][0] : '')).toUpperCase();
}
async function cardAvatarUrl() {
  const id = S.profile.cardPhotoId; if (!id) return '';
  try {
    const all = await idbAll('photos');
    const p = all.find(x => x.id === id);
    return p?.img || '';
  } catch { return ''; }
}

function cardTier(overall) {
  if (overall >= 90) return 'if';
  if (overall >= 75) return 'gold';
  if (overall >= 65) return 'silver';
  return 'bronze';
}
function cardTierLabel(t) { return { bronze: 'Bronze', silver: 'Argent', gold: 'Or', if: 'Légende' }[t] || t; }
function attrShort(k) { return k === 'EPA' ? 'ÉPA' : k === 'BRAS' ? 'BRA' : k === 'REG' ? 'RÉG' : k; }
function cardPos(card) {
  const a = card?.attrs || {};
  const vals = ATTRS.map(k => a[k] ?? 40);
  if (card?.starter || vals.every(v => v === vals[0])) return 'MUS';
  const best = ATTRS.slice().sort((x, y) => (a[y] ?? 0) - (a[x] ?? 0) || x.localeCompare(y))[0];
  return attrShort(best);
}
function athleteSilhouette() {
  return `<svg class="fut-sil" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" aria-hidden="true" fill="currentColor">
    <g>
      <ellipse cx="71" cy="46" rx="4.5" ry="8"/>
      <ellipse cx="129" cy="46" rx="4.5" ry="8"/>
      <path d="M100 10 C88 10 78 18 75 34 C74 46 78 58 88 68 C94 74 98 78 100 78 C102 78 106 74 112 68 C122 58 126 46 125 34 C122 18 112 10 100 10Z"/>
      <path d="M87 74 C93 71 107 71 113 74 L118 94 C108 99 92 99 82 94Z"/>
      <path opacity=".2" d="M90 76 C96 80 104 80 110 76 C108 84 104 88 100 88 C96 88 92 84 90 76Z"/>
      <path d="M80 94
        C58 96 36 110 22 126
        C14 138 12 152 12 168
        C12 184 14 200 18 214
        C22 224 32 228 40 222
        C46 218 48 208 48 198
        C48 184 50 172 54 162
        C52 184 58 212 70 232
        C78 238 122 238 130 232
        C142 212 148 184 146 162
        C150 172 152 184 152 198
        C152 208 154 218 160 222
        C168 228 178 224 182 214
        C186 200 188 184 188 168
        C188 152 186 138 178 126
        C164 110 142 96 120 94Z"/>
      <path opacity=".2" d="M100 118 C84 119 68 126 62 144 C74 150 88 146 100 134 C112 146 126 150 138 144 C132 126 116 119 100 118Z"/>
      <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" opacity=".4">
        <path stroke-width="2" d="M100 118 V214"/>
        <path stroke-width="2.2" d="M100 122 C84 125 70 134 64 150"/>
        <path stroke-width="2.2" d="M100 122 C116 125 130 134 136 150"/>
        <path stroke-width="1.7" d="M66 140 C54 145 40 146 28 140"/>
        <path stroke-width="1.7" d="M134 140 C146 145 160 146 172 140"/>
        <path stroke-width="1.6" d="M86 164 H98 M102 164 H114 M86 180 H98 M102 180 H114 M88 196 H98 M102 196 H114"/>
        <path stroke-width="1.5" d="M30 162 C26 170 24 180 25 194"/>
        <path stroke-width="1.5" d="M170 162 C174 170 176 180 175 194"/>
      </g>
    </g>
  </svg>`;
}
function futShieldD(x, y, w, h) {
  const X = v => x + v * w, Y = v => y + v * h;
  return { move: [X(.5), Y(0)],
    path(ctx) {
      ctx.beginPath();
      ctx.moveTo(X(0), Y(.055));
      ctx.bezierCurveTo(X(0), Y(.022), X(.022), Y(.004), X(.07), Y(.001));
      ctx.lineTo(X(.93), Y(.001));
      ctx.bezierCurveTo(X(.978), Y(.004), X(1), Y(.022), X(1), Y(.055));
      ctx.lineTo(X(1), Y(.76));
      ctx.bezierCurveTo(X(1), Y(.86), X(.58), Y(.93), X(.5), Y(1));
      ctx.bezierCurveTo(X(.42), Y(.93), X(0), Y(.86), X(0), Y(.76));
      ctx.closePath();
    } };
}
const FUT_STAT_L = ['PEC', 'DOS', 'JAM'], FUT_STAT_R = ['EPA', 'BRAS', 'REG'];
function futCardHtml(card, who, opts = {}) {
  const tier = cardTier(card.overall), pos = cardPos(card), size = opts.size || 'full';
  const photo = opts.photo || '';
  const cls = 'fut-wrap' + (size !== 'full' ? ' fut-' + size : '') + (opts.reveal ? ' reveal' : '');
  const player = photo
    ? `<img src="${esc(photo)}" alt="">`
    : athleteSilhouette();
  const row = k => `<div class="row" data-attr="${k}"><b>${esc(card.attrs?.[k] ?? '—')}</b><span>${attrShort(k)}</span></div>`;
  return `<div class="${cls}" data-tier="${tier}"${opts.id ? ` id="${esc(opts.id)}"` : ''}>
    <article class="fut-card" data-tier="${tier}" aria-label="Carte ${esc(who)}, ${esc(card.overall)}, ${esc(card.rank || '')}">
      <div class="fut-sheen" aria-hidden="true"></div>
      <div class="fut-face">
        <div class="fut-top">
          <div class="fut-rating">
            <b class="fut-ovr">${esc(card.overall)}</b>
            <span class="fut-pos">${esc(pos)}</span>
            <span class="fut-flag" aria-hidden="true">🇫🇷</span>
            <span class="fut-rank">${esc((card.rank || '').toUpperCase())}</span>
          </div>
          <div class="fut-player">${player}</div>
        </div>
        <div class="fut-name">${esc(String(who || '').toUpperCase())}</div>
        <div class="fut-stats">
          <div class="col">${FUT_STAT_L.map(row).join('')}</div>
          <div class="rule" aria-hidden="true"></div>
          <div class="col">${FUT_STAT_R.map(row).join('')}</div>
        </div>
      </div>
    </article>
  </div>`;
}
function safeSharedCard(card) {
  const attrs = card?.attrs || card;
  if (!attrs || !Number.isInteger(card?.overall) || card.overall < 40 || card.overall > 99) return null;
  if (!ATTRS.every(k => Number.isInteger(attrs[k]) && attrs[k] >= 40 && attrs[k] <= 99)) return null;
  return { ...card, attrs: Object.fromEntries(ATTRS.map(k => [k, attrs[k]])), rank: String(card.rank ?? '').slice(0, 24) };
}
function maybeCardReveal(card) {
  let prev = 0;
  try { prev = +localStorage.getItem('coachKillian.cardOvr') || 0; } catch { }
  try { localStorage.setItem('coachKillian.cardOvr', String(card.overall)); } catch { }
  if (!(prev > 0 && card.overall > prev)) return false;
  const a = cardTier(prev), b = cardTier(card.overall);
  const up = a !== b ? ` Passage en ${cardTierLabel(b).toLowerCase()} !` : '';
  toast(`⚡ Note ${prev} \u2192 ${card.overall}.${up}`);
  return true;
}

function renderPlayerCard() {
  const el = $('#playerCard'); if (!el) return;
  const card = computeCard(), who = defaultPseudo();
  const reveal = maybeCardReveal(card);
  const nextTxt = card.overall >= 99 ? 'Note maximale.' : `Prochain point de note : encore un peu. Le plus rentable : ${ATTR_LABEL[card.weakest].toLowerCase()} (${card.attrs[card.weakest]}).`;
  el.innerHTML = `<h2><svg class="i" aria-hidden="true"><use href="#i-trend"/></svg> Carte coach</h2>
    <div class="player" id="pcardViz">
      ${futCardHtml(card, who, { id: 'futMain', reveal })}
      <div class="pcard-next"><div class="bar" aria-hidden="true"><i style="width:${card.overall >= 99 ? 100 : Math.max(4, Math.min(100, Math.round((card.toNext) * 100)))}%"></i></div>
        ${nextTxt}</div>
    </div>
    <div class="pcard-actions">
      <button class="btn ghost small" id="cardDetail">Voir le détail</button>
      <button class="btn small" id="cardShare">Partager ma carte</button>
      <button class="btn ghost small" id="cardPhotoBtn">Photo de la carte</button>
    </div>
    <p class="hint" style="margin:0">La note et les attributs viennent de tes séances et de ton assiduité, pas d\u2019une IA. Formules dans « Voir le détail ». Note /99.</p>
    ${renderAlbumHtml()}`;
  cardAvatarUrl().then(src => {
    const box = $('#futMain .fut-player');
    if (src && box) box.innerHTML = `<img src="${src}" alt="">`;
  });
}
function renderAlbumHtml() {
  const al = (S.cardAlbum || []).slice().reverse();
  if (!al.length) return '';
  return `<h3 style="margin:8px 0 0;width:100%">Album</h3><div class="album">${al.map(x => {
    const c = { overall: x.overall, attrs: x.attrs || {}, rank: x.rank, starter: false };
    return `<div class="al">${futCardHtml(c, defaultPseudo(), { size: 'album' })}<span class="al-meta">${esc(x.rank || '')} · ${esc((x.ym || '').slice(5, 7))}/${(x.ym || '').slice(2, 4)}</span></div>`;
  }).join('')}</div>`;
}
function cardDetailHtml(card) {
  const line = k => {
    const d = card.detail[k];
    if (k === 'REG') return `<p><b>RÉG ${d.score}</b> — ${d.done} séance${d.done > 1 ? 's' : ''} sur 14 prévues en 4 semaines (tous les 2 jours), série en cours : ${d.streak}. Formule : 40 + 59 × (70 % d\u2019assiduité + 30 % de la série, chacune plafonnée à 14).</p>`;
    if (d.empty) return `<p><b>${k === 'EPA' ? 'ÉPA' : k} 40</b> — pas encore de série pour ce groupe (note de départ).</p>`;
    const mode = d.def.mode === 'db' ? '2 × charge (les deux haltères)' : d.def.mode === 'bw' ? 'poids du corps + charge ajoutée' : 'charge de la barre';
    return `<p><b>${k === 'EPA' ? 'ÉPA' : k} ${d.score}</b> — meilleur essai : ${esc(d.ex)}, 1RM estimé ${nb(r1(d.rm))} kg (${mode}) soit ${nb(r2(d.ratio))} × le poids de corps (${nb(r1(card.bw))} kg). Échelle débutant ${nb(d.def.beg)} → élite ${nb(d.def.elite)}, ramenée de 40 à 99. Formule d\u2019Epley : charge × (1 + reps / 30).</p>`;
  };
  return `<h3>Détail de la carte</h3>
    <p class="hint">Note globale = moyenne des 6 attributs, arrondie. Poids de corps utilisé : dernière pesée, ou ${nb(S.profile.startW)} kg à défaut.</p>
    ${ATTRS.map(line).join('')}
    <p class="hint">PEC : développé couché haltères, dips. DOS : rowing, tractions. JAM : soulevé de terre, squat bulgare, hip thrust. ÉPA : développé militaire. BRAS : curl, barre au front. RÉG : assiduité sur 4 semaines.</p>`;
}
const r2 = n => Math.round((n || 0) * 100) / 100;

const FUT_COLORS = {
  bronze: { hi: '#e8c190', mid: '#c48444', lo: '#8a5424', ink: '#2a1408', metal: '#f0c9a0' },
  silver: { hi: '#f4f6f8', mid: '#c0c6ce', lo: '#7a828c', ink: '#1a1d22', metal: '#d8dee6' },
  gold:   { hi: '#fff4b8', mid: '#e0b423', lo: '#9a7210', ink: '#2a1c04', metal: '#ffe9a0' },
  if:     { hi: '#1c2420', mid: '#0b0d10', lo: '#050607', ink: '#e8ffe8', metal: '#30d158' }
};
async function loadFutFont(size, weight) {
  const fam = 'Barlow Condensed';
  try { await document.fonts.load(`${weight} ${size}px "${fam}"`); } catch { }
  return `${weight} ${size}px "${fam}", Impact, "Arial Narrow", sans-serif`;
}
async function shareCard() {
  const card = computeCard(), who = defaultPseudo(), avSrc = await cardAvatarUrl();
  await document.fonts.ready;
  const font800 = await loadFutFont(200, 800);
  const font700 = await loadFutFont(80, 700);
  const font600 = await loadFutFont(60, 600);
  const W = 1080, H = 1540, c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0b0b0d'; ctx.fillRect(0, 0, W, H);
  const cw = 780, ch = cw / 0.7, cx = (W - cw) / 2, cy = 120;
  const tier = cardTier(card.overall), col = FUT_COLORS[tier];
  const sh = futShieldD(cx, cy, cw, ch);
  const fillShield = (fn) => { sh.path(ctx); fn(); };
  const pad = 10;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 48; ctx.shadowOffsetY = 22;
  futShieldD(cx - pad, cy - pad, cw + pad * 2, ch + pad * 2).path(ctx);
  ctx.fillStyle = col.metal; ctx.fill();
  ctx.restore();
  const grd = ctx.createLinearGradient(cx, cy, cx + cw * .3, cy + ch);
  grd.addColorStop(0, col.hi); grd.addColorStop(.38, col.mid); grd.addColorStop(.70, col.mid); grd.addColorStop(1, col.lo);
  fillShield(() => { ctx.fillStyle = grd; ctx.fill(); });
  // motif
  ctx.save(); sh.path(ctx); ctx.clip();
  ctx.strokeStyle = col.ink; ctx.globalAlpha = .12; ctx.lineWidth = 2;
  for (let i = -ch; i < cw + ch; i += 28) { ctx.beginPath(); ctx.moveTo(cx + i, cy); ctx.lineTo(cx + i + ch, cy + ch); ctx.stroke(); }
  ctx.globalAlpha = 1;
  // sheen
  const shg = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch * .6);
  shg.addColorStop(.42, 'rgba(255,255,255,0)'); shg.addColorStop(.5, 'rgba(255,255,255,.35)'); shg.addColorStop(.58, 'rgba(255,255,255,0)');
  ctx.fillStyle = shg; ctx.fillRect(cx, cy, cw, ch);
  ctx.restore();
  // bordure interne
  ctx.save();
  ctx.lineWidth = 6; ctx.strokeStyle = col.metal;
  const inset = 18;
  futShieldD(cx + inset, cy + inset, cw - inset * 2, ch - inset * 2.2).path(ctx); ctx.stroke();
  if (tier === 'if') { ctx.shadowColor = col.metal; ctx.shadowBlur = 24; ctx.stroke(); }
  ctx.restore();
  // joueur
  const pBox = { x: cx + cw * .26, y: cy + ch * .03, w: cw * .72, h: ch * .47 };
  const drawPlayer = async () => {
    if (avSrc) {
      try {
        const img = new Image(); img.crossOrigin = 'anonymous';
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = avSrc; });
        ctx.save();
        ctx.beginPath(); ctx.rect(pBox.x, pBox.y, pBox.w, pBox.h); ctx.clip();
        const r = Math.max(pBox.w / img.width, pBox.h / img.height);
        const iw = img.width * r, ih = img.height * r;
        ctx.drawImage(img, pBox.x + (pBox.w - iw) / 2, pBox.y, iw, ih);
        const vg = ctx.createLinearGradient(0, pBox.y + pBox.h * .55, 0, pBox.y + pBox.h);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,1)');
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = vg; ctx.fillRect(pBox.x, pBox.y + pBox.h * .55, pBox.w, pBox.h * .45);
        ctx.restore();
        return;
      } catch { }
    }
    // même SVG que la carte, dessiné hors écran puis fondu vers le bandeau du nom
    const off = document.createElement('canvas'); off.width = pBox.w; off.height = pBox.h;
    const o = off.getContext('2d');
    try {
      const raw = athleteSilhouette().replace('<svg', `<svg style="color:${col.ink}"`);
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(raw);
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
      const padX = pBox.w * .02, padY = pBox.h * .02;
      o.drawImage(img, padX, padY, pBox.w - padX * 2, pBox.h - padY);
    } catch { }
    const fade = o.createLinearGradient(0, pBox.h * .70, 0, pBox.h);
    fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
    o.globalCompositeOperation = 'destination-out';
    o.fillStyle = fade; o.fillRect(0, pBox.h * .70, pBox.w, pBox.h * .30);
    ctx.drawImage(off, pBox.x, pBox.y);
  };
  await drawPlayer();
  // note + poste + drapeau + rang (haut gauche)
  ctx.fillStyle = col.ink;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const rx = cx + cw * .22, ry = cy + ch * .20;
  ctx.font = font800.replace('200px', Math.round(cw * .22) + 'px');
  ctx.fillText(String(card.overall), rx, ry);
  ctx.font = font700.replace('80px', Math.round(cw * .075) + 'px');
  ctx.fillText(cardPos(card), rx, ry + cw * .08);
  ctx.font = Math.round(cw * .07) + 'px sans-serif';
  ctx.fillText('🇫🇷', rx, ry + cw * .16);
  ctx.font = font700.replace('80px', Math.round(cw * .045) + 'px');
  ctx.fillText(String(card.rank || '').toUpperCase(), rx, ry + cw * .22);
  // nom
  const ny = cy + ch * .505;
  ctx.strokeStyle = col.ink; ctx.globalAlpha = .35; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx + cw * .12, ny); ctx.lineTo(cx + cw * .88, ny); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + cw * .12, ny + cw * .09); ctx.lineTo(cx + cw * .88, ny + cw * .09); ctx.stroke();
  ctx.globalAlpha = 1; ctx.font = font800.replace('200px', Math.round(cw * .08) + 'px');
  ctx.fillStyle = col.ink;
  ctx.fillText(String(who || '').toUpperCase(), cx + cw / 2, ny + cw * .072);
  // stats (sous le bandeau du nom, au-dessus de la pointe)
  const drawStat = (k, x, y) => {
    ctx.textAlign = 'center';
    ctx.font = font800.replace('200px', Math.round(cw * .08) + 'px');
    ctx.fillText(String(card.attrs[k] ?? '—'), x - cw * .04, y);
    ctx.font = font600.replace('60px', Math.round(cw * .048) + 'px');
    ctx.fillText(attrShort(k), x + cw * .07, y);
  };
  const sy0 = ny + cw * .20, gap = cw * .075, lx = cx + cw * .30, rx2 = cx + cw * .70;
  FUT_STAT_L.forEach((k, i) => drawStat(k, lx, sy0 + i * gap));
  FUT_STAT_R.forEach((k, i) => drawStat(k, rx2, sy0 + i * gap));
  ctx.globalAlpha = .35; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx + cw / 2, sy0 - cw * .07); ctx.lineTo(cx + cw / 2, sy0 + 2.3 * gap); ctx.stroke();
  ctx.globalAlpha = 1;
  // légende sous la carte
  ctx.textAlign = 'center'; ctx.fillStyle = '#a1a1aa';
  ctx.font = font600.replace('60px', '28px');
  ctx.fillText('COACH KILLIAN  ·  ' + cardTierLabel(tier).toUpperCase() + '  ·  /99', W / 2, cy + ch + 70);
  ctx.fillText('Le plus rentable : ' + ATTR_LABEL[card.weakest].toLowerCase() + ' (' + card.attrs[card.weakest] + ')', W / 2, cy + ch + 110);

  const blob = await new Promise(res => c.toBlob(res, 'image/png'));
  const file = new File([blob], `carte-coach-${who.replace(/\s+/g, '-').toLowerCase()}.png`, { type: 'image/png' });
  try {
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'Ma carte coach' }); return 'share'; }
  } catch (e) { if (e?.name === 'AbortError') return 'abort'; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'download';
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function compareComment(me, them, theirName) {
  const gaps = ATTRS.map(k => ({ k, d: me.attrs[k] - them.attrs[k] }));
  const won = gaps.filter(g => g.d > 0).length, lost = gaps.filter(g => g.d < 0).length, draw = 6 - won - lost;
  const top = gaps.slice().sort((a, b) => Math.abs(b.d) - Math.abs(a.d) || a.k.localeCompare(b.k))[0];
  let line;
  if (!top || Math.abs(top.d) < 3) line = `Match serré avec ${theirName} : vous êtes au coude à coude.`;
  else if (top.d > 0) line = `Tes ${ATTR_LABEL[top.k].toLowerCase()} font la différence : +${top.d} face à ${theirName}.`;
  else line = `${theirName} mène sur ${ATTR_LABEL[top.k].toLowerCase()} (${them.attrs[top.k]} contre ${me.attrs[top.k]}) : un cycle dessus et tu reviens.`;
  return { line, won, lost, draw, top };
}

let friendsCache = { list: [], pendingIn: [], pendingOut: [], err: null, busy: false };
function friendsTableMsg(err) {
  const info = syncErrInfo(err);
  if (info?.kind === 'table' || /PGRST205|profiles|friendships|schema cache/i.test(err?.message || '')) {
    return 'Les tables « amis » ne sont pas encore créées dans Supabase. Ouvre le projet → SQL Editor, colle le contenu de supabase/friends.sql et clique sur Run.';
  }
  return (info && (info.text || info.msg)) || err?.message || 'Erreur de connexion.';
}
async function publishCard(force) {
  if (!sbSession) return null;
  const sb = await getSB().catch(() => null); if (!sb) return null;
  const card = computeCard();
  const who = defaultPseudo();
  if (!S.profile.pseudo) S.profile.pseudo = who;
  friendCode();
  const last = lastWorkout(), lastSess = last ? {
    name: last.type === 'Lab' ? 'Séance personnalisée' : 'Séance ' + last.type, date: last.date,
    duration: last.sec ? Math.round(last.sec / 60) : null,
    sets: last.ex.reduce((a, e) => a + e.sets.filter(s => s.r).length, 0),
    volume: r2(last.ex.reduce((a, e) => a + e.sets.reduce((b, s) => b + (+s.w || 0) * (+s.r || 0), 0), 0) / 1000)
  } : null;
  const row = { user_id: sbSession.user.id, pseudo: S.profile.pseudo, friend_code: S.profile.friendCode, card, last_session: lastSess };
  const r = await sb.from('profiles').upsert(row, { onConflict: 'user_id' }).select('user_id');
  if (r.error) {
    if (r.error.code === '23505' && /friend_code|friend/i.test(r.error.message || '')) {
      S.profile.friendCode = ''; friendCode();
      return publishCard(true);
    }
    if (r.error.code === '23505' && /pseudo/i.test(r.error.message || '')) {
      S.profile.pseudo = (who.slice(0, 20) + Math.floor(10 + Math.random() * 89));
      return publishCard(true);
    }
    friendsCache.err = r.error;
    if (force) toast(friendsTableMsg(r.error));
    return r;
  }
  friendsCache.err = null;
  save();
  return r;
}
async function loadFriends() {
  if (!sbSession) { friendsCache = { list: [], pendingIn: [], pendingOut: [], err: null, busy: false }; return friendsCache; }
  const sb = await getSB().catch(() => null); if (!sb) return friendsCache;
  friendsCache.busy = true;
  const uid = sbSession.user.id;
  const [fr, me] = await Promise.all([
    sb.from('friendships').select('user_id,friend_id,status,created_at'),
    sb.from('profiles').select('user_id,pseudo,friend_code,card,last_session,updated_at').eq('user_id', uid)
  ]);
  if (fr.error) { friendsCache.err = fr.error; friendsCache.busy = false; return friendsCache; }
  const rows = fr.data || [];
  const acceptedIds = rows.filter(x => x.status === 'accepted' && x.user_id === uid).map(x => x.friend_id);
  const pendingIn = rows.filter(x => x.status === 'pending' && x.friend_id === uid);
  const pendingOut = rows.filter(x => x.status === 'pending' && x.user_id === uid);
  let list = [];
  if (acceptedIds.length) {
    const p = await sb.from('profiles').select('user_id,pseudo,friend_code,card,last_session,updated_at').in('user_id', acceptedIds);
    if (p.error) { friendsCache.err = p.error; friendsCache.busy = false; return friendsCache; }
    list = p.data || [];
  }
  const lookupIds = [...pendingIn.map(x => x.user_id), ...pendingOut.map(x => x.friend_id)].filter(id => !acceptedIds.includes(id));
  // pending people: we may not be able to read their profile (RLS). Keep ids only.
  friendsCache = { list, pendingIn, pendingOut, err: null, busy: false, me: (me.data && (Array.isArray(me.data) ? me.data[0] : me.data)) || null };
  return friendsCache;
}
function renderFriends() {
  const el = $('#friendsCard'); if (!el) return;
  if (!sbSession) {
    el.innerHTML = `<h2><svg class="i" aria-hidden="true"><use href="#i-users"/></svg> Amis</h2>
      <p class="hint">Connecte-toi dans Réglages → Compte & synchro pour publier ta carte et ajouter des amis.</p>
      <button class="btn ghost block" data-goto="settings">Ouvrir le compte</button>`;
    return;
  }
  const err = friendsCache.err ? friendsTableMsg(friendsCache.err) : '';
  const code = friendCode();
  const list = friendsCache.list || [];
  const pin = friendsCache.pendingIn || [], pout = friendsCache.pendingOut || [];
  el.innerHTML = `<h2><svg class="i" aria-hidden="true"><use href="#i-users"/></svg> Amis</h2>
    ${err ? `<p class="sync-status" data-state="error">${esc(err)}</p>` : ''}
    <p class="hint">Ton code ami (à partager) :</p>
    <div class="friend-code" id="friendCode">${esc(code)}</div>
    <div class="row" style="margin-top:8px"><button class="btn ghost grow" id="copyFriendCode">Copier le code</button></div>
    <form class="row" id="addFriendForm" style="margin-top:10px">
      <input type="text" id="addFriendCode" aria-label="Code ami" placeholder="Code de l'ami" autocomplete="off" maxlength="8" style="text-transform:uppercase">
      <button class="btn" type="submit">Ajouter</button>
    </form>
    ${pin.length ? `<h3>Demandes reçues</h3><div id="pendIn">${pin.map(p => `<div class="friend-row"><div class="e-main"><div class="e-name">Demande en attente</div><div class="e-sub">${esc(p.user_id.slice(0, 8))}…</div></div>
      <button class="btn small" data-faccept="${p.user_id}">Accepter</button><button class="btn ghost small" data-freject="${p.user_id}">Refuser</button></div>`).join('')}</div>` : ''}
    ${pout.length ? `<h3>Demandes envoyées</h3><p class="hint">${pout.length} en attente.</p>` : ''}
    <h3>Tes amis</h3>
    ${list.length ? `<div id="friendFeed">${list.map(f => { const card = safeSharedCard(f.card); return `<div class="friend-row">
      ${card ? futCardHtml(card, f.pseudo, { size: 'mini' }) : ''}
      <div class="e-main"><div class="e-name">${esc(f.pseudo)}</div>
        <div class="e-sub">${card ? `Note ${card.overall} · ${esc(card.rank || '')}` : 'Carte en attente'}${f.last_session ? ` · ${esc(f.last_session.name)} ${esc(f.last_session.date)}` : ''}</div></div>
      <button class="btn small" data-compare="${esc(f.user_id)}" ${card ? '' : 'disabled'}>Comparer</button></div>`; }).join('')}</div>` : '<p class="hint">Pas encore d\u2019ami. Envoie ton code ou saisis le sien.</p>'}
    <button class="btn ghost small" id="refreshFriends">Actualiser</button>`;
}
async function addFriendByCode(code) {
  const c = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (c.length < 6) return toast('Code trop court');
  if (c === friendCode()) return toast('C\u2019est ton propre code');
  const sb = await getSB();
  const r = await sb.rpc('request_friendship', { p_code: c });
  if (r.error) { friendsCache.err = r.error; renderFriends(); return toast(friendsTableMsg(r.error)); }
  const d = r.data || {};
  if (d.error === 'unknown_code') return toast('Aucun compte avec ce code');
  if (d.error === 'self') return toast('C\u2019est ton propre code');
  if (d.accepted) toast(`Vous êtes maintenant amis${d.pseudo ? ' avec ' + d.pseudo : ''}`);
  else if (d.already) toast(`Déjà ami${d.pseudo ? ' avec ' + d.pseudo : ''}`);
  else toast(`Demande envoyée${d.pseudo ? ' à ' + d.pseudo : ''}`);
  await loadFriends(); renderFriends();
}
async function respondFriend(id, accept) {
  const sb = await getSB();
  const r = await sb.rpc('respond_friendship', { p_from: id, p_accept: accept });
  if (r.error) return toast(friendsTableMsg(r.error));
  await loadFriends(); renderFriends();
  toast(accept ? 'Ami accepté' : 'Demande refusée');
}
function openCompare(fid) {
  const f = (friendsCache.list || []).find(x => x.user_id === fid);
  const them = safeSharedCard(f?.card);
  if (!them) return toast('Carte de l\u2019ami indisponible');
  const me = computeCard();
  const cmp = compareComment(me, them, f.pseudo);
  const bar = k => {
    const a = me.attrs[k], b = them.attrs[k], sum = a + b || 1;
    return `<div class="cmp-bar"><span>${k === 'EPA' ? 'ÉPA' : k}</span><div class="track"><i class="me" style="width:${(a / sum) * 100}%"></i><i class="him" style="width:${(b / sum) * 100}%"></i></div><span>${a}–${b}</span></div>`;
  };
  openSheet(`<h3>Toi vs ${esc(f.pseudo)}</h3>
    <div class="cmp">
      <div class="cmp-cards">
        ${futCardHtml(me, 'Toi', { size: 'cmp' })}
        ${futCardHtml(them, f.pseudo, { size: 'cmp' })}
      </div>
      ${ATTRS.map(bar).join('')}
      <p><b>${cmp.won} attribut${cmp.won > 1 ? 's' : ''} à ton avantage</b> · ${cmp.lost} pour ${esc(f.pseudo)} · ${cmp.draw} égalité${cmp.draw > 1 ? 's' : ''}.</p>
      <p class="th-coach">${esc(cmp.line)}</p>
    </div>`);
}
async function pickCardPhoto() {
  let all = [];
  try { all = (await idbAll('photos')).filter(p => p.pose === 'face'); } catch { }
  if (!all.length) return toast('Ajoute d\u2019abord une photo de face dans Progrès → Photos physique.');
  all.sort((a, b) => (b.date + b.t).localeCompare(a.date + a.t));
  openSheet(`<h3>Photo de la carte</h3><p class="hint">Elle reste sur cet appareil (elle n\u2019est pas envoyée à tes amis).</p>
    <div class="phy-pick">${all.map(p => `<button class="ex-ph" data-cardphoto="${p.id}"><img src="${p.img}" alt=""></button>`).join('')}</div>
    ${S.profile.cardPhotoId ? '<button class="btn ghost block" id="cardPhotoClear">Retirer la photo</button>' : ''}`);
}

function lastSessionSummary(w) {
  if (!w) return null;
  return { name: w.type === 'Lab' ? 'Séance personnalisée' : 'Séance ' + w.type, date: w.date, duration: w.sec ? Math.round(w.sec / 60) : null, sets: w.ex.reduce((a, e) => a + e.sets.filter(s => s.r).length, 0), volume: r2(w.ex.reduce((a, e) => a + e.sets.reduce((b, s) => b + (+s.w || 0) * (+s.r || 0), 0), 0) / 1000) };
}
function renderTrain() {
  if (!S.draft) { S.draft = newDraft(suggestedType()); save(); }
  const d = S.draft, def = WORKOUTS[d.type], sug = suggestedType(), lw = lastWorkout();
  $('#sessionTitle').textContent = `Full body ${d.type}`;
  $$('#sessionSeg button').forEach(b => b.classList.toggle('active', b.dataset.s === d.type));
  $('#sessionHint').textContent = lw
    ? `Dernière séance : ${lw.labTitle || lw.type} (${dateLabel(lw.date).toLowerCase()}). Mode libre hors cycle.`
    : 'Ancien programme facultatif. Reviens à la séance guidée pour suivre ton cycle.';
  { const w = d.warm || {}, warmLeft = (w.skip || (w.done || []).length >= warmupPlan(d.type).items.length) ? 0 : warmupSeconds();
    const total = warmupSeconds() + sessionSeconds(d.type), left = warmLeft + sessionSeconds(d.type, d, true);
    let el = $('#sessionDur'); if (!el) { el = document.createElement('p'); el.id = 'sessionDur'; el.className = 'sess-dur'; $('#sessionHint').after(el); }
    el.innerHTML = `<span><svg class="i" aria-hidden="true"><use href="#i-clock"/></svg> Durée estimée : <b>≈ ${hmin(total)}</b> avec l\u2019échauffement</span>${left < total ? `<span class="muted">reste ≈ ${hmin(left)}</span>` : ''}`; }
  renderSessOverview(); renderTrainHome($('#trainHomeSess') || null);
  $('#sessionExercises').innerHTML = d.ex.map((ex, i) => {
    const meta = def[i] || { target: '' }, lp = lastPerf(ex.name), exB = exByName(ex.name);
    return `<div class="ex" data-ex="${i}">
      <div class="ex-head"><span class="ex-name">${esc(ex.name)}</span><span class="ex-target">${ex.sets.length}×${esc(meta.target)} · ⏱ ${mmss(restFor(ex.name))}</span></div>
      ${exB ? `<div class="ex-media">${[0, 1].map(k => `<button class="ex-ph" data-exphoto="${exB.id}" data-i="${k}" aria-label="${k ? 'Fin' : 'Début'} du mouvement, agrandir"><img src="${exImg(exB, k)}" alt="" loading="lazy"><span>${k ? 'Fin' : 'Début'}</span></button>`).join('')}</div>
      <p class="ex-mus">${exMuscleLine(exB)}</p>
      <details class="ex-tech"><summary>Technique</summary><ol class="steps">${exB.tech.map(t => `<li>${esc(t)}</li>`).join('')}</ol></details>` : ''}
      <div class="ex-last">${lp ? `Dernière fois (${dateLabel(lp.date).toLowerCase()}) : ${lp.sets.map(setTxt).join(' · ')}` : 'Pas encore de perf enregistrée'}${(rec => rec ? ` · <span class="pr-mini">🏆 ${rec.rm > 0 ? nb(r1(rec.rm)) + ' kg (1RM est.)' : rec.reps + ' reps'}</span>` : '')(exRecord(ex.name))}</div>
      <div class="set-head"><span>Série</span><span>Préc.</span><span>kg</span><span></span><span>reps</span><span>✓</span></div>
      ${ex.sets.map((s, j) => {
        const ph = lp && lp.sets[j] ? lp.sets[j] : null;
        return `<div class="set" data-set="${j}"><span class="n">S${j + 1}</span>
          <span class="prec">${ph ? esc(setTxt(ph)) : '—'}</span>
          <input type="number" inputmode="decimal" step="0.5" data-f="w" value="${s.w}" placeholder="${ph && ph.w ? ph.w : (/^(Dips|Tractions)/.test(ex.name) ? '+kg' : 'kg')}" aria-label="Charge série ${j + 1}">
          <span class="x">×</span>
          <input type="number" inputmode="numeric" data-f="r" value="${s.r}" placeholder="${ph ? ph.r : 'reps'}" aria-label="Répétitions série ${j + 1}">
          <button class="ok ${s.ok ? 'on' : ''}" data-ok aria-label="Série faite">✓</button></div>`;
      }).join('')}</div>`;
  }).join('');
  const hist = S.workouts.slice().sort((a, b) => (b.date + b.t).localeCompare(a.date + a.t)).slice(0, 20);
  $('#sessionHistory').innerHTML = hist.length ? hist.map(w => {
    const vol = w.ex.reduce((a, e) => a + e.sets.reduce((b, s) => b + (+s.w || 0) * (+s.r || 0), 0), 0);
    const nSets = w.ex.reduce((a, e) => a + e.sets.filter(s => s.r).length, 0);
    return `<li><div class="e-main"><div class="e-name">${w.type === 'Lab' ? esc(w.labTitle) : 'Full body ' + esc(w.type)}${w.pr?.length ? ` <span class="pr-badge" title="${esc(w.pr.join(', '))}">🏆 ${w.pr.length} record${w.pr.length > 1 ? 's' : ''}</span>` : ''}</div>
      <div class="e-sub">${parseKey(w.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })} · ${nSets} séries · ${fmt(vol)} kg soulevés</div></div>
      <button class="del" data-delw="${w.id}" aria-label="Supprimer">✕</button></li>`;
  }).join('') : '<li class="empty">Aucune séance enregistrée.</li>';
  renderWarmup();
  if (!$('#trainHomeSess')) { const h = document.createElement('div'); h.id = 'trainHomeSess'; h.className = 'card train-home'; const card = $('#sessionTitle')?.closest('.card'); if (card) card.parentNode.insertBefore(h, card); }
  renderTrainHome($('#trainHomeSess'));
  renderSessSticky(); tickSessChrono();
  window.FullBody?.render();
  window.refreshStudio?.('train');
}
function finishSession() {
  const d = S.draft;
  const ex = d.ex.map(e => ({ name: e.name, sets: e.sets.filter(s => s.r !== '' && s.r != null).map(s => ({ w: s.w === '' ? '' : +s.w, r: +s.r })) }));
  if (!ex.some(e => e.sets.length) && !confirm('Aucune série remplie. Marquer quand même la séance comme faite ?')) return;
  const pr = detectPRs(ex);
  const sec = d.t0 ? Math.max(1, Math.round((Date.now() - d.t0) / 1000)) : 0;
  S.workouts.push({ id: uid(), date: curDate, t: new Date().toTimeString().slice(0, 8), type: d.type, ex, ...(pr.length ? { pr } : {}), ...(sec ? { sec } : {}) });
  S.draft = newDraft(d.type === 'A' ? 'B' : 'A'); S.rest = null;
  snapCardAlbum(computeCard());
  save(); renderTrain(); renderRest(); renderToday(); renderPlayerCard();
  publishCard().catch(() => {});
  toast(pr.length ? `🏆 Record${pr.length > 1 ? 's' : ''} : ${pr.join(', ')} ! Séance ${d.type} enregistrée` : `💪 Séance ${d.type} enregistrée ! Prochaine : ${S.draft.type}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- Progrès : poids ---------- */
function renderProgress() {
  const ws = S.weights.slice().sort((a, b) => a.date.localeCompare(b.date));
  const { startW, goalW } = S.profile;
  const cur = ws.length ? ws[ws.length - 1].kg : startW;
  const gained = r1(cur - startW);
  $('#weightSummary').textContent = `${String(cur).replace('.', ',')} kg · ${gained >= 0 ? '+' : ''}${String(gained).replace('.', ',')} kg · objectif ${goalW} kg`;
  const pts = [{ date: null, kg: startW, start: true }, ...ws];
  const W = 320, H = 170, L = 30, R = 10, T = 14, B = 22;
  const vals = pts.map(p => p.kg).concat([startW, goalW]);
  const lo = Math.floor(Math.min(...vals) - 1), hi = Math.ceil(Math.max(...vals) + 1);
  const x = i => L + (pts.length === 1 ? (W - L - R) / 2 : (i / (pts.length - 1)) * (W - L - R));
  const y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe de poids">`;
  for (const v of [lo, Math.round((lo + hi) / 2), hi]) s += `<text x="${L - 4}" y="${y(v) + 3}" text-anchor="end">${v}</text><line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".08"/>`;
  s += `<line x1="${L}" x2="${W - R}" y1="${y(goalW)}" y2="${y(goalW)}" stroke="var(--accent2)" stroke-dasharray="5 4"/><text x="${W - R}" y="${y(goalW) - 4}" text-anchor="end" style="fill:var(--accent2)">objectif ${goalW} kg</text>`;
  s += `<polyline fill="none" stroke="var(--kcal)" stroke-width="2.5" stroke-linejoin="round" points="${pts.map((p, i) => `${x(i)},${y(p.kg)}`).join(' ')}"/>`;
  pts.forEach((p, i) => { s += `<circle cx="${x(i)}" cy="${y(p.kg)}" r="4" fill="${p.start ? 'var(--muted)' : 'var(--kcal)'}"/>`; });
  s += `<text x="${x(0)}" y="${H - 6}" text-anchor="start">départ</text>`;
  if (ws.length) s += `<text x="${x(pts.length - 1)}" y="${H - 6}" text-anchor="end">${parseKey(ws[ws.length - 1].date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</text>`;
  $('#weightChart').innerHTML = s + '</svg>';
  $('#weightList').innerHTML = ws.slice().reverse().map(w => `<li><div class="e-main"><div class="e-name">${String(w.kg).replace('.', ',')} kg</div>
    <div class="e-sub">${parseKey(w.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</div></div>
    <button class="del" data-delkg="${w.date}" aria-label="Supprimer">✕</button></li>`).join('');
  if (!$('#weightDate').value) $('#weightDate').value = todayKey();
  renderWeekChart('#weekChart2', todayKey());
  const wd = weekData(todayKey()).filter(d => d.kcal > 0);
  const avg = k => (wd.length ? wd.reduce((a, d) => a + d[k], 0) / wd.length : 0);
  $('#weekStats').innerHTML = `<div class="stat"><b>${fmt(avg('kcal'))}</b><span>kcal / jour (moy.)</span></div>
    <div class="stat"><b>${r0(avg('p'))} g</b><span>protéines / jour (moy.)</span></div>
    <div class="stat"><b>${wd.length}/7</b><span>jours remplis</span></div>
    <div class="stat"><b>${S.workouts.filter(w => w.date >= addDays(todayKey(), -6)).length}</b><span>séances (7 j)</span></div>`;
  renderReview(); renderExChart(); renderPhysique(); renderPlayerCard(); renderFriends();
  window.refreshStudio?.('progress');
}

/* ---------- Réglages ---------- */
function renderSettings() {
  const f = $('#goalsForm');
  for (const k of ['kcal', 'p', 'g', 'l']) f.elements[k].value = S.goals[k];
  f.elements.startW.value = S.profile.startW; f.elements.goalW.value = S.profile.goalW;
  renderPresets(); renderAISettings(); renderShakerSettings(); renderBackupSettings();
}
function exportData() { return shareBackup(!!$('#exportPhotos')?.checked); }
function importData(file) {
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const d = JSON.parse(rd.result);
      if (!d || typeof d !== 'object' || !d.log || !d.goals) throw new Error('format');
      const nPh = Array.isArray(d.physique) ? d.physique.length : 0;
      if (!confirm(`Remplacer toutes les données actuelles par cette sauvegarde${nPh ? ` (avec ${nPh} photo${nPh > 1 ? 's' : ''} physique)` : ''} ?`)) return;
      applyBackup(d);
      if (nPh) importPhysique(d.physique).then(n => { renderPhysique(); toast(`Sauvegarde importée · ${n} photo${n > 1 ? 's' : ''}`); });
      else toast('Sauvegarde importée');
    } catch (e) { console.warn(e); toast('Fichier invalide'); }
  };
  rd.readAsText(file);
}

/* ---------- ⏱ Minuteur de repos (Séance) ----------
 * Basé sur un horodatage (S.rest.end) : il continue si on change d'onglet, si l'écran
 * se verrouille ou si l'appli est relancée. Fin = vibration (Android) + bip (Web Audio). */
const REST_PRESETS = {
  'Développé couché haltères': 150, 'Rowing barre buste penché': 150, 'Squat bulgare': 120, 'Développé militaire barre': 150,
  'Curl haltères': 90, 'Soulevé de terre': 180, 'Dips buste penché': 150, 'Tractions prise large': 150, 'Hip thrust barre': 120, 'Barre au front': 90
};
const ISOLATION_RE = /curl|barre au front|extension|élévation|écarté|mollet|crunch|gainage|oiseau|pull-?over|kickback/i;
function restFor(name) { return REST_PRESETS[name] || (ISOLATION_RE.test(name) ? 90 : 150); }
const mmss = s => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;
let restTick = null, audioCtx = null;
function unlockAudio() {
  try { audioCtx ||= new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume(); } catch { }
}
function beep() {
  try {
    unlockAudio(); if (!audioCtx) return;
    const t0 = audioCtx.currentTime + 0.02;
    [0, 0.28, 0.56].forEach((d, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = i === 2 ? 1320 : 880;
      g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.5, t0 + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.22);
      o.connect(g); g.connect(audioCtx.destination); o.start(t0 + d); o.stop(t0 + d + 0.25);
    });
    window.__beeps = (window.__beeps || 0) + 1;
  } catch { }
}
function startRest(sec, label, warm, guided) {
  unlockAudio(); // le bip de fin n'est autorisé sur iOS que si l'audio a été « débloqué » par un appui
  S.rest = { end: Date.now() + sec * 1000, total: sec, label: label || 'Repos', warm: !!warm, ...(guided ? { guided } : {}) }; save(); renderRest();
}
function adjustRest(d) {
  if (!S.rest) return;
  const draft = S.rest.guided && window.FullBody?.data().draft;
  const limit = draft ? Date.now() + window.FullBody.remaining(draft) * 1000 : Infinity;
  const end = Math.min(limit, Math.max(Date.now() + 1000, S.rest.end + d * 1000));
  S.rest.total = Math.max(1, S.rest.total + (end - S.rest.end) / 1000);
  S.rest.end = end; save(); renderRest();
}
function stopRest() { S.rest = null; save(); renderRest(); }
function renderRest() {
  const bar = $('#restBar'), R = S.rest;
  clearInterval(restTick); restTick = null;
  if (!R) { bar.hidden = true; document.body.classList.remove('resting', 'rest-mini'); bar.classList.remove('is-mini'); return; }
  bar.hidden = false; document.body.classList.add('resting');
  const onTrain = $('#view-train')?.classList.contains('active');
  if (R.mini || !onTrain) { bar.classList.add('is-mini'); document.body.classList.add('rest-mini'); }
  else { bar.classList.remove('is-mini'); document.body.classList.remove('rest-mini'); }
  const tick = () => {
    const left = Math.ceil((R.end - Date.now()) / 1000);
    if (left <= 0) return finishRest(R);
    $('#restTime').textContent = mmss(left);
    $('#restLabel').textContent = R.label;
    $('#restFill').style.width = Math.max(0, Math.min(100, (1 - left / R.total) * 100)) + '%';
  };
  tick(); if (S.rest === R) restTick = setInterval(tick, 250);
}
function finishRest(R) {
  clearInterval(restTick); restTick = null;
  S.rest = null; save();
  $('#restBar').hidden = true; document.body.classList.remove('resting');
  // pas d'alarme si l'appli est rouverte longtemps après la fin
  if (Date.now() - R.end < 5 * 60000) {
    try { navigator.vibrate?.([400, 150, 400, 150, 400]); } catch { }
    beep();
    if (R.guided) return toast(R.guided === 'effort' ? 'Temps écoulé · valide ton étape quand tu as terminé.' : 'Pause terminée · à toi de reprendre quand tu es prêt.');
    toast(R.warm ? '🔥 Échauffement général fini : place aux séries d\u2019approche' : '⏱ Repos terminé : série suivante !');
  }
}

/* ---------- 📈 Progression par exercice + records ---------- */
const epley = (w, r) => (!w ? 0 : r <= 1 ? w : w * (1 + r / 30));
const byWDate = (a, b) => (a.date + (a.t || '')).localeCompare(b.date + (b.t || ''));
function exStats(ex) {
  const sets = (ex?.sets || []).filter(s => +s.r > 0); if (!sets.length) return null;
  return {
    load: Math.max(...sets.map(s => +s.w || 0)), vol: sets.reduce((a, s) => a + (+s.w || 0) * +s.r, 0),
    rm: Math.max(...sets.map(s => epley(+s.w || 0, +s.r))), reps: Math.max(...sets.map(s => +s.r)), totReps: sets.reduce((a, s) => a + +s.r, 0)
  };
}
// valeur servant aux records : 1RM estimé (Epley) ; reps max pour le poids du corps
const prVal = st => (st.rm > 0 ? st.rm : st.reps);
function exHistory(name, workouts = S.workouts) {
  return workouts.slice().sort(byWDate).map(w => { const st = exStats(w.ex.find(e => e.name === name)); return st && { date: w.date, id: w.id, ...st }; }).filter(Boolean);
}
function exRecord(name) {
  const h = exHistory(name); if (!h.length) return null;
  return h.reduce((a, b) => (prVal(b) > prVal(a) ? b : a));
}
function detectPRs(ex, prior = S.workouts) {
  return ex.filter(e => {
    const st = exStats(e); if (!st) return false;
    const h = exHistory(e.name, prior); if (!h.length) return false; // 1re fois : pas encore de record à battre
    return prVal(st) > Math.max(...h.map(prVal)) + 1e-9;
  }).map(e => e.name);
}
const EX_METRICS = { load: 'Charge max', vol: 'Volume', rm: '1RM estimé' };
const BW_METRICS = { reps: 'Reps max', totReps: 'Reps totales' };
let exChartName = null, exChartMetric = 'rm';
function exChartNames() {
  const n = new Set([...(window.FullBody?.schedule().items || []), ...WORKOUTS.A, ...WORKOUTS.B].map(e => e.name));
  S.workouts.forEach(w => w.ex.forEach(e => exStats(e) && n.add(e.name)));
  return [...n];
}
function renderExChart() {
  const names = exChartNames(), sel = $('#exChartSel');
  if (!exChartName || !names.includes(exChartName)) exChartName = names.find(n => exHistory(n).length) || names[0];
  sel.innerHTML = names.map(n => `<option ${n === exChartName ? 'selected' : ''}>${esc(n)}</option>`).join('');
  const h = exHistory(exChartName), bw = h.length && h.every(x => !x.load), M = bw ? BW_METRICS : EX_METRICS;
  if (!M[exChartMetric]) exChartMetric = bw ? 'reps' : 'rm';
  $('#exMetric').innerHTML = Object.entries(M).map(([k, l]) => `<button class="chip ${k === exChartMetric ? 'active' : ''}" data-xm="${k}">${l}</button>`).join('');
  const rec = exRecord(exChartName);
  $('#exRecord').innerHTML = rec ? `<span class="pr-badge">🏆 Record</span> ${bw ? `${rec.reps} reps` : `1RM estimé ${nb(r1(rec.rm))} kg (charge max ${nb(rec.load)} kg)`} · ${esc(parseKey(rec.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }))}` : '';
  if (!h.length) { $('#exChart').innerHTML = '<p class="hint center">Pas encore de séries enregistrées pour cet exercice. Valide une séance et la courbe apparaît ici.</p>'; return; }
  const unit = { load: ' kg', vol: ' kg', rm: ' kg', reps: '', totReps: '' }[exChartMetric];
  const vals = h.map(x => x[exChartMetric]);
  const W = 320, H = 170, L = 38, R = 12, T = 16, B = 22;
  let lo = Math.min(...vals), hi = Math.max(...vals); if (hi - lo < 1) { lo -= 1; hi += 1; } const pad = (hi - lo) * 0.12; lo = Math.max(0, lo - pad); hi += pad;
  const x = i => L + (h.length === 1 ? (W - L - R) / 2 : (i / (h.length - 1)) * (W - L - R));
  const y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  let best = -Infinity;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(M[exChartMetric])} – ${esc(exChartName)}">`;
  for (const v of [lo, (lo + hi) / 2, hi]) s += `<text x="${L - 4}" y="${y(v) + 3}" text-anchor="end">${fmt(v)}</text><line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".08"/>`;
  s += `<polyline fill="none" stroke="var(--blue)" stroke-width="2.5" stroke-linejoin="round" points="${h.map((p, i) => `${x(i)},${y(p[exChartMetric])}`).join(' ')}"/>`;
  h.forEach((p, i) => {
    const pv = prVal(p), isPR = i > 0 && pv > best; best = Math.max(best, pv);
    s += `<circle cx="${x(i)}" cy="${y(p[exChartMetric])}" r="${isPR ? 5.5 : 4}" fill="${isPR ? 'var(--yellow)' : 'var(--blue)'}"${isPR ? ' class="pr-dot"' : ''}><title>${esc(dateLabel(p.date))} : ${fmt(p[exChartMetric])}${unit}${isPR ? ' – record' : ''}</title></circle>`;
  });
  s += `<text x="${x(h.length - 1)}" y="${y(vals[vals.length - 1]) - 8}" text-anchor="end" font-weight="700">${nb(r1(vals[vals.length - 1]))}${unit}</text>`;
  s += `<text x="${x(0)}" y="${H - 6}" text-anchor="start">${esc(parseKey(h[0].date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }))}</text>`;
  if (h.length > 1) s += `<text x="${x(h.length - 1)}" y="${H - 6}" text-anchor="end">${esc(parseKey(h[h.length - 1].date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }))}</text>`;
  $('#exChart').innerHTML = s + '</svg>';
  $('#exChartNote').textContent = exChartMetric === 'rm' ? '1RM estimé = charge × (1 + reps / 30) (formule d\u2019Epley), meilleure série de la séance. Points jaunes = records.' : exChartMetric === 'vol' ? 'Volume = somme charge × reps de toutes les séries de la séance.' : 'Points jaunes = records.';
}

/* ---------- 🔥 Échauffement guidé (A / B) ---------- */
const WARMUPS = {
  A: { lift: 'Développé couché haltères', step: 1, gen: [
    '2 à 3 min de corde à sauter (rythme tranquille, pauses courtes si besoin)',
    'Mobilité épaules et poignets : 10 rotations de bras avant/arrière + 10 rotations de poignets',
    '10 « Y-T-W » au poids du corps (ou avec haltères très légers 1–2 kg) pour chauffer les épaules et le haut du dos',
    '10 pompes lentes au poids du corps + 10 rotations thoraciques',
    '10 squats au poids du corps + 5 fentes alternées par jambe'] },
  B: { lift: 'Soulevé de terre', step: 2.5, min: 20, gen: [
    '2 à 3 min de corde à sauter (rythme tranquille, pauses courtes si besoin)',
    '10 balanciers de jambe avant/arrière + 10 latéraux, par jambe',
    '10 « chat-vache » + 10 good mornings au poids du corps (ou barre à vide)',
    '15 ponts fessiers au sol (glute bridges) + 8 pompes lentes (pour chauffer les épaules avant les dips)',
    '20 à 30 s suspendu à la barre de traction + 5 tractions scapulaires'] }
};
function warmupPlan(type, draft = S.draft) {
  const W = WARMUPS[type] || WARMUPS.A, i = WORKOUTS[type].findIndex(e => e.name === W.lift);
  const typed = Math.max(0, ...((draft?.ex?.[i]?.sets) || []).map(s => +s.w || 0));
  const lp = lastPerf(W.lift), prev = lp ? Math.max(0, ...lp.sets.map(s => +s.w || 0)) : 0;
  const work = typed || prev;
  const rd = v => Math.max(W.min || 0, Math.round(v / W.step) * W.step);
  const perHand = W.step === 1 ? ' par haltère' : '';
  const sets = work
    ? [`Série d\u2019approche 1 : ${nb(rd(work * 0.5))} kg${perHand} × 8 (50 %), puis 1 min de pause`, `Série d\u2019approche 2 : ${nb(rd(work * 0.75))} kg${perHand} × 4 (75 %), puis 1 min 30 de pause`]
    : ['Série d\u2019approche 1 : 50 % de ta charge de travail × 8, puis 1 min de pause', 'Série d\u2019approche 2 : 75 % de ta charge de travail × 4, puis 1 min 30 de pause'];
  return { lift: W.lift, work, items: [...W.gen, ...sets], nGen: W.gen.length };
}
function renderWarmup() {
  const d = S.draft, P = warmupPlan(d.type), w = d.warm || {}, done = w.done || [], el = $('#warmup');
  const all = done.length >= P.items.length;
  if (w.skip || all) {
    el.innerHTML = `<div class="warm-done"><span>${all ? '✓ Échauffement fait' : 'Échauffement passé'}</span><button class="btn small ghost" data-warm="reset">Refaire</button></div>`; return;
  }
  el.innerHTML = `<div class="warm">
    <div class="card-head"><h3><svg class="i" aria-hidden="true"><use href="#i-flame"/></svg> Échauffement (≈ ${Math.round(warmupSeconds() / 60)} min)</h3>${w.on ? `<span class="muted">${done.length}/${P.items.length}</span>` : ''}</div>
    <p class="hint">5 min d\u2019échauffement général, puis 2 séries d\u2019approche sur le ${esc(P.lift.toLowerCase())}${P.work ? ` (charge de travail : ${nb(P.work)} kg)` : ''}.</p>
    <ul class="warm-list">${P.items.map((t, i) => `<li><label class="${done.includes(i) ? 'on' : ''}">${w.on ? `<input type="checkbox" data-wi="${i}" ${done.includes(i) ? 'checked' : ''}>` : `<span class="wnum">${i + 1}</span>`}<span>${esc(t)}</span></label>${i === P.nGen - 1 ? '' : ''}</li>`).join('')}</ul>
    ${w.on ? '' : '<div class="row"><button class="btn grow" data-warm="start">▶ Commencer</button><button class="btn ghost" data-warm="skip">Passer</button></div>'}
  </div>`;
}

/* ---------- 🥤 Shaker en 1 tap ---------- */
const shakerPreset = () => S.presets.find(p => p.id === S.shakerId) || S.presets.find(p => p.cat === 'shaker');
function renderShakerBtn() {
  const p = shakerPreset(), b = $('#shakerBtn'); if (!b) return;
  b.hidden = !p; if (!p) return;
  const n = entries().filter(e => e.name === p.name).length;
  b.innerHTML = `<span><svg class="i" aria-hidden="true"><use href="#i-cup"/></svg> ${esc(p.name)}</span><small>${fmt(p.kcal)} kcal · ${r0(p.p)} g prot.${n ? ` · déjà ${n}× ${curDate === todayKey() ? 'aujourd\u2019hui' : 'ce jour'}` : ''}</small>`;
}
function renderShakerSettings() {
  const p = shakerPreset(), sel = $('#shakerSel'); if (!sel) return;
  sel.innerHTML = S.presets.map(x => `<option value="${x.id}" ${p && x.id === p.id ? 'selected' : ''}>${esc((x.e || '') + ' ' + x.name)}</option>`).join('');
  $('#shakerInfo').innerHTML = p ? `${p.desc ? esc(p.desc) + '<br>' : ''}<b>${fmt(p.kcal)} kcal</b> · P ${r0(p.p)} g · G ${r0(p.g)} g · L ${r0(p.l)} g` : 'Aucun repas choisi.';
}

/* ---------- ⭐ Favoris + « Refaire hier » ---------- */
const favKey = x => `${norm(x.name)}|${r0(x.kcal)}`;
const isFav = x => (S.favs || []).some(f => favKey(f) === favKey(x));
function toggleFav(x, e) {
  S.favs ||= [];
  if (isFav(x)) { S.favs = S.favs.filter(f => favKey(f) !== favKey(x)); toast('Retiré des favoris'); }
  else { S.favs.push({ id: 'f-' + uid(), e: e || x.e || '⭐', name: x.name, micro: x.micro, kcal: r0(x.kcal), p: r1(x.p), g: r1(x.g), l: r1(x.l), qty: x.qty || '' }); toast(`⭐ « ${x.name} » ajouté aux favoris`); }
  save(); renderFavs();
}
function renderFavs() {
  const el = $('#favList'); if (!el) return;
  const F = S.favs || [];
  el.innerHTML = F.length ? F.map(f => `<button class="preset fav" data-fav="${f.id}">
      <span class="cat">${esc(f.e || '⭐')}</span><b>${esc(f.name)}</b>
      <span>${fmt(f.kcal)} kcal · ${r0(f.p)} g prot.${f.qty ? ' · ' + esc(f.qty) : ''}</span>
      <span class="rlink unfav" data-unfav="${f.id}" role="button" aria-label="Retirer des favoris">★</span></button>`).join('')
    : '<p class="hint" style="grid-column:span 2;margin:0">Touche ☆ sur un repas de ton journal ou dans une recette pour l\u2019avoir ici en 1 tap.</p>';
  const y = entries(addDays(curDate, -1)), b = $('#redoYesterday');
  b.disabled = !y.length;
  b.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-refresh"/></svg> ' + (y.length ? `Refaire hier (${y.length} repas · ${fmt(y.reduce((a, e) => a + e.kcal, 0))} kcal)` : 'Refaire hier (rien d\u2019enregistré hier)');
}
function redoYesterday() {
  const y = entries(addDays(curDate, -1)); if (!y.length) return;
  if (!confirm(`Ajouter les ${y.length} repas d\u2019hier à ${dateLabel(curDate).toLowerCase()} ?`)) return;
  const now = Date.now();
  (S.log[curDate] ||= []).push(...y.map((e, i) => ({ id: uid() + i, t: now + i, name: e.name, kcal: e.kcal, p: e.p, g: e.g, l: e.l, qty: e.qty || '' })));
  save(); renderToday(); renderFavs(); toast(`↻ ${y.length} repas d\u2019hier ajoutés`);
}

/* ---------- 📋 Bilan de la semaine ---------- */
function weightTrend(end, days) {
  const ws = S.weights.filter(w => w.date >= addDays(end, -(days - 1)) && w.date <= end).sort((a, b) => a.date.localeCompare(b.date));
  if (ws.length < 2) return null;
  const a = ws[0], b = ws[ws.length - 1], span = (parseKey(b.date) - parseKey(a.date)) / 864e5;
  if (span < 6) return null;
  return { from: a, to: b, span, delta: b.kg - a.kg, perWeek: (b.kg - a.kg) / (span / 7) };
}
function weeklyReview(end = todayKey()) {
  const G = S.goals, days = weekData(end), filled = days.filter(d => d.kcal > 0);
  const avg = k => (filled.length ? filled.reduce((a, d) => a + d[k], 0) / filled.length : 0);
  const hit = days.filter(d => d.kcal >= G.kcal * 0.95 && d.p >= G.p * 0.95).length;
  const sessions = S.workouts.filter(w => w.date >= addDays(end, -6) && w.date <= end).length;
  const w7 = weightTrend(end, 8), w14 = weightTrend(end, 15);
  const recentBump = S.kcalBump && S.kcalBump > addDays(end, -14);
  const suggest = !!(w14 && w14.span >= 10 && w14.perWeek < 0.2 && !recentBump);
  const r = { avgK: avg('kcal'), avgP: avg('p'), filled: filled.length, hit, sessions, w7, w14, suggest };
  r.tip = suggest ? `Ta prise de poids ralentit (${w14.perWeek >= 0 ? '+' : ''}${nb(Math.round(w14.perWeek * 100) / 100)} kg/semaine sur 2 semaines, cible +0,25 à +0,5). Ajoute 200 kcal par jour : un verre de lait et une banane en plus, ou une poignée d\u2019amandes.`
    : filled.length < 5 ? 'Note tes repas au moins 5 jours sur 7 : le bilan sera beaucoup plus fiable.'
    : r.avgP < G.p * 0.9 ? `Il te manque environ ${r0(G.p - r.avgP)} g de protéines par jour : ajoute un fromage blanc, 2 œufs ou une boîte de thon.`
    : r.avgK < G.kcal * 0.9 ? `Tu es à ${r0(G.kcal - r.avgK)} kcal sous l\u2019objectif en moyenne : le shaker en 1 tap comble l\u2019écart facilement.`
    : sessions < 3 ? 'Prévois un jour de repos entre deux séances : c\u2019est la régularité qui fait grossir les muscles.'
    : w14 && w14.perWeek > 0.7 ? 'Tu prends vite (plus de 0,7 kg par semaine) : garde les calories stables, inutile d\u2019en ajouter.'
    : 'Belle semaine : objectifs tenus et séances faites. Continue comme ça et augmente un peu les charges.';
  return r;
}
function renderReview() {
  const el = $('#reviewCard'); if (!el) return;
  const G = S.goals, R = weeklyReview(), sg = n => (n >= 0 ? '+' : '') + nb(r1(n));
  const pct = (v, g) => (g ? r0(v / g * 100) : 0);
  const wt = R.w14 || R.w7;
  el.innerHTML = `<div class="card-head"><h2><svg class="i" aria-hidden="true"><use href="#i-trend"/></svg> Bilan de la semaine</h2><span class="muted shop-sum">${esc(parseKey(addDays(todayKey(), -6)).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }))} → aujourd\u2019hui</span></div>
    <div class="stats">
      <div class="stat ${R.avgK >= G.kcal * 0.95 ? 'good' : ''}"><b>${fmt(R.avgK)}</b><span>kcal / jour · ${pct(R.avgK, G.kcal)} % de ${fmt(G.kcal)}</span></div>
      <div class="stat ${R.avgP >= G.p * 0.95 ? 'good' : ''}"><b>${r0(R.avgP)} g</b><span>protéines / jour · ${pct(R.avgP, G.p)} % de ${G.p} g</span></div>
      <div class="stat"><b>${R.hit}/7</b><span>jours objectif atteint</span></div>
      <div class="stat ${R.sessions >= 3 ? 'good' : ''}"><b>${R.sessions}</b><span>séance${R.sessions > 1 ? 's' : ''} (cible 3)</span></div>
      <div class="stat span2"><b>${wt ? `${nb(wt.from.kg)} → ${nb(wt.to.kg)} kg` : '–'}</b><span>${wt ? `${sg(wt.delta)} kg en ${r0(wt.span)} j · ${(wt.perWeek >= 0 ? '+' : '') + nb(Math.round(wt.perWeek * 100) / 100)} kg/semaine` : 'Pèse-toi au moins 2 fois à une semaine d\u2019écart pour voir la tendance'}</span></div>
    </div>
    <p class="review-tip">${esc(R.tip)}</p>
    ${R.suggest ? `<button class="btn block" id="applyBump">＋200 kcal par jour (${fmt(G.kcal)} → ${fmt(G.kcal + 200)} kcal)</button>` : ''}
    <p class="hint" style="margin:8px 0 0">Moyennes sur les jours remplis (${R.filled}/7). Objectif atteint = au moins 95 % des kcal et des protéines.</p>`;
  const b = $('#applyBump');
  if (b) b.onclick = () => {
    S.goals.kcal += 200; S.goals.g += 50; S.kcalBump = todayKey(); save();
    renderReview(); renderToday(); renderSettings(); toast(`✓ Objectif passé à ${fmt(S.goals.kcal)} kcal (+50 g de glucides)`);
  };
}

/* ---------- IndexedDB (photos physique + instantanés) ---------- */
const IDB_NAME = 'coachKillian';
let idbP = null;
function idb() {
  return idbP ||= new Promise((res, rej) => {
    const r = indexedDB.open(IDB_NAME, 1);
    r.onupgradeneeded = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('snaps')) db.createObjectStore('snaps', { keyPath: 'day' });
    };
    r.onsuccess = () => res(r.result); r.onerror = () => { idbP = null; rej(r.error); };
  });
}
async function idbTx(store, mode, fn) {
  const db = await idb();
  return new Promise((res, rej) => {
    const tx = db.transaction(store, mode), st = tx.objectStore(store); let out;
    const q = fn(st); if (q) q.onsuccess = () => { out = q.result; };
    tx.oncomplete = () => res(out); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error);
  });
}
const idbAll = store => idbTx(store, 'readonly', st => st.getAll()).then(r => r || []);
const idbPut = (store, v) => idbTx(store, 'readwrite', st => st.put(v));
const idbDel = (store, k) => idbTx(store, 'readwrite', st => st.delete(k));
async function clearPrivateStorage() {
  const db = await idb();
  return new Promise((res, rej) => {
    const tx = db.transaction(['photos', 'snaps'], 'readwrite');
    tx.objectStore('photos').clear();
    tx.objectStore('snaps').clear();
    tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error);
  });
}

/* ---------- 📸 Photos physique ---------- */
const POSES = { face: 'Face', profil: 'Profil', dos: 'Dos' };
let phPose = 'face', phCmpPose = 'face', phCache = [];
function weightAt(date) {
  const ws = S.weights.slice().sort((a, b) => a.date.localeCompare(b.date));
  let best = null; for (const w of ws) { if (w.date <= date) best = w; }
  return best || ws.find(w => w.date > date) || null;
}
const shortDate = k => parseKey(k).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
async function loadPhysique() { try { phCache = (await idbAll('photos')).sort((a, b) => (b.date + b.t).localeCompare(a.date + a.t)); } catch { phCache = []; } return phCache; }
async function renderPhysique() {
  if (!$('#phyTimeline')) return;
  await loadPhysique();
  $$('#phyPose .chip').forEach(c => c.classList.toggle('active', c.dataset.pose === phPose));
  if (!$('#phyDate').value) $('#phyDate').value = todayKey();
  const dates = [...new Set(phCache.map(p => p.date))];
  $('#phyTimeline').innerHTML = dates.length ? dates.map(d => {
    const w = weightAt(d), ps = phCache.filter(p => p.date === d);
    return `<div class="phy-day"><div class="phy-dh"><b>${esc(shortDate(d))}</b><span class="muted">${w ? nb(w.kg) + ' kg' : ''}</span></div>
      <div class="phy-row">${Object.keys(POSES).map(k => { const p = ps.find(x => x.pose === k); return p ? `<button class="phy-th" data-phy="${p.id}"><img src="${p.img}" alt="${POSES[k]} du ${esc(shortDate(d))}"><span>${POSES[k]}</span></button>` : `<div class="phy-th empty"><span>${POSES[k]}</span></div>`; }).join('')}</div></div>`;
  }).join('') : '<p class="hint center">Aucune photo pour l\u2019instant. Prends-en 3 (face, profil, dos) toutes les 2 à 4 semaines, même lumière, même heure.</p>';
  // comparaison avant / après
  const cmp = $('#phyCompare');
  if (dates.length < 2) { cmp.innerHTML = dates.length ? '<p class="hint">Ajoute des photos à une 2e date pour comparer avant / après.</p>' : ''; return; }
  const asc = dates.slice().reverse();
  const a = $('#phyA')?.value && dates.includes($('#phyA').value) ? $('#phyA').value : asc[0];
  const b = $('#phyB')?.value && dates.includes($('#phyB').value) ? $('#phyB').value : asc[asc.length - 1];
  const opt = sel => asc.map(d => `<option value="${d}" ${d === sel ? 'selected' : ''}>${esc(shortDate(d))}</option>`).join('');
  const pa = phCache.find(p => p.date === a && p.pose === phCmpPose), pb = phCache.find(p => p.date === b && p.pose === phCmpPose);
  const wa = weightAt(a), wb = weightAt(b);
  cmp.innerHTML = `<h3 class="phy-h">Avant / après</h3>
    <div class="row"><select id="phyA" aria-label="Avant">${opt(a)}</select><select id="phyB" aria-label="Après">${opt(b)}</select></div>
    <div class="chips" id="phyCmpPose">${Object.entries(POSES).map(([k, l]) => `<button class="chip ${k === phCmpPose ? 'active' : ''}" data-cpose="${k}">${l}</button>`).join('')}</div>
    <div class="phy-cmp">${[[a, pa, wa], [b, pb, wb]].map(([d, p, w], i) => `<figure>${p ? `<img src="${p.img}" alt="${i ? 'Après' : 'Avant'}">` : `<div class="phy-none">Pas de photo « ${POSES[phCmpPose]} »</div>`}<figcaption><b>${i ? 'Après' : 'Avant'}</b> · ${esc(shortDate(d))}${w ? ' · ' + nb(w.kg) + ' kg' : ''}</figcaption></figure>`).join('')}</div>
    ${wa && wb ? `<p class="hint center">${(wb.kg - wa.kg) >= 0 ? '+' : ''}${nb(r1(wb.kg - wa.kg))} kg entre les deux dates</p>` : ''}
    <button class="btn block" id="phyAnalyze" ${pa && pb && a !== b ? '' : 'disabled'}>Comparer avec ${assistant().label}</button>
    <p class="hint">Tu choisis les photos à joindre dans la conversation.</p>`;
}
async function addPhysiquePhotos(files) {
  const date = $('#phyDate').value || todayKey();
  let n = 0, pose = phPose;
  for (const f of [...files].slice(0, 3)) {
    try {
      const img = await resizeImage(f, 1280, 0.8);
      const old = phCache.find(p => p.date === date && p.pose === pose);
      if (old) await idbDel('photos', old.id);
      await idbPut('photos', { id: 'ph-' + uid(), date, pose, t: new Date().toTimeString().slice(0, 8), img });
      n++;
      pose = Object.keys(POSES)[(Object.keys(POSES).indexOf(pose) + 1) % 3]; // plusieurs photos d'un coup = face, profil, dos
    } catch (e) { console.warn(e); toast('Photo illisible'); }
  }
  if (n) { await requestPersist(); toast(`📸 ${n} photo${n > 1 ? 's' : ''} enregistrée${n > 1 ? 's' : ''} sur le téléphone`); }
  renderPhysique();
}
function openPhysique(id) {
  const p = phCache.find(x => x.id === id); if (!p) return;
  const w = weightAt(p.date);
  openSheet(`<h3>${POSES[p.pose]} · ${esc(shortDate(p.date))}${w ? ' · ' + nb(w.kg) + ' kg' : ''}</h3>
    <img class="phy-big" src="${p.img}" alt="">
    <button class="btn danger block" id="phyDel">🗑 Supprimer cette photo</button>
    <button class="btn ghost block mt8" data-close>Fermer</button>`);
  $('#phyDel').onclick = async () => { if (!confirm('Supprimer cette photo du téléphone ?')) return; await idbDel('photos', id); closeSheet(); renderPhysique(); toast('Photo supprimée'); };
}
function physiquePrompt(pose, a, b) {
  const G = S.goals;
  return `Tu es un coach de musculation français, bienveillant et factuel. Voici deux photos « ${POSES[pose].toLowerCase()} » d’une personne en prise de masse.
- Photo 1 (avant) : ${shortDate(a.date)}${a.kg ? `, ${nb(a.kg)} kg` : ''}.
- Photo 2 (après) : ${shortDate(b.date)}${b.kg ? `, ${nb(b.kg)} kg` : ''}.
Objectif : passer de ${S.profile.startW} kg à ${S.profile.goalW} kg ; même séance full body un jour sur deux pendant six semaines, 90 min maximum avec échauffement et pauses ; ${G.kcal} kcal et ${G.p} g de protéines par jour.

Compare uniquement ce qui est visible. Règles strictes :
- ton bienveillant, encourageant mais honnête ; aucun jugement sur le corps, aucune moquerie ;
- ne donne AUCUN pourcentage de masse grasse ni aucun chiffre de masse musculaire : ce n'est pas mesurable sur une photo ;
- si la lumière, la pose, le cadrage ou l'heure diffèrent, dis-le et reste prudent ; si rien n'est visible, dis-le simplement ;
- posture : ce que tu observes (épaules enroulées, bassin, tête en avant…) et un exercice correctif simple ;
- conseils concrets d'entraînement et de nutrition adaptés à son programme ; pas de conseil médical.

Réponds UNIQUEMENT avec un objet JSON valide, sans texte autour ni bloc de code, au format exact :
{"changements_visibles":[""],"posture":"","points_forts":[""],"conseils_entrainement":[""],"conseils_nutrition":[""],"comparabilite":"bonne|moyenne|faible","message":""}
Chaque liste : 1 à 3 phrases courtes en français. "message" : une phrase d'encouragement factuelle.`;
}
// filet de sécurité : on retire toute estimation chiffrée de masse grasse
const stripBF = s => String(s || '').replace(/[^.!?]*\d+(?:[.,]\d+)?\s*(?:à\s*\d+(?:[.,]\d+)?\s*)?%[^.!?]*(?:gras|graisse|adipeu|body ?fat)[^.!?]*[.!?]?/gi, '').replace(/[^.!?]*(?:masse grasse|body ?fat|taux de graisse)[^.!?]*\d+(?:[.,]\d+)?\s*%[^.!?]*[.!?]?/gi, '').trim();
function normalizePhysique(j) {
  const L = v => (Array.isArray(v) ? v : v ? [v] : []).map(stripBF).filter(Boolean).slice(0, 4);
  const c = String(j?.comparabilite || '').toLowerCase();
  return { changes: L(j?.changements_visibles), posture: stripBF(j?.posture), strengths: L(j?.points_forts), train: L(j?.conseils_entrainement), food: L(j?.conseils_nutrition),
    comp: ['bonne', 'moyenne', 'faible'].includes(c) ? c : 'moyenne', msg: stripBF(j?.message) };
}
async function analyzePhysique() {
  const a = $('#phyA').value, b = $('#phyB').value;
  const pa = phCache.find(p => p.date === a && p.pose === phCmpPose), pb = phCache.find(p => p.date === b && p.pose === phCmpPose);
  if (!pa || !pb) return;
  const prompt = physiquePrompt(phCmpPose, { date: a, kg: weightAt(a)?.kg }, { date: b, kg: weightAt(b)?.kg });
  askAssistant(prompt, 2, 'changements_visibles', response => {
    const R = normalizePhysique(response);
    const list = (t, l) => (l.length ? `<h4>${t}</h4><ul class="phy-ul">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    openSheet(`<h3>🤖 Analyse avant / après</h3>
      <p class="hint">${POSES[phCmpPose]} · ${esc(shortDate(a))} → ${esc(shortDate(b))} · photos <span class="conf conf-${R.comp === 'bonne' ? 'haute' : R.comp}">comparabilité ${R.comp}</span></p>
      <div class="phy-cmp small"><figure><img src="${pa.img}" alt="Avant"></figure><figure><img src="${pb.img}" alt="Après"></figure></div>
      ${list('👀 Changements visibles', R.changes)}${list('💪 Points forts', R.strengths)}
      ${R.posture ? `<h4>🧍 Posture</h4><p class="phy-p">${esc(R.posture)}</p>` : ''}
      ${list('🏋 Entraînement', R.train)}${list('🍽️ Nutrition', R.food)}
      ${R.msg ? `<p class="r-note">✨ ${esc(R.msg)}</p>` : ''}
      <p class="phy-disc">⚠️ Estimation visuelle par IA, pas une mesure : la lumière, la pose et l\u2019heure changent beaucoup le rendu. Volontairement, aucun pourcentage de masse grasse n\u2019est donné. Tes photos ne sont pas gardées par l\u2019appli ailleurs que sur ton téléphone.</p>
      <button class="btn ghost block" data-close>Fermer</button>`);
  }, null, [pa.img, pb.img]);
}

/* ---------- 💾 Sauvegarde automatique ----------
 * iOS peut vider le stockage d'un site : on demande le stockage persistant, on garde un
 * instantané par jour dans IndexedDB (7 derniers) et on rappelle chaque semaine d'enregistrer
 * un fichier dans Fichiers / iCloud (feuille de partage iOS). */
const SNAP_KEEP = 7;
const hasData = st => !!(Object.keys(st.log || {}).length || st.workouts?.length || st.weights?.length ||
  studioSections.some(section => Object.keys(st.plus?.[section] || {}).length));
let persistState = null, snapTimer = null, wipedSnap = null;
async function requestPersist() {
  try {
    if (!navigator.storage?.persist) { persistState = 'na'; return persistState; }
    persistState = (await navigator.storage.persisted?.()) || (await navigator.storage.persist()) ? 'ok' : 'no';
  } catch { persistState = 'no'; }
  renderBackupSettings(); return persistState;
}
function backupPayload(photos) {
  const { rest, ...st } = S; // le minuteur en cours n'a pas d'intérêt dans une sauvegarde
  return { ...st, courses: C, savedAt: new Date().toISOString(), ...(photos ? { physique: photos } : {}) };
}
async function dailySnapshot() {
  if (!hasData(S)) return false; // ne jamais écraser un instantané avec des données vides
  try {
    const day = todayKey(), data = JSON.parse(JSON.stringify(backupPayload(null)));
    await idbPut('snaps', { day, t: Date.now(), data, n: { meals: Object.values(S.log).reduce((a, l) => a + l.length, 0), workouts: S.workouts.length, weights: S.weights.length } });
    const all = (await idbAll('snaps')).sort((a, b) => b.day.localeCompare(a.day));
    for (const s of all.slice(SNAP_KEEP)) await idbDel('snaps', s.day);
    return true;
  } catch (e) { console.warn('snapshot', e); return false; }
}
function scheduleSnapshot() { clearTimeout(snapTimer); snapTimer = setTimeout(() => dailySnapshot().then(renderBackupSettings), 2500); }
const backupDue = () => hasData(S) && Date.now() - (S.lastBackup || 0) > 7 * 864e5 && Date.now() > (S.backupSnooze || 0);
function renderBackupBanner() {
  const b = $('#backupBanner'); if (!b) return;
  if (wipedSnap) {
    b.hidden = false; b.className = 'card banner warn';
    b.innerHTML = `<b>⚠️ Tes données ont disparu de ce téléphone</b><p>iOS a peut-être vidé le stockage. Un instantané automatique du ${esc(shortDate(wipedSnap.day))} est disponible.</p>
      <div class="row"><button class="btn grow" id="bnRestore">↺ Restaurer</button><button class="btn ghost" id="bnIgnore">Ignorer</button></div>`;
    $('#bnRestore').onclick = () => restoreSnapshot(wipedSnap.day);
    $('#bnIgnore').onclick = () => { wipedSnap = null; renderBackupBanner(); };
    return;
  }
  b.hidden = !backupDue(); if (b.hidden) return;
  b.className = 'card banner';
  const last = S.lastBackup ? `Dernière sauvegarde : ${esc(new Date(S.lastBackup).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }))}.` : 'Aucune sauvegarde dans un fichier pour l\u2019instant.';
  b.innerHTML = `<span class="bn-ic"><svg class="i" aria-hidden="true"><use href="#i-save"/></svg></span><span class="bn-txt"><b>Sauvegarde</b><small>${last}</small></span>
    <button class="btn small" id="bnSave">Sauvegarder</button><button class="bn-x" id="bnLater" aria-label="Plus tard"><svg class="i" aria-hidden="true"><use href="#i-x"/></svg></button>`;
  $('#bnSave').onclick = () => shareBackup(false);
  $('#bnLater').onclick = () => { S.backupSnooze = Date.now() + 2 * 864e5; save(); renderBackupBanner(); };
}
async function shareBackup(withPhotos) {
  let photos = null;
  if (withPhotos) { try { photos = (await idbAll('photos')).map(({ id, date, pose, t, img }) => ({ id, date, pose, t, img })); } catch { photos = []; } }
  const json = JSON.stringify(backupPayload(photos));
  const name = `coach-killian-sauvegarde-${todayKey()}${photos && photos.length ? '-photos' : ''}.json`;
  let done = false, how = 'download';
  try {
    const file = new File([json], name, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] }) && navigator.share) {
      await navigator.share({ files: [file], title: 'Sauvegarde Coach Killian' }); done = true; how = 'share';
    }
  } catch (e) { if (e?.name === 'AbortError') { toast('Sauvegarde annulée'); return false; } }
  if (!done) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  S.lastBackup = Date.now(); S.backupSnooze = 0; save();
  renderBackupBanner(); renderBackupSettings();
  toast(how === 'share' ? '💾 Sauvegarde partagée' : `💾 Sauvegarde téléchargée (${r0(json.length / 1024)} Ko)`);
  window.__lastBackup = { how, name, size: json.length };
  return true;
}
function applyBackup(d) {
  const { courses, physique, savedAt, ...rest } = d;
  S = migrate(rest); S.rest = null; save();
  const c = shopSanitize(courses); if (c) { C = c; shopSave(); }
  wipedSnap = null; renderAll();
}
async function restoreSnapshot(day) {
  const s = (await idbAll('snaps')).find(x => x.day === day); if (!s) return toast('Instantané introuvable');
  if (hasData(S) && !confirm(`Remplacer les données actuelles par l\u2019instantané du ${shortDate(day)} ?`)) return;
  applyBackup(s.data); toast(`↺ Données du ${shortDate(day)} restaurées`);
}
async function renderBackupSettings() {
  const el = $('#snapList'); if (!el) return;
  $('#persistStatus').innerHTML = persistState === 'ok' ? '✓ Stockage persistant accordé : le navigateur ne doit pas l\u2019effacer seul.'
    : persistState === 'no' ? '⚠️ Stockage persistant refusé pour l\u2019instant (iOS décide seul) : garde les sauvegardes hebdo.'
    : persistState === 'na' ? 'Stockage persistant non disponible sur ce navigateur : garde les sauvegardes hebdo.' : '';
  $('#lastBackupTxt').textContent = S.lastBackup ? `Dernier fichier : ${new Date(S.lastBackup).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : 'Aucun fichier de sauvegarde pour l\u2019instant.';
  let snaps = [];
  try { snaps = (await idbAll('snaps')).sort((a, b) => b.day.localeCompare(a.day)); } catch { }
  el.innerHTML = snaps.length ? snaps.map(s => `<li><div class="e-main"><div class="e-name">${esc(parseKey(s.day).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }))} · ${new Date(s.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
      <div class="e-sub">${s.n?.meals ?? 0} repas · ${s.n?.workouts ?? 0} séances · ${s.n?.weights ?? 0} pesées</div></div>
      <button class="btn small ghost" data-snap="${s.day}">Restaurer</button></li>`).join('') : '<li class="empty">Le premier instantané sera fait automatiquement dès que tu enregistres quelque chose.</li>';
}
async function importPhysique(list) {
  let n = 0;
  for (const p of list || []) if (p && p.img && /^data:image\//.test(p.img) && p.date) { await idbPut('photos', { id: p.id || 'ph-' + uid(), date: p.date, pose: POSES[p.pose] ? p.pose : 'face', t: p.t || '12:00:00', img: p.img }); n++; }
  return n;
}

/* ---------- ☁️ Compte & synchro (Supabase) ----------
 * Une ligne par clé dans public.user_data (voir supabase/schema.sql) :
 *   profile, presets, prefs, draft, courses, frigo        → dernière écriture gagnante (updated_at)
 *   workouts, weights, favs, myRecipes, log:AAAA-MM-JJ    → fusion par élément (id) + suppressions (del)
 * Jamais synchronisés : les photos physique, les instantanés, le minuteur.
 * La clé « publishable » ci-dessous est publique par nature : la sécurité vient des règles RLS. */
const SB_URL = 'https://szqdjvlfpuwbcvebfgnw.supabase.co';
const SB_KEY = 'sb_publishable_Ws_OkOmeTw10syZkW0chtA_Yj_EL-nx';
const SB_JS = 'vendor/supabase/supabase.js';
const SB_TABLE = 'user_data';
const SITE_URL = 'https://gerskill.github.io/coach-killian/';
const SYNC_KEY = 'coachKillian.sync', AUTH_KEY = 'coachKillian.auth';
const SYNC_COLL = { workouts: 'id', weights: 'date', favs: 'id', myRecipes: 'id', cardAlbum: 'ym' };
const SYNC_EVERY = 3 * 60000;
const isCollKey = k => k.startsWith('log:') || k in SYNC_COLL;
const collId = k => (k.startsWith('log:') ? 'id' : SYNC_COLL[k]);
// liens reçus par e-mail (confirmation, nouveau mot de passe) : lus avant que la navigation ne réécrive l'URL
const AUTH_HASH = /access_token=|error_description=|error_code=/.test(location.hash) ? location.hash.slice(1) : '';
let sbClient = null, sbLoading = null, sbSession = null, syncBusy = null, syncAgain = false, syncTimer = null, syncDebounce = null, syncPendingRender = false;
let syncUI = { state: 'idle', msg: '' };
function syncFresh() { return { uid: null, email: '', cursor: null, rows: {}, dirty: {}, lastOk: 0, err: null }; }
function syncLoad() { try { const d = JSON.parse(localStorage.getItem(SYNC_KEY) || 'null'); if (d && typeof d === 'object') return { ...syncFresh(), ...d }; } catch { } return syncFresh(); }
function syncSave() { try { localStorage.setItem(SYNC_KEY, JSON.stringify(SY)); } catch { } }
let SY = syncLoad();
function hstr(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + s.length; }
// JSON canonique (clés triées) : Postgres (jsonb) réordonne les clés, le hash ne doit pas en dépendre
const canon = v => (Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v ?? null));
const hv = v => hstr(canon(v));

const studioSections = ['nutrition', 'training', 'wellness', 'coach'];
function localDocs() {
  const d = {
    profile: { goals: S.goals, profile: S.profile },
    presets: S.presets,
    dashboard: { level: S.plus.level || 'regular', hidden: S.plus.hidden || [] },
    prefs: { model: assistant().id, shakerId: S.shakerId || 'shaker', kcalBump: S.kcalBump || '', lastBackup: S.lastBackup || 0 },
    draft: S.draft || null,
    courses: C,
    frigo: { type: FR.type, extra: FR.extra, ings: FR.ings, remark: FR.remark, res: FR.res, saved: FR.saved },
    workouts: S.workouts || [], weights: S.weights || [], favs: S.favs || [], myRecipes: S.myRecipes || [], cardAlbum: S.cardAlbum || []
  };
  for (const [k, l] of Object.entries(S.log)) if (Array.isArray(l) && l.length) d['log:' + k] = l;
  for (const section of studioSections) {
    if (S.plus[section] != null) d['studio:' + section] = S.plus[section];
    else if (SY.rows['studio:' + section]) d['studio:' + section] = {};
  }
  return d;
}
const docOf = (d, k) => d[k] ?? (isCollKey(k) ? [] : null);
function sortColl(k, items) {
  const a = items.slice();
  if (k.startsWith('log:')) a.sort((x, y) => (x.t || 0) - (y.t || 0));
  else if (k === 'workouts') a.sort((x, y) => (x.date + (x.t || '')).localeCompare(y.date + (y.t || '')));
  else if (k === 'weights') a.sort((x, y) => x.date.localeCompare(y.date));
  else if (k === 'cardAlbum') a.sort((x, y) => (x.ym || '').localeCompare(y.ym || ''));
  return a;
}
function applyDoc(k, v) {
  if (k.startsWith('log:')) { const day = k.slice(4); if (Array.isArray(v) && v.length) S.log[day] = sortColl(k, v); else delete S.log[day]; return; }
  switch (k) {
    case 'dashboard':
      if (v && typeof v === 'object') {
        S.plus.level = v.level || 'regular';
        S.plus.hidden = Array.isArray(v.hidden) ? v.hidden : [];
      }
      break;
    case 'profile': if (v?.goals) S.goals = { ...DEFAULT_GOALS, ...v.goals }; if (v?.profile) S.profile = { ...S.profile, ...v.profile }; break;
    case 'presets': if (Array.isArray(v) && v.length) S.presets = v; break;
    case 'prefs': S.ai ||= {}; if (v?.model) S.ai.model = v.model; S.shakerId = v?.shakerId || 'shaker'; S.kcalBump = v?.kcalBump || ''; S.lastBackup = +v?.lastBackup || 0; break;
    case 'draft': S.draft = v || null; break;
    case 'courses': { const c = shopSanitize(v); if (c) C = c; break; }
    case 'frigo': if (v && typeof v === 'object') FR = { ...FR, ...v, saved: v.saved || {} }; break;
    default: {
      const section = k.slice(7);
      if (k.startsWith('studio:') && studioSections.includes(section)) {
        if (v && typeof v === 'object') S.plus[section] = v;
        else delete S.plus[section];
      } else if (k in SYNC_COLL && Array.isArray(v)) S[k] = sortColl(k, v);
    }
  }
}
function persistLocal() { // écrit sans redéclencher la synchro
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); localStorage.setItem(SHOP_KEY, JSON.stringify(C)); localStorage.setItem(FRIGO_KEY, JSON.stringify(FR)); } catch (e) { console.warn(e); }
}
/* Repère ce qui a changé localement depuis la dernière synchro (= file d'attente hors ligne, gardée dans localStorage) */
function syncMarkDirty() {
  if (!SY.uid) return 0;
  const d = localDocs(), now = Date.now();
  const keys = new Set([...Object.keys(d), ...Object.keys(SY.rows), ...Object.keys(SY.dirty)]);
  for (const k of keys) {
    const h = hv(docOf(d, k));
    if (h === SY.rows[k]?.h) delete SY.dirty[k];
    else if (SY.dirty[k]?.h !== h) SY.dirty[k] = { t: now, h };
  }
  syncSave();
  return Object.keys(SY.dirty).length;
}
/* Fusionne une ligne du cloud dans les données locales. first = 1re synchro en mode « fusionner ». Renvoie true si le local a changé. */
function mergeRemote(r, first) {
  const k = r.key; if (!k || k === 'anthropicKey') return false;
  const d = localDocs(), local = docOf(d, k), before = hv(local), meta = SY.rows[k] || {};
  const rt = Date.parse(r.updated_at) || 0, dirty = SY.dirty[k];
  if (isCollKey(k)) {
    const idf = collId(k), rv = r.value || {}, ritems = Array.isArray(rv.items) ? rv.items : [], rdel = rv.del && typeof rv.del === 'object' ? rv.del : {};
    const known = new Set(meta.ids || []), lmap = new Map(local.map(x => [String(x[idf]), x])), del = { ...(meta.del || {}), ...rdel };
    const out = new Map();
    for (const x of ritems) { const id = String(x[idf]); if (!rdel[id]) out.set(id, x); }
    for (const [id, x] of lmap) {
      if (rdel[id] && (known.has(id) || !(dirty || first))) continue; // supprimé sur un autre appareil
      if (rdel[id]) delete del[id];                                    // ré-ajouté ici après une suppression
      // absent du cloud sans suppression = l'autre appareil a écrit sans le connaître (écritures croisées) : on le garde et on le renvoie
      if (!out.has(id) || dirty) out.set(id, x);
    }
    // supprimé ici depuis la dernière synchro (pas encore envoyé) : on garde la suppression
    if (!first) for (const id of known) if (!lmap.has(id) && out.has(id)) { out.delete(id); del[id] = del[id] || Date.now(); }
    const merged = sortColl(k, [...out.values()]);
    const needPush = hv(sortColl(k, ritems.filter(x => !rdel[String(x[idf])]))) !== hv(merged) || Object.keys(del).length !== Object.keys(rdel).length;
    applyDoc(k, merged);
    SY.rows[k] = { h: needPush ? 'remote:' + hv(ritems) : hv(docOf(localDocs(), k)), ids: merged.map(x => String(x[idf])), del, at: r.updated_at };
    if (!needPush) delete SY.dirty[k];
  } else {
    if (!first && dirty && dirty.t > rt) { SY.rows[k] = { h: 'remote:' + hv(r.value), at: r.updated_at }; return false; } // modif locale plus récente : elle gagne
    applyDoc(k, r.value);
    SY.rows[k] = { h: hv(docOf(localDocs(), k)), at: r.updated_at };
    delete SY.dirty[k];
  }
  return hv(docOf(localDocs(), k)) !== before;
}
function pushValue(k, d) {
  const v = docOf(d, k);
  if (!isCollKey(k)) return v;
  const idf = collId(k), meta = SY.rows[k] || {}, cur = new Set(v.map(x => String(x[idf]))), del = { ...(meta.del || {}) };
  for (const id of meta.ids || []) if (!cur.has(id) && !del[id]) del[id] = Date.now();
  for (const id of cur) delete del[id];
  // on garde les suppressions 90 jours (assez pour qu'un appareil resté hors ligne les reçoive)
  const old = Date.now() - 90 * 864e5; for (const id of Object.keys(del)) if (del[id] < old) delete del[id];
  return { items: v, del };
}
async function pullRows(since, keys) {
  const sb = await getSB(), out = [];
  for (let from = 0; ; from += 500) {
    let q = sb.from(SB_TABLE).select('key,value,updated_at,synced_at');
    if (since) q = q.gt('synced_at', since);
    if (keys) q = q.in('key', keys);
    const { data, error } = await q.order('synced_at', { ascending: true }).range(from, from + 499);
    if (error) throw error;
    out.push(...(data || [])); if (!data || data.length < 500) break;
  }
  for (const r of out) if (!SY.cursor || r.synced_at > SY.cursor) SY.cursor = r.synced_at;
  return out;
}
async function pushDirty() {
  const keys = Object.keys(SY.dirty); if (!keys.length) return false;
  const sb = await getSB(), d = localDocs(), now = Date.now();
  let changed = false;
  for (let i = 0; i < keys.length; i += 100) {
    const chunk = keys.slice(i, i + 100);
    const vals = Object.fromEntries(chunk.map(k => [k, pushValue(k, d)]));
    const rows = chunk.map(k => ({ user_id: SY.uid, key: k, value: vals[k], updated_at: new Date(isCollKey(k) ? Math.max(now, SY.dirty[k].t) : SY.dirty[k].t).toISOString() }));
    const { data, error } = await sb.from(SB_TABLE).upsert(rows, { onConflict: 'user_id,key' }).select('key,updated_at');
    if (error) throw error;
    const written = new Set((data || []).map(x => x.key));
    for (const k of chunk) {
      if (!written.has(k)) continue;
      const h = hv(docOf(d, k));
      SY.rows[k] = isCollKey(k) ? { h, ids: vals[k].items.map(x => String(x[collId(k)])), del: vals[k].del } : { h };
      if (SY.dirty[k]?.h === h) delete SY.dirty[k];
    }
    // refusé par le serveur (une version plus récente existe déjà) → on la récupère et on fusionne
    const stale = chunk.filter(k => !written.has(k));
    if (stale.length) for (const r of await pullRows(null, stale)) changed = mergeRemote(r) || changed;
  }
  return changed;
}
function syncErrInfo(e) {
  const code = String(e?.code || ''), msg = String(e?.message || e || '');
  if (code === 'PGRST205' || code === '42P01' || /schema cache|relation .* does not exist/i.test(msg))
    return { kind: 'table', msg: 'La table « user_data » n\u2019existe pas encore dans Supabase. Ouvre le projet → SQL Editor, colle le contenu de supabase/schema.sql et clique sur Run, puis « Synchroniser maintenant ».' };
  if (code === '42501' || /row-level security|permission denied/i.test(msg))
    return { kind: 'rls', msg: 'Accès refusé par la sécurité Supabase (RLS). Exécute à nouveau supabase/schema.sql dans le SQL Editor (il recrée les règles), puis réessaie.' };
  if (/^PGRST30/.test(code) || /jwt|refresh token/i.test(msg)) return { kind: 'auth', msg: 'Session expirée : déconnecte-toi puis reconnecte-toi.' };
  if (navigator.onLine === false || /failed to fetch|networkerror|load failed|network|fetcherror|timeout|aborted/i.test(msg))
    return { kind: 'offline', msg: 'Hors ligne : tes modifications sont gardées sur l\u2019appareil et partiront au retour du réseau.' };
  return { kind: 'other', msg: 'Erreur de synchro : ' + msg.slice(0, 160) };
}
const nPending = () => Object.keys(SY.dirty).length;
function rel(t) {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 45) return 'à l\u2019instant'; if (s < 3600) return `il y a ${Math.round(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.round(s / 3600)} h`; return `il y a ${Math.round(s / 86400)} j`;
}
function renderSyncStatus() {
  const el = $('#syncStatus'); if (!el) return;
  if (!sbSession && !SY.err && syncUI.state !== 'busy') { el.textContent = ''; const t = $('#syncDot'); if (t) t.hidden = true; return; }
  const n = nPending(), wait = n ? ` · ${n} modification${n > 1 ? 's' : ''} en attente` : '';
  let st = 'ok', txt;
  if (syncUI.state === 'busy') { st = 'busy'; txt = '🔄 Synchronisation…'; }
  else if (syncUI.state === 'choose') { st = 'warn'; txt = '☁️ Choisis « Fusionner » ou « Remplacer » pour la première synchro.'; }
  else if (SY.err?.kind === 'offline' || navigator.onLine === false) { st = 'offline'; txt = `📴 Hors ligne${wait || ' · rien en attente'}`; }
  else if (SY.err) { st = 'error'; txt = '⚠️ ' + SY.err.msg; }
  else if (SY.lastOk) txt = `☁️ Synchronisé ${rel(SY.lastOk)}${wait}`;
  else txt = '☁️ Pas encore synchronisé';
  el.dataset.state = st; el.textContent = txt;
  const top = $('#syncDot'); if (top) { top.hidden = !sbSession; top.dataset.state = st; top.title = txt; }
}
async function syncNow() {
  if (!sbSession) return false;
  if (SY.uid !== sbSession.user.id) return firstSync(sbSession);
  if (syncBusy) { syncAgain = true; return syncBusy; }
  let changed = false;
  syncBusy = (async () => {
    syncUI.state = 'busy'; renderSyncStatus();
    try {
      syncMarkDirty();
      if (navigator.onLine === false) throw new Error('offline');
      const since = SY.cursor ? new Date(Date.parse(SY.cursor) - 120000).toISOString() : null;
      for (const r of await pullRows(since)) changed = mergeRemote(r) || changed;
      if (changed) persistLocal();
      syncMarkDirty();
      if (await pushDirty()) { changed = true; persistLocal(); syncMarkDirty(); if (nPending()) await pushDirty(); }
      SY.lastOk = Date.now(); SY.err = null;
    } catch (e) { SY.err = syncErrInfo(e); if (SY.err.kind !== 'offline') console.warn('synchro', e); }
    syncUI.state = 'idle'; syncSave(); renderSyncStatus();
    if (changed) syncRender();
  })();
  try { await syncBusy; } finally { syncBusy = null; }
  if (syncAgain) { syncAgain = false; await syncNow(); }
  return changed;
}
function syncRender() {
  const a = document.activeElement;
  if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.closest('.view.active, .sheet')) { syncPendingRender = true; return; } // pas pendant une saisie
  syncPendingRender = false;
  const v = ($('.view.active')?.id || 'view-today').slice(5);
  renderAll(); show(v); toast('☁️ Données mises à jour depuis un autre appareil');
}
function scheduleSync() {
  if (!SY.uid) return;
  clearTimeout(syncDebounce);
  syncDebounce = setTimeout(() => { syncMarkDirty(); renderSyncStatus(); if (sbSession) syncNow(); }, 1500);
}
function startSyncTimers() {
  clearInterval(syncTimer);
  syncTimer = setInterval(() => { if (!document.hidden) syncNow(); else renderSyncStatus(); }, SYNC_EVERY);
}
/* Première synchro sur cet appareil (ou avec un autre compte) */
async function firstSync(session) {
  if (syncBusy) return syncBusy;
  let res;
  syncBusy = (async () => {
    syncUI.state = 'busy'; renderSyncStatus();
    try {
      if (navigator.onLine === false) throw new Error('offline');
      SY.cursor = null;
      const rows = await pullRows(null);
      let mode = !rows.length ? 'push' : !hasData(S) ? 'replace' : null;
      if (!mode) { syncUI.state = 'choose'; renderSyncStatus(); mode = await askMergeMode(rows); }
      if (!mode) { syncUI.state = 'choose'; renderSyncStatus(); res = false; return; }
      if (mode === 'replace' && hasData(S)) await dailySnapshot(); // copie de secours locale avant de remplacer
      SY = { ...syncFresh(), uid: session.user.id, email: session.user.email || '' };
      for (const r of rows) if (!SY.cursor || r.synced_at > SY.cursor) SY.cursor = r.synced_at;
      if (mode === 'replace') {
        const keep = { ai: S.ai, lastBackup: S.lastBackup, backupSnooze: S.backupSnooze };
        S = { ...freshState(), ...keep }; C = shopFresh();
        for (const r of rows) mergeRemote(r, true);
      } else for (const r of rows) mergeRemote(r, true);
      persistLocal(); syncMarkDirty();
      await pushDirty(); persistLocal(); syncMarkDirty();
      SY.lastOk = Date.now(); SY.err = null; res = mode;
      toast(mode === 'push' ? '☁️ Données envoyées dans le cloud' : mode === 'replace' ? '☁️ Données du cloud chargées' : '☁️ Données fusionnées');
    } catch (e) { SY.err = syncErrInfo(e); res = false; if (SY.err.kind !== 'offline') console.warn('synchro', e); }
    syncUI.state = 'idle'; syncSave(); renderSyncStatus();
    if (res) { const v = ($('.view.active')?.id || 'view-today').slice(5); renderAll(); show(v); }
  })();
  try { await syncBusy; } finally { syncBusy = null; }
  return res;
}
function askMergeMode(rows) {
  const days = rows.filter(r => r.key.startsWith('log:')).length, wk = rows.find(r => r.key === 'workouts')?.value?.items?.length || 0;
  const lDays = Object.keys(S.log).length;
  return new Promise(res => {
    let choice = null;
    openSheet(`<h3><svg class="i" aria-hidden="true"><use href="#i-cloud"/></svg> Première synchro</h3>
      <p class="hint">Ton compte contient déjà des données (${days} jour${days > 1 ? 's' : ''} de repas, ${wk} séance${wk > 1 ? 's' : ''}) et cet appareil aussi (${lDays} jour${lDays > 1 ? 's' : ''}, ${S.workouts.length} séance${S.workouts.length > 1 ? 's' : ''}).</p>
      <button class="btn block" id="smMerge"><svg class="i" aria-hidden="true"><use href="#i-refresh"/></svg> Fusionner (recommandé)</button>
      <p class="hint">On garde tout : les repas, séances, pesées et favoris des deux côtés. Pour les objectifs et réglages, ceux du cloud.</p>
      <button class="btn ghost block" id="smReplace"><svg class="i" aria-hidden="true"><use href="#i-cloud"/></svg> Remplacer par les données du cloud</button>
      <p class="hint">Les données de cet appareil sont remplacées. Une copie de secours est gardée dans Réglages → Instantanés.</p>`, () => res(choice));
    $('#smMerge').onclick = () => { choice = 'merge'; closeSheet(); };
    $('#smReplace').onclick = () => { if (!confirm('Remplacer les données de cet appareil par celles du cloud ?')) return; choice = 'replace'; closeSheet(); };
    $('#smMerge').focus();
  });
}

/* ---------- Connexion (e-mail + mot de passe ; pas de lien magique : il ouvrirait Safari au lieu de l'appli) ---------- */
function loadSupabase() {
  if (window.supabase?.createClient) return Promise.resolve();
  return sbLoading ||= new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = SB_JS; s.async = true;
    s.onload = () => (window.supabase?.createClient ? res() : rej(new Error('supabase.js invalide')));
    s.onerror = () => { sbLoading = null; s.remove(); rej(new Error('Impossible de charger la bibliothèque de synchro (hors ligne ?)')); };
    document.head.appendChild(s);
  });
}
async function getSB() {
  if (sbClient) return sbClient;
  await loadSupabase();
  sbClient = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: 'implicit', storageKey: AUTH_KEY } });
  sbClient.auth.onAuthStateChange((ev, session) => {
    // jamais d'appel Supabase directement dans ce rappel (recommandation supabase-js)
    setTimeout(() => {
      const was = sbSession?.user?.id; sbSession = session || null;
      if (ev === 'SIGNED_OUT') { clearInterval(syncTimer); renderAccount(); return; }
      if (session && session.user?.id !== was) { renderAccount(); startSyncTimers(); syncNow(); }
    }, 0);
  });
  return sbClient;
}
function authMsg(html, state = 'error') { const el = $('#authMsg'); if (!el) return; el.innerHTML = html; el.dataset.state = state; el.hidden = !html; }
function authErrText(e) {
  const code = String(e?.code || ''), msg = String(e?.message || '');
  if (code === 'invalid_credentials' || /invalid login/i.test(msg)) return 'E-mail ou mot de passe incorrect.';
  if (code === 'email_not_confirmed' || /not confirmed/i.test(msg)) return 'NOT_CONFIRMED';
  if (code === 'user_already_exists' || /already registered/i.test(msg)) return 'Un compte existe déjà avec cet e-mail : utilise « Se connecter » (ou « Mot de passe oublié »).';
  if (code === 'weak_password' || /password should|weak/i.test(msg)) return 'Mot de passe trop faible : au moins 8 caractères, avec des lettres et des chiffres.';
  if (/rate_limit|over_email_send_rate_limit/.test(code) || /rate limit|too many/i.test(msg)) return 'Trop d\u2019e-mails envoyés d\u2019un coup (limite Supabase gratuite : quelques e-mails par heure). Réessaie plus tard.';
  if (code === 'email_address_invalid' || /invalid.*email|email.*invalid/i.test(msg)) return 'Adresse e-mail invalide.';
  if (code === 'signup_disabled' || /signups not allowed/i.test(msg)) return 'Les inscriptions sont désactivées dans Supabase (Authentication → Sign In / Providers → « Allow new users to sign up »).';
  if (navigator.onLine === false || /fetch|network|load failed/i.test(msg) || e?.status === 0) return 'Pas de connexion internet : réessaie quand tu as du réseau.';
  return 'Erreur : ' + esc(msg || code || 'inconnue');
}
const authCreds = () => ({ email: $('#authEmail').value.trim().toLowerCase(), password: $('#authPass').value });
function notConfirmedMsg(email) {
  authMsg(`📧 Ton adresse n\u2019est pas encore confirmée. Ouvre l\u2019e-mail « Confirm your signup » envoyé à <b>${esc(email)}</b> et touche le lien, puis reviens ici et connecte-toi.
    <button class="btn ghost block small mt8" type="button" id="authResend">Renvoyer l\u2019e-mail de confirmation</button>`, 'warn');
  $('#authResend').onclick = async () => {
    try { const sb = await getSB(); const { error } = await sb.auth.resend({ type: 'signup', email, options: { emailRedirectTo: SITE_URL } }); if (error) throw error; authMsg('📧 E-mail de confirmation renvoyé. Pense à regarder les spams.', 'ok'); }
    catch (e) { authMsg(authErrText(e)); }
  };
}
async function authRun(btn, fn) {
  const b = $(btn); if (b.disabled) return; b.disabled = true; authMsg('');
  try { await fn(await getSB()); } catch (e) { authMsg(esc(e.message || 'Erreur')); } finally { b.disabled = false; }
}
async function doLogin(e) {
  e?.preventDefault();
  const { email, password } = authCreds();
  if (!email || !password) return authMsg('Entre ton e-mail et ton mot de passe.');
  await authRun('#authLogin', async sb => {
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) { const t = authErrText(error); return t === 'NOT_CONFIRMED' ? notConfirmedMsg(email) : authMsg(t); }
    $('#authPass').value = ''; authMsg(''); await onSignedIn(data.session);
  });
}
async function doSignup() {
  const { email, password } = authCreds();
  if (!/^\S+@\S+\.\S+$/.test(email)) return authMsg('Entre une adresse e-mail valide.');
  if (password.length < 8) return authMsg('Choisis un mot de passe d\u2019au moins 8 caractères.');
  await authRun('#authSignup', async sb => {
    const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: SITE_URL } });
    if (error) { const t = authErrText(error); return authMsg(t === 'NOT_CONFIRMED' ? 'Compte créé, confirme ton e-mail.' : t); }
    if (data.session) { $('#authPass').value = ''; return onSignedIn(data.session); }
    if (data.user && Array.isArray(data.user.identities) && !data.user.identities.length) return authMsg('Un compte existe déjà avec cet e-mail : utilise « Se connecter » (ou « Mot de passe oublié »).');
    authMsg(`✅ Compte créé. Supabase t\u2019a envoyé un e-mail de confirmation à <b>${esc(email)}</b> : touche le lien, puis reviens dans l\u2019appli et touche « Se connecter ».<br><small>Le lien s\u2019ouvre dans Safari, c\u2019est normal. Reviens ensuite dans Coach Killian depuis l\u2019écran d\u2019accueil.</small>`, 'ok');
  });
}
async function doReset() {
  const { email } = authCreds();
  if (!/^\S+@\S+\.\S+$/.test(email)) return authMsg('Entre d\u2019abord ton adresse e-mail ci-dessus, puis touche « Mot de passe oublié ».');
  await authRun('#authReset', async sb => {
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: SITE_URL });
    if (error) return authMsg(authErrText(error));
    authMsg(`📧 Si un compte existe pour <b>${esc(email)}</b>, un e-mail « Reset password » arrive. Touche le lien : il ouvre la page dans Safari où tu choisis un nouveau mot de passe. Ensuite, connecte-toi ici avec ce nouveau mot de passe.`, 'ok');
  });
}
async function doLogout() {
  if (!confirm('Se déconnecter ? Tes données restent sur cet appareil ; la synchro reprendra quand tu te reconnecteras.')) return;
  try { const sb = await getSB(); await sb.auth.signOut({ scope: 'local' }); } catch { }
  sbSession = null; clearInterval(syncTimer); renderAccount(); toast('Déconnecté');
}
async function onSignedIn(session) {
  sbSession = session; renderAccount(); startSyncTimers();
  await syncNow();
  try { await publishCard(); await loadFriends(); renderFriends(); renderPlayerCard(); } catch (e) { console.warn('friends', e); }
}
function renderAccount() {
  if (!$('#syncCard')) return;
  const inn = !!sbSession;
  $('#syncOut').hidden = inn; $('#syncIn').hidden = !inn;
  if (inn) $('#syncEmail').textContent = sbSession.user?.email || SY.email || '';
  else if (SY.email && !$('#authEmail').value) $('#authEmail').value = SY.email;
  renderSyncStatus();
}
/* Lien reçu par e-mail ouvert dans le navigateur (#access_token=…&type=recovery|signup, ou #error=…) */
async function handleAuthHash() {
  const p = new URLSearchParams(AUTH_HASH);
  show('settings');
  if (p.get('error') || p.get('error_code')) {
    const expired = /expired|otp_expired/i.test(p.get('error_code') + ' ' + p.get('error_description'));
    authMsg(expired ? '⏰ Ce lien a expiré ou a déjà servi. Demande un nouvel e-mail (« Mot de passe oublié » ou « Créer un compte » → renvoyer).' : 'Lien invalide : ' + esc(p.get('error_description') || p.get('error')));
    return;
  }
  try {
    const sb = await getSB();
    const { data, error } = await sb.auth.setSession({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token') });
    if (error) throw error;
    if (p.get('type') === 'recovery') return openNewPassword(data.session);
    authMsg('✅ E-mail confirmé ! Si tu utilises l\u2019appli installée sur l\u2019écran d\u2019accueil, ouvre-la et connecte-toi avec ton e-mail et ton mot de passe.', 'ok');
    await onSignedIn(data.session);
  } catch (e) { authMsg(authErrText(e)); }
}
function openNewPassword(session) {
  openSheet(`<h3><svg class="i" aria-hidden="true"><use href="#i-lock"/></svg> Nouveau mot de passe</h3>
    <p class="hint">Pour <b>${esc(session?.user?.email || '')}</b>. Au moins 8 caractères.</p>
    <label>Nouveau mot de passe<input type="password" id="npPass" autocomplete="new-password" minlength="8"></label>
    <button class="btn block mt8" id="npSave">Enregistrer</button>
    <div class="ai-error" id="npErr" hidden></div>`);
  $('#npSave').onclick = async () => {
    const pw = $('#npPass').value; if (pw.length < 8) { $('#npErr').hidden = false; $('#npErr').textContent = 'Au moins 8 caractères.'; return; }
    const sb = await getSB(); const { error } = await sb.auth.updateUser({ password: pw });
    if (error) { $('#npErr').hidden = false; $('#npErr').innerHTML = authErrText(error); return; }
    closeSheet(); authMsg('✅ Mot de passe changé. Dans l\u2019appli de l\u2019écran d\u2019accueil, connecte-toi avec ce nouveau mot de passe.', 'ok');
    await onSignedIn(session);
  };
}
function bindSync() {
  $('#authForm').onsubmit = doLogin;
  $('#authSignup').onclick = doSignup;
  $('#authReset').onclick = doReset;
  $('#authLogout').onclick = doLogout;
  $('#authPassToggle').onclick = () => { const i = $('#authPass'); i.type = i.type === 'password' ? 'text' : 'password'; };
  $('#syncNowBtn').onclick = async () => { const b = $('#syncNowBtn'); b.disabled = true; await syncNow(); b.disabled = false; if (!SY.err) toast('☁️ Synchronisé'); };
  let lastFocus = 0;
  const onBack = () => { if (!sbSession || document.hidden || Date.now() - lastFocus < 15000) return; lastFocus = Date.now(); syncNow(); };
  document.addEventListener('visibilitychange', onBack);
  window.addEventListener('focus', onBack);
  window.addEventListener('online', () => { if (sbSession) syncNow(); else renderSyncStatus(); });
  window.addEventListener('offline', renderSyncStatus);
  document.addEventListener('focusout', () => setTimeout(() => { if (syncPendingRender && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) syncRender(); }, 300));
  setInterval(renderSyncStatus, 30000);
}
async function initSync() {
  renderAccount();
  if (AUTH_HASH) return handleAuthHash();
  let hasAuth = false; try { hasAuth = !!localStorage.getItem(AUTH_KEY); } catch { }
  if (!hasAuth) return; // jamais connecté : on ne charge même pas la bibliothèque
  try {
    const sb = await getSB();
    const { data } = await sb.auth.getSession();
    if (data?.session) await onSignedIn(data.session);
  } catch (e) { SY.err = syncErrInfo(e); renderSyncStatus(); }
}

/* ---------- Fiche (bottom sheet) ---------- */
let sheetOnClose = null;
function openSheet(html, onClose) {
  $('#sheetBody').innerHTML = html; $('#sheetBackdrop').hidden = false; sheetOnClose = onClose || null;
}
function closeSheet() {
  $('#sheetBackdrop').hidden = true; $('#sheetBody').innerHTML = '';
  if (sheetOnClose) { const f = sheetOnClose; sheetOnClose = null; f(); }
}

/* ---------- Navigation ---------- */
function openFreeTraining() {
  if (window.FullBody?.data().draft) return toast('Termine ta séance guidée avant de passer au mode libre.');
  $('#otherTraining').hidden = false;
  show('train');
}
function show(view) {
  if (view !== 'train') $('#otherTraining').hidden = true;
  if (syncPendingRender) { syncPendingRender = false; renderAll(); }
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === view));
  $('#datenav').style.visibility = (view === 'today' || view === 'add' || (view === 'recipes' && recipeMode !== 'courses')) ? 'visible' : 'hidden';
  if (view === 'train') renderTrain();
  if (view === 'progress') { renderProgress(); if (sbSession) loadFriends().then(() => { renderFriends(); renderPlayerCard(); }); }
  renderSessSticky(); renderRest();
  if (view === 'settings') renderSettings();
  if (view === 'add') renderPresets();
  if (view === 'recipes') { if (recipeMode === 'courses') renderShop(); else if (recipeMode === 'frigo') renderFrigo(); else if (recipeMode === 'produits') { if (typeof renderProducts === 'function') renderProducts(); } else renderRecipes(); }
  if (view !== 'progress' && view !== 'train') window.refreshStudio?.(view);
  window.scrollTo(0, 0);
  history.replaceState(null, '', '#' + (view === 'recipes' && recipeMode !== 'recipes' ? recipeMode : view));
}
function renderAll() { renderRest(); renderToday(); renderPresets(); renderBase(); renderRecipes(); renderShop(); renderFrigo(); renderTrain(); renderExLib(); renderProgress(); renderSettings(); }

/* ---------- Événements ---------- */
function bind() {
  $$('.tab').forEach(t => t.onclick = () => show(t.dataset.view));
  document.addEventListener('click', e => {
    const alt = e.target.closest('[data-othersess]');
    if (alt) { const t = alt.dataset.othersess; startSession(t); return; }
    if (e.target.closest('#startSession')) { startSession(); return; }
    if (e.target.closest('#cancelSession')) { cancelSession(); return; }
    if (e.target.closest('#cardDetail')) { openSheet(cardDetailHtml(computeCard())); return; }
    if (e.target.closest('#cardShare')) { shareCard().then(h => { if (h && h !== 'abort') toast(h === 'share' ? 'Carte prête à envoyer' : 'Carte enregistrée'); }).catch(err => toast(String(err.message || err))); return; }
    if (e.target.closest('#cardPhotoBtn')) { pickCardPhoto(); return; }
    const ph = e.target.closest('[data-cardphoto]');
    if (ph) { S.profile.cardPhotoId = ph.dataset.cardphoto; save(); closeSheet(); renderPlayerCard(); toast('Photo ajoutée à la carte (reste sur cet appareil)'); return; }
    if (e.target.closest('#cardPhotoClear')) { delete S.profile.cardPhotoId; save(); closeSheet(); renderPlayerCard(); return; }
    if (e.target.closest('#copyFriendCode')) { const c = friendCode(); navigator.clipboard?.writeText(c).then(() => toast('Code copié')).catch(() => toast(c)); return; }
    if (e.target.closest('#refreshFriends')) { loadFriends().then(async () => { await publishCard(); renderFriends(); }); return; }
    const acc = e.target.closest('[data-faccept]'); if (acc) { respondFriend(acc.dataset.faccept, true); return; }
    const rej = e.target.closest('[data-freject]'); if (rej) { respondFriend(rej.dataset.freject, false); return; }
    const cmp = e.target.closest('[data-compare]'); if (cmp) { openCompare(cmp.dataset.compare); return; }
  });
  document.addEventListener('submit', e => {
    if (e.target.id === 'addFriendForm') { e.preventDefault(); addFriendByCode($('#addFriendCode')?.value); }
  });
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-goto]'); if (go) show(go.dataset.goto);
    if (e.target.closest('[data-close]')) closeSheet();
  });
  const shift = n => { curDate = addDays(curDate, n); renderToday(); if ($('#view-train').classList.contains('active')) renderTrain(); };
  $('#prevDay').onclick = () => shift(-1);
  $('#nextDay').onclick = () => shift(1);
  $('#dateLabel').onclick = () => { curDate = todayKey(); renderToday(); };

  $('#entries').addEventListener('click', e => {
    const st = e.target.closest('[data-star]');
    if (st) { const en = entries().find(x => x.id === st.dataset.star); if (en) { toggleFav(en); renderToday(); } return; }
    const d = e.target.closest('[data-del]');
    if (d) { const en = entries().find(x => x.id === d.dataset.del); if (en && confirm(`Supprimer « ${en.name} » ?`)) delEntry(en.id); return; }
    const ph = e.target.closest('[data-photo]');
    if (ph) { const en = entries().find(x => x.id === ph.dataset.photo); if (en) openEntryPhoto(en); }
  });

  $('#portionChips').addEventListener('click', e => {
    const c = e.target.closest('[data-m]'); if (!c) return;
    portion = +c.dataset.m; $$('#portionChips .chip').forEach(x => x.classList.toggle('active', x === c)); renderPresets();
  });
  $('#presets').addEventListener('click', e => {
    const rl = e.target.closest('[data-recipe]'); if (rl) { e.stopPropagation(); openRecipe(rl.dataset.recipe); return; }
    const b = e.target.closest('[data-preset]'); if (!b) return;
    const p = S.presets.find(x => x.id === b.dataset.preset);
    addEntry(scaled(p, portion), portionLabel(portion));
  });
  // appui long sur un repas rapide = ouvrir sa recette
  let lpTimer = null, lpFired = false;
  $('#presets').addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-preset]'); lpFired = false; if (!b || !recipeById(b.dataset.preset)) return;
    lpTimer = setTimeout(() => { lpFired = true; openRecipe(b.dataset.preset); }, 550);
  });
  ['pointerup', 'pointerleave', 'pointercancel', 'pointermove'].forEach(t => $('#presets').addEventListener(t, e => {
    if (t === 'pointermove' && Math.abs(e.movementX) + Math.abs(e.movementY) < 4) return;
    clearTimeout(lpTimer);
  }));
  $('#presets').addEventListener('click', e => { if (lpFired) { e.stopImmediatePropagation(); lpFired = false; } }, true);
  $('#presets').addEventListener('contextmenu', e => { if (e.target.closest('[data-preset]')) e.preventDefault(); });
  $('#recipeFilter').addEventListener('input', renderRecipes);
  $('#recipeCats').addEventListener('click', e => { const c = e.target.closest('[data-rc]'); if (c) { recipeCat = c.dataset.rc; renderRecipes(); } });
  $('#recipeList').addEventListener('click', e => { const li = e.target.closest('[data-recipe]'); if (li) openRecipe(li.dataset.recipe); });
  $('#newPresetBtn').onclick = () => openPresetEditor(null);
  $('#newPresetBtn2').onclick = () => openPresetEditor(null);
  $('#presetAdmin').addEventListener('click', e => { const b = e.target.closest('[data-edit]'); if (b) openPresetEditor(b.dataset.edit); });
  $('#restorePresets').onclick = () => {
    if (!confirm(`Remettre les ${DEFAULT_PRESETS.length} repas par défaut (tes repas perso sont gardés) ?`)) return;
    const custom = S.presets.filter(p => p.id.startsWith('u-'));
    S.presets = DEFAULT_PRESETS.map(p => ({ ...p })).concat(custom); save(); renderPresets(); toast('Repas restaurés');
  };

  $('#searchForm').onsubmit = e => { e.preventDefault(); $('#searchInput').blur(); doSearch($('#searchInput').value); };
  $('#results').addEventListener('click', e => { const li = e.target.closest('[data-res]'); if (li) openGramsSheet(lastResults[+li.dataset.res], 'Open Food Facts'); });
  $('#barcodeForm').onsubmit = e => { e.preventDefault(); stopDictation(); lookupBarcode($('#barcodeInput').value); };
  $('#barcodeMic').onclick = () => startDictation($('#barcodeInput'), $('#barcodeVoiceStatus'), $('#barcodeMic'), code => lookupBarcode(code));
  micHint($('#barcodeVoiceStatus'));
  $('#scanBtn').onclick = startScan;
  $('#baseFilter').addEventListener('input', renderBase);
  $('#baseList').addEventListener('click', e => { const li = e.target.closest('[data-base]'); if (li) openGramsSheet(BASE_FOODS.find(f => f.name === li.dataset.base), 'Aliment de base'); });
  $('#manualBtn').onclick = openManual;
  $('#photoInput').onchange = e => { onPhoto(e.target.files[0]); e.target.value = ''; };
  $('#photoGoAI').onclick = e => { e.preventDefault(); goAISettings(); };
  bindAISettings(); bindOpenaiSettings();
  bindShop();
  bindFrigo();
  bindSync();
  $('#syncDot').onclick = () => show('settings');

  $('#openFreeTraining').onclick = openFreeTraining;
  $('#backToGuided').onclick = () => { $('#otherTraining').hidden = true; show('train'); };
  $('#exerciseQuery').oninput = renderExLib;
  $('#sessionSeg').addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b || b.dataset.s === S.draft.type) return;
    const filled = S.draft.ex.some(x => x.sets.some(s => s.r !== '' || s.w !== ''));
    if (filled && !confirm('Changer de séance efface ce que tu as saisi. Continuer ?')) return;
    S.draft = newDraft(b.dataset.s); save(); renderTrain();
  });
  $('#sessionExercises').addEventListener('input', e => {
    const inp = e.target.closest('input[data-f]'); if (!inp) return;
    const i = +inp.closest('[data-ex]').dataset.ex, j = +inp.closest('[data-set]').dataset.set;
    S.draft.ex[i].sets[j][inp.dataset.f] = inp.value; save();
  });
  $('#sessionExercises').addEventListener('click', e => {
    const ok = e.target.closest('[data-ok]'); if (!ok) return;
    const i = +ok.closest('[data-ex]').dataset.ex, j = +ok.closest('[data-set]').dataset.set;
    const s = S.draft.ex[i].sets[j];
    // un tap sur ✓ reprend la perf précédente si les champs sont vides
    const row = ok.closest('.set'), wI = row.querySelector('[data-f=w]'), rI = row.querySelector('[data-f=r]');
    if (!s.ok && s.r === '' && rI.placeholder && rI.placeholder !== 'reps') { s.r = rI.placeholder; rI.value = s.r; if (s.w === '' && !/kg/.test(wI.placeholder)) { s.w = wI.placeholder; wI.value = s.w; } }
    s.ok = !s.ok; ok.classList.toggle('on', s.ok);
    if (s.ok && S.draft && !S.draft.t0) { S.draft.t0 = Date.now(); renderSessSticky(); tickSessChrono(); }
    save();
    if (s.ok) { // série validée → minuteur de repos (sauf après la toute dernière série)
      const last = i === S.draft.ex.length - 1 && S.draft.ex[i].sets.every(x => x.ok);
      if (!last) startRest(restFor(S.draft.ex[i].name), `Repos · ${S.draft.ex[i].name}`);
    }
  });
  $('#finishSession').onclick = finishSession;
  $('#restMinus').onclick = () => adjustRest(-15);
  $('#restPlus').onclick = () => adjustRest(15);
  $('#restStop').onclick = stopRest;
  $('#restMin').onclick = () => { if (!S.rest) return; S.rest.mini = !S.rest.mini; save(); renderRest(); };
  $('#restBar').addEventListener('click', e => {
    if (!S.rest?.mini) return;
    if (e.target.closest('#restStop, #restMinus, #restPlus, #restMin')) return;
    S.rest.mini = false; save(); renderRest();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { renderRest(); if (curDate !== todayKey() && $('#view-today').classList.contains('active')) renderToday(); } });
  $('#warmup').addEventListener('click', e => {
    const b = e.target.closest('[data-warm]'); if (!b) return;
    const a = b.dataset.warm;
    if (a === 'start') { S.draft.warm = { on: true, done: [], started: Date.now() }; save(); startRest(300, '🔥 Échauffement général', true); }
    if (a === 'skip') { S.draft.warm = { skip: true, done: [] }; save(); }
    if (a === 'reset') { S.draft.warm = {}; save(); }
    renderWarmup();
  });
  $('#warmup').addEventListener('change', e => {
    const c = e.target.closest('[data-wi]'); if (!c) return;
    const w = S.draft.warm ||= { on: true, done: [] }, i = +c.dataset.wi, P = warmupPlan(S.draft.type);
    w.done = c.checked ? [...new Set([...(w.done || []), i])] : (w.done || []).filter(x => x !== i);
    save();
    if (w.done.length >= P.items.length) { if (S.rest?.warm) stopRest(); toast('🔥 Échauffé ! Première série de travail'); }
    else if (i === P.nGen - 1 && c.checked && S.rest?.warm) stopRest();
    renderWarmup();
  });
  $('#exChartSel').onchange = e => { exChartName = e.target.value; renderExChart(); };
  $('#exMetric').addEventListener('click', e => { const c = e.target.closest('[data-xm]'); if (c) { exChartMetric = c.dataset.xm; renderExChart(); } });
  $('#phyPose').addEventListener('click', e => { const c = e.target.closest('[data-pose]'); if (c) { phPose = c.dataset.pose; renderPhysique(); } });
  $('#phyInput').onchange = e => { if (e.target.files.length) addPhysiquePhotos(e.target.files); e.target.value = ''; };
  $('#phyTimeline').addEventListener('click', e => { const b = e.target.closest('[data-phy]'); if (b) openPhysique(b.dataset.phy); });
  $('#phyCompare').addEventListener('change', e => { if (e.target.matches('#phyA,#phyB')) renderPhysique(); });
  $('#phyCompare').addEventListener('click', e => {
    const c = e.target.closest('[data-cpose]'); if (c) { phCmpPose = c.dataset.cpose; renderPhysique(); return; }
    if (e.target.closest('#phyAnalyze')) analyzePhysique();
  });
  $('#shakerBtn').onclick = () => { const p = shakerPreset(); if (p) addEntry(scaled(p, 1), '1 shaker'); };
  $('#shakerSel').onchange = e => { S.shakerId = e.target.value; save(); renderShakerSettings(); renderShakerBtn(); };
  $('#shakerEdit').onclick = () => { const p = shakerPreset(); if (p) openPresetEditor(p.id); };
  $('#favList').addEventListener('click', e => {
    const u = e.target.closest('[data-unfav]');
    if (u) { e.stopPropagation(); S.favs = S.favs.filter(f => f.id !== u.dataset.unfav); save(); renderFavs(); renderToday(); toast('Retiré des favoris'); return; }
    const b = e.target.closest('[data-fav]'); if (!b) return;
    const f = S.favs.find(x => x.id === b.dataset.fav); if (f) { addEntry(f, f.qty || '⭐ favori'); renderFavs(); }
  });
  $('#redoYesterday').onclick = redoYesterday;
  $('#snapList').addEventListener('click', e => { const b = e.target.closest('[data-snap]'); if (b) restoreSnapshot(b.dataset.snap); });
  $('#snapNow').onclick = async () => { const ok = await dailySnapshot(); renderBackupSettings(); toast(ok ? '✓ Instantané du jour enregistré' : 'Rien à sauvegarder pour l\u2019instant'); };
  $('#sessionExercises').addEventListener('click', e => { const b = e.target.closest('[data-exphoto]'); if (b) openExercise(b.dataset.exphoto, +b.dataset.i); });
  $('#exLib').addEventListener('click', e => { const li = e.target.closest('[data-exo]'); if (li) openExercise(li.dataset.exo); });
  $('#exLibChips').addEventListener('click', e => { const c = e.target.closest('[data-g]'); if (c) { exLibGroup = c.dataset.g; renderExLib(); } });
  $('#sessionHistory').addEventListener('click', e => {
    const b = e.target.closest('[data-delw]'); if (!b || !confirm('Supprimer cette séance ?')) return;
    S.workouts = S.workouts.filter(w => w.id !== b.dataset.delw); save(); renderTrain(); renderToday();
  });

  $('#weightForm').onsubmit = e => {
    e.preventDefault();
    const kg = parseFloat(String($('#weightInput').value).replace(',', '.')), date = $('#weightDate').value || todayKey();
    if (!(kg > 30 && kg < 250)) return toast('Poids invalide');
    S.weights = S.weights.filter(w => w.date !== date).concat({ date, kg: r1(kg) });
    save(); $('#weightInput').value = ''; renderProgress(); toast('Poids enregistré');
  };
  $('#weightList').addEventListener('click', e => {
    const b = e.target.closest('[data-delkg]'); if (!b) return;
    S.weights = S.weights.filter(w => w.date !== b.dataset.delkg); save(); renderProgress();
  });

  $('#goalsForm').onsubmit = e => {
    e.preventDefault(); const f = e.target.elements;
    for (const k of ['kcal', 'p', 'g', 'l']) S.goals[k] = Math.max(0, +f[k].value || DEFAULT_GOALS[k]);
    S.profile.startW = +f.startW.value || 64; S.profile.goalW = +f.goalW.value || 75;
    save(); renderToday(); toast('Objectifs enregistrés');
  };
  $('#exportBtn').onclick = exportData;
  $('#importInput').onchange = e => { if (e.target.files[0]) importData(e.target.files[0]); e.target.value = ''; };
  $('#resetBtn').onclick = async () => {
    if (!confirm('Effacer définitivement toutes les données de cet appareil, y compris photos physique, instantanés, et session ? Cette action est irréversible. Fais une sauvegarde avant si nécessaire. Les données déjà synchronisées dans Supabase ne seront pas supprimées.')) return;
    const btn = $('#resetBtn'); btn.disabled = true;
    try {
      await clearPrivateStorage();
      clearTimeout(snapTimer); clearTimeout(syncDebounce); clearInterval(syncTimer);
      if (sbClient) { try { await sbClient.auth.signOut({ scope: 'local' }); } catch (e) { console.warn('déconnexion', e); } }
      for (const key of [STORE_KEY, SHOP_KEY, FRIGO_KEY, AI_KEY_STORE, OPENAI_KEY_STORE, OPENAI_MODEL_STORE, SYNC_KEY, AUTH_KEY, 'coachKillian.cardOvr', 'coachKillian.personal.v1']) localStorage.removeItem(key);
      location.reload();
    } catch (e) {
      console.warn('effacement', e); toast('Effacement impossible : réessaie.'); btn.disabled = false;
    }
  };

  $('#sheetBackdrop').addEventListener('click', e => { if (e.target.id === 'sheetBackdrop') closeSheet(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheetBackdrop').hidden) closeSheet(); });
}

/* ---------- Démarrage ---------- */
bind();
renderAll();
{ const h = (location.hash || '').slice(1); if (h === 'courses' || h === 'frigo' || h === 'produits') { recipeMode = h; setRecipeMode(h); } show(h === 'courses' || h === 'frigo' || h === 'produits' ? 'recipes' : ['today', 'add', 'recipes', 'train', 'progress', 'coach', 'settings'].includes(h) ? h : 'today'); }
initSync();
// stockage : persistant si possible, instantané du jour, détection d'un effacement par iOS
requestPersist();
if (freshStart) idbAll('snaps').then(all => { const s = all.filter(x => x.data && hasData(x.data)).sort((a, b) => b.day.localeCompare(a.day))[0]; if (s && !hasData(S)) { wipedSnap = s; renderBackupBanner(); } }).catch(() => { });
else dailySnapshot();
window.CoachKillian = { get recipes() { return RECIPES; }, allRecipes, recipeById, extractJSON, normalizeAI, get state() { return S; }, get courses() { return C; }, get frigo() { return FR; }, frigoDetectPrompt, frigoRecipePrompt, normalizeRecipes, parseSpokenDigits, eanValid, restFor, sessionSeconds, warmupSeconds, epley, exHistory, detectPRs, warmupPlan, weeklyReview, normalizePhysique, physiquePrompt, stripBF, dailySnapshot, idbAll, shareBackup, get persist() { return persistState; }, syncNow, syncDocs: localDocs, get sync() { return SY; }, get syncState() { return { busy: !!syncBusy, ui: syncUI.state, pending: nPending(), err: SY.err }; }, get session() { return sbSession; }, syncErrInfo, mergeRemote, syncMarkDirty, getBarcodeDetector, loadBarcodePolyfill, sessionStreak, nextPlanned, weekStatus, coachLine, computeCard, compareComment, cardDetailHtml, shareCard, futCardHtml, cardTier, cardPos, cardTierLabel, startSession, cancelSession, friendCode, publishCard, loadFriends, get friends() { return friendsCache; } }; // pour le débogage / les tests

# Coach Killian

Application web progressive (PWA) de suivi **nutrition** et **musculation**, en français, utilisable hors ligne sur iPhone, iPad et Mac.

- **En ligne :** https://gerskill.github.io/coach-killian/
- **Dépôt :** https://github.com/gerskill/coach-killian (public, GitHub Pages depuis `main`)
- **Version actuelle :** appli **v37** · cache du service worker **`coach-killian-v37`**
- **Stack :** HTML, CSS et JavaScript vanilla, sans framework ni étape de build

Ce README décrit ce qui est réellement dans le code, pour qu’un lecteur (humain ou assistant) puisse comprendre l’application sans tout relire.

## Nouveautés v37

- Prix en 1 tap dans **Produits** : le prix CHF de chaque carte est un bouton (`2,29 CHF ✎`). Un petit éditeur s’ouvre sur la carte (OK, Annuler, Entrée, Échap). Le prix modifié est marqué comme modifié par l’utilisateur et n’est pas écrasé par une future mise à jour du catalogue.
- **Clé API OpenAI (ChatGPT)** dans Réglages : stockée uniquement sur l’appareil (`coachKillian.openaiKey`, modèle `coachKillian.openaiModel`, défaut `gpt-4o-mini`). Jamais synchronisée ni exportée.
- Frigo IA, photo de repas, scan d’étiquette produit et analyse photo de physique utilisent cette clé quand elle est enregistrée. Sans clé, l’appli indique Réglages → Clé API OpenAI et garde le copier-coller vers l’assistant.

## Nouveautés v36

- Produits pré-remplis avec des prix relevés le 27 décembre 2026 chez Lidl Suisse et Aldi Suisse : ingrédients de base des recettes, plus la tablette de chocolat noir 90 %. Les prix sont indicatifs et modifiables. Les produits déjà ajoutés ou modifiés par l’utilisateur ne sont pas écrasés (`PRODUCTS_REV` 2).
- Budget des courses : si le même produit existe chez Lidl et Aldi, l’estimation prend le moins cher aux 100 g.

## Nouveautés v35

- Nouvel onglet **Produits** dans Recettes : **Recettes | Courses | Frigo | Produits**.
- Mes produits : produits des magasins suisses (Coop, Migros, Lidl, Aldi, Denner, Autre) avec prix en CHF, taille du paquet, macros pour 100 g ou 100 ml, note. Filtre par magasin et recherche. La liste démarre vide : aucun prix n’est inventé. Pour pré-remplir des produits envoyés en photo, les ajouter à `DEFAULT_PRODUCTS` dans `products.js` puis augmenter `PRODUCTS_REV`.
- **Composer un repas / une recette** : produits + quantités, calcul en direct des kcal, protéines, glucides, lipides et du coût en CHF, avec le détail par portion. Actions : ajouter au journal, enregistrer dans Mes recettes, ajouter à la liste de courses (suivi dans « Menus sélectionnés »).
- Courses : prix estimé en CHF sur les articles qui correspondent à un produit enregistré, et ligne **Budget estimé**.
- Bouton « Scanner l’étiquette (IA) » : pré-remplit la fiche si une clé API OpenAI est enregistrée dans Réglages ; sinon la saisie manuelle reste possible.
- Stockage `coachKillian.produits`, synchro Supabase clé `products` (fusion par id).

## Nouveautés v34

- Échauffement adapté au matériel de Killian : corde à sauter et poids du corps, sans rameur ni élastique. Séances A et B, et échauffement de la séance full body guidée.

## Nouveautés v33

- Liste de courses : section **Menus sélectionnés** avec un × par recette, qui retire les quantités ajoutées par cette recette. Chaque article a un × (cible tactile 40 px). Bouton **Tout vider**, avec confirmation. La fiche recette indique si elle est déjà dans la liste et permet de la retirer.
- 7 plats bœuf, porc ou veau, sans poulet.

## Nouveautés v32

- 5 shakers maison aux flocons d’avoine (60 à 80 g), avec et sans whey. Le filtre Shakers passe à 12 recettes.
- Macros des 7 shakers déjà présents recalculées ingrédient par ingrédient d’après la table Ciqual 2025 (whey : USDA). Les kcal affichées restent égales à 4 × protéines + 4 × glucides + 9 × lipides. Une valeur déjà modifiée par l’utilisateur n’est pas écrasée.

## Nouveautés v31

- Recettes : filtres **Entrées** et **Desserts**, 6 entrées, 7 plats, 6 desserts et 6 shakers maison. Le filtre Jus et les recettes de maman sont conservés.

## Nouveautés v30

- Deux photos par mouvement directement sur la séance et pendant les séries, agrandissables et disponibles hors ligne après la mise à jour. Les fentes arrière utilisent la paire Dumbbell_Rear_Lunge. Les 46 fichiers photo ajoutés proviennent de free-exercise-db.

- Un seul départ dans Séance, suivi de l’échauffement puis des six exercices polyarticulaires. La saisie se fait au fil des séries. Les tractions avec appui des pieds sont distinguées des tractions libres.
- La bibliothèque facultative est repliée sous la séance. Elle propose une recherche et des filtres par groupe musculaire, matériel ou curl. Les mouvements sans photo conservent une fiche technique textuelle.
- Dans Séance, le programme principal garde les mêmes six mouvements pendant 42 jours à partir de la première séance enregistrée. Le calendrier prévoit 21 séances. En cas de décalage, la séance suivante respecte un jour de repos après la dernière séance réalisée.
- Environ 1 h 09 avec échauffement, séries légères, 15 séries de travail et pauses. Les pauses démarrent à la validation de chaque étape. Compter 30 s entre les étapes d’échauffement, 1 min 30 après la série légère et entre les séries de travail, et 2 min 30 pour changer d’exercice. À 90 minutes, la séance s’arrête et les séries validées restent à enregistrer.
- Au bilan, la première et la dernière séance comparables déterminent les variantes proposées. Pour chaque mouvement, il faut toutes les séries à charge uniforme dans chaque séance, et une hausse de charge ou du total des répétitions sans baisse de l’autre indicateur. Au poids du corps, les répétitions sont comparées à assistance identique. On peut conserver les exercices.
- Les anciennes séances et l’éditeur restent disponibles dans Réglages → Programmes libres et ancien mode A/B.

## Nouveautés v26

- Coach affiche la journée, les séances, les repas et un accès direct au jus. Le bilan d’humeur local est facultatif et replié.
- Les autres bilans locaux de la v25 restent consultables sur demande dans Réglages → Confidentialité et santé → Ouvrir mon suivi privé. Ils ne figurent ni dans la vue quotidienne ni dans les demandes générales.
- La vérification des mises à jour reprend au retour dans l’application. Le bouton d’actualisation est disponible aussi dans les réglages. La page [actualiser.html](./actualiser.html) vérifie la mise à jour dans le navigateur utilisé et rouvre le Coach sans vider les données.

## Nouveautés v25

- Recettes : nouveau filtre Jus, recette carotte-betterave-citron-gingembre, repas rapide, ingrédients dans la base alimentaire et ajout aux courses. Macros indicatives pour la version mixée non filtrée.
- Coach personnel : bilan quotidien de l’humeur, des envies et du suivi tabac/cannabis, historique des jours renseignés, aide en cas d’envie et demandes modifiables pour ChatGPT ou Grok. Ce suivi personnel reste sur cet appareil (ni synchronisé ni exporté), effaçable depuis le Coach ou les réglages.

## Nouveautés v24

- Réglages : choix du niveau et des cartes de la journée. Depuis la v17, ouvrir en ligne puis relancer après le téléchargement. Ne pas effacer les données du site. Pour les prochaines versions, utiliser « Vérifier les mises à jour » puis « Actualiser ».
- Nutrition : propositions selon les macros restantes, planning, courses en CHF, conversion cru/cuit et apports renseignés. Les valeurs inconnues ne sont pas des zéros.
- Séance : programmes modifiables, carte musculaire, séries avec RIR et RPE, repos, supersets, séries dégressives et cycles à avancer manuellement. Les démonstrations alternent deux photos.
- Progrès : hydratation, ressenti, mensurations, graphiques sur 7/30/90 jours, comparaison photo locale et export CSV mensuel.
- Coach : XP, badges, défis à deux avec saisie manuelle, demandes modifiables à copier dans ChatGPT ou Grok. Aucun envoi automatique aux assistants.
- Avec la synchro activée, les programmes, données de forme, défis et plans nutrition sont synchronisés par rubrique. Éviter les modifications simultanées de la même rubrique hors ligne sur deux appareils.

---

## Contexte et objectifs

L’appli est le carnet de suivi de Killian :

- prise de masse, profil ectomorphe ;
- poids de départ **64 kg**, objectif **75 kg** (modifiables dans Réglages) ;
- objectifs nutritionnels par défaut : **3 150 kcal**, **145 g de protéines**, **440 g de glucides**, **85 g de lipides** par jour (`DEFAULT_GOALS` dans `app.js`) ;
- programme **full body fixe**, **un jour sur deux** pendant six semaines, à domicile ;
- prise de poids visée : **+0,25 à +0,5 kg par semaine** (rappel affiché dans Progrès).

Les objectifs se changent dans **Réglages → Objectifs du jour**.

---

## Navigation

Six onglets en bas de l’écran :

| Onglet | Rôle |
| --- | --- |
| **Aujourd’hui** | Journal du jour, anneaux kcal / protéines / glucides / lipides, repas, shaker en 1 tap, graphique des 7 derniers jours |
| **Ajouter** | Recherche, scan et dictée du code-barres, favoris, repas rapides, photo du repas (IA), aliments de base, saisie manuelle |
| **Recettes** | Sous-onglets **Recettes**, **Courses**, **Frigo** |
| **Séance** | Full body guidé, échauffement, minuteur, bibliothèque d’exercices, historique |
| **Progrès** | Poids, nutrition sur 7 jours, progression par exercice, bilan de la semaine, photos physique, carte coach, amis |
| **Réglages** | Compte et synchro, objectifs, repas rapides, shaker, choix de l’assistant, sauvegarde, confidentialité, crédits |

Liens directs par ancre : `#today`, `#add`, `#recipes`, `#courses`, `#frigo`, `#produits`, `#train`, `#progress`, `#settings`.

---

## Fonctionnalités

### Nutrition et suivi journalier

- Journal par date, navigation jour précédent / suivant.
- Totaux du jour comparés aux objectifs (anneaux).
- Ajout d’un aliment par :
  - recherche **Open Food Facts** (valeurs pour 100 g) ;
  - scan du code-barres ;
  - dictée des chiffres du code-barres ;
  - **favoris** et **Refaire hier** ;
  - **repas rapides** (portions ½, ×1, ×1,5, ×2) ;
  - photo du repas avec estimation facultative via ChatGPT ou Grok ;
  - **aliments de base** hors ligne (42 aliments, valeurs moyennes type CIQUAL, pour 100 g) ;
  - saisie manuelle des macros.
- Repas rapides par défaut : plats (riz poulet curry, pâtes thon tomate, couscous, chili, etc.), shaker maison, petits-déjeuners (crêpes protéinées, omelette, overnight). On peut en créer d’autres et restaurer la liste par défaut.
- **Shaker en 1 tap** : bouton sous « Repas du jour ». Le repas associé se choisit dans Réglages.
- Appui long sur un repas rapide ouvre sa recette.

### Scanner de code-barres et dictée vocale

- Scan caméra. Sur iPhone, `BarcodeDetector` n’est pas natif : l’appli charge le polyfill local **barcode-detector 3.2.2** + **zxing-wasm 3.1.3** (`vendor/barcode-detector/`), donc le scan marche hors ligne une fois le service worker installé. La fiche produit, elle, vient d’Open Food Facts et demande le réseau.
- **Dictée** (Web Speech API, `fr-FR`) : chiffres ou nombres en français (« trois zéro dix-sept… », « quatre-vingt-deux »). Si le code est un EAN valide, la recherche part toute seule.
- Limite connue : Apple n’active pas la reconnaissance vocale dans une web app ajoutée à l’écran d’accueil (bug WebKit 225298). Dans ce cas, l’appli invite à utiliser le micro du clavier iOS. Dans Safari, la dictée fonctionne.

### ChatGPT et Grok

Dans Réglages → Mon assistant, choisis ChatGPT (par défaut) ou Grok. Pour un repas, le Frigo ou une comparaison physique, relis et copie la demande, ouvre l’assistant, colle le texte et joins toi-même les photos. Reviens dans l’appli et colle la réponse JSON. Vérifie les estimations avant de les utiliser. « Saisir sans IA » permet de journaliser une photo hors ligne.

La v17 retire l’ancienne clé locale au démarrage, sans la révoquer chez le fournisseur. Aucune clé IA ni facturation API dans l’appli. Les limites du service choisi restent applicables.

### Recettes, recettes de maman, liste de courses

L’onglet **Recettes** a trois sous-onglets : **Recettes | Courses | Frigo**.

**Recettes** — filtres : Toutes, Entrées, Plats, Desserts, Petit-déj, Shakers, Jus, **Recettes de maman**, Mes recettes. Recherche par nom ou ingrédient.

- **16 fiches** de prise de masse / batch cooking (quantités pour 1 portion, portions 1 / 3 / 4 / 7, étapes, conservation, ajout au journal). Les macros viennent du repas rapide de même identifiant.
- **v31 — 25 recettes ajoutées**, chacune avec un repas rapide du même identifiant (macros estimées, kcal = 4 × protéines + 4 × glucides + 9 × lipides), ajout au journal, favoris, recherche et « Ajouter les ingrédients à la liste » :
  - Entrées (6) : Salade avocat-thon-maïs ; Tartines avocat-œuf-feta ; Salade pâtes-pesto-mozzarella ; Velouté potimarron-crème-croûtons ; Houmous, pain pita et huile d’olive ; Œufs durs mayo et pain complet.
  - Plats (7) : Risotto poulet-champignons-parmesan ; Wraps bœuf-cheddar-avocat ; Gnocchis crème-poulet-épinards ; Saumon teriyaki riz-brocolis ; Nouilles sautées poulet-cacahuètes ; Boulettes de bœuf, sauce tomate et pâtes ; Poulet basquaise et riz.
  - Desserts (6) : Mug cake choco-beurre de cacahuète ; Bowl fromage blanc-granola-banane-miel ; Riz au lait crémeux vanille ; Tiramisu express fromage blanc-spéculoos ; Banane poêlée chocolat noir et amandes ; Crème chocolat maison.
  - Shakers (6) : Shaker choco-banane-beurre de cacahuète (whey) ; Shaker fraise-avoine-fromage blanc ; Café glacé protéiné (whey) ; Shaker mangue-coco-lait entier ; Shaker spéculoos-miel-avoine ; Shaker fruits rouges-amandes-yaourt grec.
  - Les repas rapides correspondants sont ajoutés une seule fois aux données existantes (`PRESETS_REV` 4).
- **v32 — 5 shakers aux flocons d’avoine**, chacun avec un repas rapide du même identifiant (`PRESETS_REV` 5) :
  - Shaker avoine-banane-cannelle (sans whey) : 697 kcal · P 30 · G 97 · L 21.
  - Shaker gainer avoine-choco-noisette (avec whey) : 765 kcal · P 49 · G 68 · L 33.
  - Shaker avoine-pomme-beurre de cacahuète (sans whey) : 700 kcal · P 34 · G 78 · L 28.
  - Shaker avoine-vanille-miel-amandes (avec whey) : 691 kcal · P 41 · G 71 · L 27.
  - Shaker avoine-dattes-cacao (sans whey) : 794 kcal · P 28 · G 85 · L 38.
  - Shakers recalculés : Shaker maison 609 kcal (P 30, G 66, L 25) ; choco-banane-beurre de cacahuète 679 (P 42, G 58, L 31) ; fraise-avoine-fromage blanc 672 (P 31, G 74, L 28) ; café glacé protéiné 648 (P 44, G 64, L 24) ; mangue-coco 676 (P 19, G 78, L 32) ; spéculoos-miel-avoine 524 (P 22, G 73, L 16) ; fruits rouges-amandes-yaourt grec 557 (P 20, G 54, L 29).
- **v33 — 7 plats viande hors poulet**, chacun avec un repas rapide du même identifiant (`PRESETS_REV` 6) :
  - Steak haché 5 %, purée maison et haricots verts : 714 kcal · P 53 · G 85 · L 18.
  - Bœuf mijoté aux carottes et riz : 762 kcal · P 50 · G 91 · L 22.
  - Émincé de bœuf façon Stroganoff et tagliatelles : 753 kcal · P 55 · G 86 · L 21.
  - Sauté de porc au curry-coco et riz basmati : 783 kcal · P 48 · G 96 · L 23.
  - Côtes de porc sauce moutarde-crème et pommes de terre rôties : 770 kcal · P 48 · G 59 · L 38.
  - Escalope de veau à la crème-champignons et riz : 749 kcal · P 49 · G 91 · L 21.
  - Sauté de porc, lentilles et pommes de terre : 729 kcal · P 54 · G 99 · L 13.
- **1 jus de légumes** : recette, ingrédients pour plusieurs préparations, repas rapide et liste de courses. Valeurs nutritionnelles approximatives calculées d’après [Ciqual 2025 (ANSES)](https://ciqual.anses.fr/), recette mixée non filtrée.
- **17 recettes du carnet manuscrit de la maman de Killian**, filtre **Recettes de maman** :
  - salé : Flan de poisson, Tourte saumon, Potiron au four, Pâté de foie de porc, Quiche sans pâte, Cake franc-comtois (ou jambon), Bœuf bourguignon ;
  - sucré : Flan (Papi), Gâteau Lutin, Crème brûlée, Pancakes, Cookies, Fondant au chocolat, Gâteau au yaourt, Crumble aux pommes ;
  - pâte : Pâte minute (Tupperware) ;
  - base : Cuisson en cocotte ou faitout pour mijoter.
  - Texte fidèle au carnet, y compris les phrases de la maman et les notes de transcription entre crochets (affichées en petit). Quand le carnet ne donne pas le temps ou la température, la fiche indique « non noté ».
  - Ces fiches **n’ont pas de macros** et ne s’ajoutent pas au journal, pour ne pas fausser le suivi des 3 150 kcal. On peut quand même envoyer leurs ingrédients vers la liste de courses. Multiplicateur 1, 2, 3 ou 4.
- **Mes recettes** : recettes enregistrées depuis le Frigo.

**Courses** — liste de courses (49 articles par défaut, par catégorie). Cocher, changer la quantité, renommer, supprimer, ajouter un article ou une catégorie, décocher tout, supprimer les cochés, restaurer la liste par défaut. Depuis une recette, « Ajouter les ingrédients à la liste » ajoute les quantités des portions choisies. Stockée à part (`coachKillian.courses`), incluse dans l’export.

**Frigo** — 1 à 3 photos du frigo, du placard ou des produits, plus un champ « J’ai aussi… ». L’assistant détecte les ingrédients (modifiables), puis propose 2 ou 3 recettes prise de masse, en tenant compte des goûts et de ce qu’il reste à manger dans la journée. Actions : ajouter au jour, enregistrer dans Mes recettes, envoyer les ingrédients manquants vers les courses.

### Réglages → Programmes libres → Séances A/B, échauffement, minuteur, durée

La séance suivante est l’autre lettre que la dernière enregistrée (A puis B, etc.).

**Séance A**

| Exercice | Séries | Cible |
| --- | --- | --- |
| Développé couché haltères | 4 | 6-10 |
| Rowing barre buste penché | 4 | 6-10 |
| Squat bulgare | 3 | 8-10 / jambe |
| Développé militaire barre | 3 | 6-10 |
| Curl haltères | 3 | 8-12 |

**Séance B**

| Exercice | Séries | Cible |
| --- | --- | --- |
| Soulevé de terre | 4 | 5-8 |
| Dips buste penché | 4 | 6-10 |
| Tractions prise large | 4 | max |
| Hip thrust barre | 3 | 8-12 |
| Barre au front | 3 | 8-12 |

- Bouton **Commencer** : démarre le chrono de séance et préremplit les séries avec la dernière performance.
- **Échauffement guidé** A ou B : 5 exercices généraux, puis 2 séries d’approche (50 % × 8, puis 75 % × 4) sur le développé couché haltères (A) ou le soulevé de terre (B). Durée estimée de l’échauffement : environ 11 min.
  - A : corde à sauter 2 à 3 min ; mobilité épaules et poignets ; 10 Y-T-W au poids du corps ou haltères très légers ; 10 pompes lentes + 10 rotations thoraciques ; 10 squats au poids du corps + 5 fentes alternées par jambe.
  - B : corde à sauter 2 à 3 min ; balanciers de jambe ; chat-vache + good mornings au poids du corps ou barre à vide ; ponts fessiers + 8 pompes lentes ; suspension à la barre de traction + tractions scapulaires.
  - Séance full body guidée : corde à sauter, mobilité des épaules et poignets, puis squats, fentes et pompes au poids du corps.
- **Minuteur de repos** après une série validée : 2 min 30 pour les polyarticulaires, 1 min 30 pour l’isolation, 3 min pour le soulevé de terre. Barre persistante, ±15 s, continue si on change d’onglet ou si l’écran se verrouille. Fin : vibration (Android) et bip (Web Audio).
- Durée estimée de la séance (échauffement + séries + repos) et temps restant.
- Vue de la semaine (séance faite / prévue / repos) et série de séances consécutives.
- **Bibliothèque d’exercices** : 57 exercices, dont 47 avec photos. Muscles et technique en français. Source : [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domaine public).

### Progrès

- Courbe du poids de corps, écart depuis le départ, ligne d’objectif.
- Nutrition sur 7 jours (kcal et protéines).
- **Progression par exercice** : charge, volume, ou 1RM estimé par la formule d’**Epley** (`charge × (1 + reps / 30)`). Les records sont marqués. Pour les exercices au poids du corps, le suivi se fait en répétitions.
- **Bilan de la semaine** : moyennes kcal et protéines, jours où l’objectif est atteint (≥ 95 % des kcal et des protéines), nombre de séances, tendance du poids. Si la prise ralentit (moins de +0,2 kg/semaine sur environ 2 semaines), un bouton propose **+200 kcal/jour** (+50 g de glucides).
- **Photos physique** : poses face, profil, dos, stockées dans IndexedDB. Comparaison avant / après. Le partage avec un assistant est manuel. Le pourcentage de masse grasse éventuellement renvoyé par l’IA est retiré de l’affichage.

### Carte coach et amis

Dans **Progrès** :

- **Carte coach**, visuel en blason inspiré des cartes de joueur (nom d’origine « Carte coach », sans marque tierce).
- 6 attributs : **PEC, DOS, JAM, ÉPA, BRA, RÉG**.
- 1RM estimé (Epley). Haltères = 2 × la charge d’une main. Dips et tractions = poids du corps + charge ajoutée.
- Chaque attribut de force est ramené de **40 à 99** entre un niveau débutant et un niveau élite de 1RM / poids de corps. Sans donnée, l’attribut vaut 40.
- **RÉG** = `40 + 59 × (70 % d’assiduité + 30 % de la série en cours)`, assiduité = séances faites sur 14 prévues en 4 semaines.
- Note globale = moyenne des 6 attributs.
- Rangs : Recrue (< 50), Combattant (50), Guerrier (60), Champion (70), Titan (80), Légende (90+).
- Habillage : bronze sous 65, argent 65–74, or 75+, noir / néon « Légende » à 90+.
- **Partager ma carte** : export PNG 1080 × 1540 dessiné sur canvas, police Barlow Condensed locale, partage via la feuille système si disponible.
- **Album** : un instantané par mois (le meilleur du mois est conservé).
- **Amis** : nécessite un compte. Code ami de 6 caractères, demande, acceptation ou refus, comparaison des cartes, résumé de la dernière séance de l’ami. Les amis ne voient pas le journal, les repas ni les photos.

### Compte, synchro et sauvegardes

- **Réglages → Compte & synchro** : e-mail + mot de passe (pas de lien magique, qui ouvrirait Safari au lieu de l’appli installée).
- Même compte sur iPhone, iPad et Mac.
- Synchro au retour dans l’appli, au retour du réseau, et toutes les 3 minutes si l’appli est visible. File d’attente hors ligne.
- Fusion : dernière écriture gagnante pour les réglages ; fusion élément par élément pour le journal (une ligne par jour), les séances, les pesées, les favoris, les recettes perso et l’album de cartes.
- **Sauvegarde** : export JSON (données + liste de courses ; photos physique seulement si l’option est cochée). Sur iPhone, « Sauvegarder » ouvre la feuille de partage pour enregistrer dans Fichiers / iCloud. Rappel si aucune sauvegarde fichier depuis 7 jours.
- Stockage persistant demandé au navigateur. **Instantanés automatiques** : 1 par jour dans IndexedDB, 7 derniers, restauration possible si les données ont été effacées.
- **Tout effacer sur cet appareil** supprime journal, séances, courses, session Frigo, session de connexion, photos physique et instantanés locaux. Cette action ne supprime pas les données déjà synchronisées dans Supabase ; une reconnexion au même compte peut les restaurer.

---

## Architecture technique

Pas de bundler. Ouvrir `index.html` via un petit serveur HTTP suffit (le service worker ne s’enregistre pas en `file:`).

```
coach-killian/
├── index.html              structure des 6 vues, icônes SVG, feuilles (bottom sheets)
├── app.js                  logique principale et journal partagé
├── fullbody.js             cycle guidé, calendrier, minuteurs et bilan à six semaines
├── design.js               couche visuelle 2026 (anneaux, date d’en-tête, courbes lisses, squelette, vibration) ; ne contient pas de logique métier
├── style.css               thème sombre par défaut, variante claire (prefers-color-scheme)
├── sw.js                   service worker, cache coach-killian-v37
├── studio.js, nutrition.js, training.js, progress.js, coach.js et leurs styles CSS
├── manifest.json           PWA standalone, portrait
├── .nojekyll               GitHub Pages sert les fichiers tels quels
├── icons/                  icônes 192, 512, maskable, apple-touch
├── exercises/              photos free-exercise-db (0.jpg début, 1.jpg fin) + LICENSE.md
├── supabase/
│   ├── schema.sql          table de synchro user_data + RLS
│   └── friends.sql         profils, amitiés, fonctions amis
└── vendor/
    ├── barcode-detector/   polyfill + zxing_reader.wasm (scan iPhone, hors ligne)
    ├── supabase/           supabase-js 2.118.0 (UMD, pas de CDN)
    └── fonts/barlow-condensed/  police de la carte (licence OFL)
```

### Stockage local

| Emplacement | Contenu |
| --- | --- |
| `localStorage` `coachKillian.v1` | journal, séances, pesées, objectifs, repas rapides, favoris, recettes perso, brouillon de séance, album de cartes |
| `localStorage` `coachKillian.courses` | liste de courses |
| `localStorage` `coachKillian.produits` | produits des magasins (prix CHF, macros) |
| `localStorage` `coachKillian.compositeur` | repas en cours dans le compositeur |
| `localStorage` `coachKillian.frigo` | session Frigo en cours (sans les photos) |
| `localStorage` `coachKillian.sync` / `coachKillian.auth` | état de synchro et session Supabase |
| IndexedDB `coachKillian`, magasin `photos` | photos physique |
| IndexedDB `coachKillian`, magasin `snaps` | instantanés quotidiens (7) |

### Services externes

- **Open Food Facts** : recherche et fiches produit par code-barres.
- **ChatGPT et Grok** via liens externes et copier-coller.
- **Supabase** : comptes et synchro. La bibliothèque est chargée depuis `vendor/supabase/supabase.js`.

### Service worker

`sw.js` précache la coquille de l’appli (HTML, CSS, JS, icônes, polyfill code-barres, supabase-js, polices, photos des exercices du cycle guidé et des séances A et B). Les autres images d’exercices sont mises en cache à la première ouverture. Les requêtes vers Open Food Facts ne sont pas mises en cache. Stratégie : réponse du cache si présente, sinon réseau, avec mise à jour du cache en arrière-plan.

Quand on modifie un fichier de l’appli, il faut incrémenter le nom du cache dans `sw.js` pour que les appareils déjà installés récupèrent la nouvelle version. `README.md` n’est pas dans ce cache.

### Tests

Les tests de sécurité et du service worker utilisent le lanceur intégré à Node.js : `node --test tests/*.test.cjs`. Les tests d’interface Playwright vivent à côté, sur la machine de développement.

---

## Base de données Supabase

Projet utilisé par l’appli : `https://szqdjvlfpuwbcvebfgnw.supabase.co`. L’appli n’utilise que la clé **publishable** (publique par conception). La sécurité repose sur les règles RLS. Aucune clé secrète ou `service_role` n’est dans le dépôt, et il ne faut pas en ajouter.

Les scripts SQL se collent dans Supabase → SQL Editor. Ils peuvent être relancés sans risque.

### `supabase/schema.sql` — synchro

Table **`public.user_data`** :

| Colonne | Rôle |
| --- | --- |
| `user_id` | propriétaire, `auth.uid()`, suppression en cascade avec le compte |
| `key` | nom de la donnée (`profile`, `presets`, `prefs`, `draft`, `courses`, `frigo`, `workouts`, `weights`, `favs`, `myRecipes`, `cardAlbum`, `products`, ou `log:AAAA-MM-JJ`) |
| `value` | contenu JSON |
| `updated_at` | heure de la modification côté appareil |
| `synced_at` | heure d’écriture côté serveur, pour la synchro incrémentale |

Clé primaire `(user_id, key)`.

- RLS activé : un utilisateur connecté ne lit, crée, modifie et supprime que ses lignes.
- Le rôle `anon` n’a aucun droit sur la table.
- Trigger `user_data_before_write` : une écriture plus ancienne que celle déjà enregistrée est ignorée ; `synced_at` est mis à l’heure du serveur.

### `supabase/friends.sql` — carte et amis

Ne modifie pas `user_data`.

**`public.profiles`** : `user_id`, `pseudo` (2 à 24 caractères, unique sans tenir compte de la casse), `friend_code` (6 à 8 caractères A-Z / 0-9, unique), `card` (jsonb), `last_session` (jsonb), `updated_at`.

**`public.friendships`** : `user_id`, `friend_id`, `status` (`pending` ou `accepted`), dates. Pas d’amitié avec soi-même.

RLS :

- un profil est lisible par son propriétaire, ou par un ami dont l’amitié est `accepted` ;
- chacun ne crée / modifie / supprime que sa fiche ;
- une demande d’amitié n’est visible que par les deux personnes concernées.

Fonctions `security definer`, exécutables seulement par un utilisateur connecté :

| Fonction | Rôle |
| --- | --- |
| `lookup_friend_code(code)` | renvoie l’identifiant et le pseudo correspondant au code, pas la carte |
| `request_friendship(code)` | envoie une demande ; si l’autre a déjà demandé, l’amitié est acceptée des deux côtés |
| `respond_friendship(from, accept)` | accepte (crée le lien réciproque) ou refuse |
| `remove_friend(id)` | supprime l’amitié dans les deux sens |

---

## Confidentialité et sécurité

- Le dépôt est public et ne contient **aucune donnée personnelle** de suivi (repas, séances, pesées, photos). Ces données restent dans le navigateur de chaque appareil, et dans Supabase seulement si un compte est connecté.
- Les photos physique et instantanés restent locaux. Les photos physique ne figurent dans une sauvegarde fichier que sur demande. Les miniatures des repas font partie du journal synchronisé.
- Aucune photo envoyée automatiquement aux assistants.
- Supabase : RLS sur `user_data`, `profiles` et `friendships`. Un code ami ne révèle que le pseudo tant que la demande n’est pas acceptée.
- Les recherches de produits partent vers Open Food Facts.
- « Tout effacer sur cet appareil » dans Réglages supprime les données locales, y compris les photos et instantanés. Les données Supabase ne sont pas effacées.
- L’appli donne des repères généraux : ce n’est pas un avis médical.

---

## Historique des versions

Les numéros d’appli (affichés dans Réglages) et les numéros de cache du service worker ne sont pas identiques.

| Commit | Date | Évolution |
| --- | --- | --- |
| `265dbd1` | 2026-10-11 | Première PWA Coach Killian |
| `84bff07` | 2026-10-11 | 16 recettes, portions, étapes, conservation ; wraps et tortilla (SW v4) |
| `8b6cc56` | 2026-10-11 | Analyse photo IA avec Claude (SW v5) |
| `8c33a46` | 2026-10-11 | Liste de courses (SW v6) |
| `6424954` | 2026-10-11 | Scan code-barres iPhone hors ligne ; bibliothèque d’exercices (SW v7) |
| `57cbde6` | 2026-10-11 | Frigo : photos → ingrédients → recettes prise de masse (SW v8) |
| `51ee855` | 2026-10-12 | Dictée vocale du code-barres (SW v9) |
| `10e3b1c` | 2026-10-12 | Minuteur, courbes et records, échauffement, shaker, favoris, bilan, photos physique, sauvegarde auto (appli v10, SW v10) |
| `d031da4` | 2026-10-16 | Accessibilité et carte Confidentialité et santé (v10.1, SW v11) |
| `acba8a2` | 2026-10-16 | Design 2026 (SW v12) |
| `7376350` | 2026-10-17 | Design 2026 v2 (SW v13) |
| `d3bda81` | 2026-10-17 | Durée estimée des séances (v11.3, SW v14) |
| `dea8f22` | 2026-10-18 | Compte et synchro Supabase (v12, SW v15) |
| `5612b5a` | 2026-11-14 | Semaine, séance guidée, carte coach et amis (v13, SW v16) |
| `320be41` | 2026-11-14 | Carte en blason, bronze / argent / or / légende, export PNG (v14, SW v17) |
| `f162bf3` | 2026-11-14 | Carte : stats au-dessus de la pointe, buste plus grand (v15, SW v18) |
| `78ada74` | 2026-12-06 | 17 recettes de maman (v16, SW v19) |

---

## Crédits

- Photos et descriptions d’exercices : [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense / domaine public), technique traduite en français.
- Scan des codes-barres sur iPhone : barcode-detector et zxing-wasm (MIT).
- Synchro : supabase-js (MIT).
- Produits : [Open Food Facts](https://world.openfoodfacts.org) (ODbL).
- Police de la carte : Barlow Condensed (SIL Open Font License).

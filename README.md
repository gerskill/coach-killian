# Coach Killian

Application web progressive (PWA) de suivi **nutrition** et **musculation**, en français, utilisable hors ligne sur iPhone, iPad et Mac.

- **En ligne :** https://gerskill.github.io/coach-killian/
- **Dépôt :** https://github.com/gerskill/coach-killian (public, GitHub Pages depuis `main`)
- **Version actuelle :** appli **v16** · cache du service worker **`coach-killian-v19`**
- **Stack :** HTML, CSS et JavaScript vanilla, sans framework ni étape de build

Ce README décrit ce qui est réellement dans le code, pour qu’un lecteur (humain ou assistant) puisse comprendre l’application sans tout relire.

---

## Contexte et objectifs

L’appli est le carnet de suivi de Killian :

- prise de masse, profil ectomorphe ;
- poids de départ **64 kg**, objectif **75 kg** (modifiables dans Réglages) ;
- objectifs nutritionnels par défaut : **3 150 kcal**, **145 g de protéines**, **440 g de glucides**, **85 g de lipides** par jour (`DEFAULT_GOALS` dans `app.js`) ;
- programme **full body A/B**, alterné, **un jour sur deux** (environ 3 séances par semaine), à domicile ;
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
| **Séance** | Séance A ou B, échauffement, minuteur, bibliothèque d’exercices, historique |
| **Progrès** | Poids, nutrition sur 7 jours, progression par exercice, bilan de la semaine, photos physique, carte coach, amis |
| **Réglages** | Compte et synchro, objectifs, repas rapides, shaker, clé Claude, sauvegarde, confidentialité, crédits |

Liens directs par ancre : `#today`, `#add`, `#recipes`, `#courses`, `#frigo`, `#train`, `#progress`, `#settings`.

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
  - photo du repas analysée par Claude ;
  - **aliments de base** hors ligne (42 aliments, valeurs moyennes type CIQUAL, pour 100 g) ;
  - saisie manuelle des macros.
- Repas rapides par défaut : plats (riz poulet curry, pâtes thon tomate, couscous, chili, etc.), shaker maison, petits-déjeuners (crêpes protéinées, omelette, overnight). On peut en créer d’autres et restaurer la liste par défaut.
- **Shaker en 1 tap** : bouton sous « Repas du jour ». Le repas associé se choisit dans Réglages.
- Appui long sur un repas rapide ouvre sa recette.

### Scanner de code-barres et dictée vocale

- Scan caméra. Sur iPhone, `BarcodeDetector` n’est pas natif : l’appli charge le polyfill local **barcode-detector 3.2.2** + **zxing-wasm 3.1.3** (`vendor/barcode-detector/`), donc le scan marche hors ligne une fois le service worker installé. La fiche produit, elle, vient d’Open Food Facts et demande le réseau.
- **Dictée** (Web Speech API, `fr-FR`) : chiffres ou nombres en français (« trois zéro dix-sept… », « quatre-vingt-deux »). Si le code est un EAN valide, la recherche part toute seule.
- Limite connue : Apple n’active pas la reconnaissance vocale dans une web app ajoutée à l’écran d’accueil (bug WebKit 225298). Dans ce cas, l’appli invite à utiliser le micro du clavier iOS. Dans Safari, la dictée fonctionne.

### Photo du repas (Claude)

- L’utilisateur colle sa propre clé API Claude dans **Réglages → Analyse photo (IA)**.
- Modèles proposés : `claude-haiku-5-5` (défaut, plus rapide) et `claude-sonnet-5-5` (plus précis).
- Claude liste les aliments, estime grammes et macros ; le résultat est modifiable avant l’ajout au journal.
- Sans clé, la photo peut rester dans le journal sans analyse.
- Compteur d’usage mensuel, messages d’erreur en français (clé invalide, crédit épuisé, etc.).

### Recettes, recettes de maman, liste de courses

L’onglet **Recettes** a trois sous-onglets : **Recettes | Courses | Frigo**.

**Recettes** — filtres : Toutes, Plats, Petit-déj, Shakers, **Recettes de maman**, Mes recettes. Recherche par nom ou ingrédient.

- **16 fiches** de prise de masse / batch cooking (quantités pour 1 portion, portions 1 / 3 / 4 / 7, étapes, conservation, ajout au journal). Les macros viennent du repas rapide de même identifiant.
- **17 recettes du carnet manuscrit de la maman de Killian**, filtre **Recettes de maman** :
  - salé : Flan de poisson, Tourte saumon, Potiron au four, Pâté de foie de porc, Quiche sans pâte, Cake franc-comtois (ou jambon), Bœuf bourguignon ;
  - sucré : Flan (Papi), Gâteau Lutin, Crème brûlée, Pancakes, Cookies, Fondant au chocolat, Gâteau au yaourt, Crumble aux pommes ;
  - pâte : Pâte minute (Tupperware) ;
  - base : Cuisson en cocotte ou faitout pour mijoter.
  - Texte fidèle au carnet, y compris les phrases de la maman et les notes de transcription entre crochets (affichées en petit). Quand le carnet ne donne pas le temps ou la température, la fiche indique « non noté ».
  - Ces fiches **n’ont pas de macros** et ne s’ajoutent pas au journal, pour ne pas fausser le suivi des 3 150 kcal. On peut quand même envoyer leurs ingrédients vers la liste de courses. Multiplicateur 1, 2, 3 ou 4.
- **Mes recettes** : recettes enregistrées depuis le Frigo.

**Courses** — liste de courses (45 articles par défaut, par catégorie). Cocher, changer la quantité, renommer, supprimer, ajouter un article ou une catégorie, décocher tout, supprimer les cochés, restaurer la liste par défaut. Depuis une recette, « Ajouter les ingrédients à la liste » ajoute les quantités des portions choisies. Stockée à part (`coachKillian.courses`), incluse dans l’export.

**Frigo** — 1 à 3 photos du frigo, du placard ou des produits, plus un champ « J’ai aussi… ». Claude détecte les ingrédients (modifiables), puis propose 2 ou 3 recettes prise de masse, en tenant compte des goûts et de ce qu’il reste à manger dans la journée. Actions : ajouter au jour, enregistrer dans Mes recettes, envoyer les ingrédients manquants vers les courses. Utilise la même clé Claude que l’analyse photo.

### Séances A/B, échauffement, minuteur, durée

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
- **Minuteur de repos** après une série validée : 2 min 30 pour les polyarticulaires, 1 min 30 pour l’isolation, 3 min pour le soulevé de terre. Barre persistante, ±15 s, continue si on change d’onglet ou si l’écran se verrouille. Fin : vibration (Android) et bip (Web Audio).
- Durée estimée de la séance (échauffement + séries + repos) et temps restant.
- Vue de la semaine (séance faite / prévue / repos) et série de séances consécutives.
- **Bibliothèque d’exercices** : 23 exercices, photos début et fin du mouvement, muscles, technique en français. Source : [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domaine public).

### Progrès

- Courbe du poids de corps, écart depuis le départ, ligne d’objectif.
- Nutrition sur 7 jours (kcal et protéines).
- **Progression par exercice** : charge, volume, ou 1RM estimé par la formule d’**Epley** (`charge × (1 + reps / 30)`). Les records sont marqués. Pour les exercices au poids du corps, le suivi se fait en répétitions.
- **Bilan de la semaine** : moyennes kcal et protéines, jours où l’objectif est atteint (≥ 95 % des kcal et des protéines), nombre de séances, tendance du poids. Si la prise ralentit (moins de +0,2 kg/semaine sur environ 2 semaines), un bouton propose **+200 kcal/jour** (+50 g de glucides).
- **Photos physique** : poses face, profil, dos, stockées dans IndexedDB. Comparaison avant / après. « Analyser avec Claude » envoie seulement les 2 photos choisies. Le pourcentage de masse grasse éventuellement renvoyé par l’IA est retiré de l’affichage.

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
- La clé Claude n’est jamais dans l’export.

---

## Architecture technique

Pas de bundler. Ouvrir `index.html` via un petit serveur HTTP suffit (le service worker ne s’enregistre pas en `file:`).

```
coach-killian/
├── index.html              structure des 6 vues, icônes SVG, feuilles (bottom sheets)
├── app.js                  toute la logique métier
├── design.js               couche visuelle 2026 (anneaux, date d’en-tête, courbes lisses, squelette, vibration) ; ne contient pas de logique métier
├── style.css               thème sombre par défaut, variante claire (prefers-color-scheme)
├── sw.js                   service worker, cache coach-killian-v19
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
| `localStorage` `coachKillian.frigo` | session Frigo en cours (sans les photos) |
| `localStorage` `coachKillian.anthropicKey` | clé API Claude, uniquement sur l’appareil |
| `localStorage` `coachKillian.sync` / `coachKillian.auth` | état de synchro et session Supabase |
| IndexedDB `coachKillian`, magasin `photos` | photos physique |
| IndexedDB `coachKillian`, magasin `snaps` | instantanés quotidiens (7) |

### Services externes

- **Open Food Facts** : recherche et fiches produit par code-barres.
- **API Claude (Anthropic)** : photo du repas, Frigo, analyse des photos physique. Appel direct depuis le navigateur avec la clé de l’utilisateur.
- **Supabase** : comptes et synchro. La bibliothèque est chargée depuis `vendor/supabase/supabase.js`.

### Service worker

`sw.js` précache la coquille de l’appli (HTML, CSS, JS, icônes, polyfill code-barres, supabase-js, polices, photos des exercices des séances A et B). Les autres images d’exercices sont mises en cache à la première ouverture. Les requêtes vers Open Food Facts et Anthropic ne sont pas mises en cache. Stratégie : réponse du cache si présente, sinon réseau, avec mise à jour du cache en arrière-plan.

Quand on modifie un fichier de l’appli, il faut incrémenter le nom du cache dans `sw.js` pour que les appareils déjà installés récupèrent la nouvelle version. `README.md` n’est pas dans ce cache.

### Tests

Les tests automatisés (Playwright) ne sont pas dans ce dépôt. Ils vivent à côté, sur la machine de développement.

---

## Base de données Supabase

Projet utilisé par l’appli : `https://szqdjvlfpuwbcvebfgnw.supabase.co`. L’appli n’utilise que la clé **publishable** (publique par conception). La sécurité repose sur les règles RLS. Aucune clé secrète ou `service_role` n’est dans le dépôt, et il ne faut pas en ajouter.

Les scripts SQL se collent dans Supabase → SQL Editor. Ils peuvent être relancés sans risque.

### `supabase/schema.sql` — synchro

Table **`public.user_data`** :

| Colonne | Rôle |
| --- | --- |
| `user_id` | propriétaire, `auth.uid()`, suppression en cascade avec le compte |
| `key` | nom de la donnée (`profile`, `presets`, `prefs`, `draft`, `courses`, `frigo`, `workouts`, `weights`, `favs`, `myRecipes`, `cardAlbum`, ou `log:AAAA-MM-JJ`) |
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
- La **clé API Claude** est stockée uniquement en local (`coachKillian.anthropicKey`). Elle n’est pas synchronisée et n’est pas incluse dans l’export. Elle n’est envoyée qu’à `api.anthropic.com`.
- Les **photos physique** restent dans IndexedDB sur l’appareil. Elles ne sont pas synchronisées. Elles ne partent vers Claude que si l’utilisateur lance « Analyser avec Claude », et seulement les 2 photos choisies. Elles n’entrent dans une sauvegarde fichier que si l’option est cochée.
- Ne sont pas synchronisés non plus : la clé Claude, les instantanés, le minuteur de repos.
- Supabase : RLS sur `user_data`, `profiles` et `friendships`. Un code ami ne révèle que le pseudo tant que la demande n’est pas acceptée.
- Les recherches de produits partent vers Open Food Facts.
- « Tout effacer » dans Réglages supprime les données locales.
- L’appli donne des repères généraux : ce n’est pas un avis médical.

---

## Historique des versions

Les numéros d’appli (affichés en bas de Réglages) et les numéros de cache du service worker ne sont pas identiques.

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

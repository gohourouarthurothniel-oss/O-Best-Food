# O'Best Food — site vitrine & commande WhatsApp

Site **one-page**, statique et sans backend, pour la crêperie **O'Best Food** à
Yamoussoukro. Le visiteur parcourt la carte, compose son panier, indique son nom, son téléphone et
son quartier, puis **la commande est envoyée dans WhatsApp**. Aucun paiement en ligne n'est traité
par le site.

- 34 plats répartis en 5 catégories, avec les prix et les portions de la fiche fournie.
- Panier local, filtres, recherche, tiroir accessible, galerie photo, navigation mobile.
- Direction artistique adoucie (crème, terracotta, beurre, sauge) et illustrations SVG locales.
- Écran de chargement illustré, apparition animée du héros, révélations au défilement, parallaxe
  discrète et envol des photos vers le panier.
- HTML, CSS et JavaScript natifs : aucune bibliothèque, aucun framework, aucune compilation.
- Photos d'illustration **non contractuelles**, à remplacer par de vraies photos avant lancement.

---

## 1. Démarrage rapide

Aucune installation n'est nécessaire. Un serveur local est toutefois recommandé pour que le
`localStorage` et les chemins se comportent comme en production.

### Avec Python (déjà présent sur la plupart des machines)

```powershell
cd "C:\Users\Hi\Desktop\opencodeprojet\O'Best Food"
python -m http.server 8123
```

Ouvrir ensuite <http://127.0.0.1:8123/>.

### Avec Node.js

```powershell
cd "C:\Users\Hi\Desktop\opencodeprojet\O'Best Food"
npx serve .
```

### Avec VS Code

Installer l'extension **Live Server**, puis clic droit sur `index.html` → *Open with Live Server*.

> Éviter d'ouvrir `index.html` par double-clic (`file://`) : selon le navigateur, le stockage local
> peut être isolé ou refusé. Le site reste utilisable, mais le panier ne persiste pas de la même
> façon.

---

## 2. Structure du projet

```text
O'Best Food/
├── index.html                 # Structure complète, textes, SVG sprite, JSON-LD
├── css/
│   └── style.css              # Palette, écran de chargement, animations, responsive
├── js/
│   ├── config.js              # Coordonnées, WhatsApp, livraison, produits vedettes
│   ├── products.js            # Carte : 34 produits, catégories, prix, portions
│   ├── loader.js              # Écran de chargement : délais, verrou inert, sortie
│   └── app.js                 # Panier, filtres, formulaire, WhatsApp, animations
├── assets/
│   ├── fonts/                 # Baloo 2, Nunito Sans, Caveat (WOFF2 locaux)
│   ├── icons/                 # Monogramme provisoire, favicons, apple-touch-icon
│   └── images/
│       ├── hero/              # 3 photos du héros
│       ├── products/          # 34 photos produits (720 × 540)
│       ├── gallery/           # Cinq photos + une carte lien (900 × 900)
│       ├── og-image.jpg       # Aperçu réseaux sociaux (1200 × 630)
│       └── placeholder.webp   # Visuel de secours
├── README.md                  # Ce fichier
└── CREDITS.md                 # Crédits photos, fontes et licences
```

Tous les chemins sont **relatifs** : le site fonctionne à la racine d'un domaine comme dans un
sous-dossier (`https://exemple.com/obest-food/`).

---

## 3. Personnalisation

### 3.1 Coordonnées et WhatsApp — `js/config.js`

Le fichier contient un objet `SITE_CONFIG` gelé. Modifier les valeurs puis enregistrer :

| Clé | Rôle | Valeur actuelle |
| --- | --- | --- |
| `phoneDisplay` | Numéro affiché | `07-57-00-90-71` |
| `phoneHref` | Lien téléphonique | `+2250757009071` |
| `whatsappNumber` | Numéro WhatsApp au format international, **sans `+`, espaces ni tirets** | `2250757009071` |
| `deliveryLabel` | Phrase de livraison | `Livraison partout à Yamoussoukro` |
| `deliveryFee` | Frais de livraison fixe, ajouté au total du panier | `500` |
| `deliveryFeeNote` | Frais de livraison | `Frais de livraison : 500 FCFA` |
| `hoursNote` | Horaires | `Horaires à confirmer sur WhatsApp` |
| `addressNote` | Adresse | `Adresse exacte à confirmer sur WhatsApp` |
| `paymentNote` | Mention paiement | Aucun paiement traité sur le site |
| `directMessage` | Message WhatsApp générique | Demande de commande |
| `featuredProducts` | IDs des 3 produits vedettes | Crêpes O'Best, tacos viande, poulet KFC entier |

**Avant mise en ligne :** vérifier que le `07-57-00-90-71` est bien actif sur WhatsApp. Si le numéro
change, mettre à jour `whatsappNumber`, `phoneHref`, `phoneDisplay` et le téléphone du JSON-LD dans
`index.html`.

### 3.2 Carte et prix — `js/products.js`

Chaque produit est un objet gelé :

```js
Object.freeze({
  id: 'crepe-nature',                 // identifiant unique, sans espace
  name: 'Crêpes nature',
  category: 'crepes-sucrees',         // doit exister dans MENU_CATEGORIES
  price: 1000,                         // nombre entier en FCFA, ou null
  portion: '5 pièces',                 // texte affiché sur la photo, ou ''
  description: '',                     // texte court, ou ''
  image: 'assets/images/products/crepe-nature.webp'
})
```

- **Ajouter un plat** : dupliquer un bloc, changer `id`, `name`, `price`, `portion`, `image`, puis
  ajouter la photo correspondante.
- **Modifier un prix** : changer uniquement la valeur `price`. Les totaux et le message WhatsApp
  se recalculent automatiquement.
- **Prix inconnu** : mettre `price: null`. La carte affiche **« Prix sur WhatsApp »** et un bouton
  **« Prix ? »** qui ouvre WhatsApp avec le nom du plat. Si un tel produit se retrouve dans un
  panier enregistré, sa ligne affiche « Prix à confirmer », le total n'inclut pas son prix et le
  message ajoute « + prix à confirmer ».
- **Catégories** : `MENU_CATEGORIES` contient `id`, `label` et `shortLabel`. Les filtres et leurs
  compteurs sont générés automatiquement à partir de ce tableau. Ne pas changer un `id` sans mettre
  à jour les produits qui l'utilisent.
- **Produits vedettes** : modifier `featuredProducts` dans `js/config.js` avec des `id` existants.
  Trois produits sont prévus par la mise en page ; en mettre moins fonctionne, en mettre plus
  s'affiche sur une grille de trois colonnes.

### 3.3 Photos

| Emplacement | Format conseillé | Dimensions | Remarque |
| --- | --- | --- | --- |
| `assets/images/products/` | WebP | 720 × 540 (4:3) | Une photo par produit |
| `assets/images/hero/hero-crepe.webp` | WebP | 900 × 1120 | Photo principale du héros |
| `assets/images/hero/hero-chicken.webp` | WebP | 560 × 450 | Vignette secondaire |
| `assets/images/hero/hero-tacos.webp` | WebP | 560 × 450 | Vignette secondaire |
| `assets/images/gallery/` | WebP | 900 × 900 | Cinq photos carrées + une carte lien |
| `assets/images/og-image.jpg` | JPEG | 1200 × 630 | Aperçu WhatsApp / Facebook |
| `assets/images/placeholder.webp` | WebP | 720 × 540 | Visuel de secours |

Pour remplacer une photo sans toucher au code, **conserver le même nom de fichier** et écraser
l'ancien. Sinon, mettre à jour le chemin dans `js/products.js` (produits) ou dans `index.html`
(galerie et héros).

Chaque image doit garder :
- un `alt` en français, descriptif et honnête ;
- la mention **« Photos d'illustration — non contractuelles »** visible près des photos ;
- des dimensions `width` / `height` pour éviter les décalages de mise en page ;
- le chargement différé (`loading="lazy"`) hors images critiques.

### 3.4 Logo, favicon et identité

Le monogramme actuel est **provisoire** : il a été dessiné pour ce projet, ce n'est pas le logo
officiel de la maison. Pour le remplacer :

1. `assets/icons/logo-mark.svg` — monogramme affiché dans l'en-tête et le pied de page.
2. `assets/icons/favicon.svg` — favicon vectoriel.
3. `assets/icons/favicon-32.png` — favicon 32 × 32.
4. `assets/icons/apple-touch-icon.png` — icône iOS 180 × 180.

Conserver les mêmes noms de fichiers évite toute modification du HTML. Si le nouveau logo a d'autres
proportions, ajuster `width` / `height` dans `index.html`.

### 3.5 Textes, sections et ordre

Tout le contenu éditorial est directement dans `index.html` : héros, bénéfices, spécialités, carte,
« Comment commander », galerie, livraison, pied de page. Les sections sont identifiées par :

`#accueil`, `#specialites`, `#menu`, `#commander`, `#galerie`, `#livraison`.

Les liens du menu pointent vers ces ancres. Si une section est renommée, mettre à jour les liens de
navigation (desktop et mobile) et le pied de page.

### 3.6 Écran de chargement, animations et mouvement réduit

Aucune bibliothèque d'animation n'est utilisée : tout repose sur des transitions et des `@keyframes`
CSS, pilotées par quelques classes posées en JavaScript.

**Écran de chargement** — `#site-loader` dans `index.html`, comportement dans `js/loader.js`.

| Réglage | Valeur | Rôle |
| --- | --- | --- |
| `MIN_VISIBLE` | 520 ms (80 ms en mouvement réduit) | Durée minimale d'affichage |
| `MAX_VISIBLE` | 1 200 ms (320 ms) | Filet de sécurité si une ressource bloque |
| `EXIT_DURATION` | 420 ms (40 ms) | Fondu de sortie avant `hidden` |
| Filet inline | 1 400 ms | Retire `is-loading` même si `loader.js` ne s'exécute pas |

Pendant le chargement, `<html>` porte `is-loading`, le contenu est rendu inerte (`inert`) et
`aria-busy="true"` est posé sur `<body>`. À la fin, `is-ready` déclenche l'assemblage du héros ; le
voile reçoit `is-done`, puis `hidden` et `aria-hidden="true"`. Si le script ne s'exécute pas, le
filet inline de `index.html` lève le voile à 1,4 s : le site n'est jamais bloqué.

**Séquences principales**

- **Assemblage du héros** : à l'ajout de `html.is-ready`, les éléments arrivent depuis l'extérieur
  (`assemble-main`, `assemble-chicken`, `assemble-tacos`, `assemble-sticker`, `assemble-price`),
  puis flottent doucement (`bob-*`).
- **Inclinaison du collage** : `setupHeroTilt()` suit le pointeur (±2,6° maximum) uniquement sur
  pointeur fin et hors mouvement réduit. Le collage reste volontairement aplati pour un rendu
  fiable sur tous les moteurs.
- **Apparitions au défilement** : `setupReveal()` ajoute `is-visible` aux blocs `.reveal` et
  `.reveal-stagger` via `IntersectionObserver`.
- **Micro-interactions** : envol de la photo du produit vers le panier, rebond du compteur, pop des
  filtres, barre de progression de lecture, scrollspy, en-tête compact au défilement.
- **Bandeaux et tracés** : marquee des ingrédients, tracés de livraison animés en SVG.

**Mouvement réduit** — `@media (prefers-reduced-motion: reduce)` neutralise animations et
transitions, fige les révélations en état visible, arrête les bandeaux et les tracés, et retire
l'inclinaison. `js/loader.js` et `js/app.js` vérifient aussi la préférence pour raccourcir le
chargement et désactiver le tilt.

Pour ajuster le rythme : modifier les durées dans `js/loader.js` et les `@keyframes` du héros dans
`css/style.css`. Éviter d'allonger l'écran de chargement : il retarde l'accès au contenu.

---

## 4. Déploiement

Le site n'a **aucune étape de build**. Il suffit d'envoyer le dossier tel quel.

### 4.1 Netlify (recommandé pour un envoi rapide)

**Option A — glisser-déposer**

1. Ouvrir <https://app.netlify.com/drop>.
2. Glisser le dossier `O'Best Food` dans la zone indiquée.
3. Netlify publie le site et fournit une URL en `*.netlify.app`.
4. Dans *Site configuration → Domain management*, ajouter un domaine personnalisé si besoin.

**Option B — depuis un dépôt Git**

1. Pousser le dossier dans un dépôt GitHub/GitLab.
2. Sur Netlify : *Add new site → Import an existing project*.
3. Build command : **laisser vide**. Publish directory : **`.`** (racine du dépôt).
4. Déployer. Chaque `push` redéploie automatiquement.

### 4.2 Vercel

**Depuis le terminal :**

```powershell
cd "C:\Users\Hi\Desktop\opencodeprojet\O'Best Food"
npx vercel
```

Réponses conseillées : *Set up and deploy* → oui ; *framework preset* → **Other** ; *root directory*
→ **`./`** ; *build command* → laisser vide ; *output directory* → laisser vide ou `.`.
Puis, pour la production :

```powershell
npx vercel --prod
```

**Depuis le tableau de bord :** *Add New → Project*, importer le dépôt, choisir **Other**, aucune
commande de build, puis déployer.

### 4.3 GitHub Pages

1. Créer un dépôt (nom conseillé : `obest-food`, sans espace ni apostrophe).
2. Pousser les fichiers à la racine du dépôt (`index.html` doit être à la racine).
3. Dans GitHub : *Settings → Pages → Build and deployment*.
4. Source : **Deploy from a branch** ; Branch : **main** ; Folder : **/ (root)**.
5. Enregistrer. Le site sera publié sur `https://<utilisateur>.github.io/<depot>/`.

Les chemins relatifs fonctionnent dans ce sous-dossier. Optionnel : ajouter un fichier vide
`.nojekyll` à la racine pour désactiver le traitement Jekyll (utile si des dossiers commencent par
`_` un jour).

### 4.4 Après déploiement — SEO et partage

Le site est prêt pour l'indexation, mais trois éléments dépendent du domaine final :

1. **Image de partage absolue.** Dans `index.html`, remplacer :
   ```html
   <meta property="og:image" content="assets/images/og-image.jpg">
   <meta name="twitter:image" content="assets/images/og-image.jpg">
   ```
   par :
   ```html
   <meta property="og:image" content="https://votre-domaine.com/assets/images/og-image.jpg">
   <meta name="twitter:image" content="https://votre-domaine.com/assets/images/og-image.jpg">
   ```
   WhatsApp, Facebook et X exigent une URL absolue pour afficher l'aperçu.

2. **URL canonique et `og:url`.** Ajouter dans `<head>` :
   ```html
   <link rel="canonical" href="https://votre-domaine.com/">
   <meta property="og:url" content="https://votre-domaine.com/">
   ```

3. **Données structurées.** Le JSON-LD `Restaurant` ne contient que des faits confirmés
   (nom, téléphone, ville, types de cuisine). Quand elles seront connues, ajouter l'adresse exacte
   (`streetAddress`, `postalCode`) et les horaires (`openingHoursSpecification`). Ne jamais inventer
   ces valeurs pour le référencement.

Ensuite : vérifier l'aperçu avec le *Facebook Sharing Debugger*, tester le lien dans WhatsApp, puis
soumettre l'URL dans Google Search Console.

---

## 5. Fonctionnement du panier et de la commande

- **Stockage** : `localStorage`, clé `mmdc-cart-v1`, tableau d'objets `{ id, qty }`.
- **Quantité maximale** : 99 par ligne (`maxQuantity` dans `js/config.js`).
- **Totaux** : calculés en FCFA, affichés dans le tiroir, le bouton flottant et le message WhatsApp.
- **Prix manquant** : la ligne affiche « Prix à confirmer », n'est pas comptée dans le total, et le
  message le signale explicitement.
- **Validation** : nom (2 caractères minimum), téléphone (8 à 15 chiffres, espaces et séparateurs
  acceptés), quartier/repère (3 caractères minimum). Les messages d'erreur sont reliés aux champs
  par `aria-describedby`.
- **Message WhatsApp** : contient les articles, quantités, portions, sous-total, la ligne
  « Livraison : 500 FCFA », le total (articles + livraison), le nom, le téléphone, le quartier
  et la note éventuelle.
- **Aucun paiement** : le site ne collecte ni ne transmet de données bancaires. La commande est
  confirmée dans WhatsApp.
- **Sans JavaScript** : un message `noscript` invite à commander directement sur WhatsApp.
- **Stockage indisponible** : le panier continue de fonctionner en mémoire sur la page.

---

## 6. Accessibilité et performance

- Structure sémantique, un seul `h1`, titres hiérarchisés, lien d'évitement.
- Navigation clavier complète : filtres, panier, quantités, formulaire, galerie, menu mobile.
- Dialogues natifs `<dialog>` avec fermeture par `Échap` et retour du focus.
- `aria-live` pour le compteur de plats, le statut du formulaire et les notifications ; `aria-busy`
  et `inert` pendant le chargement.
- Contrastes vérifiés selon WCAG AA : 66 paires auditées, tous les textes conformes. Deux icônes
  décoratives restent entre 3:1 et 4,5:1, au-dessus du seuil non textuel de 3:1.
- Respect de `prefers-reduced-motion` : chargement raccourci, animations, bandeaux et défilement
  fluide désactivés, contenu immédiatement visible.
- Aucune bibliothèque tierce ; fontes locales en WOFF2 ; images WebP dimensionnées et différées.
- Mise en page testée de 320 px à 1440 px, sans débordement horizontal.
- Écran de chargement borné dans le temps (1,2 s maximum) et filet inline à 1,4 s.

---

## 7. Tests effectués

Validation automatisée avec Selenium 4.52 et Microsoft Edge headless (novembre 2026) :

- **68/68** tests fonctionnels : structure, filtres, recherche, états vides, panier, quantités,
  suppression, persistance, validation, URL et contenu WhatsApp, liens, clavier, galerie, menu
  mobile, mouvement réduit.
- **16/16** tests du cas « prix inconnu » : carte, produit vedette, panier, total et message
  WhatsApp. Le scénario retire temporairement le prix d'un plat, puis restaure `js/products.js`.
- **18/18** tests du chargement et du mouvement réduit : voile visible, verrouillage `inert`,
  nettoyage des classes, héros et en-tête visibles, animations neutralisées, aucun débordement.
- **5/5** tests des boutons flottants et du menu mobile : masquage pendant l'ouverture, retour à
  l'état normal à la fermeture.
- **66 paires de couleurs** auditées : tous les textes conformes AA ; deux icônes non textuelles
  au-dessus de 3:1.
- **6 largeurs** auditées : 320, 360, 390, 768, 1024 et 1440 px, sans débordement horizontal ni
  texte tronqué.
- Revue visuelle desktop et mobile : héros, bénéfices, spécialités, carte, commander, galerie,
  livraison, pied de page, panier, menu et écran de chargement.
- Aucune erreur console, aucune image cassée, aucun `alt` manquant, aucun identifiant dupliqué.

Ces tests ne remplacent pas une vérification sur de vrais téléphones (iOS Safari, Android Chrome),
notamment pour le clavier virtuel et l'ouverture de WhatsApp.

---

## 8. Informations à confirmer avant lancement

Ces éléments ne figurent pas sur la fiche fournie et n'ont **pas** été inventés. Ils sont
actuellement masqués ou renvoyés vers WhatsApp.

- [ ] Le numéro **07-57-00-90-71** est actif sur WhatsApp.
- [ ] Adresse exacte de l'établissement (rue, quartier, point de repère).
- [ ] Horaires d'ouverture, jours de fermeture.
- [ ] Zone de livraison précise, frais, minimum de commande et délai moyen.
- [ ] Logo officiel, couleurs et typographies de la marque.
- [ ] Photos réelles des plats et du lieu (les photos actuelles sont des illustrations Pexels).
- [ ] Comptes de réseaux sociaux (aucun lien n'est affiché pour l'instant).
- [ ] Prix et portions toujours valides.
- [ ] Moyens de paiement acceptés à la livraison (espèces, Mobile Money…).
- [ ] Nom de domaine définitif, pour les URL absolues et le référencement.

Une fois ces informations disponibles, mettre à jour `js/config.js`, `index.html` et la fiche
Google Business Profile. Pour les mentions légales, ajouter une page dédiée si l'activité le
nécessite.

---

## 9. Crédits et licences

Voir **[CREDITS.md](CREDITS.md)** : photos Pexels utilisées comme illustrations, fontes Google
Fonts sous licence SIL Open Font License, icônes SVG dessinées pour le projet, monogramme provisoire.

> **Important** : toutes les photos sont des **photos d'illustration non contractuelles**. Elles ne
> représentent pas nécessairement les plats servis. Les remplacer par de vraies photos avant la mise
> en ligne commerciale.

---

## 10. Contact

**O'Best Food** — Yamoussoukro, Côte d'Ivoire
Téléphone / WhatsApp : **07-57-00-90-71**
Livraison partout à Yamoussoukro.

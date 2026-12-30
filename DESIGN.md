# O'Best Food : direction artistique et scrollytelling

Refonte visuelle du site existant. Les contenus, prix, photos et fonctionnalités
(panier local, filtres, recherche, tiroir panier, formulaire WhatsApp, galerie
lightbox) sont conservés. Le moteur `scrollcraft` est copié tel quel dans
`js/scrollcraft.js` et `css/scrollcraft.css`, puis thémé par jetons.

## 1. Déclaration d'intention

- Sujet : crêperie et street food à Yamoussoukro, commande par WhatsApp.
- Public : clients locaux, surtout sur téléphone, qui veulent voir la carte et
  composer un panier sans compte.
- Ce que le visiteur doit croire : « tout est là, c'est généreux, je peux
  commander en trois gestes ».
- Évolution demandée : revenir aux **couleurs d'origine** (crème, terracotta,
  beurre, sauge, brun) mais **moins fades**.

## 2. Palette : les anciennes couleurs, réveillées

Les rôles de couleur restent ceux du design system, avec des valeurs plus
saturées. Le terracotta et le vert WhatsApp sont les accents des terrains
clairs ; l'or et le brun torréfié prennent le relais sur les terrains sombres.

| Rôle | Valeur | Usage |
| --- | --- | --- |
| Canevas clair | `#FFF6E6` | fond crème principal, héros, galerie |
| Surface claire | `#F7E5C4` | carte, faits, panneaux |
| Beurre | `#F9D98F` | section « Commander » |
| Encre | `#2B1B12` | titres et textes principaux |
| Encre douce | `#6E4B37` | textes secondaires, légendes |
| Terracotta | `#C8431F` | accent principal sur fond clair |
| Vert WhatsApp | `#237A52` | boutons et pastille WhatsApp |
| Brun sombre | `#2A1B14` | spécialités, livraison, pied de page |
| Or sombre | `#F5B83D` | accent sur fond brun |
| Crème sombre | `#FFF6E6` | texte sur fond brun |

Contrastes mesurés : encre sur crème 15,4:1 ; encre douce sur crème 7,2:1 ;
encre douce sur surface 6,2:1 ; crème sur terracotta 4,65:1 ; crème sur vert
WhatsApp 5:1 ; encre douce sur beurre 5,6:1 ; crème sur brun sombre 15,5:1 ;
or sur brun sombre 9,3:1. Le monogramme et le favicon SVG reprennent le rouge
vif, l'or et la crème d'origine. `theme-color` est passé à `#FFF6E6`.

## 3. Typographie

Deux familles locales, rien d'autre :

- **Baloo 2** (display, 700/800) : titres, prix, boutons, étiquettes.
- **Nunito Sans** (texte, 450 à 700) : paragraphes, formulaires, navigation.

La police manuscrite Caveat, les surtitres en capitales et les textes scripts
dans les titres ont été supprimés. Le corps de texte reste sous 62 caractères
par ligne, avec `text-wrap: balance` sur les titres.

## 4. Grammaire : galerie / catalogue

Le site est une carte à parcourir, pas une publicité à scroll infini. La
grammaire retenue est **galerie / catalogue** : le nom est un index qui saute
aux sections, le héros est déjà l'objet numéro un avec son étiquette
(« Crêpes O'Best, 5 pièces, 4 500 FCFA »), le rail latéral est la ligne de
crêtes du catalogue, et la clôture est une plaque d'information de livraison
tapée comme une étiquette, avec l'action au bout.

Bans respectés : pas de titres cinétiques, pas de spotlight, pas d'aimant, aucun
scrub vidéo, pas d'acte épinglé argumentatif. L'acte épinglé des trois étapes
est un processus réel (une suite numérotée), pas un argument.

## 5. Courbe de ressenti et pic

| Acte | Ressenti | Ce qui le provoque |
| --- | --- | --- |
| 1. Héros | Reconnaissance, appétit | Objet déjà en scène, disque terracotta |
| 2. Spécialités (pic) | Découverte, abondance | Rail horizontal sur brun torréfié, trois grands plats étiquetés, plaque or « 34 » |
| 3. La carte | Maîtrise, calme | Catalogue dense sur surface beurre, filtres et recherche, aucun effet sur les cartes |
| 4. Commander | Confiance | Cadre tenu sur fond beurre, trois temps qui se remplacent, tracé terracotta qui se dessine |
| 5. Galerie | Plaisir | Grands volets révélés au fil du scroll sur crème, étiquettes sous l'image |
| 6. Livraison | Résolution | Plaque de livraison sur brun, bouton WhatsApp vert, pied de page |

Le pic (rail latéral) a la plus grande durée de scroll (4,4 écrans), le budget
visuel le plus fort et le plus grand contraste de couleur. L'acte précédent
(héros) est une scène calme à lecture immédiate. La fin ne s'efface pas.

## 6. Score des appareils

| Beat | Appareil principal | Détail |
| --- | --- | --- |
| Héros | Parallaxe (`data-sc-parallax`) dans un acte `flow` | 4 plans sobres : fond, disque, photo principale, étiquette |
| Spécialités | `pan` (`data-sc-pan`) | Défilement latéral réel, `data-sc-tilt` sur les photos, settle progressif des cartes |
| La carte | `flow` + `in` | Un seul bloc d'entrée (titre + phrase), cartes produits instantanées |
| Commander | `pin` (`data-sc-span="2.8"`) + stepper interactif | Étapes cliquables avec coches dessinées, barre de progression, faisceau voyageant le long du tracé, photos révélées par volet, lecture auto en pause dès interaction |
| Galerie | `reveal` | Volets `clip-path` sur les cellules, `data-sc-tilt` sur les images |
| Livraison | `flow` + `in` | Un bloc d'entrée avec stagger court, plaque statique |

Cinq familles d'appareils, aucune répétée deux fois de suite. Aucun scrub.

Mouvement : seuls `transform`, `opacity` et `clip-path` sont animés en continu.
Transitions d'interface sous 200 ms, courbe `cubic-bezier(0.23, 1, 0.32, 1)`,
aucun `transition: all`, aucun `ease-in`, aucun `scale(0)`, hovers gatés
`(hover: hover) and (pointer: fine)`, `prefers-reduced-motion` traité par le
moteur et par la feuille de style.

### Mise en scène du héros

Bibliothèques installées dans `.agents/skills` et copiées localement dans
`js/vendor/` : **GSAP 3.15.1**, **ScrollTrigger**, **Lenis 1.3.32**.

- **Entrée orchestrée** (GSAP, déclenchée par `site:ready` après le volet de
  chargement) : lignes du titre révélées par masque (`yPercent`), phrase
  d'accroche en flou doux façon Blur Fade, boutons et preuves en cascade,
  photo révélée par volet `clip-path` avec zoom interne, disque terracotta en
  `back.out`, étiquette en fondu montant.
- **Ambiance** : respiration très lente de la photo dans son cadre et dérive
  douce du halo, sans boucle d'attention sur les contrôles.
- **Pointeur** (pointeur fin uniquement) : tilt 3D de la scène (±5° / ±4°) et
  boutons magnétiques du héros via `gsap.quickTo`.
- **Compteurs des repères** : 34 plats, 5 catégories et « dès 1 000 FCFA »
  comptent à l'entrée dans le viewport (chiffres réels de la carte) via
  ScrollTrigger.
- **Lenis** : défilement inertiel doux sur bureau à pointeur fin, avec ancres
  qui respectent `scroll-margin-top` et tiroir panier exempté
  (`data-lenis-prevent`). Jamais activé sur mobile, ni avec mouvement réduit.
- **Repli** : si `prefers-reduced-motion`, GSAP et Lenis ne posent aucun état
  initial ; le héros reste lisible et statique.

## 7. Design épuré : ce qui a été retiré

- Bandeau défilant supérieur et bande d'ingrédients animée.
- Quatre cartes « bénéfices » identiques.
- Vagues décoratives entre sections, textures pointillées, gribouillis,
  autocollants, flèche dessinée, badge prix.
- Surtitres en capitales au-dessus de chaque titre.
- Police script et coloration d'un seul mot dans les titres.
- Étiquettes en pastille posées sur les photos de produits et de galerie.
- Fond flouté de l'en-tête, reflet animé sur les boutons, animations en boucle.
- Tous les tirets cadratins et séparateurs « point médian » dans les textes
  visibles et les messages générés.

## 8. Signature

Le disque terracotta du héros qui déborde derrière la crêpe et son étiquette,
puis le tracé de commande qui se dessine en scrollant dans la section
« Commander ». Le reste de la page reste sobre pour laisser ces moments
respirer.

## 9. Vérification effectuée

Captures Playwright (Chrome) relues une par une :

- Bureau 1440×900, téléphone 390×844, mode mouvement réduit 1280×800.
- Fonctions testées : ajout depuis le rail, panier flottant, tiroir panier,
  filtre « Poulet » (4 plats visibles), recherche « tacos » (13 résultats),
  lightbox, lien d'ancre « Commander », menu mobile.
- Après filtrage, le moteur reçoit les nouvelles mesures (`layout()`), l'acte
  épinglé reste collé à `top: 0` et les cues s'affichent correctement.
- Aucune erreur console, aucun débordement horizontal à 390 px
  (`scrollWidth = 390`).
- `prefers-reduced-motion` : héros statique complet, pas de parallaxe, rail en
  scroll horizontal natif, étapes lisibles, galerie sans volet ; aucun état
  initial GSAP ni classe Lenis.
- Animations du héros : entrée jouée après le chargement, tilt 3D et aimantation
  des boutons mesurés au pointeur, compteurs des repères à l'entrée du bloc
  (valeurs intermédiaires puis finales), ancres Lenis calées à 84 px sur les
  sections et 0 sur les actes épinglés, filtre et panier toujours fonctionnels,
  aucune erreur console.
- Stepper « Commander » : lecture automatique toutes les ~2,2 s en vue,
  pause au survol des contrôles, au clic et pendant 6 s après défilement ;
  le bouton pause fige aussi le pilotage par le défilement (fond terracotta,
  icône lecture), et la reprise manuelle a priorité sur les pauses
  survol/focus (reprise mesurée à ~2,4 s après le clic) ;
  pilotage par le scroll vérifié (progression 0 → étape 1, 0,43 → étape 2,
  0,86 → étape 3), clics et Entrée clavier sur les nœuds et les lignes,
  faisceau positionné aux nœuds (60,70 / 160,270 / 250,470), photos et
  légendes synchronisées (pastille par-dessus l’image pour ne pas l’écraser ;
  sur petit écran, photo pleine largeur et tracé masqué) ;
  bouton pause/play ; en 360×640 la scène tient
  dans l’écran (titre, étapes, CTA et photo visibles, note masquée) et le
  nœud 3 reste dégagé du bouton WhatsApp flottant.

Non vérifié : un vrai téléphone physique (navigateur réel, lecteur d'écran
réel). Les photos restent des illustrations Pexels non contractuelles.



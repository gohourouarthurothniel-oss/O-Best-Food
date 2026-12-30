/* =========================================================
   Carte Maison Meree des Crêpes
   Source : fiche fournie par le client (2 visuels).
   Les quantités indiquées dans « portion » reprennent les
   mentions « 5 à », « 2 à », « ½ », « entier », etc.
   ========================================================= */

const MENU_CATEGORIES = Object.freeze([
  Object.freeze({ id: 'crepes-sucrees', label: 'Crêpes sucrées', shortLabel: 'Sucrées' }),
  Object.freeze({ id: 'crepes-salees', label: 'Crêpes salées', shortLabel: 'Salées' }),
  Object.freeze({ id: 'tacos-snacks', label: 'Tacos & snacks', shortLabel: 'Tacos & snacks' }),
  Object.freeze({ id: 'poulet', label: 'Poulet', shortLabel: 'Poulet' }),
  Object.freeze({ id: 'accompagnements', label: 'Accompagnements', shortLabel: 'À côté' })
]);

const PRODUCTS = Object.freeze([
  /* ---------- Crêpes sucrées ---------- */
  Object.freeze({
    id: 'crepe-nature',
    name: 'Crêpes nature',
    category: 'crepes-sucrees',
    price: 1000,
    portion: '5 pièces',
    description: '',
    image: 'assets/images/products/crepe-nature.webp'
  }),
  Object.freeze({
    id: 'crepe-nutella',
    name: 'Crêpes Nutella',
    category: 'crepes-sucrees',
    price: 2500,
    portion: '5 pièces',
    description: '',
    image: 'assets/images/products/crepe-nutella.webp'
  }),
  Object.freeze({
    id: 'crepe-cereal',
    name: 'Crêpes Céréal',
    category: 'crepes-sucrees',
    price: 2000,
    portion: '5 pièces',
    description: '',
    image: 'assets/images/products/crepe-cereal.webp'
  }),
  Object.freeze({
    id: 'crepe-nutella-chocolat-blanc',
    name: 'Crêpes Nutella et chocolat blanc',
    category: 'crepes-sucrees',
    price: 3000,
    portion: '5 pièces',
    description: '',
    image: 'assets/images/products/crepe-nutella-chocolat-blanc.webp'
  }),
  Object.freeze({
    id: 'crepe-fettucine',
    name: 'Fettucine Nutella + chocolat blanc',
    category: 'crepes-sucrees',
    price: 4000,
    portion: '',
    description: 'Spaghettis de crêpes',
    image: 'assets/images/products/crepe-fettucine.webp'
  }),
  Object.freeze({
    id: 'crepe-shuchi-bueno',
    name: 'Shuchi crêpes Bueno Nutella',
    category: 'crepes-sucrees',
    price: 4500,
    portion: '',
    description: '',
    image: 'assets/images/products/crepe-shuchi-bueno.webp'
  }),
  Object.freeze({
    id: 'crepe-shuchi-nutella-chocolat-blanc',
    name: 'Shuchi crêpes Nutella + chocolat blanc',
    category: 'crepes-sucrees',
    price: 4000,
    portion: '',
    description: '',
    image: 'assets/images/products/crepe-shuchi-nutella-chocolat-blanc.webp'
  }),
  Object.freeze({
    id: 'mini-crepes-chocolat',
    name: 'Mini crêpes chocolat',
    category: 'crepes-sucrees',
    price: 2500,
    portion: '',
    description: '',
    image: 'assets/images/products/mini-crepes-chocolat.webp'
  }),

  /* ---------- Crêpes salées ---------- */
  Object.freeze({
    id: 'crepe-viande-hachee-fromage',
    name: 'Crêpes viande hachée fromage',
    category: 'crepes-salees',
    price: 4000,
    portion: '5 pièces',
    description: '',
    image: 'assets/images/products/crepe-viande-hachee-fromage.webp'
  }),
  Object.freeze({
    id: 'crepe-jambon-fromage',
    name: 'Crêpes jambon fromage',
    category: 'crepes-salees',
    price: 4000,
    portion: '5 pièces',
    description: '',
    image: 'assets/images/products/crepe-jambon-fromage.webp'
  }),
  Object.freeze({
    id: 'crepe-saucisson-fromage',
    name: 'Crêpes saucisson fromage',
    category: 'crepes-salees',
    price: 3500,
    portion: '5 pièces',
    description: '',
    image: 'assets/images/products/crepe-saucisson-fromage.webp'
  }),
  Object.freeze({
    id: 'crepe-meree',
    name: 'Crêpes Meree',
    category: 'crepes-salees',
    price: 4500,
    portion: '5 pièces',
    description: 'Viande hachée, fromage, alloco',
    image: 'assets/images/products/crepe-meree.webp'
  }),
  Object.freeze({
    id: 'crepe-viande-hachee-jambon-fromage',
    name: 'Crêpes viande hachée jambon fromage',
    category: 'crepes-salees',
    price: 4500,
    portion: '5 pièces',
    description: '',
    image: 'assets/images/products/crepe-viande-hachee-jambon-fromage.webp'
  }),
  Object.freeze({
    id: 'crepe-thon-fromage',
    name: 'Crêpes thon fromage',
    category: 'crepes-salees',
    price: 4000,
    portion: '5 pièces',
    description: '',
    image: 'assets/images/products/crepe-thon-fromage.webp'
  }),
  Object.freeze({
    id: 'crepe-poulet-fromage',
    name: 'Crêpes poulet fromage',
    category: 'crepes-salees',
    price: 4500,
    portion: '5 pièces',
    description: '',
    image: 'assets/images/products/crepe-poulet-fromage.webp'
  }),
  Object.freeze({
    id: 'crepe-tacos',
    name: 'Crêpes tacos',
    category: 'crepes-salees',
    price: 5000,
    portion: '5 pièces',
    description: 'Viande hachée, frites, fromage',
    image: 'assets/images/products/crepe-tacos.webp'
  }),

  /* ---------- Tacos & snacks ---------- */
  Object.freeze({
    id: 'tacos-viande-frite',
    name: 'Tacos viande + frite',
    category: 'tacos-snacks',
    price: 4000,
    portion: '',
    description: '',
    image: 'assets/images/products/tacos-viande-frite.webp'
  }),
  Object.freeze({
    id: 'tacos-poulet-frite',
    name: 'Tacos poulet + frite',
    category: 'tacos-snacks',
    price: 5000,
    portion: '',
    description: '',
    image: 'assets/images/products/tacos-poulet-frite.webp'
  }),
  Object.freeze({
    id: 'mini-burger-viande',
    name: 'Mini burger viande',
    category: 'tacos-snacks',
    price: 1500,
    portion: '2 pièces',
    description: '',
    image: 'assets/images/products/mini-burger-viande.webp'
  }),
  Object.freeze({
    id: 'mini-burger-poulet',
    name: 'Mini burger poulet',
    category: 'tacos-snacks',
    price: 2000,
    portion: '2 pièces',
    description: '',
    image: 'assets/images/products/mini-burger-poulet.webp'
  }),
  Object.freeze({
    id: 'corn-dog',
    name: 'Corn dog',
    category: 'tacos-snacks',
    price: 1500,
    portion: '2 pièces',
    description: '',
    image: 'assets/images/products/corn-dog.webp'
  }),
  Object.freeze({
    id: 'panini-poulet-frite-fromage',
    name: 'Panini poulet frite fromage',
    category: 'tacos-snacks',
    price: 2000,
    portion: '',
    description: '',
    image: 'assets/images/products/panini-poulet-frite-fromage.webp'
  }),
  Object.freeze({
    id: 'panini-viande-hachee-saucisson-fromage',
    name: 'Panini viande hachée saucisson fromage',
    category: 'tacos-snacks',
    price: 1500,
    portion: '',
    description: '',
    image: 'assets/images/products/panini-viande-hachee-saucisson-fromage.webp'
  }),
  Object.freeze({
    id: 'mini-pizza',
    name: 'Mini pizza',
    category: 'tacos-snacks',
    price: 1500,
    portion: '5 pièces',
    description: '',
    image: 'assets/images/products/mini-pizza.webp'
  }),
  Object.freeze({
    id: 'pain-fourre-viande-hachee-fromage',
    name: 'Pains fourrés viande hachée fromage',
    category: 'tacos-snacks',
    price: 2500,
    portion: '5 pièces',
    description: '',
    image: 'assets/images/products/pain-fourre-viande-hachee-fromage.webp'
  }),
  Object.freeze({
    id: 'pain-fourre-jambon-fromage',
    name: 'Pains fourrés jambon fromage',
    category: 'tacos-snacks',
    price: 2500,
    portion: '5 pièces',
    description: '',
    image: 'assets/images/products/pain-fourre-jambon-fromage.webp'
  }),
  Object.freeze({
    id: 'bombe-1',
    name: 'Bombes',
    category: 'tacos-snacks',
    price: 1000,
    portion: '1 pièce',
    description: '',
    image: 'assets/images/products/bombe-1.webp'
  }),
  Object.freeze({
    id: 'bombes-3',
    name: 'Bombes',
    category: 'tacos-snacks',
    price: 2500,
    portion: '3 pièces',
    description: '',
    image: 'assets/images/products/bombes-3.webp'
  }),

  /* ---------- Poulet ---------- */
  Object.freeze({
    id: 'poulet-mayo-demi',
    name: 'Poulet mayo',
    category: 'poulet',
    price: 3000,
    portion: '½ poulet',
    description: '',
    image: 'assets/images/products/poulet-mayo-demi.webp'
  }),
  Object.freeze({
    id: 'poulet-mayo-entier-attieke',
    name: 'Poulet mayo entier',
    category: 'poulet',
    price: 6000,
    portion: 'Poulet entier',
    description: 'Avec une ration d’attiéké',
    image: 'assets/images/products/poulet-mayo-entier-attieke.webp'
  }),
  Object.freeze({
    id: 'poulet-kfc-demi-frite',
    name: 'Poulet KFC ½ + frite',
    category: 'poulet',
    price: 4500,
    portion: '½ poulet',
    description: '',
    image: 'assets/images/products/poulet-kfc-demi-frite.webp'
  }),
  Object.freeze({
    id: 'poulet-kfc-entier-frite-sucrerie',
    name: 'Poulet KFC entier + frite et sucrerie',
    category: 'poulet',
    price: 8000,
    portion: 'Poulet entier',
    description: '',
    image: 'assets/images/products/poulet-kfc-entier-frite-sucrerie.webp'
  }),

  /* ---------- Accompagnements ---------- */
  Object.freeze({
    id: 'alloco',
    name: 'Portion d’alloco',
    category: 'accompagnements',
    price: 1000,
    portion: '1 portion',
    description: '',
    image: 'assets/images/products/alloco.webp'
  }),
  Object.freeze({
    id: 'frites',
    name: 'Portion de frite',
    category: 'accompagnements',
    price: 1000,
    portion: '1 portion',
    description: '',
    image: 'assets/images/products/frites.webp'
  })
]);

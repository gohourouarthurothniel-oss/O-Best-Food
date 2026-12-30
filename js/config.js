/* =========================================================
   O'Best Food : configuration générale
   Les informations ci-dessous proviennent de la fiche fournie.
   Les données non confirmées sont volontairement renvoyées
   vers WhatsApp plutôt qu’inventées.
   ========================================================= */

const SITE_CONFIG = Object.freeze({
  brand: "O'Best Food",
  shortBrand: "O'Best Food",
  tagline: "Kinkin na ka discuté C’est O'Best Food",
  city: 'Yamoussoukro',
  country: 'Côte d’Ivoire',

  phoneDisplay: '07-57-00-90-71',
  phoneHref: '+2250757009071',
  whatsappNumber: '2250757009071',

  deliveryLabel: 'Livraison partout à Yamoussoukro',
  deliveryFee: 500,
  deliveryFeeNote: 'Frais de livraison : 500 FCFA',
  hoursNote: 'Horaires à confirmer sur WhatsApp',
  addressNote: 'Adresse exacte à confirmer sur WhatsApp',
  paymentNote: 'Aucun paiement n’est traité sur ce site. La commande se confirme dans WhatsApp.',

  currency: 'FCFA',
  locale: 'fr-FR',
  /* Conservée à l'identique pour ne pas perdre les paniers déjà enregistrés. */
  storageKey: 'mmdc-cart-v1',
  maxQuantity: 99,

  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Yamoussoukro%2C+C%C3%B4te+d%27Ivoire',

  directMessage:
    "Bonjour O'Best Food, je souhaite passer une commande. Pouvez-vous me confirmer la disponibilité et la livraison à 500 FCFA à Yamoussoukro ?",

  featuredProducts: [
    'crepe-meree',
    'tacos-viande-frite',
    'poulet-kfc-entier-frite-sucrerie'
  ]
});

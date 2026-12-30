/* =========================================================
   Maison Meree des Crêpes — configuration générale
   Les informations ci-dessous proviennent de la fiche fournie.
   Les données non confirmées sont volontairement renvoyées
   vers WhatsApp plutôt qu’inventées.
   ========================================================= */

const SITE_CONFIG = Object.freeze({
  brand: 'Maison Meree des Crêpes',
  shortBrand: 'Maison Meree',
  tagline: 'Kinkin na ka discuté C’est Maison Meree',
  city: 'Yamoussoukro',
  country: 'Côte d’Ivoire',

  phoneDisplay: '07-57-00-90-71',
  phoneHref: '+2250757009071',
  whatsappNumber: '2250757009071',

  deliveryLabel: 'Livraison partout à Yamoussoukro',
  deliveryFeeNote: 'Frais de livraison à confirmer sur WhatsApp',
  hoursNote: 'Horaires à confirmer sur WhatsApp',
  addressNote: 'Adresse exacte à confirmer sur WhatsApp',
  paymentNote: 'Aucun paiement n’est traité sur ce site. La commande se confirme dans WhatsApp.',

  currency: 'FCFA',
  locale: 'fr-FR',
  storageKey: 'mmdc-cart-v1',
  maxQuantity: 99,

  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Yamoussoukro%2C+C%C3%B4te+d%27Ivoire',

  directMessage:
    'Bonjour Maison Meree des Crêpes, je souhaite passer une commande. Pouvez-vous me confirmer la disponibilité et les frais de livraison à Yamoussoukro ?',

  featuredProducts: [
    'crepe-meree',
    'tacos-viande-frite',
    'poulet-kfc-entier-frite-sucrerie'
  ]
});

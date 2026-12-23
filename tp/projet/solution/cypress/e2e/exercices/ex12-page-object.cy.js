import { produits } from '../../pages/produits';
import { panier } from '../../pages/panier';

// quantités et total attendu : des données, un seul test
const paniers = [
  { nom: 'une souris', achats: { Souris: 1 }, total: '19,90 €' },
  { nom: 'deux écrans', achats: { 'Écran': 2 }, total: '378,00 €' },
  { nom: 'un mélange', achats: { Clavier: 1, Souris: 2 }, total: '89,70 €' },
];

paniers.forEach(({ nom, achats, total }) => {
  it(`ex 12 : total pour ${nom}`, () => {
    produits.ouvrir();
    Object.entries(achats).forEach(([produit, fois]) => produits.ajouter(produit, fois));

    panier.ouvrir();
    panier.total().should('have.text', total);
  });
});

import comptes from '../fixtures/comptes.json';
import { produits } from '../pages/produits';
import { panier } from '../pages/panier';

it('parcours complet : se connecter, acheter, vider', () => {
  cy.log('Étape 1 : se connecter');
  cy.visit('/');
  cy.seConnecter(comptes.valide.email, comptes.valide.mdp);
  cy.location('pathname').should('equal', '/produits');

  cy.log('Étape 2 : remplir le panier');
  produits.cartes().should('have.length', 4);
  produits.ajouter('Écran');
  produits.ajouter('Souris', 2);

  cy.log('Étape 3 : contrôler le total, puis vider');
  panier.ouvrir();
  panier.lignes().should('have.length', 2);
  panier.total().should('have.text', '228,80 €');   // 189 + 2 × 19,90
  panier.vider();
  cy.getByText('Votre panier est vide.').should('be.visible');
});

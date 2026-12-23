// La page du panier : ses éléments et ses actions
export const panier = {
  ouvrir: () => cy.visit('/panier'),
  lignes: () => cy.testid('ligne'),
  total: () => cy.testid('total'),
  vider: () => cy.getByRole('button', { name: 'Vider le panier' }).click(),
};

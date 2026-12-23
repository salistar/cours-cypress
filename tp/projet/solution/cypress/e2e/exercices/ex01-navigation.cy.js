it('ex 1 : le menu mène aux trois pages', () => {
  cy.visit('/');

  cy.getByRole('link', { name: 'Produits' }).click();
  cy.title().should('equal', 'Produits | Boutique TP');

  // Le nom complet est « Panier (0) » : l'expression /Panier/ accepte une partie
  cy.getByRole('link', { name: /Panier/ }).click();
  cy.title().should('equal', 'Panier | Boutique TP');

  cy.getByRole('link', { name: 'Connexion' }).click();
  cy.title().should('equal', 'Connexion | Boutique TP');
});

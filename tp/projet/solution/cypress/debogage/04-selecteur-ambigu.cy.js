// VOLONTAIREMENT FAUX : quatre boutons correspondent.
it('ajouter le premier produit venu', () => {
  cy.visit('/produits');
  cy.testid('produit').should('have.length', 4);
  cy.get('button').click();
});

it('ex 5 : effacer la recherche ramène tous les produits', () => {
  cy.visit('/produits');
  cy.testid('produit').should('have.length', 4);

  cy.get('#q').type('zzz');
  cy.getByText('Aucun produit trouvé.').should('be.visible');

  cy.get('#q').clear();
  cy.testid('produit').should('have.length', 4);
});

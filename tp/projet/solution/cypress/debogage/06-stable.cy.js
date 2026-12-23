// Corrigé : l'assertion réessaie jusqu'à voir 4 produits.
Cypress._.times(10, (i) => {
  it(`compter les produits, essai ${i + 1}`, () => {
    cy.visit('/produits');
    cy.testid('produit').should('have.length', 4);
  });
});

it('total de deux claviers', () => {
  cy.visit('/produits');
  cy.getByRole('button', { name: 'Ajouter Clavier' }).click();
  cy.getByRole('button', { name: 'Ajouter Clavier' }).click();
  cy.visit('/panier');

  // Corrigé : 2 × 49,90 € = 99,80 €
  cy.testid('total').should('have.text', '99,80 €');
});

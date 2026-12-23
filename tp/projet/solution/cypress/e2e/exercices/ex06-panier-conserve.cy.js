it('ex 6 : le panier survit au rechargement', () => {
  cy.visit('/produits');
  cy.getByRole('button', { name: 'Ajouter Écran' }).click();
  cy.testid('compteur').should('have.text', '1');

  cy.reload();

  cy.testid('compteur').should('have.text', '1');
});

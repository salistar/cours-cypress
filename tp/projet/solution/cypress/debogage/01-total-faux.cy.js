// VOLONTAIREMENT FAUX : la valeur attendue est erronée.
it('total de deux claviers', () => {
  cy.visit('/produits');
  cy.getByRole('button', { name: 'Ajouter Clavier' }).click();
  cy.getByRole('button', { name: 'Ajouter Clavier' }).click();
  cy.visit('/panier');

  cy.testid('total').should('have.text', '49,90 €');
});

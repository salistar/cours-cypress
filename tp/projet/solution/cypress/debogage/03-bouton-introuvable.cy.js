// VOLONTAIREMENT FAUX : le bouton s'appelle « Ajouter Clavier ».
it('ajouter un clavier', () => {
  cy.visit('/produits');
  cy.getByRole('button', { name: 'Ajouter le clavier' }).click();
  cy.testid('compteur').should('have.text', '1');
});

it('ex 10 : réseau coupé, message affiché', () => {
  cy.intercept('GET', '/api/produits', { forceNetworkError: true });
  cy.visit('/produits');

  cy.get('[role=alert]').should('have.text', 'Produits indisponibles.');
});

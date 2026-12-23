it('ex 2 : un e-mail sans arobase est bloqué', () => {
  cy.visit('/');
  cy.seConnecter('testeur', 'Secret123');

  // typeMismatch : la valeur n'a pas la forme attendue par type="email"
  cy.get('#email').should('have.prop', 'validity').its('typeMismatch').should('be.true');
  cy.location('pathname').should('equal', '/');
});

it('ex 3 : la touche Entrée envoie le formulaire', () => {
  cy.visit('/');
  cy.get('#email').type('testeur@example.com');
  cy.get('#mdp').type('Secret123{enter}');   // {enter} appuie sur Entrée

  cy.location('pathname').should('equal', '/produits');
});

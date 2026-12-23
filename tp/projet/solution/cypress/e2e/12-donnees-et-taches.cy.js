describe('Données et tâches', () => {
  it('lit une fixture pendant le test', () => {
    cy.fixture('comptes.json').then(({ valide }) => {
      cy.visit('/');
      cy.seConnecter(valide.email, valide.mdp);
      cy.location('pathname').should('equal', '/produits');
    });
  });

  it('calcule un total du côté Node', () => {
    cy.task('total', [49.9, 49.9, 19.9]).should('equal', 119.7);
  });

  it('passe au champ suivant avec la touche Tab', () => {
    cy.visit('/');
    cy.get('#email').focus();
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.focused().should('have.attr', 'id', 'mdp');
  });

  it('lit un secret sans l\'afficher', () => {
    cy.env(['MDP_TEST']).then(({ MDP_TEST }) => {
      expect(MDP_TEST.length > 0, 'mot de passe présent').to.equal(true);
    });
  });
});

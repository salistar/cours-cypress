describe('Réseau, cas avancés', () => {
  it('modifie la vraie réponse : le clavier devient épuisé', () => {
    cy.intercept('GET', '/api/produits', (appel) => {
      appel.continue((reponse) => { reponse.body[0].stock = 0; });
    }).as('produits');
    cy.visit('/produits');
    cy.wait('@produits').its('response.statusCode').should('equal', 200);
    cy.getByRole('button', { name: 'Ajouter Clavier' }).should('be.disabled');
  });

  it('une panne, puis un rechargement qui marche', () => {
    cy.intercept('GET', '/api/produits', { fixture: 'un-produit.json' });
    cy.intercept({ method: 'GET', url: '/api/produits', times: 1 },
      { statusCode: 503, body: {} });
    cy.visit('/produits');
    cy.get('[role=alert]').should('be.visible');
    cy.reload();
    cy.testid('produit').should('have.length', 1);
  });

  it('contrôle le corps envoyé par le formulaire', () => {
    cy.intercept('POST', '/api/connexion').as('connexion');
    cy.visit('/');
    cy.seConnecter('testeur@example.com', 'Secret123');
    cy.wait('@connexion').its('request.body')
      .should('deep.equal', { email: 'testeur@example.com', mdp: 'Secret123' });
  });
});

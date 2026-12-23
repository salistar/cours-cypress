it('une erreur 500 affiche un message clair', () => {
  // Intercepter l'appel AVANT d'ouvrir la page, et répondre à la place du serveur
  cy.intercept('GET', '/api/produits', { statusCode: 500, body: { erreur: 'panne simulée' } });

  cy.visit('/produits');

  cy.get('[role=alert]').should('have.text', 'Produits indisponibles.');
  cy.screenshot('erreur-500');
});

it('une liste inventée remplace celle du serveur', () => {
  // La réponse vient du fichier cypress/fixtures/un-produit.json
  cy.intercept('GET', '/api/produits', { fixture: 'un-produit.json' });

  cy.visit('/produits');

  cy.testid('produit').should('have.length', 1).and('contain.text', '35,00 €');
});

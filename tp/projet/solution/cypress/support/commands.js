// Trouver un élément par son attribut data-testid : cy.testid('total')
// addQuery (et non add) garde la répétition automatique jusqu'au succès.
Cypress.Commands.addQuery('testid', (nom) => {
  const chercher = cy.now('get', `[data-testid="${nom}"]`);
  return (sujet) => chercher(sujet);
});

// Remplir et envoyer le formulaire de connexion
Cypress.Commands.add('seConnecter', (email, mdp) => {
  cy.get('#email').type(email);
  cy.get('#mdp').type(mdp);
  cy.getByRole('button', { name: 'Se connecter' }).click();
});

// Ouvrir une session par l'API, la garder, puis la remettre dans les tests suivants
Cypress.Commands.add('connexionRapide', (email, mdp) => {
  cy.session(['client', email], () => {
    cy.request('POST', '/api/connexion', { email, mdp });
  }, {
    validate() {
      cy.request('/api/moi').its('body.email').should('equal', email);
    },
  });
});

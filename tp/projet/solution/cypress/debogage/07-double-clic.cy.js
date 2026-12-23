// ROUGE, ET C'EST UTILE : ce test montre un vrai défaut du site d'entraînement.
// Le bouton reste actif pendant l'envoi : un double clic envoie deux demandes.
it('un double clic n\'envoie qu\'une demande', () => {
  cy.intercept('POST', '/api/connexion', {
    statusCode: 401, body: {}, delay: 300,
  }).as('envoi');

  cy.visit('/');
  cy.get('#email').type('a@example.com');
  cy.get('#mdp').type('x');
  cy.getByRole('button', { name: 'Se connecter' }).dblclick();

  cy.get('[role=alert]').should('be.visible');
  cy.get('@envoi.all').should('have.length', 1);
});

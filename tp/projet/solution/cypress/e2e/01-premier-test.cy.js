it('la page de connexion s\'affiche', () => {
  // 1. Ouvrir la page d'accueil du site (baseUrl est dans la configuration)
  cy.visit('/');

  // 2. Vérifier le titre de l'onglet
  cy.title().should('equal', 'Connexion | Boutique TP');

  // 3. Vérifier qu'un titre « Connexion » est visible dans la page
  cy.getByRole('heading', { name: 'Connexion' }).should('be.visible');
});

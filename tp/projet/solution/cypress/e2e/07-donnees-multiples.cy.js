import comptes from '../fixtures/comptes.json';

// La boucle crée un test par ligne de données.
comptes.refuses.forEach(({ cas, email, mdp }) => {
  it(`connexion refusée : ${cas}`, () => {
    cy.visit('/');
    cy.seConnecter(email, mdp);

    cy.get('[role=alert]').should('be.visible');
    cy.location('pathname').should('equal', '/');
  });
});

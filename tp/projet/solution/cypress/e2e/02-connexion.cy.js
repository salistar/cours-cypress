import comptes from '../fixtures/comptes.json';

describe('Connexion', () => {
  // Avant chaque test : surveiller l'appel de connexion, puis ouvrir la page
  beforeEach(() => {
    cy.intercept('POST', '/api/connexion').as('connexion');
    cy.visit('/');
  });

  it('réussie avec le compte d\'essai', () => {
    cy.seConnecter(comptes.valide.email, comptes.valide.mdp);

    // Attendre la réponse du serveur, puis contrôler l'arrivée
    cy.wait('@connexion').its('response.statusCode').should('equal', 200);
    cy.location('pathname').should('equal', '/produits');
  });

  it('refusée avec un mauvais mot de passe', () => {
    cy.seConnecter(comptes.valide.email, 'mauvais');

    cy.wait('@connexion').its('response.statusCode').should('equal', 401);
    cy.get('[role=alert]').should('have.text', 'E-mail ou mot de passe incorrect.');
    // Toujours sur la page de connexion : on n'est pas entré
    cy.location('pathname').should('equal', '/');
    cy.screenshot('connexion-refusee');
  });

  it('bloquée quand les champs sont vides', () => {
    cy.getByRole('button', { name: 'Se connecter' }).click();

    // Le navigateur signale lui-même le champ obligatoire
    cy.get('#email:invalid').should('have.prop', 'validity').its('valueMissing').should('be.true');
    // Aucun appel n'est parti vers le serveur
    cy.get('@connexion.all').should('have.length', 0);
  });
});

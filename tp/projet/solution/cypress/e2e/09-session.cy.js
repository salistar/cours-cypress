import comptes from '../fixtures/comptes.json';

describe('Mon compte', () => {
  beforeEach(() => {
    cy.connexionRapide(comptes.valide.email, comptes.valide.mdp);
    cy.visit('/compte');   // après cy.session, la page est vide
  });

  it('affiche l\'adresse du client', () => {
    cy.getByText('Connecté : testeur@example.com').should('be.visible');
  });

  it('se déconnecter ramène à la connexion', () => {
    cy.getByRole('button', { name: 'Se déconnecter' }).click();
    cy.getByRole('heading', { name: 'Connexion' }).should('be.visible');
    cy.request({ url: '/api/moi', failOnStatusCode: false })
      .its('status').should('equal', 401);
  });

  it('retrouve une session valable au test suivant', () => {
    cy.getByRole('heading', { name: 'Mon compte' }).should('be.visible');
  });
});

it('sans session, /compte renvoie à la connexion', () => {
  cy.visit('/compte');
  cy.location('pathname').should('equal', '/');
});

describe('Contrat de l\'API', () => {
  it('chaque produit respecte le contrat', () => {
    cy.request('/api/produits').its('body').then((produits) => {
      produits.forEach((p) => {
        expect(p, p.nom).to.have.all.keys('id', 'nom', 'prix', 'stock');
        expect(p.prix, `prix de ${p.nom}`).to.be.greaterThan(0);
        expect(p.stock, `stock de ${p.nom}`).to.be.at.least(0);
      });
    });
  });

  it('un inconnu reçoit 401', () => {
    cy.request({ url: '/api/moi', failOnStatusCode: false })
      .its('status').should('equal', 401);
  });

  it('un client connecté reçoit son adresse', () => {
    cy.request('POST', '/api/connexion', {
      email: 'testeur@example.com', mdp: 'Secret123',
    });
    cy.request('/api/moi').its('body')
      .should('deep.equal', { email: 'testeur@example.com' });
  });
});

it('la page croit être le 15 janvier 2026', () => {
  // Avant la visite ; on ne remplace que la date
  cy.clock(new Date(2026, 0, 15, 10, 0), ['Date']);
  cy.visit('/produits');

  cy.window().then((fenetre) => {
    const jour = new fenetre.Date();
    expect(jour.getFullYear()).to.equal(2026);
    expect(jour.getDate()).to.equal(15);
  });
});

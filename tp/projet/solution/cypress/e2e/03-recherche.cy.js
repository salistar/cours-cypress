describe('Recherche', () => {
  beforeEach(() => {
    cy.visit('/produits');
    // La liste arrive après environ 0,4 s : attendre les 4 produits
    cy.testid('produit').should('have.length', 4);
  });

  it('avec résultat : seul le clavier reste', () => {
    cy.get('#q').type('clav');

    cy.testid('produit').should('have.length', 1).and('contain.text', 'Clavier');
  });

  it('sans résultat : un message l\'explique', () => {
    cy.get('#q').type('imprimante');

    cy.getByText('Aucun produit trouvé.').should('be.visible');
    cy.testid('produit').should('not.exist');
    cy.screenshot('recherche-sans-resultat');
  });
});

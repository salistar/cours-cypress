// VOLONTAIREMENT INSTABLE : on parie que la liste arrive en 405 ms.
Cypress._.times(10, (i) => {
  it(`compter les produits, essai ${i + 1}`, () => {
    cy.visit('/produits');
    cy.wait(405);
    cy.get('#liste').then(($liste) => {
      expect($liste.find('article').length).to.equal(4);
    });
  });
});

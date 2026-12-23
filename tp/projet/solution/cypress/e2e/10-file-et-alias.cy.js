describe('File de commandes', () => {
  it('le code JavaScript passe avant la file', () => {
    const ordre = [];
    ordre.push('A');
    cy.visit('/').then(() => ordre.push('C'));
    ordre.push('B');
    cy.then(() => expect(ordre).to.deep.equal(['A', 'B', 'C']));
  });

  it('le compteur augmente de un à chaque ajout', () => {
    cy.visit('/produits');
    cy.testid('compteur').invoke('text').then((texte) => {
      const avant = Number(texte);
      cy.getByRole('button', { name: 'Ajouter Souris' }).click();
      cy.testid('compteur').should('have.text', String(avant + 1));
    });
  });

  it('un alias relit la page, un alias figé garde la valeur', () => {
    cy.visit('/produits');
    cy.testid('compteur').invoke('text').as('vivant');
    cy.testid('compteur').invoke('text').as('fige', { type: 'static' });
    cy.getByRole('button', { name: 'Ajouter Souris' }).click();
    cy.get('@vivant').should('equal', '1');
    cy.get('@fige').should('equal', '0');
  });
});

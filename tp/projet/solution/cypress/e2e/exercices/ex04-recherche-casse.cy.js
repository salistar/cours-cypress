// Majuscules, minuscules, accent, lettre commune à plusieurs produits
const recherches = [
  { saisie: 'SOURIS', attendus: ['Souris'] },
  { saisie: 'écran', attendus: ['Écran'] },
  { saisie: 's', attendus: ['Souris', 'Casque'] },
  { saisie: 'ecran', attendus: [] },   // sans accent : le site ne trouve rien
];

recherches.forEach(({ saisie, attendus }) => {
  it(`ex 4 : chercher « ${saisie} » donne ${attendus.length} produit(s)`, () => {
    cy.visit('/produits');
    cy.testid('produit').should('have.length', 4);
    cy.get('#q').type(saisie);

    // Lire les titres affichés, puis comparer la liste entière
    cy.get('#liste').should(($liste) => {
      const noms = [...$liste.find('h2')].map((h2) => h2.textContent);
      expect(noms).to.deep.equal(attendus);
    });
  });
});

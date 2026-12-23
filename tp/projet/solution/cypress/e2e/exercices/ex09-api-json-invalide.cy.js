it('ex 9 : un corps illisible donne 400', () => {
  cy.request({
    method: 'POST',
    url: '/api/connexion',
    headers: { 'content-type': 'application/json' },
    body: '{ceci n\'est pas du JSON',   // un texte part tel quel
    failOnStatusCode: false,
  }).then((reponse) => {
    expect(reponse.status).to.equal(400);
    expect(reponse.body).to.deep.equal({ erreur: 'JSON invalide' });
  });
});

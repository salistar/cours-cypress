# TP 2. Connexion, panier et réseau

*Idriss Kriouile, Tech Lead Automation et QA.* À faire après les modules 3 à 7. Durée : environ 1 h 30.

**But :** tester la connexion et le panier, attendre un appel au lieu d'une durée, puis simuler une panne du serveur.

On continue dans le projet du TP 1. Les fichiers terminés sont dans `projet/solution`. Compte d'essai, public et fictif : `testeur@example.com` et `Secret123`.

## 1. La connexion

Le dossier de départ contient déjà deux commandes, dans `cypress/support/commands.js` : `cy.testid('…')` trouve un élément par `data-testid`, `cy.seConnecter(email, mdp)` remplit et envoie le formulaire.

Crée `cypress/e2e/02-connexion.cy.js` :

```javascript
import comptes from '../fixtures/comptes.json';

describe('Connexion', () => {
  // Surveiller l'appel AVANT d'ouvrir la page
  beforeEach(() => {
    cy.intercept('POST', '/api/connexion').as('connexion');
    cy.visit('/');
  });

  it('réussie avec le compte d\'essai', () => {
    cy.seConnecter(comptes.valide.email, comptes.valide.mdp);
    cy.wait('@connexion').its('response.statusCode').should('equal', 200);
    cy.location('pathname').should('equal', '/produits');
  });

  it('refusée avec un mauvais mot de passe', () => {
    cy.seConnecter(comptes.valide.email, 'mauvais');
    cy.wait('@connexion').its('response.statusCode').should('equal', 401);
    cy.get('[role=alert]')
      .should('have.text', 'E-mail ou mot de passe incorrect.');
    // On n'est pas entré
    cy.location('pathname').should('equal', '/');
  });
});
```

```powershell
# Lancer le fichier de connexion en affichage court
npx cypress run --quiet --spec cypress/e2e/02-connexion.cy.js
```

**Comment lire le résultat.** Deux `√` et `2 passing`. Si tu lis `cy.seConnecter is not a function`, `support/e2e.js` n'importe pas `./commands`. Si tu lis `No request ever occurred`, l'interception est posée trop tard ou vise une autre adresse.

## 2. Le panier

Crée `cypress/e2e/04-panier.cy.js` :

```javascript
describe('Panier', () => {
  beforeEach(() => {
    cy.visit('/produits');
  });

  it('un produit épuisé ne peut pas être ajouté', () => {
    cy.getByRole('button', { name: 'Ajouter Casque' })
      .should('be.disabled')
      .and('have.text', 'Épuisé');
  });

  it('le total additionne prix et quantités', () => {
    // 2 claviers à 49,90 € et 1 souris à 19,90 € = 119,70 €
    cy.getByRole('button', { name: 'Ajouter Clavier' }).click();
    cy.getByRole('button', { name: 'Ajouter Clavier' }).click();
    cy.getByRole('button', { name: 'Ajouter Souris' }).click();
    cy.visit('/panier');

    cy.testid('ligne').should('have.length', 2);
    cy.testid('total').should('have.text', '119,70 €');
  });
});
```

```powershell
# Lancer les tests du panier
npx cypress run --quiet --spec cypress/e2e/04-panier.cy.js
```

**Comment lire le résultat.** `2 passing`. Le total attendu vient d'un calcul fait à la main, jamais d'une copie de l'écran. Si un bouton est introuvable, le message liste les noms présents dans la page : cherche la ligne `button`.

## 3. Simuler une panne

Crée `cypress/e2e/06-erreur-serveur.cy.js` :

```javascript
it('une erreur 500 affiche un message clair', () => {
  // Répondre à la place du serveur
  cy.intercept('GET', '/api/produits', {
    statusCode: 500,
    body: { erreur: 'panne simulée' },
  });

  cy.visit('/produits');
  cy.get('[role=alert]').should('have.text', 'Produits indisponibles.');
});

it('une liste inventée remplace celle du serveur', () => {
  // La réponse vient de cypress/fixtures/un-produit.json
  cy.intercept('GET', '/api/produits', { fixture: 'un-produit.json' });

  cy.visit('/produits');
  cy.testid('produit').should('have.length', 1)
    .and('contain.text', '35,00 €');
});
```

```powershell
# Lancer les deux tests avec un serveur simulé
npx cypress run --quiet --spec cypress/e2e/06-erreur-serveur.cy.js
```

**Comment lire le résultat.**

```text
  √ une erreur 500 affiche un message clair
  √ une liste inventée remplace celle du serveur

  2 passing (1s)
```

Ces tests prouvent que l'écran réagit bien. Ils ne prouvent rien sur le vrai serveur : les tests des parties 1 et 2 s'en chargent.

## 4. Exercices

1. **Recherche.** Taper `clav` dans le champ `#q` ne laisse qu'un produit. Attends d'abord les 4 produits.
2. **Aucun appel inutile.** Avec des champs vides, le formulaire ne doit rien envoyer au serveur.
3. **Panne, puis retour.** Le premier appel répond 503, le suivant répond avec `un-produit.json`. Après un rechargement, le produit s'affiche.
4. **Débogage.** Ce test est rouge. Pourquoi ?

```javascript
it('compte les produits', () => {
  cy.visit('/produits');
  cy.intercept('GET', '/api/produits').as('liste');
  cy.wait('@liste');
});
```

## 5. Solutions

**Exercice 1**

```javascript
it('la recherche ne garde que le clavier', () => {
  cy.visit('/produits');
  cy.testid('produit').should('have.length', 4);
  cy.get('#q').type('clav');
  cy.testid('produit').should('have.length', 1)
    .and('contain.text', 'Clavier');
});
```

Attendre les 4 produits évite de chercher dans une liste encore vide.

**Exercice 2**, à ajouter dans le `describe` de la connexion :

```javascript
it('bloquée quand les champs sont vides', () => {
  cy.getByRole('button', { name: 'Se connecter' }).click();
  // Preuve positive : le navigateur signale le champ
  cy.get('#email:invalid').should('exist');
  // Puis l'absence d'appel
  cy.get('@connexion.all').should('have.length', 0);
});
```

**Exercice 3**

```javascript
it('une panne, puis un rechargement qui marche', () => {
  cy.intercept('GET', '/api/produits', { fixture: 'un-produit.json' });
  // La dernière règle posée passe en premier, une seule fois
  cy.intercept({ method: 'GET', url: '/api/produits', times: 1 },
    { statusCode: 503, body: {} });
  cy.visit('/produits');
  cy.get('[role=alert]').should('be.visible');
  cy.reload();
  cy.testid('produit').should('have.length', 1);
});
```

**Exercice 4.** L'interception est posée après la visite. L'appel est parti avant la surveillance, et `cy.wait` attend pour rien : `No request ever occurred`. Il faut placer `cy.intercept` avant `cy.visit`.

```powershell
# Lancer tous tes tests, après avoir ajouté les solutions
npx cypress run --quiet
```

**Comment lire le résultat.** Chaque fichier affiche ses `√` et son nombre de `passing`. Aucun `failing` ne doit apparaître, sauf si tu as gardé le test volontairement faux de l'exercice 4.

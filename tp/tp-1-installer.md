# TP 1. Installer Cypress et réussir un premier test

*Idriss Kriouile, Tech Lead Automation et QA.* À faire après les modules 1 et 2. Durée : environ 1 heure.

**But :** partir du dossier `projet/depart`, installer Cypress, écrire un test, le voir vert dans deux navigateurs, puis le voir rouge exprès.

**Comment lire ce TP.** Chaque commande est précédée d'un commentaire `#` qui dit ce qu'elle fait, et suivie d'un paragraphe « Comment lire le résultat ». Les résultats ont été obtenus sous Windows 11, avec Node.js 24.19.0 et Cypress 16.7.0. Les durées changent d'un PC à l'autre. Le dossier réel est remplacé par `C:\tp-qa`.

## 1. Vérifier les outils

Ouvre PowerShell, sans mode administrateur.

```powershell
# Afficher la version de Node.js, le programme qui exécute Cypress
node --version
```

**Comment lire le résultat.** Il faut `v22`, `v24`, `v26` ou plus récent. Si le terme `node` n'est pas reconnu, installe la version LTS depuis nodejs.org, puis rouvre PowerShell.

```powershell
# Afficher la version de npm, qui télécharge les paquets
npm --version
```

**Comment lire le résultat.** Un numéro suffit. Si Windows dit que l'exécution de scripts est désactivée, écris `npm.cmd` et `npx.cmd` partout à la place de `npm` et `npx`. Tu n'as aucun réglage de sécurité à changer.

## 2. Préparer le projet

Copie le dossier `projet/depart` dans un chemin court, sans espace ni accent, par exemple `C:\tp-qa\boutique-cypress`.

```powershell
# Entrer dans le dossier du projet
cd C:\tp-qa\boutique-cypress
```

**Comment lire le résultat.** La ligne commence maintenant par `PS C:\tp-qa\boutique-cypress>`. Toutes les commandes suivantes se lancent depuis cet endroit.

```powershell
# Lister le contenu, avec seulement le type et le nom
Get-ChildItem | Select-Object Mode, Name
```

**Comment lire le résultat.** Un `d` au début signale un dossier. Tu dois voir `cypress`, `site`, `cypress.config.js`, `package.json` et `package-lock.json`. Sinon, tu es dans le mauvais dossier.

| Élément | Rôle |
|---|---|
| `site/server.mjs` | La Boutique TP, le petit site à tester |
| `cypress/e2e` | Tes tests, terminés par `.cy.js` |
| `cypress/fixtures` | Les données |
| `cypress/support` | Les commandes partagées |
| `cypress.config.js` | Les réglages |

## 3. Installer

```powershell
# Installer les versions exactes notées dans package-lock.json
npm ci
```

**Comment lire le résultat.** « added 218 packages », sans ligne `npm error`. Les lignes `npm warn` n'arrêtent rien. `ENOTFOUND` ou `ETIMEDOUT` : le réseau ou le proxy bloque.

```powershell
# Télécharger le programme Cypress s'il n'est pas déjà dans le cache (environ 620 Mo)
npx cypress install
```

**Comment lire le résultat.** « is installed in », suivi d'un dossier. « Skipping installation » veut dire qu'il était déjà là : ce n'est pas une erreur.

```powershell
# Démarrer le programme une fois, sans fenêtre, pour prouver qu'il fonctionne
npx cypress verify
```

**Comment lire le résultat.** `✔  Verified Cypress!`. En cas d'échec, lance `npx cypress install --force`, puis recommence.

```powershell
# Lister les navigateurs utilisables
npx cypress info
```

**Comment lire le résultat.** Le mot après « Name » est celui à donner à `--browser`. Si Chrome manque, écris `'edge'` dans `defaultBrowser`, dans `cypress.config.js`.

## 4. Voir le site

```powershell
# Démarrer le site ; la fenêtre reste occupée tant qu'il tourne
node site/server.mjs
```

**Comment lire le résultat.** `Boutique TP : http://localhost:4300`. Ouvre cette adresse dans ton navigateur : la page de connexion apparaît. Arrête le site avec Ctrl+C. Pendant les tests, la configuration le démarre toute seule. `EADDRINUSE` veut dire que le port est pris : voir la partie 7.

## 5. Écrire le premier test

Crée le fichier `cypress/e2e/01-premier-test.cy.js` :

```javascript
it('la page de connexion s\'affiche', () => {
  // 1. Ouvrir la page d'accueil (baseUrl est dans la configuration)
  cy.visit('/');

  // 2. Vérifier le titre de l'onglet
  cy.title().should('equal', 'Connexion | Boutique TP');

  // 3. Vérifier qu'un titre « Connexion » est visible
  cy.getByRole('heading', { name: 'Connexion' }).should('be.visible');
});
```

```powershell
# Lancer ce seul fichier, sans fenêtre
npx cypress run --spec cypress/e2e/01-premier-test.cy.js
```

**Comment lire le résultat.** De haut en bas : le navigateur, le nom du test précédé de `√`, puis le bilan. La preuve est la dernière ligne : `All specs passed!`. Si tu lis « no spec files were found », le chemin est faux.

```powershell
# Même test dans Edge ; --quiet n'affiche que les tests
npx cypress run --quiet --browser edge --spec cypress/e2e/01-premier-test.cy.js
```

**Comment lire le résultat.** `1 passing`. Pour un moteur vraiment différent, remplace `edge` par `firefox` : Chrome et Edge partagent le même moteur.

## 6. Le mode interactif

```powershell
# Ouvrir la fenêtre de Cypress sur les tests de bout en bout
npx cypress open --e2e
```

**Comment lire le résultat.** Une fenêtre propose les navigateurs trouvés (écran non reproduit ici). Choisis-en un, puis clique sur ton fichier. À gauche, le journal ; à droite, le site. Chaque enregistrement du fichier relance le test. Ferme la fenêtre pour rendre la main.

## 7. Provoquer deux pannes

```powershell
# Viser une adresse où aucun site ne tourne : l'échec est voulu
npx cypress run --spec cypress/e2e/01-premier-test.cy.js --config baseUrl=http://localhost:4999
```

**Comment lire le résultat.** Cypress dit qu'il n'a pas pu vérifier que le serveur répond, cite l'adresse, et ne lance aucun test. Le problème est le site ou le port, pas le test.

```powershell
# Choisir un autre port pour cette fenêtre, si 4300 est déjà pris
$env:PORT = "4310"; npx cypress run --quiet --spec cypress/e2e/01-premier-test.cy.js
```

**Comment lire le résultat.** La première ligne donne la nouvelle adresse, puis `1 passing`. La variable disparaît à la fermeture de la fenêtre.

## 8. Exercices

1. Dans le test, remplace `Connexion | Boutique TP` par `Accueil`. Prévois le message, puis lance.
2. Écris un test qui clique sur le lien « Produits », puis vérifie l'adresse `/produits`.

## 9. Solutions

**Exercice 1.** Le test échoue après 4 secondes, avec `-'Connexion | Boutique TP'` et `+'Accueil'`. Le signe `-` montre la valeur reçue, le signe `+` la valeur attendue. Remets la bonne valeur. Voir un test échouer prouve qu'il vérifie quelque chose.

**Exercice 2.** Fichier `cypress/e2e/ex-lien.cy.js` :

```javascript
it('le lien Produits ouvre la liste', () => {
  cy.visit('/');
  cy.getByRole('link', { name: 'Produits' }).click();
  cy.location('pathname').should('equal', '/produits');
});
```

```powershell
# Lancer la solution de l'exercice 2
npx cypress run --quiet --spec cypress/e2e/ex-lien.cy.js
```

**Comment lire le résultat.** `1 passing`. Sans la dernière ligne, le test resterait vert même si le lien ne menait nulle part. Une version plus complète est dans `projet/solution/cypress/e2e/exercices/ex01-navigation.cy.js`.

**Bilan.** Cypress est installé, et tu as vu un test vert, un test rouge et une panne de serveur. Suite : TP 2.

# Projet terminé : tests de la Boutique TP

*Cours Cypress, par Idriss Kriouile, Tech Lead Automation et QA.*

Projet prêt à lancer. Ouvre PowerShell dans ce dossier. Si `npm` est bloqué, écris `npm.cmd` et `npx.cmd`. Il faut Node.js 22, 24, 26 ou plus récent, et Chrome.

## 1. Installer les paquets

```powershell
# Installer les versions exactes notées dans package-lock.json
npm ci
```

**Ce que montre le résultat.** « added 218 packages » et aucune ligne `npm error`. Sinon, vérifie ta connexion et la version de Node.js.

## 2. Installer le programme Cypress

```powershell
# Télécharger le programme s'il n'est pas déjà dans le cache (environ 620 Mo installés)
npx cypress install
```

**Ce que montre le résultat.** « is installed in » suivi d'un dossier. « Skipping installation » veut dire qu'il était déjà là.

## 3. Vérifier

```powershell
# Démarrer le programme une fois, sans fenêtre
npx cypress verify
```

**Ce que montre le résultat.** « Verified Cypress! ». Sinon, relance `npx cypress install --force`.

## 4. Lancer les tests

```powershell
# Lancer les 55 tests dans Chrome sans fenêtre ; le site démarre tout seul sur le port 4300
npm test
```

**Ce que montre le résultat.** « All specs passed! » et 55 tests. Sans Chrome, ajoute `-- --browser edge`. Si le port 4300 est pris, choisis-en un autre avec `$env:PORT = "4310"` puis relance.

## 5. Lire le rapport

```powershell
# Ouvrir le rapport HTML de la dernière exécution
Invoke-Item resultats\rapport\index.html
```

**Ce que montre le résultat.** Le rapport s'ouvre dans le navigateur. Si le fichier manque, lance d'abord les tests.

## 6. S'exercer au débogage

```powershell
# Lancer les tests du dossier debogage : des tests faux, un défaut réel et 10 tests instables, exprès
npm run debogage
```

**Ce que montre le résultat.** Au moins 4 échecs, c'est voulu. Le TP 4 et le module 11 expliquent les principaux.

## Dossiers

`cypress/e2e` : les tests et les exercices. `cypress/fixtures` : les données. `cypress/support` : les commandes partagées. `cypress/pages` : les objets de page. `cypress/debogage` : les échecs volontaires. `site` : la Boutique TP. `.github/workflows` : l'exécution sur GitHub, non essayée en ligne.

## Le mot de passe d'essai

`cypress.config.js` contient une valeur fictive, `essai-local`, pour montrer `cy.env`. Une variable `CYPRESS_MDP_TEST` la remplace. N'écris jamais un vrai mot de passe dans ce fichier.

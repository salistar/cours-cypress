# TP 4. Déboguer, stabiliser et automatiser

*Idriss Kriouile, Tech Lead Automation et QA.* À faire après les modules 11 et 12. Durée : environ 1 h 15.

**But :** lire de vrais échecs, guérir un test instable, produire deux rapports et préparer la CI.

Ce TP se fait dans `projet/solution`, qui contient 26 fichiers et 55 tests, plus des échecs volontaires dans `cypress/debogage`. Copie ce dossier hors de ton projet, par exemple dans `C:\tp-qa\solution`.

```powershell
# Entrer dans le dossier de la solution
cd C:\tp-qa\solution
```

**Comment lire le résultat.** Le début de la ligne montre le nouveau dossier.

```powershell
# Installer exactement les versions de package-lock.json
npm ci
```

**Comment lire le résultat.** « added 218 packages », sans `npm error`. C'est la même commande que sur un serveur de CI.

## 1. Tout lancer

```powershell
# Lancer toute la suite dans Chrome, sans fenêtre
npx cypress run
```

**Comment lire le résultat.** Un tableau final, une ligne par fichier, puis `All specs passed!` avec 55 tests. Lors de l'essai, l'exécution a pris 31 secondes.

```powershell
# Afficher le code de sortie de la dernière commande
$LASTEXITCODE
```

**Comment lire le résultat.** `0` : tout est vert. Un serveur de CI lit ce nombre, pas les couleurs.

## 2. Lire un échec

```powershell
# Lancer un test volontairement faux, avec la configuration de débogage
npx cypress run --quiet --config-file cypress.debogage.config.js --spec cypress/debogage/01-total-faux.cy.js
```

**Comment lire le résultat.**

```text
      Timed out retrying after 4000ms
      + expected - actual

      -'99,80 €'
      +'49,90 €'
```

Le signe `-` montre la valeur reçue, le signe `+` la valeur attendue. Deux claviers à 49,90 € font bien 99,80 € : la page a raison, le test a tort.

```powershell
# Lister la capture et la vidéo laissées par l'échec
Get-ChildItem cypress\screenshots, cypress\videos -Recurse -File | Select-Object Length, Name
```

**Comment lire le résultat.** Une image dont le nom contient `(failed)`, et une vidéo. Ces dossiers sont vidés à chaque lancement : copie ce que tu veux garder.

## 3. Trouver un vrai défaut

```powershell
# Vérifier qu'un double clic n'envoie qu'une demande
npx cypress run --quiet --config-file cypress.debogage.config.js --spec cypress/debogage/07-double-clic.cy.js
```

**Comment lire le résultat.** Le test est rouge : `-2` et `+1`. Deux demandes sont parties. Cette fois, le test a raison et le site a tort : son bouton reste actif pendant l'envoi. On déclare un défaut, on ne touche pas au test.

## 4. Un test instable

```powershell
# Répéter dix fois un test qui parie sur 405 millisecondes
npx cypress run --quiet --config-file cypress.debogage.config.js --spec cypress/debogage/05-instable.cy.js
```

**Comment lire le résultat.** Lors de l'essai : 1 réussite et 9 échecs, avec `expected 0 to equal 4`. Chez toi, les nombres seront différents : c'est la définition d'un test instable. Si tout est vert ou tout est rouge, change 405 de 5 en 5.

```powershell
# Donner jusqu'à trois nouvelles chances, et montrer chaque tentative
npx cypress run --quiet --reporter spec --config retries=3 --config-file cypress.debogage.config.js --spec cypress/debogage/05-instable.cy.js
```

**Comment lire le résultat.** Les lignes `(Attempt 1 of 4)` montrent les tentatives. Il y a plus de tests verts, et une durée bien plus longue. Rien n'est réparé.

```powershell
# Répéter dix fois la version corrigée
npx cypress run --quiet --config-file cypress.debogage.config.js --spec cypress/debogage/06-stable.cy.js
```

**Comment lire le résultat.** `10 passing (5s)`. La pause et la lecture unique ont été remplacées par `should('have.length', 4)`.

## 5. Deux rapports

```powershell
# Relancer la suite pour refaire le rapport HTML
npx cypress run --quiet
```

**Comment lire le résultat.** Des `√` partout. Le rapport est écrit dans `resultats\rapport`.

```powershell
# Ouvrir le rapport HTML
Invoke-Item resultats\rapport\index.html
```

**Comment lire le résultat.** En haut, la durée et les compteurs ; en dessous, un bloc par fichier. Il tient dans un seul fichier, facile à envoyer.

```powershell
# Produire un rapport JUnit par fichier de test ; [hash] évite les écrasements
npx cypress run --quiet --reporter junit --reporter-options "mochaFile=resultats/junit-[hash].xml" --spec "cypress/e2e/0[4-5]*.cy.js"
```

**Comment lire le résultat.** Les `√` disparaissent : tout part dans les fichiers. C'est normal.

```powershell
# Vérifier que deux rapports JUnit existent
Get-ChildItem resultats\junit-*.xml | Select-Object Name
```

**Comment lire le résultat.** Deux noms différents, un par fichier de test.

## 6. Partager le travail

```powershell
# Lancer le premier quart des fichiers, comme le ferait une machine sur quatre
npx cypress run --shard 1/4
```

**Comment lire le résultat.** La ligne `Shard: 1 of 4` donne le nombre de fichiers pris. Le partage se fait par fichier entier.

```powershell
# Utiliser deux navigateurs en même temps sur ce PC
npx cypress run --workers 2 --spec "cypress/e2e/0*"
```

**Comment lire le résultat.** `Running 9 specs on 2 workers`. Les résultats arrivent dans le désordre. Sur un petit PC, reste à deux.

## 7. La CI

Le fichier `.github/workflows/cypress.yml` contient le travail pour GitHub Actions. **Il n'a pas été lancé en ligne** : ses commandes ont été exécutées sous Windows, et sa syntaxe relue. Pour l'essayer, ce dossier doit être la racine de ton dépôt GitHub, car `.github` n'est lu qu'à la racine.

```mermaid
flowchart LR
  A["Envoi du code"] --> B["npm ci"]
  B --> C["cypress verify"]
  C --> D["cypress run"]
  D --> E["Publier les résultats"]
```

## 8. Exercices

1. Écris la commande qui lance seulement les tests du panier dans Firefox, en affichage court.
2. Lance les fichiers `01` et `03` de débogage. Prévois le code de sortie, avec puis sans `--posix-exit-codes`.
3. Un test échoue une fois sur dix, seulement en CI. Donne tes trois premières actions.

## 9. Solutions

**Exercice 1**

```powershell
# --browser choisit Firefox, --spec le fichier, --quiet l'affichage court
npx cypress run --quiet --browser firefox --spec cypress/e2e/04-panier.cy.js
```

**Comment lire le résultat.** `4 passing`.

**Exercice 2**

```powershell
# Deux tests faux, puis le code de sortie
npx cypress run --quiet --config-file cypress.debogage.config.js --spec "cypress/debogage/01*,cypress/debogage/03*"; $LASTEXITCODE
```

**Comment lire le résultat.** `2` : par défaut, c'est le nombre de tests en échec.

```powershell
# Même chose, avec les codes de sortie classiques
npx cypress run --quiet --posix-exit-codes --config-file cypress.debogage.config.js --spec "cypress/debogage/01*,cypress/debogage/03*"; $LASTEXITCODE
```

**Comment lire le résultat.** `1` : au moins un test a échoué. Dans les deux cas, tout ce qui n'est pas zéro bloque la fusion.

**Exercice 3.** Télécharger la capture et la vidéo de l'échec. Répéter le test en boucle, comme `05-instable.cy.js`, pour mesurer. Chercher une pause fixe, une lecture unique ou une donnée partagée. Augmenter `retries` cache le problème.

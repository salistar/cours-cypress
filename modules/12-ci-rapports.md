# 12. Intégration continue et rapports
> Lancer les tests à chaque changement, publier un rapport que l'équipe lit, et répartir le travail quand la suite grandit.

=== titre | Intégration continue et rapports
Tes tests travaillent pendant que tu dors
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Voici le dernier module. Des tests qui restent sur ton ordinateur ne protègent personne. On va les faire tourner à chaque changement du code, et produire un rapport clair pour toute l'équipe.

=== definition | L'intégration continue
Intégration continue (CI)
Un serveur récupère le code à chaque envoi, l'installe, lance les tests et dit si le changement est acceptable.
Outils courants : Jenkins, GitLab CI, GitHub Actions.
@@ L'intégration continue, c'est un collègue infatigable. À chaque envoi de code, il récupère le projet, il installe tout depuis zéro, il lance les tests, et il donne son verdict.
@@ Pourquoi est-ce si important ? Parce qu'un défaut trouvé cinq minutes après son écriture coûte cinq minutes. Le même défaut trouvé trois semaines plus tard, par un client, coûte une journée, et un peu de confiance. L'outil peut s'appeler Jenkins, GitLab CI ou GitHub Actions. L'idée est toujours la même.

=== schema | La chaîne complète
```mermaid
flowchart LR
  A["Envoi du code"] --> B["Installer : npm ci"]
  B --> C["Vérifier : cypress verify"]
  C --> D["Tester : cypress run"]
  D --> E["Publier rapport et captures"]
  D --> F{"Code de sortie 0 ?"}
  F -->|oui| G["Fusion possible"]
  F -->|non| H["Fusion bloquée"]
```
@@ Suivons un changement, du début à la fin.
@@[A,B,C] Le code arrive. Le serveur installe les paquets, puis vérifie que Cypress démarre.
@@[D] Il lance les tests, exactement comme toi, avec « cypress run ».
@@[E] Il publie les résultats, même si un test a échoué. Surtout si un test a échoué !
@@[F,G,H] Enfin, il lit le code de sortie, un simple nombre rendu par la commande. Zéro veut dire que tout est vert. Tout autre nombre bloque la fusion. Pas de débat, pas d'oubli : la règle est la même pour tout le monde.

=== terminal | npm ci, l'installation stricte
```console
PS> npm ci

added 218 packages, and audited 219 packages in 8s

PS> npx cypress verify
✔  Verified Cypress! C:\tp-qa\cache-cypress\16.7.0\Cypress
```
@@[1-3] Sur un serveur, on n'utilise pas « npm install », mais « npm ci ». Cette commande efface les anciens paquets, puis installe exactement les versions notées dans le fichier de verrouillage, package tiret lock point JSON.
@@ La différence compte beaucoup. Avec une installation souple, le serveur pourrait prendre une version plus récente que la tienne. Le test échouerait chez lui, et pas chez toi. Avec « npm ci », tout le monde a la même chose. Pense donc à envoyer le fichier de verrouillage dans Git.
@@[5-6] Puis la vérification, comme au module deux. Si le programme est absent, on le sait tout de suite.

=== code | GitHub Actions : préparer
```yaml
name: Tests Cypress
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  tests:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version: 24, cache: npm }
      - run: npm ci
```
@@ Voici le fichier pour GitHub Actions, en deux parties. Il est fourni avec les travaux pratiques. Je précise qu'il n'a pas encore été lancé sur GitHub : ses commandes, elles, ont été exécutées sous Windows.
@@[2-5] On dit d'abord quand le lancer : à chaque envoi sur la branche principale, et à chaque demande de fusion.
@@[7-8] On limite les droits au strict minimum. Ce travail a besoin de lire le code, rien d'autre.
@@[12-13] On choisit une machine Linux, et une durée maximale de vingt minutes. Sans limite, un test bloqué pourrait tourner pendant des heures.
@@[15-18] Puis on récupère le code, on installe Node vingt-quatre, et on installe les paquets.

=== code | GitHub Actions : tester et publier
```yaml
      - run: npx cypress install
      - run: npx cypress verify
      - run: npx cypress run

      - uses: actions/upload-artifact@v7
        if: ${{ !cancelled() }}
        with:
          name: resultats-cypress
          path: |
            resultats/
            cypress/screenshots/
            cypress/videos/
          retention-days: 14
```
@@[1-3] La suite : on installe le programme s'il manque, on vérifie, et on lance.
@@[5-6] Regarde bien cette condition. Sans elle, l'étape de publication serait sautée dès qu'un test échoue. Or c'est justement là que tu as besoin des captures. Elle veut dire : publie dans tous les cas, sauf si quelqu'un a annulé le travail.
@@[7-13] On garde le rapport, les captures et les vidéos pendant quatorze jours. Dans GitHub, on appelle cela un artefact : un fichier conservé après l'exécution. Au-delà, on supprime. Les vidéos prennent vite beaucoup de place.

=== code | Le même travail dans GitLab CI
```yaml
stages: [test]

e2e:
  stage: test
  image: cypress/browsers:26.15.1
  script:
    - npm ci
    - npx cypress verify
    - npx cypress run --browser chrome
  artifacts:
    when: always
    paths: [resultats/, cypress/screenshots/]
    reports:
      junit: resultats/*.xml
    expire_in: 7 days
```
@@ La même chose avec GitLab, très présent dans les entreprises. C'est un modèle à adapter, il n'a pas été exécuté pour ce cours.
@@[5] On part d'une image toute prête, qui contient déjà les navigateurs. Une image, c'est une petite machine préparée d'avance.
@@[6-9] Les commandes, tu les connais déjà toutes. C'est le grand avantage : l'outil change, tes commandes restent.
@@[10-11] « When always » joue le même rôle que la condition précédente : publier même en cas d'échec.
@@[13-14] Et GitLab lit le format JUnit, pour afficher les tests en échec directement dans la demande de fusion. Avec Jenkins, le principe est identique.

=== terminal | Le code de sortie
```console
PS> npx cypress run --quiet `
      --config-file cypress.debogage.config.js `
      --spec "cypress/debogage/01*,cypress/debogage/03*"
[...]
PS> $LASTEXITCODE
2

PS> npx cypress run --quiet --posix-exit-codes `
      --config-file cypress.debogage.config.js `
      --spec "cypress/debogage/01*,cypress/debogage/03*"
[...]
PS> $LASTEXITCODE
1
```
@@ Parlons de ce fameux code de sortie, avec un essai réel, sur deux fichiers volontairement faux. Le détail des échecs est coupé.
@@[1-6] Par défaut, Cypress renvoie le nombre de tests en échec. Deux échecs, donc le code deux.
@@[8-13] Avec l'option « posix exit codes », un échec de test donne toujours le code un. Les autres nombres signalent alors un problème de Cypress lui-même. C'est plus facile à interpréter dans un script. Dans les deux cas, retiens l'essentiel : zéro, c'est vert, et tout le reste bloque.

=== image | Un rapport que l'on a envie de lire
captures/web-rapport-vert.png
Rapport HTML de l'exécution complète des travaux pratiques
@@ Un résultat dans un terminal, c'est bien pour toi. Pour le reste de l'équipe, il faut un rapport. Voici celui de notre boutique.
@@[63,1,36,6] En haut à droite, l'essentiel en une seconde : la durée, vingt fichiers, trente-six tests, trente-six réussites, zéro échec. La solution fournie contient maintenant quelques fichiers de plus, donc tes nombres seront plus grands.
@@[5,33,90,34] En dessous, un bloc par fichier, avec un titre pour chaque test. C'est ici que tes titres bien écrits prennent toute leur valeur. Un responsable produit peut lire « refusée avec un mauvais mot de passe », et comprendre ce qui est protégé, sans lire une ligne de code.

=== image | Le même rapport, quand ça casse
captures/web-rapport-rouge.png
L'erreur, l'écart entre les valeurs, le code et la capture au même endroit
@@[6,21,88,9] Et voici un échec. En rouge, le message complet, avec la valeur attendue et la valeur reçue.
@@[6,31,88,24] Juste après, l'écart entre les deux, puis le code du test.
@@[6,58,88,42] Et la capture d'écran, directement dans la page. Tout est au même endroit. Le rapport tient dans un seul fichier : tu peux l'envoyer à un développeur, et il a tout pour commencer. Un bon rapport répond à trois questions : quoi, où, et à quoi ça ressemblait. Vérifie seulement qu'aucune donnée réelle n'y apparaît.

=== terminal | JUnit : le rapport des machines
```console
PS> npx cypress run --quiet --reporter junit `
      --reporter-options mochaFile=resultats/junit.xml `
      --spec cypress/e2e/04-panier.cy.js
PS> Get-Content resultats\junit.xml -Encoding UTF8
<testsuites name="Mocha Tests" time="3.259" tests="4"
            failures="0">
  <testsuite name="Panier" tests="4" time="3.255" failures="0">
    <testcase name="Panier ajouter un produit met [...]"
              time="0.640">
```
@@ Les humains lisent du HTML. Les serveurs préfèrent un format appelé JUnit.
@@[1-3] Trois options suffisent pour le produire. À l'écran, tu ne verras plus les coches : tout part dans le fichier.
@@[5-9] Le contenu est simple. Quatre tests, zéro échec, puis une ligne par test, avec sa durée. Jenkins, GitLab et Azure savent tous lire ce format.
@@ Un piège classique : si tu lances plusieurs fichiers de test, chacun écrase le rapport du précédent. Ajoute le mot « hash », entre crochets, dans le nom du fichier. Cypress créera alors un rapport par fichier de test.

=== comparaison | Aller plus vite : deux options
## --workers
- Une seule machine
- Plusieurs fichiers en même temps
- Limité par la mémoire
- Un seul bilan à la fin
## --shard
- Plusieurs machines
- Chacune prend une part fixe
- 1/4, 2/4, 3/4, 4/4
- Un rapport par machine, à réunir
@@ Ta suite grandit, et elle dure maintenant vingt minutes. Personne n'aime attendre. Depuis la version seize point sept, Cypress sait partager le travail, sans service payant.
@@[g] « Workers » lance plusieurs fichiers en même temps, sur une seule machine. Chaque ouvrier a son propre navigateur. Commence petit : une machine saturée invente de faux échecs.
@@[d] « Shard » coupe la suite en parts fixes. Quatre machines prennent chacune un quart. C'est idéal sur un serveur d'intégration. Dans les deux cas, on partage des fichiers entiers. Un fichier de quinze minutes durera toujours quinze minutes.

=== schema | Répartir sur quatre machines
```mermaid
flowchart TD
  A["Demande de fusion"] --> B1["Part 1 sur 4"]
  A --> B2["Part 2 sur 4"]
  A --> B3["Part 3 sur 4"]
  A --> B4["Part 4 sur 4"]
  B1 --> C["Réunir les rapports"]
  B2 --> C
  B3 --> C
  B4 --> C
```
@@[A,B1,B2,B3,B4] Voici ce que cela donne avec quatre machines. Elles démarrent ensemble, et chacune reçoit son numéro de part.
@@[C] À la fin, on réunit les rapports. Le temps total, c'est celui de la machine la plus lente, plus cette dernière étape. Ajouter une cinquième machine ne sert à rien si un seul fichier trop long retient tout le monde. Découpe-le d'abord.

=== terminal | Un quart de la suite, en vrai
```console
PS> npx cypress run --shard 1/4
  Specs:   5 found (01-premier-test.cy.js, 05-api.cy.js, [...])
  Shard:   1 of 4 (5 of 20 specs)

  ✔  01-premier-test.cy.js                 193ms   1   1
  ✔  05-api.cy.js                          528ms   2   2
  ✔  exercices/ex01-navigation.cy.js       413ms   1   1
  ✔  exercices/ex05-effacer-recherche      749ms   1   1
  ✔  exercices/ex09-api-json-invalide       85ms   1   1

  ✔  All specs passed!                     00:01   6   6
```
@@[1-3] Voici le premier quart de notre suite. Cinq fichiers sur vingt.
@@[5-9] Cypress a pris le premier fichier, puis le cinquième, puis le neuvième, et ainsi de suite. Il ne regarde pas leur durée. Si ta part contient tous les fichiers lents, cette machine finira en dernier. D'où notre règle du module neuf : des fichiers courts, de taille proche.
@@[11] Et une condition pour que tout cela marche : aucun test ne dépend d'un autre, et aucun ne partage ses données.

=== tableau | Que lancer, et quand ?
| Moment | Contenu | Bloquant ? |
|---|---|---|
| Chaque demande de fusion | Parcours vitaux, composants, API | Oui |
| Fusion sur la branche principale | Suite complète, Chrome | Oui |
| Chaque nuit | Firefox et Edge | Non, lu le matin |
| Avant une livraison | Suite complète, version candidate | Oui |
@@ Faut-il tout lancer à chaque fois ? Non. Il faut répondre vite au développeur, et complètement avant la livraison.
@@[1] À chaque demande de fusion, un petit groupe rapide. Vise moins de dix minutes : au-delà, on passe à autre chose et on oublie.
@@[2] Après la fusion, la suite complète, sur le navigateur principal.
@@[3] La nuit, les autres navigateurs. Quelqu'un lit le résultat chaque matin, c'est un vrai rôle dans l'équipe.
@@[4] Et avant une livraison, tout, sur la version exacte qui partira en production. Pas sur une version presque identique.

=== quiz | Le rapport a disparu
La CI est rouge, mais aucune capture n'est publiée. Quelle est la cause probable ?
A. Cypress ne prend jamais de capture en CI
B. L'étape de publication est sautée après un échec
C. Il faut plus de workers
Réponse : B
@@ Question. La CI est rouge. Tu cherches les captures, et il n'y a rien. Pourquoi ? A, Cypress ne prend jamais de capture sur un serveur. B, l'étape de publication est sautée après un échec. C, il faut plus d'ouvriers.
@@ Repense à la condition placée devant l'étape de publication.
@@ Réponse B. Par défaut, quand une étape échoue, les suivantes ne sont pas exécutées. Il faut dire clairement : publie quand même. La A est fausse, Cypress photographie chaque échec, partout. Et la C n'a aucun rapport : plus d'ouvriers, c'est plus de vitesse, pas plus de preuves.

=== exercice | Projet final : ta propre suite
- Choisir un petit site que tu as le droit de tester
- Écrire 5 tests : succès, refus, panne simulée, API, session
- Ranger : commandes, objets de page, fixtures
- Casser volontairement chaque test une fois
- Publier un rapport, puis lancer le tout en CI
@@ Voici ton projet final. C'est lui que tu montreras en entretien. Choisis un petit site, le tien, ou notre boutique. Écris cinq tests, un par grand sujet du cours. Range ton code comme au module neuf.
@@ Puis casse chaque test, exprès, pour vérifier qu'il sait devenir rouge. Et enfin, fais tourner le tout sur un serveur, avec un rapport.
@@ Mets la vidéo en pause, et prends plusieurs jours s'il le faut. Les travaux pratiques du dépôt te guident pas à pas.

=== points | Le cours en cinq idées
- Le test vit dans le navigateur, à côté de l'application
- La file s'exécute ensuite ; should réessaie, then non
- Le réseau et les données sont sous ton contrôle
- Un code rangé se corrige à un seul endroit
- Un test instable se guérit, il ne se relance pas
@@ Avant de se quitter, voici tout le cours en cinq idées.
@@ Un, ton test vit dans le navigateur. Ce qui touche aux fichiers ou aux secrets passe par Node.
@@ Deux, tes commandes remplissent une file. « Should » attend, « then » regarde une seule fois.
@@ Trois, tu contrôles le réseau et les données. Tu peux donc tester la panne avant qu'elle n'arrive.
@@ Quatre, tu ranges ton code, pour qu'un changement ne coûte qu'une correction.
@@ Et cinq, tu cherches la cause d'un échec, au lieu de relancer. Merci d'avoir suivi ce cours jusqu'au bout. Maintenant, ouvre ton éditeur, écris un test, et regarde-le échouer. C'est comme ça qu'on devient bon. À bientôt.

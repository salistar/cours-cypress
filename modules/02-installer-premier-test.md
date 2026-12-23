# 2. Installer Cypress et réussir un premier test
> Installer Cypress sous Windows, lancer un premier test vert, et résoudre les pannes de départ.

=== titre | Installer, puis réussir un premier test
De zéro à « All specs passed! »
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Dans ce module, on installe Cypress, on écrit un premier test, et on provoque trois pannes classiques pour apprendre à les réparer sans stress.

=== schema | Ce que tu installes vraiment
```mermaid
flowchart TD
  A["Node.js et npm"] --> B["Paquet cypress : la commande"]
  A --> C["Paquet du rapport HTML"]
  B --> D["Programme Cypress : dans un cache"]
  D --> E["Navigateur : Chrome, Edge ou Firefox"]
  E --> F["Tes tests : fichiers .cy.js"]
```
@@ Avant de taper une commande, regardons ce qui va arriver sur ton ordinateur. La plupart des pannes d'installation viennent d'une confusion entre ces morceaux.
@@[A] À la base, il y a Node point J S, et N P M, l'outil qui télécharge les paquets JavaScript. Cypress seize demande Node vingt-deux, vingt-quatre ou une version plus récente.
@@[B,D] Ensuite, deux choses portent le même nom. Le paquet Cypress, tout petit, est installé dans ton projet. Le programme Cypress, beaucoup plus gros, environ six cents mégaoctets, est rangé dans un cache partagé par tous tes projets.
@@[E,F] Enfin, Cypress utilise les navigateurs déjà présents sur ton ordinateur. Tes tests, eux, sont de simples fichiers texte, dont le nom finit par point C Y point J S.

=== terminal | Vérifier les prérequis
```console
PS> node --version
v24.19.0
PS> npm --version
11.17.0
PS> npx cypress --version
Cypress package version: 16.7.0
Cypress binary version: 16.7.0
Electron version: 43.8.4
Bundled Node version: 24.22.1
```
@@ Ouvre PowerShell, le terminal de Windows. Tu n'as pas besoin du mode administrateur.
@@[1-4] Les deux premières commandes affichent la version de Node et celle de N P M. Si tu lis « node n'est pas reconnu », installe la version L T S depuis le site officiel de Node, puis ferme et rouvre le terminal. L T S veut dire version stable, maintenue longtemps.
@@[5-9] La dernière commande marchera après l'installation. Les deux premières lignes doivent porter le même numéro, ici seize point sept. Si la seconde dit « not installed », seul le petit paquet est là, et il manque le gros programme.

=== terminal | Créer le projet et installer
```console
PS> mkdir boutique-cypress
PS> cd boutique-cypress
PS> npm init -y
Wrote to C:\tp-qa\boutique-cypress\package.json
PS> npm pkg set type=module
PS> npm install --save-dev cypress cypress-mochawesome-reporter

added 218 packages, and audited 219 packages in 10s

PS> npx cypress verify
✔  Verified Cypress! C:\tp-qa\cache-cypress\16.7.0\Cypress
```
@@ Voici toute l'installation, en six commandes. Les lignes d'information de N P M ont été réduites, mais les sorties sont réelles.
@@[1-4] On crée un dossier, on entre dedans, puis on crée le fichier package point JSON. C'est la carte d'identité du projet : son nom, ses scripts, ses paquets.
@@[5] Cette commande déclare que les fichiers JavaScript utilisent la forme moderne, avec import et export. Elle n'affiche rien, et c'est normal : silence veut souvent dire succès.
@@[6-8] Puis on installe Cypress et un paquet de rapport. L'option « save dev » note que ce sont des outils de développement. N P M peut ajouter des lignes « warn ». Ce sont des avertissements, pas des erreurs.
@@[10-11] Enfin, on vérifie. Cypress démarre une fois, sans fenêtre, et répond « Verified Cypress ». Tu as ta preuve : le programme fonctionne.

=== tableau | Un dossier, un rôle
| Dossier ou fichier | Rôle |
|---|---|
| cypress.config.js | Réglages du projet |
| cypress/e2e | Les tests, en .cy.js |
| cypress/fixtures | Les données d'exemple |
| cypress/support | Le code chargé avant chaque fichier |
| cypress/pages | Les objets de page |
| cypress/screenshots, videos | Produits par les exécutions |
@@ Un projet Cypress a toujours la même forme. Si tu la connais, tu te repères dans n'importe quelle équipe.
@@[1,2] La configuration est à la racine. Les tests sont dans le dossier e deux e, un raccourci pour « end to end », c'est-à-dire de bout en bout.
@@[3,4,5] Les données ont leur dossier, les commandes partagées aussi, et les objets de page également. On remplira ces dossiers au fil des modules.
@@[6] Les captures et les vidéos sont fabriquées à chaque lancement. Elles ne vont jamais dans Git, l'outil qui garde l'historique du code. On les liste dans un fichier nommé point gitignore.

=== code | La configuration, ligne par ligne
```js
import { defineConfig } from 'cypress';

export default defineConfig({
  defaultBrowser: 'chrome',       // ou 'edge', 'firefox'
  video: true,                    // filmer chaque fichier
  screenshotOnRunFailure: true,   // photographier chaque échec
  viewportWidth: 1000,
  viewportHeight: 700,
  retries: { runMode: 0, openMode: 0 },

  e2e: {
    baseUrl: 'http://localhost:4300',
    specPattern: 'cypress/e2e/**/*.cy.js',
  },
});
```
@@ Voici une configuration simple. La version complète, avec le rapport, est dans les travaux pratiques.
@@[4] On choisit Chrome. Sans cette ligne, Cypress peut utiliser Electron, un navigateur interne que tes utilisateurs n'ont pas. Il est déprécié comme navigateur de test depuis la version seize.
@@[5-6] Ici, on demande un film de chaque fichier, et une photo de chaque échec. La photo est active par défaut, pas la vidéo.
@@[7-9] On fixe la taille de la page, pour que tout le monde voie la même chose. Et on met les relances à zéro : pour apprendre, on veut voir les vrais échecs.
@@[11-14] L'adresse de base évite de la répéter partout. Si le site change d'adresse, tu modifies une seule ligne. Le motif dit où chercher les tests : tous les fichiers du dossier e deux e, même dans les sous-dossiers.

=== code | Ton premier test
```js
// cypress/e2e/01-premier-test.cy.js
it('la page de connexion s\'affiche', () => {
  // 1. Ouvrir la page d'accueil du site
  cy.visit('/');

  // 2. Vérifier le titre de l'onglet
  cy.title().should('equal', 'Connexion | Boutique TP');

  // 3. Vérifier que le titre est visible dans la page
  cy.getByRole('heading', { name: 'Connexion' })
    .should('be.visible');
});
```
@@ On crée maintenant le premier fichier de test, dans le dossier e deux e.
@@[2] Le mot « it » déclare le test. Entre guillemets, son titre. C'est cette phrase que tu liras dans le rapport, alors écris un résultat attendu, pas « test numéro un ».
@@[4] On ouvre la page d'accueil. Une simple barre oblique suffit, car l'adresse de base est dans la configuration.
@@[7] On vérifie le titre de l'onglet du navigateur. Le mot « equal » demande une égalité exacte, au caractère près.
@@[10-11] Enfin, on cherche un titre visible nommé « Connexion ». Le mot anglais « heading » désigne un titre de page. La vérification « be visible » exige qu'un utilisateur puisse le voir.

=== terminal | Lancer, et lire le résultat
```console
PS> npx cypress run --spec cypress/e2e/01-premier-test.cy.js
Boutique TP : http://localhost:4302
  Browser:        Chrome 159 (headless)
  Specs:          1 found (01-premier-test.cy.js)

  √ la page de connexion s'affiche

  1 passing (229ms)

  Tests:        1
  Passing:      1
  Failing:      0

    ✔  All specs passed!
```
@@ On lance ce seul fichier. L'option « spec » choisit le fichier. Un « spec », c'est simplement un fichier de test. Les cadres ont été retirés ici pour la lisibilité.
@@[2] La première ligne vient du site d'entraînement, démarré par la configuration. Sur mes captures, il utilise le port quatre mille trois cent deux. Chez toi, ce sera quatre mille trois cents.
@@[3] Le mot « headless » veut dire sans fenêtre. Le navigateur travaille, mais tu ne le vois pas.
@@[6-8] La coche indique un test réussi, suivi de son titre. Le tout a pris moins d'un quart de seconde.
@@[14] Et voici la phrase à chercher : « All specs passed ». Tous les fichiers sont verts. Bravo, ton installation est prouvée.

=== image | La page testée
captures/site-connexion.png
La page de connexion de la Boutique TP
@@[6,16,25,10] Voici la page que ce test vient de contrôler. Le grand titre « Connexion », c'est celui que notre troisième étape a trouvé.
@@[6,28,44,44] En dessous, un formulaire avec une adresse et un mot de passe. On l'utilisera dans les prochains modules. Le compte d'essai est écrit sur la page : il est public et n'ouvre rien d'autre que ce site local.

=== comparaison | Deux façons de lancer
## cypress open
- Une fenêtre, avec le journal
- Relance à chaque enregistrement
- Pour écrire et comprendre
- On clique sur un fichier
## cypress run
- Dans le terminal, sans fenêtre
- Lance tout, puis s'arrête
- Pour contrôler et pour la CI
- Rapport, captures, vidéos
@@ Cypress a deux modes, et on utilise les deux chaque jour.
@@[g] Le mode ouvert, avec la commande « cypress open », affiche une fenêtre. Tu choisis un navigateur, puis un fichier. À chaque enregistrement, le test se relance tout seul. C'est l'endroit idéal pour écrire un test et comprendre une erreur.
@@[d] Le mode exécution, avec « cypress run », travaille dans le terminal. Il lance tout, produit le rapport, puis s'arrête avec un code de sortie. C'est ce mode qu'utilise un serveur d'intégration continue. Règle simple : j'écris avec open, je contrôle avec run.

=== code | Des raccourcis pour toute l'équipe
```json
"scripts": {
  "test": "cypress run",
  "ouvrir": "cypress open --e2e",
  "rapide": "cypress run --quiet",
  "site": "node site/server.mjs"
}
```
@@ Personne n'aime retenir de longues commandes. On les range donc dans la partie « scripts » du fichier package point JSON.
@@[2-3] Désormais, « npm test » lance toute la suite, et « npm run ouvrir » affiche la fenêtre. Un nouveau collègue découvre le projet en lisant ces quatre lignes, et le serveur d'intégration utilise exactement les mêmes commandes que toi.

=== terminal | Panne 1 : le programme est absent
```console
PS> $env:CYPRESS_CACHE_FOLDER = "C:\tp-qa-absent"; npx cypress run
No version of Cypress is installed in:
C:\tp-qa-absent\16.7.0\Cypress

Please reinstall Cypress by running: cypress install

Cypress executable not found at:
C:\tp-qa-absent\16.7.0\Cypress\Cypress.exe
```
@@ Passons aux pannes. Elles ont été provoquées exprès, pour te montrer les vrais messages.
@@[2-3] Première panne : aucune version de Cypress n'est installée dans ce dossier. Le paquet est là, mais le gros programme manque. Cela arrive quand un antivirus, un proxy ou une règle de N P M a bloqué le téléchargement.
@@[5] La solution est écrite juste en dessous : lancer « npx cypress install ». Lis toujours un message jusqu'au bout. Très souvent, il contient sa propre réponse.

=== terminal | Panne 2 : le site ne répond pas
```console
PS> npx cypress run --config baseUrl=http://localhost:4999
Cypress could not verify that this server is running:

  > http://localhost:4999

We will try connecting to it 3 more times...
We will try connecting to it 2 more times...
We will try connecting to it 1 more time...

Cypress failed to verify that your server is running.

Please start this server and then run Cypress again.
```
@@ Deuxième panne : on vise volontairement une adresse où aucun site ne tourne.
@@[2-8] Cypress vérifie l'adresse avant de commencer. Il réessaie plusieurs fois, puis il s'arrête. Aucun test n'a été lancé.
@@[10-12] Que faire ? Ouvre cette même adresse dans ton navigateur. Si la page ne s'affiche pas non plus, le problème vient du site ou du port, pas de tes tests. Démarre l'application, ou corrige l'adresse de base. Ne touche pas au code du test : il n'y est pour rien.

=== terminal | Panne 3 : aucun fichier trouvé
```console
PS> npx cypress run --spec cypress/e2e/absent.cy.js
Can't run because no spec files were found.

We searched for specs matching this glob pattern:

  > C:\tp-qa\boutique-cypress\cypress\e2e\absent.cy.js
```
@@[2-6] Troisième panne : aucun fichier de test trouvé. Cypress te montre le chemin exact qu'il a cherché. Compare-le avec le vrai nom du fichier, lettre par lettre. Une faute de frappe, un mauvais dossier, ou une fin de nom oubliée, et le fichier devient invisible.

=== schema | Que vérifier, et dans quel ordre ?
```mermaid
flowchart LR
  A["Cypress ne démarre pas"] --> B{"node répond ?"}
  B -->|non| C["Installer Node LTS"]
  B -->|oui| D{"verify réussit ?"}
  D -->|non| E["npx cypress install"]
  D -->|oui| F{"Le site s'ouvre ?"}
  F -->|non| G["Démarrer le site, baseUrl"]
  F -->|oui| H["Vérifier le chemin du spec"]
```
@@ Pour ne pas chercher au hasard, suis toujours le même chemin, du plus bas niveau vers le plus haut.
@@[B,C] D'abord, est-ce que Node répond ? Sinon, rien ne peut marcher.
@@[D,E] Ensuite, est-ce que la vérification de Cypress réussit ? Sinon, on réinstalle le programme.
@@[F,G,H] Puis, est-ce que le site s'ouvre dans un navigateur normal ? Enfin, si tout est bon mais qu'aucun fichier n'est trouvé, le chemin du test est faux. Il doit être dans le bon dossier, et finir par point C Y point J S.

=== quiz | Une installation qui échoue
npm install a réussi, mais « No version of Cypress is installed ». Que fais-tu ?
A. Je réinstalle Windows
B. Je lance npx cypress install
C. Je change l'adresse baseUrl
Réponse : B
@@ Question. L'installation des paquets a réussi, mais le lancement répond qu'aucune version de Cypress n'est installée. Que fais-tu ? A, tu réinstalles Windows. B, tu lances « npx cypress install ». C, tu changes l'adresse de base.
@@ Souviens-toi des deux morceaux qui portent le même nom.
@@ Réponse B. Le petit paquet est présent, mais le programme manque dans le cache. Cette commande le télécharge. L'adresse de base n'a rien à voir, car Cypress n'a même pas démarré. Et pour Windows, tu l'avais deviné : on ne casse pas la maison pour changer une ampoule.

=== exercice | À toi : un deuxième navigateur
- Lance le premier test dans Firefox, sans les tableaux
- Trouve le nom exact du navigateur avec npx cypress info
- Deux options sont utiles : --browser et --quiet
@@ À toi de jouer. Relance le même test, mais dans Firefox, avec un affichage court. Les options utiles sont sur la diapositive. Pourquoi Firefox ? Parce que son moteur est différent, alors que Chrome et Edge partagent le même.
@@ Mets la vidéo en pause, écris ta commande, lance-la, puis reviens comparer.

=== terminal | Correction, et suite du programme
```console
PS> npx cypress run --quiet --browser firefox `
      --spec cypress/e2e/01-premier-test.cy.js
Boutique TP : http://localhost:4302

  √ la page de connexion s'affiche

  1 passing (227ms)
```
@@[1-2] Voici la correction. L'option « browser » choisit Firefox, et « quiet » cache les tableaux. L'accent grave à la fin de la première ligne permet seulement de continuer la commande sur la ligne suivante.
@@[5-7] Un test réussi, dans un deuxième moteur. On retient trois choses : Cypress, c'est un paquet et un programme. La vraie preuve, c'est un test vert. Et une panne se cherche dans l'ordre. Au prochain module, on apprend à trouver les bons éléments dans une page : les sélecteurs.

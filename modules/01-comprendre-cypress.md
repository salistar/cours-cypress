# 1. Comprendre Cypress
> Savoir ce que fait Cypress, où s'exécute ton test, et quand choisir cet outil.

=== titre | Comprendre Cypress
Un test qui s'exécute dans le navigateur, à côté de l'application
@@ Bienvenue dans ce cours complet sur Cypress. Pendant douze modules, on va partir de zéro et construire ensemble une vraie suite de tests automatiques, lisible, rapide et stable.

=== auteur | Ton formateur
@@ Je suis Idriss Kriouile, ingénieur QA senior, spécialisé en automatisation des tests et en qualité dans la CI/CD. Je suis aujourd'hui Tech Lead Automation et QA chez ALTEN.
@@ J'ai plus de huit ans d'expérience, dans la banque, la monétique, l'ERP industriel et le retail. Cypress fait partie de mon parcours : chez Sylob, éditeur d'ERP, j'ai automatisé des tests avec Cypress et Robot Framework, avec une couverture de quatre-vingt-cinq pour cent.

=== points | Ce que tu sauras faire à la fin du cours
- Installer Cypress et écrire des tests lisibles
- Comprendre la file de commandes et les réessais
- Simuler le réseau, préparer des données, garder une session
- Organiser un projet que toute une équipe peut relire
- Lire un échec, corriger un test instable, lancer en CI
@@ Avant de commencer, voici le contrat. À la fin, tu sauras faire cinq choses.
@@ D'abord, installer l'outil et écrire des tests que n'importe quel collègue peut lire comme une phrase.
@@ Ensuite, comprendre comment Cypress exécute tes lignes. C'est le point qui bloque presque tous les débutants, et on y passera un module entier.
@@ Tu sauras aussi fabriquer une panne du serveur, préparer des données, et éviter de te reconnecter avant chaque test.
@@ Tu sauras ranger ton code : commandes, objets de page, données, chacun à sa place.
@@ Enfin, tu sauras lire un échec sans paniquer, et faire tourner tes tests tout seuls sur un serveur d'intégration continue. La CI, c'est ce serveur qui lance les tests à chaque envoi de code.

=== definition | Cypress en une phrase
Cypress
Outil qui ouvre une application web dans un vrai navigateur, agit comme un utilisateur, vérifie ce qui s'affiche et montre chaque étape.
Exemple : ouvrir la page des produits, ajouter un clavier, vérifier que le panier affiche 1.
@@ Commençons par la définition. Cypress est un outil de test pour les applications web. Il ouvre ton site dans un vrai navigateur, comme Chrome, Edge ou Firefox. Il remplit les champs, il clique, puis il vérifie ce qui s'affiche.
@@ Un exemple. Tu ouvres la page des produits, tu ajoutes un clavier, et tu vérifies que le compteur du panier passe à un. Un humain met trente secondes à le faire. Cypress le fait en moins d'une seconde, et il peut le refaire à chaque changement du code.

=== schema | Où s'exécute ton test ?
```mermaid
flowchart LR
  subgraph N["Navigateur"]
    T["Ton test"] --> A["Application"]
  end
  subgraph M["Ta machine : Node.js"]
    C["Configuration"]
    K["Tâches"]
    F[("Fichiers, base")]
  end
  T <--> C
  C --> K
  K --> F
```
@@ Voici l'idée la plus importante de ce module. Avec Cypress, il y a deux côtés, et il faut toujours savoir de quel côté on se trouve.
@@[T,A] Le premier côté, c'est le navigateur. Ton test s'exécute là, dans la même fenêtre que l'application. Il est assis juste à côté d'elle. Il peut lire la page, le stockage local, et même les objets du site, sans intermédiaire.
@@[C,K,F] Le second côté, c'est ta machine, avec Node point J S, un programme qui exécute du JavaScript en dehors du navigateur. C'est lui qui lance le navigateur, lit les fichiers et parle à la base de données.
@@[T,C] Entre les deux, Cypress transporte des messages. Quand ton test a besoin d'un fichier ou d'une base, il envoie une demande à Node, et il attend la réponse. On utilisera pour cela une commande spéciale, nommée cy point task.

=== comparaison | Chaque côté a ses droits
## Dans le navigateur
- Lire et modifier la page
- Lire le stockage local et les cookies
- Cliquer, taper, vérifier
- Voir les appels réseau de la page
## Du côté Node
- Lire et écrire des fichiers
- Interroger une base de données
- Garder un secret hors de la page
- Lancer un calcul lourd
@@[g] Retiens bien cette répartition. Dans le navigateur, tu fais tout ce qu'un utilisateur ferait, et un peu plus : tu lis la page, tu cliques, tu regardes les appels réseau. En revanche, un navigateur n'a pas le droit d'ouvrir un fichier de ton disque. C'est une règle de sécurité, et ton test la subit aussi.
@@[d] Du côté Node, c'est l'inverse. Tu peux lire un fichier, vider une table de test, ou garder un mot de passe loin de la page. Mais tu ne vois pas l'écran. Si un jour une erreur te surprend, demande-toi d'abord : ma ligne s'exécute de quel côté ?

=== image | Le journal : la grande force de Cypress
captures/journal-recherche.png
Le journal des commandes à gauche, l'application à droite (capture réelle)
@@ Voici une vraie capture de Cypress. L'écran est coupé en deux parties.
@@[1,26,33,60] À gauche, le journal. Chaque ligne est une commande de ton test, numérotée, dans l'ordre. On lit : ouvrir la page des produits, trouver quatre produits, taper quatre lettres dans la recherche, puis vérifier qu'il ne reste qu'un seul résultat. Les étiquettes vertes sont des vérifications réussies.
@@[37,12,61,86] À droite, l'application elle-même. Ce n'est pas une image : c'est le vrai site. Dans le mode interactif, tu survoles une ligne du journal, et la page revient à cet instant précis. Tu vois donc ce que Cypress voyait au moment du clic.
@@[2,49,32,5] Regarde aussi cette ligne en italique, à gauche. C'est un appel réseau : la page a demandé la liste des produits, et le serveur a répondu deux cents, c'est-à-dire que tout va bien. Actions, vérifications et réseau sont au même endroit.

=== code | À quoi ressemble un test ?
```js
it('ajouter un produit met le compteur à 1', () => {
  cy.visit('/produits');

  cy.getByRole('button', { name: 'Ajouter Clavier' }).click();

  cy.testid('compteur').should('have.text', '1');
});
```
@@ Et voici le code qui produit ce genre de journal. Il est court, et il se lit presque comme du français.
@@[1] La première ligne donne un titre au test. Le mot « it » déclare un test. Le titre dit le résultat attendu, pas la technique.
@@[2] Ensuite, on ouvre la page des produits. Toutes les commandes de Cypress commencent par les deux lettres C Y, suivies d'un point.
@@[4] On cherche un bouton qui porte le nom « Ajouter Clavier », et on clique. On décrit ce que l'utilisateur voit, pas la structure interne de la page.
@@[6] Enfin, on vérifie. Le compteur doit afficher un. Le mot « should » veut dire « doit ». Si ce n'est pas vrai après quelques secondes, le test échoue. Préparer, agir, vérifier : tous tes tests suivront ce rythme.

=== schema | Que se passe-t-il au lancement ?
```mermaid
sequenceDiagram
  participant T as Toi
  participant N as Node
  participant B as Navigateur
  participant S as Site
  T->>N: npx cypress run
  N->>N: lire la configuration
  N->>B: ouvrir et charger le test
  B->>S: visiter la page
  S-->>B: page et données
  B-->>N: résultats, captures
  N-->>T: bilan et rapport
```
@@ Suivons un lancement, du début à la fin. Tu tapes une commande dans ton terminal.
@@ Node lit d'abord ta configuration : quelle adresse tester, quel navigateur ouvrir, où sont les fichiers de test. Puis il ouvre le navigateur, avec un profil neuf. Tes favoris et tes mots de passe personnels ne sont pas utilisés.
@@ Le test est chargé dans ce navigateur. C'est lui qui visite le site, clique et vérifie. À la fin de chaque fichier, les résultats remontent vers Node, avec une capture d'écran si un test a échoué. Et toi, tu reçois un bilan clair dans le terminal.

=== tableau | Forces et limites, sans tricher
| Point fort | Limite à connaître |
|---|---|
| Journal visuel, étape par étape | Un seul navigateur piloté à la fois |
| Réessai automatique des lectures | Règles propres, sans await |
| Réseau facile à simuler | Pas les messages WebSocket |
| Tests de composants intégrés | Pas d'iframe d'un autre site |
| Un seul langage à apprendre | JavaScript ou TypeScript seulement |
@@ Un bon ingénieur connaît aussi les défauts de son outil. Regardons les deux colonnes ensemble.
@@[1] Le journal visuel est excellent pour comprendre. Mais Cypress ne pilote qu'un seul navigateur à la fois. Tester une messagerie entre deux personnes demande donc une astuce.
@@[2] Les lectures sont réessayées toutes seules, ce qui évite beaucoup de pauses inutiles. En échange, les commandes ont leurs propres règles, qu'on verra au module quatre.
@@[3,4] Simuler une réponse du serveur prend une ligne. Par contre, les messages en temps réel, qu'on appelle WebSocket, ne sont pas interceptés, et un formulaire de paiement affiché depuis un autre site reste difficile à atteindre.
@@[5] Enfin, tu écris en JavaScript ou en TypeScript, rien d'autre. Si ton équipe ne travaille qu'en Java ou en Python, pose-toi la question avant de choisir.

=== comparaison | Dans le navigateur ou de l'extérieur ?
## Cypress
- Test exécuté dans le navigateur
- Journal interactif très lisible
- Accès direct à l'application
- Une seule page pilotée
## Selenium, Playwright
- Programme hors du navigateur
- Plusieurs onglets et utilisateurs
- Plusieurs langages possibles
- Réglages et outils différents
@@ On te demandera souvent, en entretien, la différence avec Selenium ou Playwright. La réponse tient en une image.
@@[g] Cypress est à l'intérieur du navigateur, comme un passager assis à côté du conducteur. Il voit tout, tout de suite. C'est ce qui rend son retour si clair.
@@[d] Selenium et Playwright sont à l'extérieur, avec une télécommande. Ils peuvent donc piloter plusieurs onglets, plusieurs utilisateurs, et s'écrivent dans plusieurs langages. Aucun n'est meilleur dans l'absolu. La bonne question est : de quoi mon produit a-t-il besoin ?

=== schema | Quel niveau de test pour Cypress ?
```mermaid
flowchart TD
  A["Bout en bout : quelques parcours vitaux"] --> B["Écran avec réseau simulé : erreurs, cas vides"]
  B --> C["Composants : états d'un bouton, d'un champ"]
  C --> D["Unitaires et API : règles de calcul, très nombreux"]
```
@@ Dernière question de fond : que faut-il tester avec Cypress ? Pas tout. Lis ce schéma de haut en bas, du plus coûteux au moins coûteux.
@@[A] En haut, les tests de bout en bout. L'écran, le serveur et la base travaillent ensemble. Ils prouvent beaucoup, mais ils sont lents. Garde seulement les parcours vitaux : se connecter, commander, payer.
@@[B,C] Au milieu, deux niveaux où Cypress est très à l'aise. Un écran avec un réseau simulé, pour vérifier un message d'erreur. Et un composant seul, comme un bouton ou un champ.
@@[D] En bas, les règles de calcul. Une remise de dix pour cent a peut-être vingt cas limites. Teste-les avec un outil unitaire, en quelques millisecondes, pas en cliquant dans un navigateur.

=== image | Notre fil rouge : la Boutique TP
captures/site-produits.png
La Boutique TP, un petit site local fourni avec les travaux pratiques
@@ Pendant tout le cours, on teste le même petit site : la Boutique TP. Il est fourni avec les travaux pratiques, et il tourne sur ton ordinateur, sans connexion internet.
@@[6,44,88,52] Il vend quatre produits, avec un prix et un bouton chacun. Le dernier, le casque, est épuisé, donc son bouton est gris. C'est volontaire : un site d'entraînement doit contenir des cas particuliers.
@@[6,22,88,8] Quand on ajoute un produit, un message vert apparaît, et le compteur du menu augmente. La liste arrive après environ quatre dixièmes de seconde, exprès, comme sur un vrai site un peu lent.

=== quiz | De quel côté sommes-nous ?
Ton test doit vider une table de la base de données. Où ce code s'exécute-t-il ?
A. Dans le navigateur, avec cy.get
B. Du côté Node, avec cy.task
C. Dans l'application elle-même
Réponse : B
@@ Petite question pour vérifier. Ton test doit vider une table de la base de données avant de commencer. Où ce code doit-il s'exécuter ? Réponse A, dans le navigateur, avec cy point get. Réponse B, du côté Node, avec cy point task. Réponse C, dans l'application elle-même.
@@ Repense au schéma des deux côtés, et choisis ta réponse.
@@ C'est la réponse B. Un navigateur ne peut pas ouvrir une base de données. Le test envoie une demande à Node, qui fait le travail. La réponse A est fausse, car cy point get cherche seulement un élément dans la page. La réponse C aussi : on n'ajoute pas une porte dangereuse dans l'application juste pour un test.

=== exercice | À toi : quel côté, quelle commande ?
- 1. Lire une valeur du stockage local du navigateur
- 2. Lire un fichier Excel créé par le serveur
- 3. Vérifier que le bouton du casque est désactivé
- 4. Tester vingt cas d'un calcul de remise
@@ Voici ton premier exercice. Pour chacun de ces quatre besoins, dis si le travail se fait dans le navigateur, du côté Node, ou s'il vaut mieux un autre outil que Cypress.
@@ Mets la vidéo en pause, note tes quatre réponses, puis reviens voir la correction.

=== tableau | Correction
| Besoin | Où ? | Pourquoi |
|---|---|---|
| Stockage local | Navigateur | Le test vit dans la page |
| Fichier Excel | Node | Un fichier est hors de la page |
| Bouton désactivé | Navigateur | C'est un état visible |
| Vingt calculs | Test unitaire | Plus rapide, plus précis |
@@[1,2] Correction. Le stockage local appartient au navigateur, donc le test le lit directement. Le fichier Excel est sur le disque : c'est une tâche Node.
@@[3,4] Le bouton désactivé se voit à l'écran, donc navigateur. Et les vingt calculs ? Le piège était là. On peut le faire avec Cypress, mais ce serait lent. Un test unitaire est le bon choix. Savoir dire non à son outil préféré, c'est déjà raisonner comme un professionnel.

=== points | Ce qu'il faut retenir
- Le test s'exécute dans le navigateur, à côté de l'application
- Fichiers, base et secrets passent par Node
- Le journal montre chaque étape, clic et appel réseau
- Peu de parcours complets, davantage de tests ciblés
@@ Résumons ce premier module en quatre idées.
@@ Un, ton test vit dans le navigateur, juste à côté de l'application. C'est ce qui explique les forces et les limites de l'outil.
@@ Deux, tout ce qui touche aux fichiers, à la base ou aux secrets passe par Node.
@@ Trois, le journal est ton meilleur ami. Prends l'habitude de le lire, même quand tout est vert.
@@ Quatre, on garde peu de parcours complets, et on descend le reste vers des tests plus petits. Dans le prochain module, on passe à la pratique : installation de Cypress, premier test, et premières pannes à résoudre.

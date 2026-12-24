# 8. Se connecter une seule fois avec cy.session
> Garder une connexion entre les tests sans les rendre dépendants, et changer d'origine proprement.

=== titre | Se connecter une seule fois
cy.session, isolation des tests et cy.origin
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Imagine cent tests, et chacun commence par remplir le formulaire de connexion. À trois secondes par connexion, tu perds cinq minutes à chaque lancement. Dans ce module, on règle ce problème, sans rendre les tests dépendants les uns des autres.

=== definition | L'isolation des tests
Isolation des tests
Avant chaque test, Cypress vide la page, les cookies, le stockage local et le stockage de session.
Conséquence : chaque test commence déconnecté, sur une page blanche.
@@ Pour comprendre la solution, il faut d'abord comprendre pourquoi on se retrouve déconnecté.
@@ Avant chaque test, Cypress fait le ménage. Il vide la page, les cookies et les stockages du navigateur. C'est voulu. Un test qui profite de l'état laissé par le précédent est un piège : il passe avec les autres, et il échoue tout seul. L'isolation te protège. En revanche, les données du serveur ne sont pas effacées. Ça, c'est ton travail.

=== schema | Comment un site te reconnaît
```mermaid
sequenceDiagram
  participant N as Navigateur
  participant S as Serveur
  N->>S: POST /api/connexion, e-mail et mot de passe
  S-->>N: 200 et un cookie de session
  Note over N: le cookie est gardé
  N->>S: GET /compte avec le cookie
  S-->>N: la page « Mon compte »
```
@@ Comment un site sait-il que c'est encore toi, d'une page à l'autre ? Grâce à un petit ticket.
@@ Tu envoies ton adresse et ton mot de passe. Si c'est juste, le serveur répond avec un cookie. Un cookie est un petit texte que le navigateur garde, puis renvoie à chaque demande.
@@ Quand tu ouvres la page « Mon compte », le navigateur montre son ticket, et le serveur te laisse entrer. Alors, l'idée est simple : si l'on garde ce ticket et qu'on le remet au test suivant, plus besoin de se reconnecter.

=== definition | cy.session
cy.session
Commande qui exécute une connexion une fois, garde les cookies et les stockages, puis les remet dans les tests suivants.
Trois morceaux : un identifiant, une fonction de connexion, une vérification.
@@ C'est exactement le rôle de « cy point session ». La première fois, elle exécute ta connexion et prend une photo des cookies et des stockages. Les fois suivantes, elle remet cette photo en place.
@@ Elle a besoin de trois choses. Un identifiant, pour reconnaître la photo. Une fonction, qui sait se connecter. Et une vérification, qui dit si la session est encore valable. On va les écrire une par une.

=== code | Une commande de connexion rapide
```js
// cypress/support/commands.js
Cypress.Commands.add('connexionRapide', (email, mdp) => {
  cy.session(['client', email], () => {
    cy.request('POST', '/api/connexion', { email, mdp });
  }, {
    validate() {
      cy.request('/api/moi')
        .its('body.email').should('equal', email);
    },
  });
});
```
@@ Voici la commande complète, telle qu'elle tourne dans les travaux pratiques.
@@[3] D'abord l'identifiant : le mot « client », et l'adresse. Il doit contenir tout ce qui change la session. Le rôle, le compte, et parfois la langue.
@@[4] Ensuite, la connexion. On n'utilise pas le formulaire : on appelle directement l'API. C'est bien plus rapide. Et comme « cy point request » partage ses cookies avec le navigateur, la session s'ouvre pour la page aussi.
@@[6-9] Enfin, la vérification, nommée « validate ». On demande au serveur : qui suis-je ? S'il répond avec la bonne adresse, la session est bonne. Sinon, Cypress relance la connexion.

=== code | L'utiliser dans les tests
```js
describe('Mon compte', () => {
  beforeEach(() => {
    cy.connexionRapide('testeur@example.com', 'Secret123');
    cy.visit('/compte');   // après cy.session, page blanche
  });

  it('affiche l\'adresse du client', () => {
    cy.getByText('Connecté : testeur@example.com')
      .should('be.visible');
  });

  it('se déconnecter ramène à la connexion', () => {
    cy.getByRole('button', { name: 'Se déconnecter' }).click();
    cy.getByRole('heading', { name: 'Connexion' })
      .should('be.visible');
  });
});
```
@@ Dans les tests, l'utilisation est très simple.
@@[2-5] Avant chaque test, on se connecte, puis on ouvre la page. La première fois, il y a une vraie connexion. Ensuite, elle est restaurée.
@@[4] Cette ligne est obligatoire. Après « cy point session », Cypress laisse une page blanche. Si tu l'oublies, tu chercheras tes éléments dans le vide.
@@[7-16] Et voici deux tests. Le premier lit l'adresse affichée. Le second se déconnecte. Il détruit donc la session sur le serveur. Que va-t-il arriver au test suivant ? Rien de grave : la vérification échoue, et Cypress se reconnecte tout seul.

=== image | Première fois : session créée
captures/journal-session-1.png
Premier test : l'étiquette « created » apparaît dans le journal
@@[1,39,34,6] Regardons le journal du premier test. À droite de la commande « session », on lit « created » : la session vient d'être créée. À côté, l'identifiant, avec le mot client et l'adresse.
@@[1,44,34,14] Les numéros passent de un à six. Les étapes de la connexion sont repliées à l'intérieur. On peut les ouvrir d'un clic, sur la petite flèche.
@@[42,23,20,20] À droite, la page « Mon compte » s'affiche, avec l'adresse du client. On n'a jamais rempli le formulaire.

=== image | Deuxième fois : session restaurée
captures/journal-session-2.png
Test suivant : l'étiquette devient « restored »
@@[1,46,33,7] Au test suivant, l'étiquette a changé : « restored », restaurée. La connexion n'a pas été refaite. Cypress a remis les cookies, a vérifié la session, et a continué.
@@ Si tu vois « created » à chaque test, quelque chose cloche. Soit ton identifiant change à chaque fois, parce qu'il contient par exemple une date. Soit ta vérification échoue toujours. C'est le premier endroit à regarder quand ta suite reste lente.

=== schema | Créer, restaurer ou recommencer
```mermaid
flowchart LR
  A["cy.session,<br/>identifiant"] --> B["Déjà en<br/>mémoire ?"]
  B -->|non| C["Se<br/>connecter"]
  B -->|oui| D["Restaurer<br/>les cookies"]
  C --> E["validate<br/>réussit ?"]
  D --> F["validate<br/>réussit ?"]
  E -->|oui| G["Page blanche,<br/>puis visit"]
  E -->|non| X["Le test<br/>échoue"]
  F -->|oui| G
  F -->|non| C
```
@@ Voici tout le raisonnement en un schéma.
@@[A,B,C,E] Si l'identifiant est inconnu, Cypress se connecte, puis vérifie. Si la vérification échoue juste après une connexion, le test échoue, et c'est normal : la connexion elle-même est cassée.
@@[D,F] Si l'identifiant est connu, il restaure, puis vérifie.
@@[F,C] Si la session a expiré, il recommence la connexion, sans déranger ton test. C'est exactement ce qui se passe après notre test de déconnexion.
@@[G] Et dans tous les cas, on arrive sur une page blanche, prête pour une visite.

=== code | Le piège de l'identifiant incomplet
```js
// Premier test : bon mot de passe, session gardée
cy.connexionRapide('testeur@example.com', 'Secret123');

// Plus loin, dans le même fichier
it('session, mauvais mot de passe', () => {
  cy.connexionRapide('testeur@example.com', 'faux');
});
// Résultat : √ vert !
```
@@ Maintenant, une vraie surprise, apparue pendant la préparation de ce cours.
@@[5-7] On écrit un test avec un mauvais mot de passe. On s'attend à un échec, bien sûr. Et pourtant, il passe au vert !
@@[1-2] Pourquoi ? Parce que l'identifiant contient l'adresse, mais pas le mot de passe. Un test précédent avait déjà ouvert une session pour cette adresse. Cypress l'a simplement restaurée. Lancé seul, le même test échoue, avec une erreur quatre cent un.
@@ La leçon est importante. N'utilise jamais une session gardée pour tester la connexion elle-même. Et si deux rôles partagent un identifiant, un test « administrateur » peut recevoir la session d'un simple client.

=== points | Régler la session dans une grande suite
- cacheAcrossSpecs: true partage entre les fichiers
- Le partage reste limité à une même machine
- Un compte par rôle, jamais un compte personnel
- Le mot de passe vient de cy.env, pas du code
@@ Quelques réglages utiles quand la suite grandit.
@@ Par défaut, la session est gardée à l'intérieur d'un seul fichier. L'option « cache across specs » la partage avec les fichiers suivants.
@@ Ce partage ne traverse pas les machines. Si tu lances tes tests sur trois serveurs, chacun se connectera une fois. C'est peu, et c'est normal.
@@ Crée un compte de test par rôle. Utiliser le compte d'un collègue, c'est l'assurance d'une panne le jour où il change son mot de passe.
@@ Et ce mot de passe, tu le lis avec « cy point env », comme au module sept.

=== comparaison | Formulaire ou API ?
## Par le formulaire
- Teste vraiment l'écran
- Lent, plusieurs étapes
- Un ou deux tests suffisent
## Par l'API
- Ne teste pas l'écran
- Rapide, une seule requête
- Pour tous les autres tests
@@ Faut-il abandonner le formulaire de connexion ? Non, il faut lui donner sa juste place.
@@[g] Garde quelques tests qui remplissent le formulaire : un succès, un refus, des champs vides. Ce sont ceux du module cinq. Ils prouvent que l'écran marche.
@@[d] Pour tous les autres, passe par l'API. Un test du panier n'a pas besoin de prouver, encore une fois, que la connexion fonctionne. Si elle casse un jour, tu veux trois tests rouges avec un message clair, pas deux cents.

=== code | Cas d'école : une matrice de droits
```js
const droits = [
  { role: 'admin', attendu: 200 },
  { role: 'finance', attendu: 200 },
  { role: 'client', attendu: 403 },
];

droits.forEach(({ role, attendu }) => {
  it(`${role} : /admin/remboursements répond ${attendu}`, () => {
    cy.connecter(role);
    cy.request({
      url: '/admin/remboursements',
      failOnStatusCode: false,
    }).its('status').should('equal', attendu);
  });
});
```
@@ Avec une session par rôle, on peut tester des droits en quelques lignes. Voici un cas d'école, inventé pour l'exemple.
@@[1-5] Une page de remboursement est ouverte à l'administrateur et à la finance, mais interdite au client. Le code quatre cent trois veut dire : je sais qui tu es, mais tu n'as pas le droit.
@@[7-14] Une boucle crée un test par rôle. Si un nouveau rôle arrive, tu ajoutes une ligne. Et regarde ce qu'on teste surtout : les refus. Un accès autorisé qui casse, on te le signale dans l'heure. Un accès interdit qui s'ouvre, personne ne le dit.

=== definition | L'origine
Origine
L'ensemble formé par le protocole, le nom du site et le port.
http://localhost:4302 et http://127.0.0.1:4302 sont deux origines différentes.
@@ Dernier sujet de ce module : quand la connexion se passe sur un autre site. Beaucoup d'entreprises ont un portail commun. Tu cliques sur « Se connecter », et tu changes d'adresse.
@@ Le navigateur parle alors d'une autre origine. C'est la combinaison du protocole, du nom et du port. Si un seul des trois change, l'origine change. Et le navigateur dresse un mur entre les deux, pour ta sécurité.

=== terminal | Le mur, en vrai
```console
     CypressError: Timed out retrying after 1500ms: The command
     was expected to run against origin `http://localhost:4302`
     but the application is at origin `http://127.0.0.1:4302`.

     This commonly happens when you have either not navigated
     to the expected origin or have navigated away unexpectedly.

     Use `cy.origin()` to wrap the commands run on
     `http://127.0.0.1:4302`.
```
@@ On visite notre boutique sous deux adresses différentes, dans le même test. Pour le navigateur, ce sont deux sites.
@@[1-3] Le message est très clair. La commande devait s'exécuter sur la première origine, mais l'application se trouve maintenant sur la seconde.
@@[5-6] Il donne aussi les deux causes possibles : tu n'es pas arrivé où tu voulais, ou tu es parti sans t'en rendre compte. Une redirection inattendue, par exemple.
@@[8-9] Et il donne la solution : entourer les commandes avec « cy point origin ».

=== code | Franchir le mur avec cy.origin
```js
it('agit sur une autre origine', () => {
  const autre = 'http://127.0.0.1:4302';
  const saisie = 'clav';

  cy.visit('/');
  cy.origin(autre, { args: { saisie } }, ({ saisie }) => {
    cy.visit('/produits');
    cy.get('#q').type(saisie);
    cy.get('[data-testid=produit]').should('have.length', 1);
  });
});
```
@@[6] On donne l'adresse de l'autre origine, puis une fonction. Tout ce qui est dans cette fonction s'exécute là-bas.
@@[3,6] Attention, la fonction voyage. Elle ne voit pas les variables de ton test. Il faut les passer dans « args », puis les recevoir de l'autre côté. C'est l'oubli le plus fréquent.
@@[9] Remarque aussi que j'utilise « get » ici, et pas notre commande « testid ». Nos commandes personnalisées ne sont pas chargées automatiquement de l'autre côté du mur.
@@ En pratique, place cet échange dans « cy point session ». Tu ne franchiras le mur qu'une seule fois.

=== quiz | Une session étrange
Un test « admin » affiche parfois l'écran d'un client. Le code : cy.session('connexion', …). Pourquoi ?
A. Le serveur mélange les comptes
B. L'identifiant est le même pour tous les rôles
C. Il manque un cy.wait
Réponse : B
@@ Question. Un test d'administrateur affiche parfois l'écran d'un client. Dans le code, l'identifiant de session est toujours le mot « connexion », quel que soit le rôle. Quelle est la cause ? A, le serveur mélange les comptes. B, l'identifiant est le même pour tous. C, il manque une attente.
@@ Repense à la photo que garde Cypress, et à son étiquette.
@@ Réponse B. Toutes les photos portent la même étiquette. Le deuxième test reçoit la session du premier. Ajoute le rôle dans l'identifiant. La réponse C ne changerait rien : attendre ne corrige pas une mauvaise session. Et le mot « parfois » s'explique par l'ordre des tests.

=== exercice | À toi : protéger une page
- Sans session, /compte doit renvoyer à la page de connexion
- Écris ce test, sans utiliser cy.session
- Vérifie l'adresse finale
- Bonus : que doit répondre l'API /api/moi ?
@@ À toi. Quand on n'est pas connecté, la page du compte doit renvoyer vers la connexion. Écris ce test. Et pour le bonus, demande-toi ce que l'API doit répondre à un inconnu.
@@ Mets la vidéo en pause, puis reviens voir la correction.

=== code | Correction et résumé
```js
it('sans session, /compte renvoie à la connexion', () => {
  cy.visit('/compte');
  cy.location('pathname').should('equal', '/');

  cy.request({ url: '/api/moi', failOnStatusCode: false })
    .its('status').should('equal', 401);
});
```
@@[2-3] Grâce à l'isolation, le test commence déconnecté. On ouvre la page protégée, et on vérifie qu'on est renvoyé à l'accueil.
@@[5-6] Pour le bonus, l'API répond quatre cent un. Vérifier les deux est essentiel : cacher une page ne sert à rien si l'API donne les données à tout le monde.
@@ Résumons. L'isolation vide le navigateur. La session remet la connexion, avec un identifiant complet et une vérification. Et l'origine a son propre passage. Au prochain module, on range tout cela : commandes, objets de page, et organisation d'un vrai projet d'équipe.

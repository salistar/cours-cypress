# 10. Tester une API et un composant
> Descendre sous l'écran avec cy.request, et isoler un bouton ou un champ avec un test de composant.

=== titre | API et composants
Deux tests plus petits, plus rapides, plus précis
@@ Ici Idriss Kriouile, Tech Lead Automation et QA. Jusqu'ici, on a testé des pages entières. Aujourd'hui, on fait deux pas de côté. On parle directement au serveur, sans aucune page. Puis on teste un simple bouton, sans aucun serveur.

=== schema | Trois angles de vue
```mermaid
flowchart LR
  A["Composant : un bouton seul"] --> B["Page complète"]
  B --> C["API : le serveur seul"]
  D["Test de composant"] -.-> A
  E["Test de bout en bout"] -.-> B
  F["Test d'API"] -.-> C
```
@@ Imagine l'application comme une maison.
@@[B,E] Le test de bout en bout visite toute la maison. Il ouvre la porte, il traverse les pièces. C'est complet, mais c'est long.
@@[C,F] Le test d'API descend à la cave, voir la chaudière. Pas d'écran, pas de clic. On pose une question au serveur, et on lit sa réponse.
@@[A,D] Le test de composant pose une seule lampe sur un établi. On l'allume, on l'éteint, on vérifie. Quand quelque chose casse, tu sais immédiatement où. Les trois angles se complètent. Aucun ne remplace les autres.

=== definition | cy.request
cy.request
Commande qui envoie une requête HTTP directement au serveur, sans ouvrir de page.
Elle partage les cookies du navigateur, et n'est jamais vue par cy.intercept.
@@ Pour l'API, une seule commande : « cy point request ». Tu l'as déjà croisée pour la connexion rapide.
@@ Elle envoie une demande, et te donne la réponse : le code, les en-têtes, et le contenu. Un en-tête, c'est une information technique qui accompagne le message, comme l'étiquette sur un colis. Comme aucune page n'est ouverte, un test d'API dure souvent quelques dizaines de millisecondes.

=== code | Lire une liste de produits
```js
it('GET /api/produits renvoie 4 produits', () => {
  cy.request('/api/produits').then((reponse) => {
    expect(reponse.status).to.equal(200);
    expect(reponse.body).to.have.length(4);

    // Vérifier une partie seulement de l'objet
    expect(reponse.body[0])
      .to.include({ nom: 'Clavier', prix: 49.9 });
  });
});
```
@@ Premier exemple : demander la liste des produits.
@@[2] On appelle l'adresse. Par défaut, c'est une lecture, un GET. La réponse arrive dans « then ».
@@[3-4] On vérifie le code deux cents, puis le nombre de produits.
@@[6-8] Et on contrôle le premier produit. Le mot « include » vérifie seulement les champs cités. Si le serveur ajoute demain une couleur ou un poids, le test reste vert. C'est un bon choix : on vérifie ce qui compte pour nous, sans bloquer les évolutions normales.

=== terminal | L'exécution réelle des tests d'API
```console
PS> npx cypress run --quiet --spec cypress/e2e/05-api.cy.js

  API
    √ GET /api/produits renvoie 4 produits
    √ POST /api/connexion refuse un mauvais mot de passe

  2 passing (583ms)
```
@@[3-7] Voici le résultat des deux premiers tests. Un peu plus d'une demi-seconde, dont quatre dixièmes à attendre la lenteur volontaire de notre serveur.
@@ Si ces tests échouent alors que les pages s'affichent encore, le problème vient du serveur. À l'inverse, s'ils passent et que la page est cassée, cherche du côté de l'écran. En deux secondes, tu as divisé ton enquête par deux.

=== code | Tester un refus
```js
it('POST /api/connexion refuse un mauvais mot de passe', () => {
  cy.request({
    method: 'POST',
    url: '/api/connexion',
    body: { email: 'testeur@example.com', mdp: 'mauvais' },
    failOnStatusCode: false,   // un 401 est attendu
  }).then((reponse) => {
    expect(reponse.status).to.equal(401);
    expect(reponse.body)
      .to.deep.equal({ erreur: 'Identifiants incorrects' });
  });
});
```
@@ Deuxième exemple, un refus. Tester les refus est la partie la plus utile d'un test d'API.
@@[2-5] On passe cette fois un objet complet : la méthode POST, l'adresse et le corps du message.
@@[6] Et voici l'option à connaître. Par défaut, un code quatre cents ou cinq cents fait échouer la commande. Ici, on l'attend, donc on désactive ce comportement.
@@[8-10] Puis on vérifie le code quatre cent un, et le message exact. « Deep equal » demande l'objet entier. Si un jour le serveur ajoute par erreur un détail sensible, comme « ce compte existe », ce test le verra.

=== terminal | Sans l'option : un échec très bavard
```console
     CypressError: `cy.request()` failed on:

http://localhost:4302/api/connexion

The response we received from your web server was:

  > 401: Unauthorized

This was considered a failure because the status code was not
`2xx` or `3xx`.

If you do not want status codes to cause failures pass the
option: `failOnStatusCode: false`
[...]
Body: {
  "erreur": "Identifiants incorrects"
}
```
@@ Voici ce qui se passe si tu oublies l'option. L'essai a été fait pour de vrai.
@@[7] Le serveur a répondu quatre cent un.
@@[9-13] Cypress considère que c'est un échec, et il t'explique comment changer ce comportement.
@@[15-17] Plus bas, il montre aussi la réponse complète. C'est très pratique pour diagnostiquer. Mais attention : ce message affiche également le corps de ta demande, donc un éventuel mot de passe. Dans un rapport partagé, c'est un risque. Utilise toujours des comptes d'essai.

=== tableau | Que vérifier dans une réponse ?
| Élément | Exemple | Pourquoi |
|---|---|---|
| Code | 200, 401, 400 | Le résultat, en un nombre |
| Champs utiles | nom, prix | Le contrat avec la page |
| Message d'erreur | JSON invalide | Aide celui qui appelle |
| Effet réel | relire après création | La donnée est-elle gardée ? |
@@ Quand on débute, on vérifie seulement le code deux cents. C'est insuffisant.
@@[1] Le code dit si la demande a réussi. C'est la base.
@@[2] Les champs utiles forment un contrat entre le serveur et la page. S'ils changent de nom, la page casse.
@@[3] Un bon message d'erreur aide le développeur qui utilise l'API.
@@[4] Et surtout, vérifie l'effet réel. Après une création, relis la donnée avec un deuxième appel. J'insiste, car certains serveurs répondent « tout va bien », et n'enregistrent rien.

=== code | Contrôler la forme de tous les éléments
```js
it('chaque produit respecte le contrat', () => {
  cy.request('/api/produits').its('body').then((produits) => {
    produits.forEach((p) => {
      expect(p, p.nom).to.have.all.keys('id', 'nom', 'prix', 'stock');
      expect(p.prix, `prix de ${p.nom}`).to.be.greaterThan(0);
      expect(p.stock, `stock de ${p.nom}`).to.be.at.least(0);
    });
  });
});
```
@@ Tu te souviens du danger des fixtures qui vieillissent ? Voici le remède promis : un petit test de contrat.
@@[3-4] Pour chaque produit, on vérifie les noms des champs. Exactement ces quatre-là, ni plus, ni moins.
@@[5-6] Puis on vérifie que les valeurs ont du sens. Un prix est positif, un stock n'est jamais négatif. Le deuxième argument donne un nom à la vérification. En cas d'échec, tu liras « prix de Souris », au lieu d'un nombre perdu. Si le serveur renomme un champ, ce test le dit le jour même, et tu sais que tes fixtures sont à refaire.

=== code | Envoyer n'importe quoi, exprès
```js
it('un corps illisible donne 400', () => {
  cy.request({
    method: 'POST',
    url: '/api/connexion',
    headers: { 'content-type': 'application/json' },
    body: '{ceci n\'est pas du JSON',
    failOnStatusCode: false,
  }).then((reponse) => {
    expect(reponse.status).to.equal(400);
    expect(reponse.body)
      .to.deep.equal({ erreur: 'JSON invalide' });
  });
});
```
@@ Un testeur se demande toujours : et si on envoie n'importe quoi ?
@@[5-6] On annonce du JSON, et on envoie un texte cassé. Aucun écran ne permettrait de faire cela. C'est toute la force d'un test d'API.
@@[9-11] Le serveur doit répondre quatre cents : ta demande est mal formée. S'il répondait cinq cents, ce serait un défaut. Cela voudrait dire que le serveur a été surpris, et qu'il s'est arrêté au milieu de son travail. Un serveur solide n'est jamais surpris par une mauvaise demande.

=== schema | API d'abord, écran ensuite
```mermaid
sequenceDiagram
  participant T as Test
  participant S as Serveur
  participant P as Page
  T->>S: cy.request, créer la commande
  S-->>T: 201 et le numéro
  T->>P: cy.visit, ouvrir la commande
  P->>S: demander le détail
  S-->>P: détail
  T->>P: vérifier l'affichage
```
@@ Il existe un mélange très efficace, que je te conseille d'essayer : préparer par l'API, vérifier à l'écran.
@@ Tu veux tester la page de détail d'une commande. Au lieu de remplir un panier et de payer, tu crées la commande par un appel. Le serveur te donne son numéro.
@@ Ensuite, tu ouvres directement la bonne page, et tu vérifies ce qu'elle affiche. Le test est court, il touche le vrai serveur, et il échoue pour une seule raison possible. C'est souvent le meilleur rapport entre la vitesse et la confiance.

=== definition | Le test de composant
Test de composant
Test qui affiche un seul composant dans un vrai navigateur, avec des données choisies, sans démarrer toute l'application.
Un composant : un bouton, un champ, une carte produit, dans React, Vue ou Angular.
@@ Passons au deuxième sujet. Les sites modernes sont construits avec des composants : des petites pièces réutilisables. Un bouton, un compteur de quantité, une carte produit.
@@ Un test de composant affiche une seule de ces pièces, dans un vrai navigateur. Pas de serveur, pas de connexion, pas de menu. Tu choisis les données, tu observes le résultat. Notre boutique n'utilise pas ce genre d'outil, donc les exemples suivants sont des modèles à adapter. Ils n'ont pas été exécutés pour ce cours.

=== code | Afficher un composant, puis cliquer
```jsx
// src/components/Quantite.cy.jsx, avec React
import { Quantite } from './Quantite';

it('prévient le parent quand on ajoute un article', () => {
  cy.mount(
    <Quantite valeur={1} max={10} onChange={cy.spy().as('onChange')} />
  );
  cy.getByRole('button', { name: 'Augmenter' }).click();
  cy.get('@onChange').should('have.been.calledOnceWith', 2);
});

it('bloque le bouton au maximum', () => {
  cy.mount(<Quantite valeur={10} max={10} onChange={cy.spy()} />);
  cy.getByRole('button', { name: 'Augmenter' })
    .should('be.disabled');
});
```
@@ Voici à quoi cela ressemble, avec React, une bibliothèque très utilisée. Le composant règle une quantité, entre un et dix.
@@[5-7] La commande « mount » remplace « visit ». Au lieu d'ouvrir une page, elle pose le composant sur un écran vide.
@@[6] On lui donne un espion, une fausse fonction qui note ses appels.
@@[8-9] On clique sur « Augmenter ». L'espion doit avoir été appelé une seule fois, avec la valeur deux.
@@[12-16] Deuxième test : au maximum, le bouton est bloqué. Tu remarques ? Les recherches, les clics et les vérifications sont exactement les mêmes. Tout ce que tu as appris fonctionne ici aussi.

=== code | Régler le projet pour les composants
```js
// cypress.config.js
export default defineConfig({
  component: {
    devServer: { framework: 'react', bundler: 'vite' },
    specPattern: 'src/**/*.cy.jsx',
  },
});

// cypress/support/component.js
import { mount } from 'cypress/react';
Cypress.Commands.add('mount', mount);
```
@@ La mise en place demande peu de lignes.
@@[3-6] Dans la configuration, une partie « component » indique la bibliothèque et l'outil qui assemble le code. Ici, React et Vite. Les tests sont rangés à côté des composants : le développeur les voit, donc il les maintient.
@@[9-11] Et on déclare la commande « mount ». Lance ensuite « cypress open », et choisis « Component Testing ». L'assistant détecte souvent ton projet, et écrit ces fichiers pour toi. C'est la façon la plus sûre de commencer.

=== points | Les états d'un composant à tester
- Le cas normal, avec des données simples
- Les limites : minimum, maximum, juste au-dessus
- Le vide et l'erreur : liste vide, texte absent
- Le texte très long, qui casse la mise en page
- Le clavier : peut-on l'utiliser sans souris ?
@@ Quels états faut-il tester dans un composant ? Voici une liste qui marche presque toujours.
@@ D'abord le cas normal. Il sert aussi de documentation pour les développeurs.
@@ Ensuite les limites. Pour une quantité de un à dix, teste un, dix, et ce qui se passe quand on veut aller plus loin.
@@ Puis le vide et l'erreur. Ce sont les états que l'on oublie de dessiner.
@@ Un texte très long révèle les mises en page fragiles, surtout sur téléphone.
@@ Et enfin le clavier. Certains utilisateurs n'ont pas de souris, ou ne peuvent pas s'en servir.

=== comparaison | Composant ou parcours complet ?
## Composant
- Très rapide, très précis
- Tous les états, même rares
- Ne voit ni route ni serveur
- Idéal pour beaucoup de cas
## Bout en bout
- Plus lent, plus large
- Prouve que tout est relié
- Difficile pour les cas rares
- Quelques parcours vitaux
@@ Comment répartir le travail entre les deux ?
@@[g] Le composant est parfait pour les détails. Zéro article, un article, le maximum, un nom très long, une erreur. Dix cas en quelques secondes. Mais il ne sait pas si le serveur accepte vraiment la quantité.
@@[d] Le parcours complet répond à cette question. Il prouve que les pièces sont bien assemblées. Donc : les nombreux cas en bas, dans les composants et les API, et quelques parcours en haut. Tu retrouves la répartition du premier module.

=== quiz | Le bon niveau
Le prix « 1 234,50 € » doit être bien formaté dans dix cas différents. Où tester ?
A. Dix parcours d'achat complets
B. Un test unitaire ou de composant
C. Un test de charge
Réponse : B
@@ Question. Le format d'un prix doit être correct dans dix cas : zéro, les milliers, les centimes, et ainsi de suite. Où places-tu ces dix tests ? A, dans dix parcours d'achat complets. B, dans un test unitaire ou de composant. C, dans un test de charge.
@@ Pense au temps d'exécution, et à la précision de l'échec.
@@ Réponse B. C'est une règle d'affichage, isolée, avec beaucoup de cas. Dix parcours complets seraient très lents, et en cas d'échec, tu devrais chercher la cause parmi vingt étapes. Le test de charge mesure la résistance du serveur face à beaucoup d'utilisateurs. Ce n'est pas la question ici.

=== exercice | À toi : l'API et la session
- Sans connexion, /api/moi doit répondre 401
- Après POST /api/connexion, elle doit donner l'e-mail
- Écris les deux tests avec cy.request seulement
- Aucune page à ouvrir
@@ À toi. L'adresse « api slash moi » dit qui est connecté. Écris deux tests, sans ouvrir de page. Le premier vérifie le refus. Le second se connecte, puis relit. Rappelle-toi que la commande garde les cookies d'un appel à l'autre.
@@ Mets la vidéo en pause, puis reviens comparer.

=== code | Correction et résumé
```js
it('un inconnu reçoit 401', () => {
  cy.request({ url: '/api/moi', failOnStatusCode: false })
    .its('status').should('equal', 401);
});

it('un client connecté reçoit son adresse', () => {
  cy.request('POST', '/api/connexion', {
    email: 'testeur@example.com', mdp: 'Secret123',
  });
  cy.request('/api/moi').its('body')
    .should('deep.equal', { email: 'testeur@example.com' });
});
```
@@[1-4] Premier test : un inconnu est refusé. L'isolation garantit qu'on n'est pas connecté par hasard.
@@[6-12] Deuxième test : on se connecte, le cookie est gardé, et le second appel donne l'adresse. Deux tests, quelques millisecondes, et la sécurité de base est contrôlée.
@@ Retiens de ce module : « cy point request » pour parler au serveur, l'option de code pour les refus, et le composant pour les nombreux petits cas. Au prochain module, on devient enquêteur : lire un échec, trouver la cause, et guérir un test instable.

## Les extensions

### Un sommaire pour les textes longs

Dans le Playground, ajoutez un fichier vide nommé `toc.webt` au dossier d’une page qui contient des sous-titres. L’extension `_plugins/toc` en fait un sommaire. Ajoutez un sous-titre et un lien de plus apparaît.

### Un abonnement au blog

[L’extension RSS](https://hub.webette.org/fr/plugins/rss/) crée le fichier `feed.xml`. Vos lecteurs peuvent s’y abonner pour recevoir les nouveaux billets dans leur lecteur de flux.

### Votre propre extension

La fonction `shout` de l’exemple transforme « Bonjour » en « BONJOUR ». Écrivez-la en JavaScript dans `_plugins/shout/shout.js` pour l’utiliser dans vos modèles. [Le manuel explique où placer le fichier et comment activer l’extension](https://doc.webette.org/fr/reference/write-a-plugin/). Les extensions s’exécutent sur votre ordinateur. Choisissez des sources de confiance.

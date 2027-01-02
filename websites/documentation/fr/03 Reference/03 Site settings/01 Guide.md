# Réglages du site

**Réglages → Réglages du site** · Cliquez sur **Enregistrer** puis relancez **Test** pour actualiser l’aperçu.

## Titre et adresse

| Informations du site | `webette.settings.json` | Usage |
| --- | --- | --- |
| Titre | `site.title` | Nom du site. Pour une entrée, utilisez [`name.webt`](/fr/features/names-and-descriptions/) |
| Auteur | `site.author` | Signature utilisable dans le thème |
| Langue du site | `site.lang` | Langue du contenu, par exemple `fr` ou `fr-CA` |
| Adresse du site | `site.url` | [Adresse publique complète](/fr/features/sitemap-and-server-settings/#adresse-publique) · Facultative pour l’aperçu |

## Recherche et filtres

**Informations du site → Partager les données du site pour la recherche et les filtres** · `site.publicModel`

Cette option crée [`webette.json`](/fr/reference/model-and-history/#le-modele-public). Le thème utilise ce fichier pour [proposer une recherche](/fr/cookbook/search-articles/) ou des filtres, comme dans les cartouches Manuel et Portfolio.

**Tout le monde peut lire le fichier publié.** Il reprend les titres, résumés, adresses, tags, dates, noms des médias et passages choisis par le thème. Les brouillons et les contenus non listés en sont exclus.

- Pour vérifier son contenu, cliquez sur **Générer → Ouvrir le dossier** puis ouvrez `webette.json`.
- Pour le retirer, décochez l’option, enregistrez, générez et publiez à nouveau. En cas de transfert manuel, supprimez aussi le fichier chez l’hébergeur.

## Aperçu

| Option | Clé | Valeurs |
| --- | --- | --- |
| Port (0 = automatique) | `serve.port` | Laissez `0` pour un port libre ou indiquez un numéro de 1 à 65 535 |
| Voir les brouillons dans l’aperçu | `serve.includeDrafts` | Affecte **Test** uniquement. **Générer** exclut les brouillons |

## Mise en page

| Modèles | Clé | Layout par défaut |
| --- | --- | --- |
| Entrées | `templates.layout` | Page d’une entrée |
| Collections | `templates.index` | Accueil et index de collection |

Les [layouts personnalisés](/fr/reference/template-context/#choix-du-layout) restent prioritaires.

## Génération

| Option | Clé | Effet |
| --- | --- | --- |
| Générer les pages d’index | `build.generateIndex` | Crée l’accueil et les index de collection |
| Indenter le HTML | `build.prettyPrint` | Ajoute des retraits dans le code des pages |
| Masquer la liste des médias | `build.protectAssets` | Ajoute un `index.html` dans les dossiers des médias. Les fichiers restent accessibles par leur adresse |
| Créer le fichier .htaccess | `build.writeHtaccess` | Ajoute `_public/.htaccess` pour Apache |
| Créer un exemple pour Nginx | `build.writeNginxSample` | Écrit `.webette/build/nginx.conf` sur votre ordinateur |

Sans **Générer les pages d’index**, webette ne crée ni l’accueil ni les index de collection, même avec des blocs dans `index/`. [Pour publier](/fr/features/troubleshooting/#publication-refusee-sans-page-d-accueil), il faut un fichier `index.html` à la racine de `_public`.

[Fichiers pour Apache et Nginx](/fr/features/sitemap-and-server-settings/#fichiers-pour-le-serveur)

## Markdown

| Option | Clé | Effet |
| --- | --- | --- |
| Lire les .txt en Markdown | `markdown.treatTxtAsMarkdown` | Applique la [mise en forme Markdown](/fr/features/augmented-markdown/#ecrire-du-texte) aux fichiers `.txt` |
| Décaler les titres (−5 à 5) | `markdown.headingShift` | Avec `1`, `#` donne `<h2>` et `##` donne `<h3>` |

## Images

| Option | Clé | Effet |
| --- | --- | --- |
| Format des images | `images.format` | Format de conversion · `webp`, `png`, `jpeg` ou `avif` |
| Qualité (1–100) | `images.quality` | Une valeur élevée peut préserver plus de détails et alourdir les fichiers |
| Convertir les images par défaut | `images.reencodeDefault` | Convertit aussi la [version pleine taille](/fr/reference/media-settings/#images) |

## Où sont enregistrés mes choix ?

`webette.settings.json` contient uniquement les valeurs modifiées depuis la console. Il se trouve dans le dossier du site, à côté de [`webette.config.ts`](/fr/reference/site-configuration/).

Priorité décroissante — [ligne de commande](/fr/reference/command-line/) → `webette.settings.json` → `webette.config.ts` → valeurs par défaut.

Pour changer d’ordinateur, gardez `webette.settings.json`. Pour une cartouche, [transférez les réglages à partager](/fr/reference/cartridge-format/#reprendre-les-reglages-de-la-console) avant de créer le ZIP.

## Revenir en arrière

| Commande | Effet |
| --- | --- |
| **Annuler la modification** | Échange le fichier complet avec son unique sauvegarde `.webette/settings.previous.json` |
| **Par défaut** | Retire les choix de la rubrique ouverte uniquement |

Les deux commandes laissent `webette.config.ts` intact.

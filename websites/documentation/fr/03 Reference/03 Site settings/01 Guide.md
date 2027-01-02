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

**Partager les données du site pour la recherche et les filtres** · `site.publicModel`

Cette option crée [`webette.json`](/fr/reference/model-and-history/#le-modele-public). Le thème fournit la recherche et les filtres. Les cartouches Guide et Portfolio les utilisent déjà.

**Tout le monde peut lire le fichier publié.** Il reprend les titres, résumés, adresses, tags, dates, noms des médias et passages choisis par le thème. Les brouillons et les contenus non listés en sont exclus.

- Pour vérifier son contenu, cliquez sur **Générer → Ouvrir le dossier** puis ouvrez `webette.json`.
- Pour le retirer, décochez l’option, enregistrez, générez et publiez à nouveau. En cas de transfert manuel, supprimez aussi le fichier chez l’hébergeur.

## Aperçu

| Option | Clé | Valeurs |
| --- | --- | --- |
| Port | `serve.port` | `0` pour un port libre, ou 1 à 65 535 |
| Voir les brouillons dans l’aperçu | `serve.includeDrafts` | Affecte **Test** uniquement. **Générer** exclut les brouillons |

## Mise en page

| Rubrique | Options dans `webette.settings.json` |
| --- | --- |
| Modèles | `templates.layout`, `templates.index` · [Priorité des layouts](/fr/reference/template-context/#choix-du-layout) |
| Génération | `build.generateIndex`, `build.prettyPrint`, `build.protectAssets`, [`build.writeHtaccess`, `build.writeNginxSample`](/fr/features/sitemap-and-server-settings/#fichiers-pour-le-serveur) |
| Markdown | `markdown.treatTxtAsMarkdown`, `markdown.headingShift` (−5 à 5) |
| Images | `images.format`, `images.quality` (1 à 100), [`images.reencodeDefault`](/fr/reference/media-settings/#images) |

**Masquer la liste des médias** ajoute un `index.html` dans les dossiers des médias. Les fichiers restent accessibles par leur adresse directe.

## Où sont enregistrés mes choix ?

`webette.settings.json` contient uniquement les valeurs modifiées depuis la console. Il se trouve dans le dossier du site, à côté de [`webette.config.ts`](/fr/reference/site-configuration/).

Priorité décroissante — [ligne de commande](/fr/reference/command-line/) → `webette.settings.json` → `webette.config.ts` → valeurs par défaut.

Pour changer d’ordinateur, gardez `webette.settings.json`. Pour une [cartouche](/fr/reference/cartridge-format/), reportez les valeurs à partager dans la configuration et retirez ce fichier de la copie.

## Revenir en arrière

| Commande | Effet |
| --- | --- |
| **Annuler la modification** | Échange le fichier complet avec son unique sauvegarde `.webette/settings.previous.json` |
| **Par défaut** | Retire les choix de la rubrique ouverte uniquement |

Les deux commandes laissent `webette.config.ts` intact.

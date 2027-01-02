# Fichiers .webt

| Fichier | Emplacement | Contenu |
| --- | --- | --- |
| [`name.webt`](#name-webt) | Entrée ou collection | Titre |
| [`description.webt`](#description-webt) | Entrée ou collection | Résumé |
| [`tag.webt`](#tag-webt) | Entrée | Un tag par ligne |
| [`draft.webt`](#draft-webt) | Entrée ou index | Vide |
| [`unlisted.webt`](#unlisted-webt) | Entrée ou collection | Vide |
| [`ignore.webt`](#ignore-webt) | Entrée ou index | Un nom de bloc par ligne |
| [`navigation.webt`](/fr/reference/navigation-plans/) | Entrée ou index | Plan de navigation |
| [`reference.webt`](/fr/features/reuse-a-block/) | Entrée ou index | Cible d’un bloc à réutiliser |

## name.webt

Titre en texte brut. Alimente `displayName` et conserve l’adresse de la page. [Nom et titre affiché](/fr/features/names-and-descriptions/)

## description.webt

Résumé en texte brut. Le thème peut utiliser `description` dans une liste, sur la page ou dans les métadonnées.

## tag.webt

Le nom est au singulier. `tags.webt` est ignoré. webette retire les espaces aux extrémités de chaque ligne, les lignes vides et les doublons. `#` fait partie du tag si vous l’ajoutez. [Tags et dates](/fr/features/tags-and-dates/)

## draft.webt

La présence du fichier signale un brouillon. Placez-le dans chaque entrée concernée. Dans le dossier de la collection, il reste sans effet sur les entrées. [Aperçu des brouillons](/fr/reference/site-settings/#apercu)

## unlisted.webt

Retire le contenu des listes automatiques, des pages de tags, du sitemap et du modèle public. Les pages des entrées restent accessibles par leur adresse. Les liens écrits en Markdown restent en place.

Dans une collection, l’effet s’étend aux sous-collections et à leurs entrées. L’index affiche le [layout `accessForbidden`](/fr/reference/template-context/#pages-d-erreur).

## ignore.webt

Nom complet du fichier ou du dossier, numéro et extension compris. Les lignes vides et celles qui commencent par `#` sont ignorées. `*` est un caractère ordinaire.

```text
02 Le salon jaune.webp
03 Autre image.jpg
```

Un bloc écarté de l’affichage peut encore être copié ou référencé. [Visibilité des fichiers](/fr/features/draft-ignore-and-unlisted/)

## navigation.webt et reference.webt

Ces deux fichiers forment des blocs. Vous pouvez les numéroter, par exemple `01 navigation.webt` et `03 reference.webt`.

## Fichiers lus par un plugin

`created.webt` et `updated.webt` fixent les dates si le [plugin de dates](/fr/features/tags-and-dates/#fixer-une-date) est actif. Les autres plugins documentent leurs propres fichiers dans leur `README.md`.

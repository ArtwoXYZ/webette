# Markdown

`.md` · `.markdown` · `.mdown` · [`.txt` par défaut](/fr/reference/site-settings/#markdown)

## Lier deux pages

| Destination | Markdown |
| --- | --- |
| Collection | `[Infos](collection: Infos)` |
| Entrée d’une collection | `[Horaires](collection: Infos, entry: Horaires)` |
| Entrée de la collection courante | `[Horaires](entry: Horaires)` |
| Entrée hors collection | `[Contact](collection: root, entry: Contact)` |
| Média de l’entrée courante | `[Plan](block: 02 Plan.png)` |
| Média d’une autre entrée | `[Plan](entry: Horaires, block: 02 Plan.png)` |

- `collection:` ou `coll:` · [nom du dossier](/fr/reference/names-and-addresses/#quel-nom-ecrire-dans-un-lien), `/` entre les sous-collections.
- `entry:` · nom du dossier, même si `name.webt` change le titre. Le numéro est facultatif.
- `block:` · nom d’un fichier qui a une adresse publique, comme une image. Le nom complet avec numéro et extension a priorité.

Pour faire un lien vers un texte, indiquez l’entrée ou [un intertitre](#viser-un-intertitre). Pour afficher le même texte sur deux pages, utilisez [`reference.webt`](/fr/features/reuse-a-block/#comme-bloc-independant).

### Viser un intertitre

`## Accès en bus` → `#acces-en-bus`. Doublons sur la même page, tous blocs confondus → `-2`, `-3`…

| Ancre | Markdown |
| --- | --- |
| Même page | `[Bus](#acces-en-bus)` |
| Autre entrée | `[Bus](collection: Infos, entry: Horaires#Accès en bus)` |
| Deuxième occurrence | `[Bus](entry: Horaires#acces-en-bus-2)` |

### Adresses et e-mails

| Destination | Markdown |
| --- | --- |
| Adresse web | `[webette](https://webette.org/fr/)` |
| Lien automatique | `https://webette.org` |
| Chemin depuis l’accueil | `[Contact](/contact/)` |
| E-mail | `[Écrire](mailto:bonjour@example.org)` |
| Lien avec infobulle | `[Plan](/plan/ "Plan du parc")` |

### Options des liens

```md
[Télécharger](block: 02 Plan.png, download: true)
[webette](url: https://webette.org/fr/, target: _self)
```

| Option | Valeur |
| --- | --- |
| `url:` ou `href:` | Adresse classique suivie d’options |
| `download:` | `true` ou nom du fichier téléchargé |
| `target:` | `_self` pour l’onglet courant, `_blank` pour un nouvel onglet |
| Attributs HTML | `title`, `class`, `id`, `rel`, `hreflang`, `referrerpolicy`, `aria-*`, `role`, `tabindex`, `data-*` |

### Lien introuvable

Si le [journal](/fr/reference/logging/) signale un lien introuvable, vérifiez les noms des dossiers et du fichier. La destination doit exister dans le site généré. Un lien vers un brouillon peut donc fonctionner pendant **Test** et échouer après **Générer**.

## Images

| Source | Markdown |
| --- | --- |
| Bloc de l’entrée | `![Plan du parc](block: 02 Plan.png)` |
| Autre entrée | `![Plan du parc](entry: Horaires, block: 02 Plan.png)` |
| Image externe | `![Plan du parc](https://example.org/plan.png)` |

[Texte de remplacement, légende et dimensions](/fr/features/images/) · [Réutiliser un bloc](/fr/features/reuse-a-block/)

## Écrire du texte

| Rendu | Markdown |
| --- | --- |
| **Gras** | `**Gras**` |
| *Italique* | `*Italique*` |
| ***Gras et italique*** | `***Gras et italique***` |
| ~~Texte barré~~ | `~~Texte barré~~` |
| `code` | `` `code` `` |
| Astérisque * | `\*` |

### Titres et paragraphes

| Élément | Markdown |
| --- | --- |
| Titre, intertitre | `# Titre`, `## Intertitre`… jusqu’à `######` |
| Paragraphe | Une ligne vide entre deux paragraphes |
| Saut de ligne | Deux espaces ou `\` en fin de ligne |
| Citation | `> Texte cité` |
| Séparateur | `---` après une ligne vide |
| Bloc de code | ```` ``` ```` ou `~~~` sur une ligne avant et après le code |

## Listes et cases à cocher

| Type | Markdown |
| --- | --- |
| Puce | `- Élément` |
| Numéro | `1. Élément` |
| Sous-liste | Puce alignée sous le texte du parent |
| Tâche à faire | `- [ ] Relire` |
| Tâche terminée | `- [x] Relire` |

## Tableaux

```md
| Jour   | Ouverture | Fermeture |
| :----- | :-------: | --------: |
| Samedi | 9 h       | 18 h      |
```

`:---` à gauche · `:---:` au centre · `---:` à droite · `\|` pour afficher `|`

## Notes de bas de page

```md
Entrée libre le dimanche.[^1]

[^1]: Sauf les jours fériés.
```

Appel et définition dans le même bloc. Renvoi en fin de bloc.

## Rendu dans webette

| Réglage | Par défaut |
| --- | --- |
| `markdown.treatTxtAsMarkdown` | `true` · `.txt` lu en Markdown |
| `markdown.headingShift` | `0` · niveaux de titre conservés |
| `markdown.externalLinks` | Liens externes dans un nouvel onglet |

Le HTML saisi dans le texte est conservé. Les éléments générés par webette portent la classe [`webt-md`](/fr/themes/theme-assets/#cibler-le-markdown).

[Options Markdown](/fr/reference/site-configuration/#markdown-et-medias)

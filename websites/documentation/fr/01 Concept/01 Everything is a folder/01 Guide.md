# Le rôle de chaque dossier

Ouvrez votre site dans l’explorateur de fichiers. Le dossier qui contient `webette.config.ts` est le **dossier du site**. Il réunit vos textes, vos images et les modèles qui les mettent en page.

```text
Mon journal/
├── webette.config.ts
├── _templates/
├── index/
│   └── 01 Bienvenue.md
├── À propos/
│   └── 01 Présentation.txt
└── Lettres/
    ├── 01 Au petit jour/
    │   ├── 01 Récit.md
    │   └── 02 La jetée.jpg
    └── 02 Sur l’eau/
        └── 01 Lettre.md
```

## Repérez les pages

**À propos** contient un texte. Ce dossier devient une page à l’adresse `/a-propos/`. Dans webette, on appelle ce type de dossier une **entrée**.

**Lettres** regroupe deux entrées. C’est une **collection**. Sa page d’index, à l’adresse `/lettres/`, peut présenter *Au petit jour* et *Sur l’eau*.

**Au petit jour** contient deux **blocs**, le récit et la photo. Ils se suivent sur la même page, à l’adresse `/lettres/au-petit-jour/`. Le numéro en début de nom indique l’ordre. Il disparaît du titre et de l’adresse.

## Ajoutez une page

À côté de `02 Sur l’eau`, créez un dossier `03 Le retour` et enregistrez-y un fichier `01 Texte.txt`. Cliquez sur **Test**, puis sur **Site web**. La nouvelle page a pour adresse `/lettres/le-retour/`. Déplacez son dossier à côté de `Lettres` et son adresse devient `/le-retour/`.

## Quand un dossier change de rôle

Une collection peut en contenir d’autres. Si vous déposez un fichier de contenu directement dans la collection, webette la traite comme une entrée. Ses sous-dossiers deviennent des groupes de blocs sur la même page. Pour présenter une collection tout en gardant ses pages distinctes, écrivez votre introduction dans un sous-dossier nommé `index`.

À la racine du site, les fichiers de contenu ne créent aucune page. Mettez votre texte d’accueil dans `index`. Les noms qui commencent par `.` ou `_` sont réservés à webette et aux modèles.

Consultez [Noms et adresses](/fr/reference/names-and-addresses/) pour connaître les règles de classement.

# Sites et dépôts Git

**Dossier → Ouvrir depuis Git…** · [Installer Git](https://git-scm.com/install/) puis relancer webette.

## Ouvrir une copie locale

Choisissez **Dépôt local…**, puis le dossier du dépôt. webette conserve la branche et les fichiers actuels. S’il trouve plusieurs sites, choisissez celui à ouvrir.

## Cloner un dépôt

| Champ | Valeur |
| --- | --- |
| Adresse | Adresse de clonage HTTPS ou SSH, sans mot de passe ni jeton |
| Branche | Vide pour la branche par défaut, sinon nom exact de la branche |
| Nouveau dossier | Nom disponible dans le dossier parent |
| Choisir l’emplacement… | Dossier parent de la copie |

Les dépôts privés utilisent les accès configurés dans Git. Pour SSH, vérifiez l’identité de l’hôte et chargez votre clé dans l’agent SSH si nécessaire.

> [!WARNING]
> Avant de lancer **Test** ou **Générer**, vérifiez la configuration et les plugins du dépôt. Leur code s’exécute sur votre ordinateur.

## Plusieurs sites dans un dépôt

**Stop → Dossier → Dépôt Git → Changer de site**

Le dépôt de webette contient les trois sites du projet sur la branche `main`.

```text
https://tangled.org/artwo.xyz/webette
```

| Site | Dossier |
| --- | --- |
| Manuel | `websites/documentation` |
| webette.org | `websites/webette.org` |
| Catalogue | `websites/hub.webette.org` |

## Récupérer les changements

1. **Stop → Dossier → Dépôt Git → Voir les changements**.
2. Vérifiez la branche et les fichiers. La mise à jour concerne **tout le dépôt**.
3. Cliquez sur **Mettre à jour le dossier** pour appliquer les changements ou sur **Annuler** pour conserver vos fichiers.

La console récupère les révisions qui suivent directement la vôtre. Utilisez votre outil Git pour enregistrer et envoyer vos changements (`commit`, `push`). La [mise en ligne](/fr/cookbook/publishing/) est une opération distincte.

## Dépannage

| Problème | Vérification |
| --- | --- |
| Aucun site détecté | Branche et présence de `webette.config.ts` dans les fichiers suivis par Git. **Utiliser ce dossier** ouvre le dossier tel quel |
| Modifications locales | Enregistrez-les dans une révision avec Git avant la mise à jour |
| Historiques divergents | Récupérez et fusionnez les révisions avec votre outil Git, puis envoyez le résultat |

### Fichiers ignorés

**`.gitignore`**

```text
_public/
.webette/
```

Ces lignes concernent les fichiers non suivis. Vous pouvez partager `webette.settings.json` entre vos ordinateurs. Pour conserver les dates automatiques, copiez aussi [le modèle local](/fr/reference/model-and-history/) en privé avant la première génération sur le nouvel ordinateur.

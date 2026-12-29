# Tester et générer

Utilisez **Test** pendant que vous écrivez. Quand vos pages sont prêtes, **Générer** en fait une version à publier. Les deux boutons travaillent à partir du même dossier.

## Relisez votre site dans le navigateur

1. Ouvrez le dossier du site. Cliquez sur **Test**, puis sur **Site web**.
2. Modifiez une phrase et enregistrez le fichier. webette prépare la nouvelle page. Dès qu’elle est prête, le navigateur l’affiche.
3. Pendant le test, le bouton **Dossier** ouvre les fichiers d’origine. Cliquez sur **Stop** pour fermer l’aperçu.

Dans le terminal, la commande correspondante s’appelle `serve`. Par défaut, l’aperçu inclut les brouillons. Il reste sur votre ordinateur tant que vous ne choisissez pas de le partager. Un petit script actualise la page à chaque modification réussie. Si la page ne change pas, ouvrez **Réglages → Journal**, corrigez le fichier indiqué et enregistrez de nouveau.

## Préparez la version publique

Arrêtez l’aperçu et cliquez sur **Générer**. Le dossier de sortie, en général `_public`, contient les pages HTML, les styles et les médias. Par défaut, cette version exclut les brouillons et le script d’actualisation. Vous pouvez ouvrir le dossier depuis l’écran de confirmation.

L’aperçu et la version publique utilisent le même dossier. Après un test, générez à nouveau le site avant de le copier chez un hébergeur. Vous éviterez ainsi de publier vos brouillons par mégarde.

## Gardez les originaux à part

webette remplace `_public` à la prochaine génération réussie. Un document enregistré directement dans ce dossier risque de disparaître. Rangez vos images à côté des textes et vos styles dans le dossier des ressources du modèle.

**Publier** prépare une copie pour vos lecteurs ou l’envoie sur un serveur déjà configuré. Le guide [Mettre le site en ligne](/fr/cookbook/publish-a-folder/) détaille les deux possibilités.

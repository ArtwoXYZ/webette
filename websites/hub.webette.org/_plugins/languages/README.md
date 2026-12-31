# Languages

**Name**: Languages
**Version**: 1.0.0
**Author**: webette
**License**: Apache-2.0

A French page lives under `fr/` at the same path as its English counterpart.
Use `name.webt` for the label in the local language. This keeps both links
stable when the wording changes. Add both files when you add a page.

`{{say "Home" "Accueil"}}` selects a label. `{{address "fr"}}` finds the
corresponding page in French. `{{#if (home)}}` matches either home page.
`{{#each (sections)}}` lists the top-level collections in the current language.
`{{sectionId this}}` gives the same section name in both languages.
`{{demoLabel slug}}` gives the local link text for a playable demo or gallery.
It returns nothing for a starter with only a picture.
There is no browser script or saved language preference.

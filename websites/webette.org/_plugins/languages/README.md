# Languages

**Name**: Languages
**Version**: 1.0.0
**Author**: webette
**License**: Apache-2.0

English pages live at the top of the site. Their French counterparts are in
the `fr` collection. Both are real pages, with their own text and address.

Add the two addresses to `pairs` when a new page has a translation.
`{{say "Home" "Accueil"}}` chooses short labels in shared templates.
`{{address "fr"}}` gives the address of the matching page, if there is one.

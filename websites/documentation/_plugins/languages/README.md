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
`{{errorPage}}` marks the two shared error layouts.
The switch works without JavaScript and stores no language preference.
`{{topicTerms this}}` supplies the title, summary and inline identifiers
for the optional filter. It can find an article by filename even when
the filename is not part of the title.

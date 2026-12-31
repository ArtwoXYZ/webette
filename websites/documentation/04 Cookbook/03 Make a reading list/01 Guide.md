# Make a reading list

Give readers three ways into [My site](/concept/start/#open-the-sample-cartridge). Link to the [entry](/reference/glossary/#entry), its list of supplies and the entire collection. You can add other recommendations as you write.

## Choose your links

Create a `Reading list` folder next to `My collection`. Save these three lines as `01 Links.md` in that folder.

```md
- [Read the first entry](collection: My collection, entry: My entry)
- [Gather your supplies](collection: My collection, entry: My entry#Supplies)
- [Browse all entries](collection: My collection)
```

Readers see the words inside the square brackets. Inside the parentheses, give the folder names for `collection` and `entry` without their numbers.

After `#`, copy the [heading of the passage](/features/augmented-markdown/#link-to-a-heading).

## Invite readers from the home page

The cartridge menu already includes **Reading list**. To suggest a starting point in the welcome text, add this paragraph to `index/01 Welcome.md`.

```md
New here? [Start with these entries](collection: root, entry: Reading list).
```

Here `root` means the `Reading list` folder is at the top level of the site.

## Check the links

In **Test → Website**, follow the link you just added. The address ends in `/reading-list/`. Try the three links, using the browser’s Back button to return to the list each time.

The second link should end in `/my-collection/my-entry/#supplies`.

If the page is too short to scroll, check the address. To see the jump, add a few paragraphs above “Supplies” in `01 Text.md`.

For a list that grows with each new entry, [introduce the collection on its index](/features/navigation-and-indexes/#introduce-a-collection).

# webette documentation

Your folders already know what your website wants to be.

The [manual](../websites/documentation) builds with webette. Each lesson has a folder and a Markdown file. To read it with working navigation, run this command from the repository root and follow the address printed in the terminal.

```sh
bun run packages/engine/src/cli.ts serve websites/documentation --port 0
```

## For site authors

### Concept

- [Everything is a folder](../websites/documentation/01%20Concept/01%20Everything%20is%20a%20folder/01%20Guide.md)
- [The webette model](../websites/documentation/01%20Concept/02%20The%20webette%20model/01%20Guide.md)
- [Build and Test](../websites/documentation/01%20Concept/03%20Build%20and%20Test/01%20Guide.md)
- [Learn more](../websites/documentation/01%20Concept/04%20Learn%20more/01%20Guide.md)

### Features

- [Augmented Markdown](../websites/documentation/02%20Features/01%20Augmented%20Markdown/01%20Guide.md)
- [Images](../websites/documentation/02%20Features/02%20Images/01%20Guide.md)
- [Audio and video](../websites/documentation/02%20Features/03%20Audio%20and%20video/01%20Guide.md)
- [Navigation and indexes](../websites/documentation/02%20Features/04%20Navigation%20and%20indexes/01%20Guide.md)
- [Draft ignore and unlisted](../websites/documentation/02%20Features/05%20Draft%20ignore%20and%20unlisted/01%20Guide.md)
- [Names and descriptions](../websites/documentation/02%20Features/06%20Names%20and%20descriptions/01%20Guide.md)
- [Collection assets](../websites/documentation/02%20Features/07%20Collection%20assets/01%20Guide.md)
- [Reuse a block](../websites/documentation/02%20Features/08%20Reuse%20a%20block/01%20Guide.md)
- [Templates and layouts](../websites/documentation/02%20Features/09%20Templates%20and%20layouts/01%20Guide.md)
- [Plugins](../websites/documentation/02%20Features/10%20Plugins/01%20Guide.md)
- [Tags and dates](../websites/documentation/02%20Features/11%20Tags%20and%20dates/01%20Guide.md)
- [Sitemap and server settings](../websites/documentation/02%20Features/12%20Sitemap%20and%20server%20settings/01%20Guide.md)

### Reference

- [Command line](../websites/documentation/03%20Reference/01%20Command%20line/01%20Guide.md)
- [Names and addresses](../websites/documentation/03%20Reference/02%20Names%20and%20addresses/01%20Guide.md)
- [Site settings](../websites/documentation/03%20Reference/03%20Site%20settings/01%20Guide.md)
- [Site configuration](../websites/documentation/03%20Reference/04%20Site%20configuration/01%20Guide.md)
- [Tool configuration](../websites/documentation/03%20Reference/05%20Tool%20configuration/01%20Guide.md)
- [Template context](../websites/documentation/03%20Reference/06%20Template%20context/01%20Guide.md)
- [Template helpers](../websites/documentation/03%20Reference/07%20Template%20helpers/01%20Guide.md)
- [Navigation plans](../websites/documentation/03%20Reference/08%20Navigation%20plans/01%20Guide.md)
- [Media settings](../websites/documentation/03%20Reference/09%20Media%20settings/01%20Guide.md)
- [Write a plugin](../websites/documentation/03%20Reference/10%20Write%20a%20plugin/01%20Guide.md)
- [Model and history](../websites/documentation/03%20Reference/11%20Model%20and%20history/01%20Guide.md)
- [Logging](../websites/documentation/03%20Reference/12%20Logging/01%20Guide.md)

### Cookbook

- [Write a first post](../websites/documentation/04%20Cookbook/01%20Write%20a%20first%20post/01%20Guide.md)
- [Change the home page](../websites/documentation/04%20Cookbook/02%20Change%20the%20home%20page/01%20Guide.md)
- [Make a reading list](../websites/documentation/04%20Cookbook/03%20Make%20a%20reading%20list/01%20Guide.md)
- [Offer an RSS feed](../websites/documentation/04%20Cookbook/04%20Offer%20an%20RSS%20feed/01%20Guide.md)
- [Publish a folder](../websites/documentation/04%20Cookbook/05%20Publish%20a%20folder/01%20Guide.md)

## For contributors

- [Vision and development principles](project-vision.md), [glossary](glossary.md) and [decisions](decisions.md)
- [Repository map](codemap.md), [build pipeline and hooks](build-pipeline-and-hooks.md) and [Markdown internals](architecture-markdown.md)
- [Local control API](local-api.md) and [what webette opens and writes](privacy.md)
- [Publishing a copy and preparing an SFTP server](hosting.md)
- [Starter distribution](starters.md), [console artwork](console-art.md) and [visual language](visual-language.md)
- [Contributing](../CONTRIBUTING.md), [commit scopes](commit-scopes.md) and [releases](versioning.md)

The manual describes the current product. Keep engineering notes and decisions here. Run `bun test scripts/documentation.test.ts` to exercise the examples and `bun run check:sites` to build the manual and verify its links.

export default {
  site: {
    title: 'webette',
    description: 'Ce sont vos dossiers qui organisent votre site web.',
    lang: 'fr',
    author: 'Artwo',
    social: {
      injectHead: true,
      image: '/assets/social.png',
      titleTemplate: '{{pageTitle}} | {{siteTitle}}',
      descriptionTemplate: '{{pageDescription}}',
      defaultDescription: 'Ce sont vos dossiers qui organisent votre site web.',
      excerptFromFirstTextBlock: true,
      excerptMaxWords: 30,
      excerptSuffix: '…',
    },
    icons: {
      source: '_templates/assets/icon.jpg',
      themeColor: '#1f1f1f',
      colorScheme: 'light dark',
    },
  },

  sorting: {
    type: 'name',
    order: 'asc',
  },

  templates: {
    root: '_templates',
    assets: {
      dir: 'assets',
      publicBase: '/assets',
    },
    default: {
      wrapper: 'wrapper/wrapper.hbs',
      layout: 'layout/entry.hbs',
      index: 'layout/index.hbs',
      notFound: 'layout/not-found.hbs',
      accessForbidden: 'layout/access-forbidden.hbs',
    },
    custom: {
      index: {
        root: 'layout/welcome.hbs',
      },
      entry: {
        'playground/changer-un-mot': 'layout/practice.hbs',
        'playground/mettre-en-gras': 'layout/practice.hbs',
        'playground/ajouter-un-lien': 'layout/practice.hbs',
        // Ajoutez deux barres obliques devant la ligne suivante pour retrouver le modèle habituel.
        'playground/changer-de-mise-en-page': 'layout/playground-custom-entry.hbs',
      },
    },
  },

  tags: {
    enabled: true,
  },

  plugins: {
    dir: '_plugins',
  },
  pluginConfig: {
    toc: {
      forAllEntries: false,
    },
  },

  markdown: {
    treatTxtAsMarkdown: false, // Afficher les fichiers .txt en texte brut.
    headingShift: 0, // Avec 1, par exemple, les titres h1 deviennent des h2.
  },

  images: {
    requiresImageEngine: true,
    sizes: {
      small: 480,
      medium: 960,
      large: 1440,
    },
    format: 'webp',
    quality: 80,
    fit: 'cover',
    outputDir: 'assets/images',
    reencodeDefault: false,
    defaultVariant: 'medium',
  },

  audio: {
    // Les fichiers audio sont copiés dans ce dossier.
    outputDir: 'assets/audio',
  },

  video: {
    // Les vidéos sont copiées dans ce dossier.
    outputDir: 'assets/video',
  },
}

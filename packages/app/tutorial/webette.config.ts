export default {
  site: {
    title: 'webette',
    description: 'Your folders already know what your website wants to be.',
    lang: 'en',
    author: 'Artwo',
    social: {
      injectHead: true,
      image: '/assets/social.png',
      titleTemplate: '{{pageTitle}} | {{siteTitle}}',
      descriptionTemplate: '{{pageDescription}}',
      defaultDescription: 'Your folders already know what your website wants to be.',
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
        // Playground: fill this in to enable the custom layout for that one entry.
        'playground/custom-layout-for-an-entry': 'layout/playground-custom-entry.hbs',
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
    treatTxtAsMarkdown: false, // keep .txt blocks as plain text in this showcase
    headingShift: 0, // shift Markdown headings (e.g., 1 => h1->h2)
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
    // Currently copy-only; set outputDir to control public path under the build dir.
    outputDir: 'assets/audio',
  },

  video: {
    // Copy-only by default; set outputDir to control public path under the build dir.
    outputDir: 'assets/video',
  },
}

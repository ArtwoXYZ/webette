// webette.org, the home of webette. This site is itself a webette folder:
// the copy lives in `index/`, the look in `_templates/`.
export default {
  site: {
    title: 'webette',
    lang: 'en',
    author: 'Artwo',
    url: 'https://webette.org',
    description: 'Your folders already know what your website wants to be.',
    social: {
      injectHead: true,
      titleTemplate: '{{siteTitle}}',
      defaultDescription:
        'webette turns a folder on your computer into a website. Folders become pages, files become their content.',
    },
    icons: {
      source: '_templates/assets/images/bebette-pixel-1024.png',
      themeColor: '#1f1f1f',
      colorScheme: 'dark',
    },
  },

  templates: {
    root: '_templates',
    assets: {
      dir: 'assets',
      publicBase: '/assets',
    },
    default: {
      wrapper: 'wrapper/wrapper.hbs',
      layout: 'layout/page.hbs',
      index: 'layout/home.hbs',
      notFound: 'layout/not-found.hbs',
      accessForbidden: 'layout/not-found.hbs',
    },
    custom: {
      index: {
        root: 'layout/home.hbs',
      },
    },
  },

  markdown: {
    treatTxtAsMarkdown: false,
  },
}

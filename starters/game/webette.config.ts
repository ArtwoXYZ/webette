export default {
  "site": {
    "title": "La Ligne de nuit",
    "lang": "fr"
  },
  "templates": {
    "root": "_templates",
    "assets": {
      "dir": "assets",
      "publicBase": "/assets"
    },
    "default": {
      "wrapper": "wrapper/wrapper.hbs",
      "layout": "layout/post.hbs",
      "index": "layout/index.hbs",
      "notFound": "layout/not-found.hbs",
      "accessForbidden": "layout/access-forbidden.hbs"
    }
  },
  "images": {
    "requiresImageEngine": true,
    "quality": 87,
    "sizes": {
      "small": 360,
      "medium": 880,
      "large": 1280
    }
  },
  "plugins": [
    "_plugins/visual-novel/visual-novel.js"
  ],
  "tags": {
    "generatePages": false
  }
};

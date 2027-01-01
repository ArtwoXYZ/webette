export default {
  "site": {
    "title": "Mica",
    "lang": "fr",
    "publicModel": true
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
    "_plugins/entry-dates/entry-dates.js",
    "_plugins/image-color/image-color.js",
    "_plugins/media-covers/media-covers.js",
    "_plugins/site-logo/site-logo.js"
  ],
  "tags": {
    "generatePages": false
  }
};

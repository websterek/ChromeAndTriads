// The standalone edition must not need a web server to load the radio.
export default {
  build: {
    assetsInlineLimit: file => /\.(mp3|woff2)$/.test(file) ? true : undefined,
  },
}

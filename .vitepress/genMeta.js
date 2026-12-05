// Gives each post its own link preview. VitePress writes one site-wide og:image
// into every page, so after the build we rewrite the head of each post that sets
// `image` in its frontmatter.
const fs = require('fs')
const path = require('path')
const { load } = require('./posts.data')
const url = 'https://blog.leafphp.dev'

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

load(true).forEach((post) => {
  const { image, description, title } = post.data
  if (!image) return

  const file = path.resolve(__dirname, `dist${post.href}`)
  if (!fs.existsSync(file)) return

  const img = esc(image.startsWith('http') ? image : `${url}${image}`)
  const link = `${url}${post.href.replace(/\.html$/, '')}`
  const tags = [
    `<meta property="og:type" content="article">`,
    `<meta property="og:url" content="${link}">`,
    `<meta property="og:image" content="${img}">`,
    `<meta name="twitter:image" content="${img}">`,
    title && `<meta name="twitter:title" content="${esc(title)}">`,
    title && `<meta property="og:title" content="${esc(title)}">`,
    description && `<meta property="og:description" content="${esc(description)}">`,
    description && `<meta name="twitter:description" content="${esc(description)}">`
  ].filter(Boolean)

  const html = fs
    .readFileSync(file, 'utf-8')
    .replace(/\s*<meta (?:name|property)="(?:og:type|og:image|og:title|twitter:title)"[^>]*>/g, '')
    .replace('</head>', `  ${tags.join('\n    ')}\n  </head>`)

  fs.writeFileSync(file, html)
})

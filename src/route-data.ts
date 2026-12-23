import { defineRouteMiddleware } from '@astrojs/starlight/route-data'

// Starlight 已经写了标题、描述、canonical 和大部分 Open Graph 标签，这里补分享图和结构化数据。
export const onRequest = defineRouteMiddleware((context) => {
  const { head, entry, siteTitle, lang } = context.locals.starlightRoute
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/')
  const image = new URL(`${base}favicon.png`, context.site).href
  const url = new URL(context.url.pathname, context.site).href
  const home = entry.data.template === 'splash'
  const description = head.find((tag) => tag.attrs?.name === 'description')?.attrs?.content

  for (const tag of head) {
    if (tag.attrs?.property === 'og:type' && home) tag.attrs.content = 'website'
    // 分享图是方形 logo，用小卡片。
    if (tag.attrs?.name === 'twitter:card') tag.attrs.content = 'summary'
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    ...(home ? { '@type': 'WebSite', name: siteTitle } : { '@type': 'TechArticle', headline: entry.data.title, isPartOf: { '@type': 'WebSite', name: siteTitle } }),
    description,
    inLanguage: lang,
    image,
    url,
  }

  head.push(
    { tag: 'meta', attrs: { property: 'og:image', content: image } },
    { tag: 'meta', attrs: { property: 'og:image:alt', content: siteTitle } },
    { tag: 'script', attrs: { type: 'application/ld+json' }, content: JSON.stringify(jsonLd).replaceAll('<', '\\u003c') },
  )
})

import { cpSync, readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const locales = [
  { lang: 'en', dir: 'ltr', base: '' },
  { lang: 'he', dir: 'rtl', base: '/hebrew' },
]
const pages = ['home', 'product', 'pricing']
const images = { before: 'demo-before', after: 'demo-after', audit: 'audit' }
const plans = [
  { name: 'Free', price: '$0', period: 'forever' },
  { name: 'Pro', price: '$30', period: 'monthly' },
  { name: 'Enterprise' },
]

function header({ dir, urls, copy, page }) {
  const links = pages.map(key =>
    `<a href="${urls[key]}"${page === key ? ' aria-current="page"' : ''}>${copy[key + 'Link']}</a>`
  )
  const demo = page === 'home' && copy.home.demo
  const showProduct = page === 'pricing'
  return `<header class="site-header">
    <div class="header-inner" dir="ltr">
      <a class="brand" href="${urls.home}" aria-label="Lawgato – ${copy.homeLink}">
        <img src="/assets/lawgato-alias-lockup-ink.svg" alt="" width="131" height="36">
      </a>
      <nav dir="${dir}" aria-label="${copy.navigation}">${links.join('')}</nav>
      <a class="button header-button" dir="${dir}" href="${demo ? '#product' : showProduct ? urls.product : urls.pricing}">${demo || (showProduct ? copy.how : copy.plansLink)}</a>
    </div>
  </header>`
}

function homeTitle(t, lang) {
  const model = `<span class="model-line">${t.use} <span class="model-phrase">${t.prefix}<bdi class="model-name" data-suffix="${t.punctuation}" dir="ltr" aria-hidden="true">ChatGPT${t.punctuation}</bdi><span class="sr-only">${t.models}</span></span></span>`
  const headline = `<span class="hero-title-line">${t.headline}</span>`
  const lines = lang === 'en' ? [headline, model] : [model, headline]
  return `<p class="audience">${t.audience}</p>
    <h1 id="hero-title">${lines.join('<br>')}</h1>`
}

function features({ page, copy, urls }) {
  const home = page === 'home'
  const rows = Object.entries(images).map(([key, image]) => {
    const row = copy[page].features[key]
    return `<article class="feature-row"${home && key === 'audit' ? ' id="audit"' : ''}>
      <div class="feature-copy">
        <h2>${row.heading}</h2>
        <p>${row.text}</p>
      </div>
      <img class="feature-media" src="/assets/${image}-placeholder.png" width="800" height="500" alt="">
    </article>`
  })
  return `<section class="product" id="${home ? 'product' : 'how-it-works'}" aria-label="${copy.featuresLabel}">
    ${rows.join('\n')}
    ${home ? '' : `<div class="detail-action"><a class="button primary" href="${urls.pricing}">${copy.compare}</a></div>`}
  </section>`
}

function pricing(t) {
  const cards = plans.map(({ name, price, period }) => {
    const plan = t[name]
    return `<article class="plan${name === 'Pro' ? ' plan-pro' : ''}">
      <h2 lang="en">${name}</h2>
      ${price ? `<p class="plan-price"><bdi>${price}</bdi> <span>${t[period]}</span></p>`
              : `<p class="plan-price plan-custom">${t.custom}</p>`}
      <p class="plan-summary">${plan.summary}</p>
      <ul>${plan.items.map(item => `<li>${item}</li>`).join('')}</ul>
    </article>`
  })
  return `<section class="pricing" aria-label="${t.label}">
    <div class="plan-grid">${cards.join('\n')}</div>
    <p class="pricing-note">${t.note}</p>
  </section>`
}

function render(context) {
  const { lang, dir, urls, copy, page } = context
  const t = copy[page]
  const home = page === 'home'
  const action = home ? (t.demo ? '#product' : urls.product) : '#how-it-works'
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="utf-8">
  <link rel="canonical" href="https://lawgato.com${urls[page]}">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${t.description}">
  <title>${t.title}</title>
  <link rel="icon" type="image/svg+xml" href="/assets/lawgato-favicon.svg?v=2">
  ${lang === 'en' ? `<link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hedvig+Letters+Serif&amp;family=Inter:wght@400;500;600;700&amp;display=swap">` : ''}
  <link rel="stylesheet" href="/assets/styles.css">
  ${home ? '<script src="/assets/homepage.js" defer></script>' : ''}
</head>
<body>
  ${header(context)}
  <main${home ? '' : ' class="detail-page"'}>
    <section class="hero${home ? '' : ' detail-hero'}" aria-labelledby="hero-title">
      ${home ? homeTitle(t, lang) : `<h1 id="hero-title">${t.heading}</h1>`}
      <p class="intro">${t.intro}</p>
      ${page === 'pricing' ? '' : `<a class="button primary" href="${action}">${t.demo || copy.how}</a>`}
    </section>
    ${page === 'pricing' ? pricing(t) : features(context)}
  </main>
</body>
</html>
`
}

// Catch missing translations and mismatched feature lists before publishing.
function shape(value) {
  if (typeof value === 'string') return 'text'
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]))
}

const routes = JSON.parse(readFileSync('vercel.json')).rewrites
cpSync('assets', 'dist/assets', { recursive: true })
let expected
for (const locale of locales) {
  const { base, lang } = locale
  const copy = JSON.parse(readFileSync(`content/${lang}.json`))
  expected ??= shape(copy)
  assert.deepEqual(shape(copy), expected, `Check translations for ${lang}`)
  const urls = { home: base || '/', product: base + '/product', pricing: base + '/pricing' }
  for (const page of pages) {
    const path = urls[page]
    const output = path === '/' ? '/index.html' : routes.find(rule => rule.source === path).destination
    writeFileSync('dist' + output, render({ ...locale, page, urls, copy }))
  }
}

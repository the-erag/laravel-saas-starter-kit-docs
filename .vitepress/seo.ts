import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { DefaultTheme, HeadConfig, PageData } from 'vitepress';
import { cleanMarkdown, pageMarkdown, readFrontmatter } from './markdown';
import { blogAuthor, blogCategories, frameworkKeys, kitPriceList, kits, paymentFaqs, planOrder, plans, salesCountries, site, type FrameworkKey, type PlanKey } from './site';
import { faqPlainText, homeFaqs } from './data/home-faqs';

type JsonLd = Record<string, unknown>;

const sectionNames: Record<string, string> = {
  'getting-started': 'Getting Started',
  core: 'Core',
  vue: 'Vue Starter Kit',
  react: 'React Starter Kit',
  svelte: 'Svelte Starter Kit',
  livewire: 'Livewire Starter Kit',
  purchase: 'Purchase',
  reference: 'Reference',
};

const organizationId = `${site.url}/#organization`;
const websiteId = `${site.url}/#website`;

export const pageUrl = (relativePath: string): string =>
  relativePath === 'index.md' ? `${site.url}/` : `${site.url}/${relativePath.replace(/\.md$/, '.html')}`;

const frameworkFor = (relativePath: string): FrameworkKey | undefined =>
  frameworkKeys.find(
    (key) =>
      relativePath === `kits/${key}.md` ||
      relativePath === `pricing/${key}.md` ||
      relativePath === `docs/${key}.md` ||
      relativePath.startsWith(`docs/${key}/`),
  );

const imageNameFor = (relativePath: string): string => {
  const framework = frameworkFor(relativePath);

  if (framework && existsSync(join(publicDir, `og-${framework}.png`))) {
    return `og-${framework}`;
  }

  if (relativePath === 'pricing.md' || relativePath.startsWith('pricing/') || relativePath === 'how-to-pay.md') {
    return 'og-pricing';
  }

  if (relativePath === 'docs.md' || relativePath.startsWith('docs/')) {
    return 'og-docs';
  }

  return 'og-image';
};

const publicDir = join(dirname(fileURLToPath(import.meta.url)), '../public');

export const ogImageFor = (relativePath: string): string => {
  // A blog post uses its own image, public/og/blog/<slug>.png, when it has one.
  const postImage = relativePath.startsWith('blog/') ? `og/blog/${relativePath.replace(/^blog\/|\.md$/g, '')}.png` : undefined;

  if (postImage && existsSync(join(publicDir, postImage))) {
    return `${site.url}/${postImage}`;
  }

  return `${site.url}/${imageNameFor(relativePath)}.png`;
};

const stripTags = (value: string): string =>
  value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&ZeroWidthSpace;|​/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const organization = (): JsonLd => ({
  '@type': 'Organization',
  '@id': organizationId,
  name: site.name,
  alternateName: 'saas-laravel.com',
  description: site.description,
  url: `${site.url}/`,
  logo: { '@type': 'ImageObject', url: `${site.url}/icon-512.png`, width: 512, height: 512 },
  sameAs: [site.social.github, site.social.linkedin, site.social.x],
  email: site.company.email,
  parentOrganization: {
    '@type': 'Organization',
    name: site.company.name,
    slogan: site.company.tagline,
    url: site.company.url,
    sameAs: [site.company.github],
  },
});

const website = (): JsonLd => ({
  '@type': 'WebSite',
  '@id': websiteId,
  name: site.name,
  // Helps Google show "SaaS Laravel" as the site name in results instead of the bare domain.
  alternateName: ['SaaSLaravel', 'saas-laravel.com'],
  url: `${site.url}/`,
  description: site.description,
  inLanguage: 'en-US',
  publisher: { '@id': organizationId },
});

const breadcrumbs = (items: { name: string; url: string }[]): JsonLd => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: item.url })),
});

// The same author entity on every post and on the author's own page (authors/<key>.md).
const authorEntity = (key?: string): JsonLd => {
  const author = blogAuthor(key);
  const url = `${site.url}${author.page}`;

  return {
    '@type': author.type,
    '@id': `${url}#author`,
    name: author.name,
    url,
    ...(author.sameAs.length ? { sameAs: author.sameAs } : {}),
  };
};

const categoryLabel = (key?: string): string | undefined => blogCategories.find((category) => category.key === key)?.label;

const sameDay = { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' };

// Delivery is digital and free: the GitHub repository invitation goes out as soon as the payment goes through.
const shippingDetails: JsonLd = {
  '@type': 'OfferShippingDetails',
  shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'USD' },
  shippingDestination: salesCountries.map((country) => ({ '@type': 'DefinedRegion', addressCountry: country })),
  deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: sameDay, transitTime: sameDay },
};

// No refunds, as GitHub Sponsors payments aren't refundable. The How to Pay FAQ says the same.
const returnPolicy: JsonLd = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: salesCountries,
  returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
  merchantReturnLink: `${site.url}/how-to-pay.html`,
};

const offer = (planKey: PlanKey): JsonLd => ({
  '@type': 'Offer',
  price: plans[planKey].price.toFixed(2),
  priceCurrency: 'USD',
  availability: 'https://schema.org/InStock',
  url: `${site.url}${plans[planKey].href}`,
  validFrom: site.pricesValidFrom,
  priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
  shippingDetails,
  hasMerchantReturnPolicy: returnPolicy,
  seller: { '@id': organizationId },
});

// A kit is described as a Product with an Offer: Google accepts that without ratings, while a
// SoftwareApplication is only valid with an aggregateRating or review (and has no `brand`).
const productNames: Record<PlanKey, string> = {
  vue: 'Laravel Vue SaaS Starter Kit',
  react: 'Laravel React SaaS Starter Kit',
  svelte: 'Laravel Svelte SaaS Starter Kit',
  livewire: 'Laravel Livewire SaaS Starter Kit',
  'all-kits': 'Laravel SaaS Starter Kits Bundle (Vue, React, Svelte & Livewire)',
};

// A list page (home, pricing) links to each kit's own page instead of repeating the Product there:
// Google wants Product markup on the page of one specific product, not on a list of products.
const kitList = (name: string, urlFor: (key: PlanKey) => string): JsonLd => ({
  '@type': 'ItemList',
  name,
  itemListElement: planOrder.map((key, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: productNames[key],
    url: urlFor(key),
  })),
});

const software = (planKey: PlanKey, url: string, description: string): JsonLd => ({
  '@type': 'Product',
  name: productNames[planKey],
  description,
  url,
  sku: `saas-laravel-${planKey}`,
  image: ogImageFor(planKey === 'all-kits' ? 'pricing.md' : `kits/${planKey}.md`),
  category: 'Software > Developer Tools',
  brand: { '@type': 'Brand', name: site.name },
  additionalProperty: [
    { '@type': 'PropertyValue', name: 'Requirements', value: 'PHP 8.4+, Composer 2, Node.js LTS, MySQL' },
    { '@type': 'PropertyValue', name: 'Operating system', value: 'Windows, macOS, Linux' },
  ],
  offers: offer(planKey),
});

const faqPage = (items: { question: string; answer: string }[]): JsonLd => ({
  '@type': 'FAQPage',
  mainEntity: items.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
});

const faqFromContent = (content: string): { question: string; answer: string }[] =>
  content
    .split(/<h3[^>]*>/)
    .slice(1)
    .map((chunk) => {
      const [heading, rest = ''] = chunk.split('</h3>');
      const answer = rest.split(/<h[1-3][^>]*>/)[0];

      return { question: stripTags(heading), answer: stripTags(answer) };
    })
    .filter((item) => item.question.endsWith('?') && item.answer.length > 0);

/** Guide pages outside the blog and docs: use cases, free tools, the tutorial, integrations, the alternatives hub and the glossary. */
export const isGuidePage = (relativePath: string): boolean =>
  ['use-cases/', 'tools/', 'guides/', 'integrations/'].some((prefix) => relativePath.startsWith(prefix)) ||
  ['glossary.md', 'laravel-saas-starter-kit-alternatives.md'].includes(relativePath);

type HowToFrontmatter = { name: string; steps: { name: string; text: string; anchor?: string }[] };

// A step-by-step build plan or setup guide, from the page's `howTo` frontmatter.
const howTo = (plan: HowToFrontmatter, url: string, description: string): JsonLd => ({
  '@type': 'HowTo',
  name: plan.name,
  description,
  url,
  step: plan.steps.map((step, index) => ({
    '@type': 'HowToStep',
    position: index + 1,
    name: step.name,
    text: step.text,
    ...(step.anchor ? { url: `${url}#${step.anchor}` } : {}),
  })),
});

// Glossary entries are the page's <h2 id="..."> headings, each followed by its first paragraph.
const definedTerms = (content: string, url: string, name: string, description: string): JsonLd => ({
  '@type': 'DefinedTermSet',
  '@id': `${url}#terms`,
  name,
  description,
  url,
  hasDefinedTerm: content
    .split(/<h2 /)
    .slice(1)
    .map((chunk) => {
      const id = chunk.match(/id="([^"]+)"/)?.[1];
      const term = stripTags(chunk.split('</h2>')[0].replace(/^[^>]*>/, ''));
      const definition = stripTags(chunk.split('</h2>')[1]?.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? '');

      return { id, term, definition };
    })
    .filter((entry) => entry.id && entry.term && entry.definition)
    .map((entry) => ({
      '@type': 'DefinedTerm',
      '@id': `${url}#${entry.id}`,
      name: entry.term,
      description: entry.definition,
      url: `${url}#${entry.id}`,
      inDefinedTermSet: { '@id': `${url}#terms` },
    })),
});

const structuredData = (pageData: PageData, url: string, title: string, description: string, content: string): JsonLd[] => {
  const path = pageData.relativePath;
  const home = { name: 'Home', url: `${site.url}/` };
  const pageTitle = pageData.title || title;
  const graph: JsonLd[] = [];

  if (path === 'index.md') {
    graph.push(
      organization(),
      website(),
      kitList('Laravel SaaS starter kits', (key) => (key === 'all-kits' ? `${site.url}${plans[key].href}` : `${site.url}/kits/${key}.html`)),
      faqPage(homeFaqs.map((item) => ({ question: item.question, answer: faqPlainText(item.answer) }))),
    );

    return graph;
  }

  const framework = frameworkFor(path);

  if (path.startsWith('kits/') && framework) {
    graph.push(
      software(framework, url, description),
      breadcrumbs([home, { name: 'Starter Kits', url: `${site.url}/pricing.html` }, { name: kits[framework].title, url }]),
    );
  } else if (path.startsWith('pricing/')) {
    const planKey = path.replace(/^pricing\/|\.md$/g, '') as PlanKey;

    // Each kit's Product markup lives on its /kits page only. The bundle has no kit page, so it keeps its Product here.
    graph.push(
      ...(planKey === 'all-kits' ? [software(planKey, url, description)] : []),
      breadcrumbs([home, { name: 'Pricing', url: `${site.url}/pricing.html` }, { name: plans[planKey].name, url }]),
    );
  } else if (path === 'pricing.md') {
    graph.push(
      kitList('SaaS Laravel pricing', (key) => `${site.url}${plans[key].href}`),
      breadcrumbs([home, { name: 'Pricing', url }]),
    );
  } else if (path === 'how-to-pay.md') {
    graph.push(faqPage(paymentFaqs), breadcrumbs([home, { name: 'How to Pay', url }]));
  } else if (path === 'blog.md') {
    graph.push({ '@type': 'Blog', name: pageTitle, description, url, publisher: { '@id': organizationId } }, breadcrumbs([home, { name: 'Blog', url }]));
  } else if (path.startsWith('blog/')) {
    const published = new Date(pageData.frontmatter.date).toISOString();
    const section = categoryLabel(pageData.frontmatter.category);

    graph.push(
      {
        '@type': 'BlogPosting',
        headline: pageTitle,
        description,
        url,
        mainEntityOfPage: url,
        image: ogImageFor(path),
        inLanguage: 'en-US',
        datePublished: published,
        dateModified: pageData.lastUpdated ? new Date(pageData.lastUpdated).toISOString() : published,
        ...(section ? { articleSection: section } : {}),
        keywords: (pageData.frontmatter.tags ?? []).join(', '),
        author: authorEntity(pageData.frontmatter.author),
        publisher: { '@id': organizationId },
        isPartOf: { '@id': websiteId },
      },
      breadcrumbs([home, { name: 'Blog', url: `${site.url}/blog.html` }, { name: pageTitle, url }]),
    );

    const faqs = faqFromContent(content);

    if (faqs.length) {
      graph.push(faqPage(faqs));
    }
  } else if (path.startsWith('authors/')) {
    const key = path.replace(/^authors\/|\.md$/g, '');

    graph.push(
      { ...authorEntity(key), description },
      breadcrumbs([home, { name: 'Blog', url: `${site.url}/blog.html` }, { name: blogAuthor(key).name, url }]),
    );
  } else if (isGuidePage(path)) {
    const isTool = path.startsWith('tools/');
    const frontmatter = pageData.frontmatter;

    if (!isTool) {
      graph.push({
        '@type': 'TechArticle',
        headline: pageTitle,
        description,
        url,
        mainEntityOfPage: url,
        image: ogImageFor(path),
        inLanguage: 'en-US',
        author: { '@id': organizationId },
        publisher: { '@id': organizationId },
        isPartOf: { '@id': websiteId },
        ...(pageData.lastUpdated ? { dateModified: new Date(pageData.lastUpdated).toISOString() } : {}),
      });
    }

    if (frontmatter.howTo) {
      graph.push(howTo(frontmatter.howTo as HowToFrontmatter, url, description));
    }

    if (frontmatter.glossary) {
      graph.push(definedTerms(content, url, pageTitle, description));
    }

    if (Array.isArray(frontmatter.itemList)) {
      graph.push({
        '@type': 'ItemList',
        name: pageTitle,
        itemListElement: (frontmatter.itemList as { name: string; url: string }[]).map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          url: new URL(item.url, `${site.url}/`).href,
        })),
      });
    }

    graph.push(breadcrumbs([home, { name: (frontmatter.breadcrumb as string | undefined) ?? pageTitle, url }]));
  } else if (path === 'docs.md' || path.startsWith('docs/')) {
    const section = path.split('/')[1]?.replace(/\.md$/, '');
    const trail = [home, { name: 'Documentation', url: `${site.url}/docs.html` }];

    if (section && (frameworkKeys as string[]).includes(section) && path !== `docs/${section}.md`) {
      trail.push({ name: sectionNames[section], url: `${site.url}/docs/${section}.html` });
    }

    if (path !== 'docs.md') {
      trail.push({ name: pageTitle, url });
    }

    graph.push(
      {
        '@type': 'TechArticle',
        headline: pageTitle,
        articleSection: section && sectionNames[section] ? sectionNames[section] : 'Documentation',
        description,
        url,
        image: ogImageFor(path),
        inLanguage: 'en-US',
        isPartOf: { '@id': websiteId },
        publisher: { '@id': organizationId },
        ...(pageData.lastUpdated ? { dateModified: new Date(pageData.lastUpdated).toISOString() } : {}),
      },
      breadcrumbs(trail),
    );

    if (path === 'docs/reference/faq.md') {
      const items = faqFromContent(content);

      if (items.length) {
        graph.push(faqPage(items));
      }
    }
  }

  return graph;
};

const indexable = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

const robots = (content: string): HeadConfig[] => [
  ['meta', { name: 'robots', content }],
  ['meta', { name: 'googlebot', content }],
  ['meta', { name: 'bingbot', content }],
];

export const seoHead = (pageData: PageData, title: string, description: string, content: string): HeadConfig[] => {
  if (pageData.isNotFound || pageData.relativePath === '404.md') {
    return robots('noindex, follow');
  }

  const url = pageUrl(pageData.relativePath);
  const pageTitle = pageData.title || title;
  // A page can override its social image with `image:` in its frontmatter.
  const image = pageData.frontmatter.image ? new URL(pageData.frontmatter.image, `${site.url}/`).href : ogImageFor(pageData.relativePath);
  const imageAlt = pageTitle;
  const isPost = pageData.relativePath.startsWith('blog/');
  const isAuthorPage = pageData.relativePath.startsWith('authors/');
  const isGuide = isGuidePage(pageData.relativePath) && !pageData.relativePath.startsWith('tools/');
  const isDocs = pageData.relativePath.startsWith('docs/') || pageData.relativePath === 'docs.md' || isPost || isGuide;
  const pageGraph = structuredData(pageData, url, title, description, content);
  const hasNode = (id: string): boolean => pageGraph.some((node) => node['@id'] === id);
  // Organization and WebSite on every page, so the @id references used by other nodes resolve on each page.
  const graph: JsonLd[] = [
    ...(hasNode(organizationId) ? [] : [organization()]),
    ...(hasNode(websiteId) ? [] : [website()]),
    {
      '@type': pageData.relativePath === 'about.md' ? 'AboutPage' : isAuthorPage ? 'ProfilePage' : 'WebPage',
      '@id': `${url}#webpage`,
      ...(isAuthorPage ? { mainEntity: { '@id': `${url}#author` } } : {}),
      url,
      name: pageTitle,
      description,
      inLanguage: 'en-US',
      isPartOf: { '@id': websiteId },
      publisher: { '@id': organizationId },
    },
    ...pageGraph,
  ];

  // Tags a page sets itself in its frontmatter `head` win over the generated ones below.
  const own = (pageData.frontmatter.head ?? []) as [string, Record<string, string>][];
  const pageSets = (attr: 'name' | 'property' | 'rel', value: string): boolean => own.some(([, attrs]) => attrs?.[attr] === value);
  const meta = (attr: 'name' | 'property', key: string, content: string): HeadConfig[] =>
    pageSets(attr, key) ? [] : [['meta', { [attr]: key, content }]];

  const head: HeadConfig[] = [
    ...robots(indexable),
    ...(pageSets('rel', 'canonical') ? [] : ([['link', { rel: 'canonical', href: url }]] as HeadConfig[])),
    ...meta('property', 'og:title', pageTitle),
    ...meta('property', 'og:description', description),
    ...meta('property', 'og:url', url),
    ...meta('name', 'twitter:title', pageTitle),
    ...meta('name', 'twitter:description', description),
    // The site is English only: each page is its own English and default-language version.
    ['link', { rel: 'alternate', hreflang: 'en', href: url }],
    ['link', { rel: 'alternate', hreflang: 'x-default', href: url }],
    ['meta', { property: 'og:type', content: isDocs ? 'article' : isAuthorPage ? 'profile' : 'website' }],
    ['meta', { property: 'og:image', content: image }],
    ['meta', { property: 'og:image:type', content: 'image/png' }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: imageAlt }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: image }],
    ['meta', { name: 'twitter:image:alt', content: imageAlt }],
  ];

  if (isPost && pageData.frontmatter.date) {
    const author = blogAuthor(pageData.frontmatter.author);
    const section = categoryLabel(pageData.frontmatter.category);

    // The post's own author replaces the site-wide author meta from config.mts.
    head.push(
      ['meta', { name: 'author', content: author.name }],
      ['meta', { property: 'article:published_time', content: new Date(pageData.frontmatter.date).toISOString() }],
      ['meta', { property: 'article:author', content: `${site.url}${author.page}` }],
      ...(section ? ([['meta', { property: 'article:section', content: section }]] as HeadConfig[]) : []),
      ...((pageData.frontmatter.tags ?? []) as string[]).map((tag): HeadConfig => ['meta', { property: 'article:tag', content: tag }]),
    );
  }

  if (isDocs && pageData.lastUpdated) {
    head.push(['meta', { property: 'article:modified_time', content: new Date(pageData.lastUpdated).toISOString() }]);
  }

  head.push(['script', { type: 'application/ld+json' }, JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })]);

  return head;
};

// Sidebar links end in .html; the Markdown source has the same path with .md.
const linkToSource = (link: string): string => `${link.replace(/^\//, '').replace(/\.html$/, '')}.md`;

const collectLinks = (items: DefaultTheme.SidebarItem[]): { text: string; link: string }[] =>
  items.flatMap((item) => [
    ...(item.link ? [{ text: item.text ?? item.link, link: item.link }] : []),
    ...(item.items ? collectLinks(item.items) : []),
  ]);

/** Writes every page's Markdown next to its HTML (docs/vue.md beside docs/vue.html), for "View as Markdown" and LLMs. */
export const writePageMarkdownFiles = async (srcDir: string, outDir: string, pages: string[]): Promise<void> => {
  await Promise.all(
    pages.map(async (page) => {
      const target = join(outDir, page);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, pageMarkdown(await readFile(join(srcDir, page), 'utf8')));
    }),
  );
};

export const writeLlmsFiles = async (srcDir: string, outDir: string, docsSidebar: DefaultTheme.SidebarItem[]): Promise<void> => {
  const describe = async (link: string): Promise<{ title: string; description: string; body: string }> => {
    const raw = await readFile(join(srcDir, linkToSource(link)), 'utf8');
    const { title, description, body } = readFrontmatter(raw);

    return { title: title ?? link, description: description ?? '', body };
  };

  const marketing = [
    ...frameworkKeys.map((key) => `/kits/${key}`),
    '/pricing',
    ...planOrder.map((key) => plans[key].href.replace(/\.html$/, '')),
    '/how-to-pay',
    '/releases',
    '/blog',
    '/license',
    '/privacy-policy',
    '/about',
  ];

  const summary: string[] = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `${site.name} sells four Laravel SaaS starter kits with the same Laravel 13 SaaS features: Vue 3.5, React 19 or Svelte 5 with Inertia v3, TypeScript, Tailwind CSS v4 and shadcn components, or Livewire 4 with Blade, Alpine.js and Flux UI. The kits cost ${kitPriceList}, and all four kits together cost $${site.bundlePrice}, as a one-time payment through GitHub Sponsors with lifetime access, major updates first and weekly bug fixes. Repository access is granted automatically after payment.`,
    '',
    'Key features: database-per-tenant multi-tenancy (stancl/tenancy), subdomain identification, per-domain app name, language and auth features, Laravel Fortify authentication with two-factor and passkeys, Spatie roles and permissions, queued user invitations, global maintenance mode and workspace suspension, 17 languages, database-driven menus, sidebar or header layouts, Pest tests, Larastan, Pint and Laravel Boost.',
    '',
    '## Product',
    '',
  ];

  for (const link of marketing) {
    const page = await describe(link);
    summary.push(`- [${page.title}](${site.url}${link}.html): ${page.description}`);
  }

  const blogFiles = (await readdir(join(srcDir, 'blog'))).filter((file) => file.endsWith('.md')).sort();

  if (blogFiles.length) {
    summary.push('', '## Blog', '');

    for (const file of blogFiles) {
      const page = await describe(`/blog/${file.replace(/\.md$/, '')}`);
      summary.push(`- [${page.title}](${site.url}/blog/${file.replace(/\.md$/, '.html')}): ${page.description}`);
    }
  }

  // Guides, use cases, free tools and integrations outside the blog and docs.
  const guideLinks = [
    '/guides/laravel-multi-tenancy-tutorial',
    '/glossary',
    '/laravel-saas-starter-kit-alternatives',
    ...(
      await Promise.all(
        ['use-cases', 'tools', 'integrations'].map(async (folder) =>
          existsSync(join(srcDir, folder))
            ? (await readdir(join(srcDir, folder))).filter((file) => file.endsWith('.md')).sort().map((file) => `/${folder}/${file.replace(/\.md$/, '')}`)
            : [],
        ),
      )
    ).flat(),
  ].filter((link) => existsSync(join(srcDir, `${link.slice(1)}.md`)));

  if (guideLinks.length) {
    summary.push('', '## Guides, use cases and tools', '');

    for (const link of guideLinks) {
      const page = await describe(link);
      summary.push(`- [${page.title}](${site.url}${link}.html): ${page.description}`);
    }
  }

  const full: string[] = [`# ${site.name} — full documentation`, '', `> ${site.description}`, '', `Source: ${site.url}/`, ''];

  for (const group of docsSidebar) {
    summary.push('', `## ${group.text}`, '');

    for (const entry of collectLinks(group.items ?? [])) {
      if (!entry.link.startsWith('/docs')) {
        continue;
      }

      const page = await describe(entry.link);
      const url = `${site.url}${entry.link.replace(/\.html$/, '')}.html`;
      summary.push(`- [${page.title}](${url}): ${page.description}`);
      full.push('---', '', `# ${page.title}`, '', `URL: ${url}`, '', page.description, '', cleanMarkdown(page.body), '');
    }
  }

  summary.push('', '## Optional', '', `- [Full documentation in one file](${site.url}/llms-full.txt)`, `- [Sitemap](${site.url}/sitemap.xml)`, '');

  await writeFile(join(outDir, 'llms.txt'), summary.join('\n'));
  await writeFile(join(outDir, 'llms-full.txt'), full.join('\n'));
};

---
title: "SaaS Laravel Starter Kits FAQ"
description: "Answers to common questions about the SaaS Laravel starter kits: kit differences, features, pricing, repository access, updates and development."
---

# FAQ

Short answers to the questions we get most often. Each answer links to the page with the details.

<FeatureCards :cols="3" :items="[
  { title: 'Product', text: 'Kit differences, features, databases, languages and Herd.', link: '/docs/reference/faq#product' },
  { title: 'Purchase and access', text: 'Pricing, payment, repository access and updates.', link: '/docs/reference/faq#purchase-and-access' },
  { title: 'Development', text: 'Adding features and tenant pages, default logins and AI agents.', link: '/docs/reference/faq#development' },
]" />

## Product

### What is SaaS Laravel?

A Laravel starter kit for multi-tenant SaaS apps. It comes as four kits (Vue, React, Svelte and Livewire) with the same multi-tenancy, authentication, users, roles and permissions already built. See the [Laravel SaaS starter kit](/) overview.

### Which Laravel version do the kits use?

Laravel 13 (`laravel/framework` `^13.35`) on PHP 8.4 or newer, with Inertia v3 in the Vue, React and Svelte kits and Livewire 4 in the Livewire kit. See [Requirements](/docs/getting-started/requirements).

### What is the difference between the Vue, React and Svelte kits?

Only the frontend in `resources/js`. The Laravel backend is the same in all three: modules, tenancy, auth, permissions, migrations, translations and tests. Pick the frontend your team prefers. See [Introduction](/docs).

### How is the Livewire kit different?

It has the same features, but no Inertia, TypeScript or JavaScript framework. Pages are Livewire 4 components with Blade views, forms are validated with Laravel Form Requests instead of data objects, and the UI uses Flux UI through shared common components. See the [Livewire guide](/docs/livewire).

### Is there a billing / Stripe integration?

No. The kits don't include billing, subscriptions or payment processing for your customers. [Laravel Stripe subscriptions for a SaaS](/blog/laravel-saas-stripe-billing) shows one way to add it with Cashier. For Paddle, [Paddle billing with SaaS Laravel](/integrations/paddle.html) walks through Cashier Paddle on the kit, step by step.

### Is there a REST API?

No. Every route is a web route: Inertia pages in the Vue, React and Svelte kits, Livewire components in the Livewire kit. There are no API tokens (Sanctum) or API endpoints.

### Does it support teams?

Not as a separate feature. Each tenant is its own workspace with its own users, and spatie's teams mode is turned off in `config/permission.php`.

### Can tenants use their own custom domains?

By default, tenant domains are subdomains of `APP_DOMAIN`, like `acme.your-domain.com`. A tenant can have several subdomains, one of them primary. See [Domains](/docs/core/domains).

### Single database or one database per tenant?

Each tenant gets its own database (stancl/tenancy's multi-database mode). See [Laravel multi-tenancy](/docs/core/multi-tenancy).

### Which languages are included?

There are 17: English, Hindi, Spanish, French, German, Italian, Portuguese, Russian, Japanese, Korean, Turkish, Dutch, Indonesian, Bengali, Polish, Vietnamese and Thai. See [Localization](/docs/core/localization).

### Is SSR enabled?

No. The Vue, React and Svelte kits have a `build:ssr` npm script, but by default they run as client-rendered Inertia apps.

### Do I have to use Laravel Herd?

No, but it's the easiest option, because tenant subdomains (`*.vue.test`) work with no setup. Any setup that serves the central domain and its wildcard subdomains will do. See [Requirements](/docs/getting-started/requirements).

### Can I use SQLite or PostgreSQL?

`config/tenancy.php` registers database managers for SQLite, MySQL, MariaDB and PostgreSQL, and the test suite runs on in-memory SQLite. But the kits are built and run on MySQL, and that's what we recommend.

## Purchase and access

### How much does it cost?

The Vue kit is $55, React is $69, Svelte is $59 and Livewire is $49. The All Starter Kits bundle (all four kits) costs $139, so you save $93. Every option is a one-time payment with lifetime access. See [Pricing](/pricing).

### Is it a subscription?

No. You pay once and get lifetime access. Major updates ship as soon as they're ready, and small fixes every week.

### How do I pay?

Through GitHub Sponsors. The steps are on [How to pay](/how-to-pay).

### How quickly do I get access?

Right away. Once the payment goes through, your GitHub account is invited to the repository automatically. See [Repository access](/docs/purchase/repository-access).

### What does the bundle include?

Access to all four kit repositories: Vue, React, Svelte and Livewire.

### How do I get updates?

Major updates are pushed to your kit repository as soon as they're ready, and small fixes and bug fixes every week. Add it as your `upstream` remote and merge them in. See [Updates](/docs/purchase/updates).

### Where do I get help?

Check [Troubleshooting](/docs/reference/troubleshooting) first. If that doesn't help, open an issue on your kit's GitHub repository.

## Development

### Where do I add a new feature?

Create a module in `Modules/<Name>/` with its own service provider, routes, controllers, Data classes and services, then register the provider in `bootstrap/providers.php`. In the Vue, React and Svelte kits, pages go in `resources/js/pages`. In the Livewire kit, pages are Livewire components in the module, with Blade views in `resources/views`. See [Architecture](/docs/core/architecture).

### How do I add a page that only tenants see?

1. Add the route in a module and protect it with `auth` and a tenant permission from `config/permissions/tenant/*.php`.
2. Add a menu entry in `Database\Seeders\tenant\MenuSeeder`.
3. If the route must be strictly tenant-only, also add stancl's `PreventAccessFromCentralDomains` middleware.

### What are the default logins?

There's one user per role, and they all use the password `password`:

| Role | Email |
| --- | --- |
| Super Admin | `super-admin@gmail.com` |
| Admin | `admin@gmail.com` |
| Manager | `manager@gmail.com` |
| Employee | `employee@gmail.com` |
| User | `user@gmail.com` |

`DefaultUserSeeder` creates them in the central app and again in every new tenant.

::: warning
Change or remove these users before you go to production.
:::

### Do the kits work with AI coding agents?

Yes. Every kit comes with Laravel Boost guidelines (`AGENTS.md`, `CLAUDE.md`), skills in `.agents/skills` and `.claude/skills`, and an MCP configuration (`.mcp.json`). The Vue and Livewire kits also have project rules in `.ai/rules`.

<RelatedPages :links="[
  { text: 'Troubleshooting', link: '/docs/reference/troubleshooting', desc: 'Fixes for the most common errors.' },
  { text: 'Requirements', link: '/docs/getting-started/requirements', desc: 'What you need before you install a kit.' },
  { text: 'Repository access', link: '/docs/purchase/repository-access', desc: 'What happens after you pay.' },
]" />

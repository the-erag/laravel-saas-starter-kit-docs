---
title: "Release Notes: Laravel SaaS Kit Updates"
description: "Release notes for the SaaS Laravel starter kits: features, improvements and fixes for Vue, React, Svelte and Livewire. Major updates first, fixes weekly."
---

# Release Notes

What's new, improved and fixed in the SaaS Laravel starter kits. Major updates are pushed to your kit repository as soon as they're ready, and small fixes and bug fixes every week. To bring them into your project, see [Updates](/docs/purchase/updates).

<!--
Every release is a card for one kit, newest first. A change that ships to all three kits gets a card per kit.
Kit changes are collected in "Unreleased" cards at the top (see rule 6 in AGENTS.md); leave out `date` until it ships:

<ReleaseCard kit="vue" version="Unreleased">

- Added ...
- Fixed ...

</ReleaseCard>

When you publish, set the version (semantic versioning, per kit) and the date, for example
<ReleaseCard kit="vue" version="1.1.1" date="18 October 2026">.
Write plain descriptions only: no code, commands or file names in backticks. Start each line with Added, Changed,
Improved, Fixed or Removed, and describe anything buyers must do in words as the last line.
-->

<ReleaseFilter />

<ReleaseCard kit="livewire" version="0.0.3" date="29 November 2026">

- Added tenancy tests: creating a tenant (its domain, database and first admin user), field validation on the create tenant page, and sign-in checks that keep central and tenant accounts apart.
- Changed Vite+ to version 1.8, as in the latest official Laravel Livewire starter kit.
- Improved the security settings: once the password confirmation expires, every action asks for the password again, and recovery codes only load when you open them.
- Fixed the hidden headings on the settings pages: they are now level 2 headings, so screen readers find one main heading per page.
- Fixed email addresses on profile updates: they are now saved in lowercase, matching how Fortify signs people in.
- Changed cache locks to their own storage folder and trailing-slash redirects to a permanent 308 redirect, as in the official kit.
- Added feature tests for tenant management (list, edit and delete with its database), domains and their settings, sign-in features per domain, tenant invitations, maintenance mode and suspended workspaces, users and user invitations, permissions, roles, menus, notifications, language, appearance and passkeys, plus layout settings and resending the verification email.
- After updating, run npm install.

</ReleaseCard>

<ReleaseCard kit="vue" version="1.5.2" date="29 November 2026">

- Added tenancy tests: creating a tenant (its domain, database and first admin user), field validation on the create form, and sign-in checks that keep central and tenant accounts apart.
- Fixed production deploys (for example on Laravel Cloud or Forge) failing during composer install with a "TypeScriptTransformerApplicationServiceProvider not found" error. The TypeScript type generator is now only loaded when the development packages are installed.
- Changed linting and formatting to Vite+ (Oxlint and Oxfmt) instead of ESLint and Prettier, as in the latest official Laravel starter kit. The check and check:fix scripts replace the old lint scripts.
- Improved the look with the official kit's new OKLCH color palette and a consistent focus outline.
- Fixed inputs with autofocus: they get focus again after you move between pages.
- Fixed email addresses on profile updates: they are now saved in lowercase, matching how Fortify signs people in.
- Changed cache locks to their own storage folder and trailing-slash redirects to a permanent 308 redirect, as in the official kit.
- Added feature tests for tenant management (list, edit and delete with its database), domains and their settings, sign-in features per domain, tenant invitations, maintenance mode and suspended workspaces, users and user invitations, permissions, roles, menus, notifications, language, appearance and passkeys, plus layout settings.
- After updating, run npm install, and use npm run check:fix (or composer lint) where you used npm run lint:fix before.

</ReleaseCard>

<ReleaseCard kit="react" version="1.5.2" date="29 November 2026">

- Fixed production deploys (for example on Laravel Cloud or Forge) failing during composer install with a "TypeScriptTransformerApplicationServiceProvider not found" error. The TypeScript type generator is now only loaded when the development packages are installed.
- Changed linting and formatting to Vite+ (Oxlint and Oxfmt) instead of ESLint and Prettier, as in the latest official Laravel starter kit. The check and check:fix scripts replace the old lint scripts.
- Changed the React Compiler to run through Oxc instead of the Babel plugin, as in the official kit.
- Fixed email addresses on profile updates: they are now saved in lowercase, matching how Fortify signs people in.
- Changed cache locks to their own storage folder and trailing-slash redirects to a permanent 308 redirect, as in the official kit.
- Added feature tests for tenant management (list, edit and delete with its database), domains and their settings, sign-in features per domain, tenant invitations, maintenance mode and suspended workspaces, users and user invitations, permissions, roles, menus, notifications, language, appearance and passkeys.
- After updating, run npm install, and use npm run check:fix (or composer lint) where you used npm run lint:fix before.

</ReleaseCard>

<ReleaseCard kit="svelte" version="1.5.2" date="29 November 2026">

- Fixed production deploys (for example on Laravel Cloud or Forge) failing during composer install with a "TypeScriptTransformerApplicationServiceProvider not found" error. The TypeScript type generator is now only loaded when the development packages are installed.
- Changed linting and formatting to Vite+ (Oxlint and Oxfmt) instead of ESLint and Prettier, as in the latest official Laravel starter kit. The check and check:fix scripts replace the old lint scripts.
- Improved the look with the official kit's new OKLCH color palette and a consistent focus outline.
- Changed the icons to the official Lucide package for Svelte. A few icons were renamed upstream and may look slightly different.
- Fixed email addresses on profile updates: they are now saved in lowercase, matching how Fortify signs people in.
- Changed cache locks to their own storage folder and trailing-slash redirects to a permanent 308 redirect, as in the official kit.
- Added feature tests for tenant management (list, edit and delete with its database), domains and their settings, sign-in features per domain, tenant invitations, maintenance mode and suspended workspaces, users and user invitations, permissions, roles, menus, notifications, language, appearance and passkeys.
- After updating, run npm install, and use npm run check:fix (or composer lint) where you used npm run lint:fix before.

</ReleaseCard>

<ReleaseCard kit="livewire" version="0.0.2" date="4 November 2026">

- Added a README with the setup steps, the default login users and the code quality commands.
- Added the SaaS Laravel Commercial License file to the kit.

</ReleaseCard>

<ReleaseCard kit="livewire" version="0.0.1" date="3 November 2026">

- Added the Livewire starter kit: the same SaaS features as the other kits (database-per-tenant multi-tenancy, authentication with two-factor and passkeys, roles and permissions, user and tenant invitations, menus, notifications and 17 languages) with a Livewire 4, Blade, Alpine.js and Flux UI frontend.
- Added validation with Laravel Form Requests instead of data objects, so every form uses the same rules as a normal HTTP request.
- Added shared common components for buttons, inputs, selects, checkboxes, modals and tooltips, so the UI library can be changed in one folder.
- Added Blade formatting checks, run with the lint command next to Pint.
- Added Pest feature tests for authentication, the dashboard and the profile and security settings, run in CI together with Pint, Blade formatting and Larastan.

</ReleaseCard>

<ReleaseCard kit="vue" version="1.5.1" date="30 October 2026">

- Fixed the GitHub Actions test workflow, which stopped at setup because it looked for a MySQL server. It now runs on SQLite.
- Fixed every static analysis error, so the code style, type and test checks all pass in CI.

</ReleaseCard>

<ReleaseCard kit="react" version="1.5.1" date="30 October 2026">

- Fixed the GitHub Actions test workflow, which stopped at setup because it looked for a MySQL server. It now runs on SQLite.
- Fixed every static analysis error, so the code style, type and test checks all pass in CI.

</ReleaseCard>

<ReleaseCard kit="svelte" version="1.5.1" date="30 October 2026">

- Fixed the GitHub Actions test workflow, which stopped at setup because it looked for a MySQL server. It now runs on SQLite.
- Fixed every static analysis error, so the code style, type and test checks all pass in CI.

</ReleaseCard>

<ReleaseCard kit="vue" version="1.5.0" date="30 October 2026">

- Fixed the dashboard and home page tests so the whole test suite passes again. The dashboard test now gives the user the dashboard permission, and the home page test expects the landing page.

</ReleaseCard>

<ReleaseCard kit="react" version="1.5.0" date="30 October 2026">

- Fixed the test suite so every test passes again. The dashboard, home page, layout settings and tenant tests now match the current permissions, the landing page and the tenant creation form.
- Fixed tenant tests that could fail when run together, by closing the tenant database connection after each test.

</ReleaseCard>

<ReleaseCard kit="svelte" version="1.5.0" date="30 October 2026">

- Fixed the test suite so every test passes again. The dashboard, home page, layout settings and tenant tests now match the current permissions, the landing page and the tenant creation form.
- Fixed tenant tests that could fail when run together, by closing the tenant database connection after each test.

</ReleaseCard>

<ReleaseCard kit="vue" version="1.4.0" date="19 October 2026">

- Added in-app notifications. A bell with an unread badge now sits next to the breadcrumbs and shows the latest notifications, with Mark all as read and a link to the new Notifications page.
- Added a Notifications page with All and Unread filters, mark as read, delete, clear all and pagination.
- Added a notification for super admins when an invited user accepts the invitation and joins.
- Added one service call to send your own notifications from any feature. Titles and messages can be translation keys, so every user reads them in their own language.
- Added a language switcher and a profile menu next to the notification bell, so users can change their language or open their settings from any page.
- Changed the profile menu to live in the header. The user section at the bottom of the sidebar is removed.
- Added notification translations in all 17 languages.
- After updating, run npm install, then run the new database migrations for the central app and for every tenant.

</ReleaseCard>

<ReleaseCard kit="react" version="1.4.0" date="19 October 2026">

- Added in-app notifications. A bell with an unread badge now sits next to the breadcrumbs and shows the latest notifications, with Mark all as read and a link to the new Notifications page.
- Added a Notifications page with All and Unread filters, mark as read, delete, clear all and pagination.
- Added a notification for super admins when an invited user accepts the invitation and joins.
- Added one service call to send your own notifications from any feature. Titles and messages can be translation keys, so every user reads them in their own language.
- Added a language switcher and a profile menu next to the notification bell, so users can change their language or open their settings from any page.
- Changed the profile menu to live in the header. The user section at the bottom of the sidebar is removed.
- Added notification translations in all 17 languages.
- After updating, run npm install, then run the new database migrations for the central app and for every tenant.

</ReleaseCard>

<ReleaseCard kit="svelte" version="1.4.0" date="19 October 2026">

- Added in-app notifications. A bell with an unread badge now sits next to the breadcrumbs and shows the latest notifications, with Mark all as read and a link to the new Notifications page.
- Added a Notifications page with All and Unread filters, mark as read, delete, clear all and pagination.
- Added a notification for super admins when an invited user accepts the invitation and joins.
- Added one service call to send your own notifications from any feature. Titles and messages can be translation keys, so every user reads them in their own language.
- Added a language switcher and a profile menu next to the notification bell, so users can change their language or open their settings from any page.
- Changed the profile menu to live in the header. The user section at the bottom of the sidebar is removed.
- Added notification translations in all 17 languages.
- After updating, run npm install, then run the new database migrations for the central app and for every tenant.

</ReleaseCard>

<ReleaseCard kit="vue" version="1.3.0" date="18 October 2026">

- Updated the frontend packages to their latest compatible versions, including Inertia 3.9, Vite 8.3, Reka UI 2.11, VueUse 15, Lucide 1.56, Laravel Passkeys 0.4 and vue-tsc 3.
- Updated ESLint to 9.39 with the Vue ESLint plugin 10, and TypeScript to 5.9. ESLint 10 and TypeScript 7 stay out until the lint and type-check tools support them.
- Fixed buttons, menu items, tabs and other clickable controls so they show a pointer cursor again, which Tailwind CSS v4 no longer adds by default.
- After updating, run npm install.

</ReleaseCard>

<ReleaseCard kit="react" version="1.3.0" date="18 October 2026">

- Updated the frontend packages to their latest compatible versions, including React 19.3, Inertia 3.9, Vite 8.3, the Radix UI components and Laravel Passkeys 0.4.
- Updated ESLint to 9.39 and TypeScript to 5.9. ESLint 10 and TypeScript 7 stay out until the lint and type-check tools support them.
- Fixed the Add Tenant page, which did not open, so you can create tenants again.
- Fixed buttons, menu items, tabs and other clickable controls so they show a pointer cursor again, which Tailwind CSS v4 no longer adds by default.
- After updating, run npm install.

</ReleaseCard>

<ReleaseCard kit="svelte" version="1.3.0" date="18 October 2026">

- Updated the frontend packages to their latest compatible versions, including Svelte 5.57, Inertia 3.9, Vite 8.3, Bits UI 2.19, Svelte Sonner 1.2, Lucide Svelte 1.0, Laravel Passkeys 0.4 and the Svelte Prettier plugin 4.
- Updated ESLint to 9.39 and TypeScript to 5.9. ESLint 10 and TypeScript 7 stay out until the lint and type-check tools support them.
- Fixed buttons, menu items, tabs and other clickable controls so they show a pointer cursor again, which Tailwind CSS v4 no longer adds by default.
- After updating, run npm install.

</ReleaseCard>

<ReleaseCard kit="vue" version="1.2.0" date="18 October 2026">

- Changed the minimum PHP version to 8.4. The included test tools already needed PHP 8.4, so the kit now says so, and automatic dependency updates run on the right PHP version.
- If you still run PHP 8.3, upgrade to PHP 8.4 or newer before updating.

</ReleaseCard>

<ReleaseCard kit="react" version="1.2.0" date="18 October 2026">

- Changed the minimum PHP version to 8.4. The included test tools already needed PHP 8.4, so the kit now says so, and automatic dependency updates run on the right PHP version.
- If you still run PHP 8.3, upgrade to PHP 8.4 or newer before updating.

</ReleaseCard>

<ReleaseCard kit="svelte" version="1.2.0" date="18 October 2026">

- Changed the minimum PHP version to 8.4. The included test tools already needed PHP 8.4, so the kit now says so, and automatic dependency updates run on the right PHP version.
- If you still run PHP 8.3, upgrade to PHP 8.4 or newer before updating.

</ReleaseCard>

<ReleaseCard kit="vue" version="1.1.0" date="11 October 2026">

- Updated all Composer dependencies to their latest versions, including Laravel 13.35, Inertia Laravel 3.5, Fortify 1.41, Pest 5.3, Larastan 3.13 and Laravel Boost 2.10.
- Added a Composer script that raises your dependency versions to the latest releases in one step.
- Fixed the settings and setup redirects, so the generated route types pass type checking with Laravel 13.35.
- Improved the Laravel Boost AI guidelines and skills to Boost 2.10, including the new testing best practices skill.
- Fixed the AI guideline files and skills to only cover Vue, so AI agents no longer load the other frameworks' skills.
- Changed the example environment file to leave the database password empty, the same as the React and Svelte kits. Your existing environment file is not changed.
- Improved the README with a link to the documentation, the default login users, and a reminder to keep your copy of the kit in a private repository. The Laravel logo at the top is removed.
- After updating, reinstall your Composer packages.

</ReleaseCard>

<ReleaseCard kit="react" version="1.1.0" date="11 October 2026">

- Updated all Composer dependencies to their latest versions, including Laravel 13.35, Inertia Laravel 3.5, Fortify 1.41, Pest 5.3, Larastan 3.13 and Laravel Boost 2.10.
- Added a Composer script that raises your dependency versions to the latest releases in one step.
- Fixed the settings and setup redirects, so the generated route types pass type checking with Laravel 13.35.
- Improved the Laravel Boost AI guidelines and skills to Boost 2.10, including the new testing best practices skill.
- Fixed the AI guideline files and skills to only cover React, so AI agents no longer load the other frameworks' skills.
- Improved the README with a link to the documentation, the default login users, and a reminder to keep your copy of the kit in a private repository. The Laravel logo at the top is removed.
- After updating, reinstall your Composer packages.

</ReleaseCard>

<ReleaseCard kit="svelte" version="1.1.0" date="11 October 2026">

- Updated all Composer dependencies to their latest versions, including Laravel 13.35, Inertia Laravel 3.5, Fortify 1.41, Pest 5.3, Larastan 3.13 and Laravel Boost 2.10.
- Added a Composer script that raises your dependency versions to the latest releases in one step.
- Fixed the settings and setup redirects, so the generated route types pass type checking with Laravel 13.35.
- Improved the Laravel Boost AI guidelines and skills to Boost 2.10, including the new testing best practices skill.
- Fixed the AI guideline files and skills to only cover Svelte, so AI agents no longer load the other frameworks' skills.
- Improved the README with a link to the documentation, the default login users, and a reminder to keep your copy of the kit in a private repository. The Laravel logo at the top is removed.
- After updating, reinstall your Composer packages.

</ReleaseCard>

<ReleaseCard kit="vue" version="1.0.2" date="2 October 2026">

- Changed the repository location to the ERAG GitHub organization. After updating, point your upstream remote to the new repository address.

</ReleaseCard>

<ReleaseCard kit="react" version="1.0.2" date="2 October 2026">

- Changed the repository location to the ERAG GitHub organization. After updating, point your upstream remote to the new repository address.

</ReleaseCard>

<ReleaseCard kit="svelte" version="1.0.2" date="2 October 2026">

- Changed the repository location to the ERAG GitHub organization. After updating, point your upstream remote to the new repository address.

</ReleaseCard>

<ReleaseCard kit="vue" version="1.0.1" date="29 September 2026">

- Improved the README to clone the kit into a folder named after the framework, which matches the kit's local domain in Laravel Herd.

</ReleaseCard>

<ReleaseCard kit="react" version="1.0.1" date="29 September 2026">

- Improved the README to clone the kit into a folder named after the framework, which matches the kit's local domain in Laravel Herd.

</ReleaseCard>

<ReleaseCard kit="svelte" version="1.0.1" date="29 September 2026">

- Improved the README to clone the kit into a folder named after the framework, which matches the kit's local domain in Laravel Herd.

</ReleaseCard>

<ReleaseCard kit="vue" version="1.0.0" date="28 September 2026">

- Changed the SaaS Laravel Commercial License to name ERAG (previously ERAG Technologies) as the copyright holder. The license terms are unchanged.

</ReleaseCard>

<ReleaseCard kit="react" version="1.0.0" date="28 September 2026">

- Changed the SaaS Laravel Commercial License to name ERAG (previously ERAG Technologies) as the copyright holder. The license terms are unchanged.

</ReleaseCard>

<ReleaseCard kit="svelte" version="1.0.0" date="28 September 2026">

- Changed the SaaS Laravel Commercial License to name ERAG (previously ERAG Technologies) as the copyright holder. The license terms are unchanged.

</ReleaseCard>

---
title: "Testing with Pest, Larastan & Pint"
description: "Every feature in the kits has Pest feature tests. See what they cover, plus Larastan, Pint, Vite+ checks, the composer test pipeline and the AI rules."
---

# Testing

Each kit comes with a test suite and code quality checks. `composer test` runs them all, locally or in CI.

<KeyIdea title="Every feature is tested">

Every feature in the kit has Pest feature tests: more than 220 tests in each kit, covering the central app and the tenant workspaces. When you change something, the suite tells you right away if sign-in, tenants, permissions or anything else broke.

</KeyIdea>

| Tool | Purpose |
| --- | --- |
| Pest 5 + `pestphp/pest-plugin-laravel` | Feature and unit tests |
| Larastan (PHPStan) | Static analysis |
| Pint | PHP code style |
| Vite+ (Oxlint and Oxfmt) + framework type checker | Frontend lint, format and types in the Vue, React and Svelte kits (`npm run check`, `npm run types:check`) |
| blade-formatter | Blade formatting in the Livewire kit (`npm run lint`) |

## What the tests cover

| Area | What the tests check |
| --- | --- |
| Authentication | Login, registration, password reset, password confirmation, email verification, two-factor challenge and passkeys |
| Settings | Profile, security, language, appearance and layout settings |
| Tenants | Creating, listing, editing and deleting tenants (including the tenant database), and the tenant details page |
| Domains | Adding, removing and choosing the primary domain, the app name and default language per domain, and the tenant admin's password |
| Sign-in features per domain | Turning registration or password reset off on one domain blocks it there and leaves other domains alone |
| Invitations | Sending, resending and accepting tenant and user invitations, plus expired and tampered links |
| Tenant isolation | Central and tenant accounts can't sign in to each other, one tenant can't sign in to another, and unknown domains return 404 |
| Maintenance and suspension | The maintenance page and message, the bypass link, the IP allow list, and suspended workspaces |
| Users, roles and permissions | Creating, editing and deleting users and roles, per-user permissions, and that the super-admin role can't be deleted |
| Menus | The menus page, reordering and resetting to the defaults |
| Notifications | Listing, marking as read, deleting and clearing, and users only seeing their own notifications |
| Access control | Guests are sent to the login page, and users without the right permission get a 403 |

## Structure

```text
tests/
├── Feature/
│   ├── Auth/            # Authentication, EmailVerification, PasswordConfirmation, PasswordReset,
│   │                    # Registration, TwoFactorChallenge, VerificationNotification
│   ├── Settings/        # ProfileUpdate, Security, Language, Appearance, LayoutSetting, Passkey
│   ├── Tenancy/         # TenantCreation, TenantManagement, TenantDomain, TenantAuthFeature,
│   │                    # TenantInvitation, TenantMaintenance, TenantStatus, TenantAuthentication
│   ├── Users/           # UserManagement, UserInvitation, UserPermission
│   ├── Roles/           # RoleManagement
│   ├── Menus/           # Menu
│   ├── Notifications/   # Notification
│   └── DashboardTest.php
├── Unit/ExampleTest.php
├── Pest.php             # Shared setup and helpers (tenant and permission helpers)
└── TestCase.php         # skipUnlessFortifyHas() helper
```

::: tip Removing a Fortify feature
If you remove a feature from `config/fortify.php`, its auth tests skip instead of failing. That's what the `skipUnlessFortifyHas($feature)` helper in `tests/TestCase.php` is for.
:::

## Test environment

Tests use an in-memory SQLite database, so they never touch your MySQL data. These are the overrides in `phpunit.xml`:

| Key | Value |
| --- | --- |
| `DB_CONNECTION` / `DB_DATABASE` | `sqlite` / `:memory:` |
| `CACHE_STORE` | `array` |
| `SESSION_DRIVER` | `array` |
| `QUEUE_CONNECTION` | `sync` |
| `MAIL_MAILER` | `array` |
| `BCRYPT_ROUNDS` | `4` |

## Commands

| To run | Command |
| --- | --- |
| All Pest tests | `php artisan test --compact` |
| One folder | `php artisan test --compact tests/Feature/Auth` |
| One test | `php artisan test --compact --filter="users can authenticate"` |
| The full CI check | `composer test` |

`composer test` runs these steps in order:

<FlowDiagram label="composer test steps" :nodes="['`config:clear`', { label: '`lint:check`', note: 'Pint + frontend checks' }, { label: '`types:check`', note: 'PHPStan' }, '`php artisan test`']" />

- In the Vue, React and Svelte kits, `lint:check` runs Pint, `npm run check` and `npm run types:check`. The Vue kit also runs `wayfinder:generate --with-form` first.
- In the Livewire kit, `lint:check` runs Pint and `npm run lint` (blade-formatter).
- `composer ci:check` runs `composer test` without a process timeout.

Frontend type checking runs with `npm run types:check`. Each kit uses its framework's checker:

| Kit | Type checker |
| --- | --- |
| Vue | `vue-tsc --noEmit` |
| React | `tsc --noEmit` |
| Svelte | `svelte-check --tsconfig ./tsconfig.json` |

## Writing tests

```bash
php artisan make:test --pest ProjectTest          # tests/Feature/ProjectTest.php
php artisan make:test --pest --unit ProjectTest   # tests/Unit/ProjectTest.php
```

Here's a feature test for a page that needs a permission:

```php
use App\Models\User;

test('users with permission can view the users page', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(
        Spatie\Permission\Models\Permission::findOrCreate('View Users', 'web')
    );

    $this->actingAs($user)->get(route('users.index'))->assertOk();
});
```

To test tenant behaviour, create a tenant, switch into it with `tenancy()->initialize($tenant)` or `$tenant->run(...)`, and end tenancy in `afterEach`. Every kit has examples in `tests/Feature/Tenancy`, and `tests/Pest.php` has helpers for tenants and permissions.

## AI agent rules about tests

The kits include Laravel Boost guidelines for AI coding agents: `CLAUDE.md` for Claude Code and `AGENTS.md` for Codex, Junie and other agents. Both files have the same Test Enforcement rules:

- Add or update tests for behaviour and logic changes when a test gives real regression coverage. Copy, styling and layout-only changes don't need tests.
- Run the affected tests with `php artisan test --compact` and make sure they pass.
- Use Pest (`php artisan make:test --pest`), use factories, and never delete tests without approval.

::: tip Align the rules with your team
Edit both files so they match how your team works. Keep in mind that `php artisan boost:update` may regenerate them, and it runs after `composer update`.
:::

The Vue kit also has project rules for agents in `.ai/rules/`. For example, `.ai/rules/general.md` says new code shouldn't contain code comments.

For the same setup explained step by step with this code, read the [Laravel multi-tenancy tutorial](/guides/laravel-multi-tenancy-tutorial.html).

<RelatedPages :links="[
  { text: 'Commands', link: '/docs/reference/commands#composer-scripts', desc: 'Every Composer, npm and Artisan command in one place.' },
  { text: 'Local development', link: '/docs/getting-started/local-development#tests-and-checks', desc: 'Running the tests and checks during your first setup.' },
  { text: 'Multi-tenancy', link: '/docs/core/multi-tenancy#working-in-tenant-context-from-code', desc: 'Running code inside a tenant, which tenant tests also need.' }
]" />

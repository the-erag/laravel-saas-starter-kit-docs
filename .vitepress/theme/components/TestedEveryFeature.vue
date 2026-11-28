<script setup lang="ts">
import { computed, ref } from 'vue';
import SectionHeading from './SectionHeading.vue';
import SlIcon from './SlIcon.vue';

type Snippet = { key: string; tab: string; file: string; folder: string; name: string; code: string };

// Real tests from the Vue kit's tests/Feature folder.
const snippets: Snippet[] = [
  {
    key: 'isolation',
    tab: 'Tenant isolation',
    folder: 'Tenancy',
    file: 'TenantAuthenticationTest.php',
    name: 'tenant a credentials cannot authenticate on tenant b domain',
    code: String.raw`test('tenant a credentials cannot authenticate on tenant b domain', function () {
    $service = app(TenantService::class);

    $tenantA = $service->createTenant(tenantRegisterData([
        'domain' => 'tenanta',
        'email' => 'user@a.com',
    ]));
    $service->updateAdminPassword($tenantA, 'Password123!');

    $tenantB = $service->createTenant(tenantRegisterData([
        'domain' => 'tenantb',
        'email' => 'user@b.com',
    ]));

    $domainB = $tenantB->domains->first()->domain;

    $response = $this->from("http://{$domainB}/login")->post("http://{$domainB}/login", [
        'email' => 'user@a.com',
        'password' => 'Password123!',
    ]);

    $response->assertSessionHasErrors('email');
    expect(auth('tenant')->check())->toBeFalse();
});`,
  },
  {
    key: 'delete',
    tab: 'Delete a tenant',
    folder: 'Tenancy',
    file: 'TenantManagementTest.php',
    name: 'deleting a tenant removes its row, domains and database',
    code: String.raw`test('deleting a tenant removes its row, domains and database', function () {
    $tenant = app(TenantService::class)->createTenant(tenantRegisterData());
    $databasePath = database_path($tenant->database()->getName());

    expect(File::exists($databasePath))->toBeTrue();

    $this->actingAs(userWithPermissions(['Delete Tenant']))
        ->delete(route('tenants.destroy', $tenant))
        ->assertRedirect(route('tenants.index'));

    $this->assertModelMissing($tenant);
    expect(Domain::query()->where('tenant_id', $tenant->id)->exists())->toBeFalse()
        ->and(File::exists($databasePath))->toBeFalse();
});`,
  },
  {
    key: 'features',
    tab: 'Sign-in per domain',
    folder: 'Tenancy',
    file: 'TenantAuthFeatureTest.php',
    name: 'turning registration off blocks registration on that domain only',
    code: String.raw`test('turning registration off blocks registration on that domain only', function () {
    $service = app(TenantService::class);
    $acme = $service->createTenant(tenantRegisterData());
    $beta = $service->createTenant(tenantRegisterData([
        'company' => 'Beta Corp',
        'domain' => 'beta',
        'email' => 'admin@beta.com',
    ]));

    $acmeDomain = $acme->domains->first();
    $acmeDomain->update(['auth_features' => authFeaturesPayload([Features::registration() => false])['features']]);

    getOnDomain($acmeDomain->domain, '/register')->assertNotFound();
    getOnDomain($beta->domains->first()->domain, '/register')->assertOk();
    getOnDomain(config('tenancy.domain'), '/register')->assertOk();
});`,
  },
  {
    key: 'suspended',
    tab: 'Suspended workspace',
    folder: 'Tenancy',
    file: 'TenantStatusTest.php',
    name: 'signed in users of a suspended workspace are blocked',
    code: String.raw`test('signed in users of a suspended workspace are blocked', function () {
    $tenant = app(TenantService::class)->createTenant(tenantRegisterData(['workspace_status' => 'suspended']));

    $this->actingAs(tenantAdmin($tenant), 'tenant')
        ->get("http://{$tenant->domains->first()->domain}/dashboard")
        ->assertForbidden()
        ->assertInertia(fn (Assert $page) => $page->component('auth/Suspended'));
});`,
  },
];

const tree: { folder: string; files: string[] }[] = [
  { folder: 'Auth', files: ['Authentication', 'EmailVerification', 'PasswordConfirmation', 'PasswordReset', 'Registration', 'TwoFactorChallenge', 'VerificationNotification'] },
  { folder: 'Menus', files: ['Menu'] },
  { folder: 'Notifications', files: ['Notification'] },
  { folder: 'Roles', files: ['RoleManagement'] },
  { folder: 'Settings', files: ['Appearance', 'Language', 'LayoutSetting', 'Passkey', 'ProfileUpdate', 'Security', 'SettingsRedirect'] },
  { folder: 'Tenancy', files: ['TenantAuthFeature', 'TenantAuthentication', 'TenantCreation', 'TenantDomain', 'TenantInvitation', 'TenantMaintenance', 'TenantManagement', 'TenantStatus'] },
  { folder: 'Users', files: ['UserInvitation', 'UserManagement', 'UserPermission'] },
];

const points = [
  { title: 'Over 220 tests per kit', text: 'Every feature is covered, in the Vue, React, Svelte and Livewire kits alike.' },
  { title: 'Central app and tenants', text: 'Tests create real tenants with their own databases and hit their domains.' },
  { title: 'Ready for your features', text: 'Helpers in tests/Pest.php make a test for your next feature a few lines.' },
];

const activeKey = ref(snippets[0].key);
const active = computed(() => snippets.find((snippet) => snippet.key === activeKey.value) ?? snippets[0]);

function select(file: string): void {
  const match = snippets.find((snippet) => snippet.file === `${file}Test.php`);

  if (match) {
    activeKey.value = match.key;
  }
}

function escape(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// A tiny highlighter for the PHP shown here: strings, variables, keywords, methods and classes.
const token = /('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|(\$[A-Za-z_]\w*)|\b(function|fn|true|false|null|new|return)\b|(->|::)([A-Za-z_]\w*)|\b([A-Z][A-Za-z]+)(?=::|\s*\$|\))|\b([a-z_][A-Za-z_]*)(?=\()/g;

function highlight(code: string): string[] {
  return code.split('\n').map((line) =>
    line.replace(token, (match, string, variable, keyword, arrow, member, klass, call) => {
      if (string) {
        return `<span class="t-str">${escape(string).replace(/\{(\$[A-Za-z_][\w>-]*(?:\(\))?(?:-&gt;[\w]+(?:\(\))?)*)\}/g, '<span class="t-var">{$1}</span>')}</span>`;
      }

      if (variable) {
        return `<span class="t-var">${variable}</span>`;
      }

      if (keyword) {
        return `<span class="t-key">${keyword}</span>`;
      }

      if (arrow) {
        return `<span class="t-op">${escape(arrow)}</span><span class="t-fn">${member}</span>`;
      }

      if (klass) {
        return `<span class="t-class">${klass}</span>`;
      }

      if (call) {
        return `<span class="t-fn">${call}</span>`;
      }

      return escape(match);
    }),
  );
}

const lines = computed(() => highlight(active.value.code));
</script>

<template>
  <section class="sl-section tested">
    <div class="sl-container">
      <SectionHeading
        :center="false"
        eyebrow="Tested"
        title="Every feature ships with Pest tests"
        lead="Over 220 Pest feature tests in every kit check the central app and each tenant workspace. Change the code, run one command, and you know right away if sign-in, tenants or permissions broke."
      />

      <div class="ide">
        <div class="ide-bar">
          <span class="ide-dots" aria-hidden="true"><i /><i /><i /></span>
          <span class="ide-title">tests/Feature/{{ active.folder }}/{{ active.file }}</span>
          <div class="ide-tabs" role="tablist" aria-label="Example tests">
            <button
              v-for="snippet in snippets"
              :key="snippet.key"
              type="button"
              role="tab"
              :aria-selected="activeKey === snippet.key"
              :class="{ active: activeKey === snippet.key }"
              @click="activeKey = snippet.key"
            >
              {{ snippet.tab }}
            </button>
          </div>
        </div>

        <div class="ide-body">
          <div class="explorer">
            <div class="explorer-head">tests/Feature</div>
            <ul class="tree">
              <li v-for="folder in tree" :key="folder.folder">
                <span class="tree-folder"><span class="tree-folder-icon" />{{ folder.folder }}</span>
                <ul>
                  <li v-for="file in folder.files" :key="file">
                    <button
                      type="button"
                      class="tree-file"
                      :class="{ 'is-active': active.file === `${file}Test.php`, 'is-link': snippets.some((snippet) => snippet.file === `${file}Test.php`) }"
                      :tabindex="snippets.some((snippet) => snippet.file === `${file}Test.php`) ? 0 : -1"
                      @click="select(file)"
                    >
                      <span class="tree-check"><SlIcon name="check" :size="10" /></span>{{ file }}Test.php
                    </button>
                  </li>
                </ul>
              </li>
            </ul>
          </div>

          <div class="editor">
            <div class="code" role="tabpanel">
              <div v-for="(line, index) in lines" :key="`${active.key}-${index}`" class="code-line">
                <span class="code-number">{{ index + 1 }}</span>
                <span class="code-text" v-html="line || ' '" />
              </div>
            </div>
            <pre class="terminal"><code><span class="t-prompt">$</span> php artisan test --filter="{{ active.name }}"

  <span class="t-pass">PASS</span> Tests\Feature\{{ active.folder }}\{{ active.file.replace('.php', '') }}
  <span class="t-ok">✓</span> {{ active.name }}

  <span class="t-dim">Full suite in the Vue kit:</span> <span class="t-ok">229 passed</span> <span class="t-dim">(1,032 assertions)</span></code></pre>
          </div>
        </div>
      </div>

      <div class="points">
        <div v-for="point in points" :key="point.title" class="point">
          <span class="point-icon"><SlIcon name="check" :size="14" /></span>
          <div>
            <h3 class="point-title">{{ point.title }}</h3>
            <p class="sl-text point-text">{{ point.text }}</p>
          </div>
        </div>
      </div>

      <p class="links">
        <a class="sl-link" href="/docs/core/testing.html">What the tests cover →</a>
      </p>
    </div>
  </section>
</template>

<style scoped>
.tested {
  padding-top: 24px;
}

.ide {
  overflow: hidden;
  border: 1px solid #27272a;
  border-radius: var(--sl-radius);
  background: #0b0b0f;
  box-shadow: var(--sl-shadow-lg);
}

.ide-bar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 14px;
  border-bottom: 1px solid #27272a;
  background: #121217;
}

.ide-dots {
  display: inline-flex;
  flex-shrink: 0;
  gap: 6px;
}

.ide-dots i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ff5f57;
}

.ide-dots i:nth-child(2) {
  background: #febc2e;
}

.ide-dots i:nth-child(3) {
  background: #28c840;
}

.ide-title {
  overflow: hidden;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  color: #71717a;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ide-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-left: auto;
}

.ide-tabs button {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  color: #a1a1aa;
  transition: background-color 0.2s, color 0.2s;
}

.ide-tabs button:hover {
  color: #fafafa;
}

.ide-tabs button.active {
  background: #27272a;
  color: #fafafa;
}

.ide-body {
  display: grid;
  grid-template-columns: 310px minmax(0, 1fr);
  height: 560px;
}

.explorer {
  min-height: 0;
  overflow: auto;
  border-right: 1px solid #27272a;
  background: #101015;
}

.explorer-head {
  padding: 12px 16px 6px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #71717a;
}

.tree,
.tree ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.tree {
  padding: 4px 8px 16px;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
}

.tree-folder {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  color: #d4d4d8;
}

.tree-folder-icon {
  width: 14px;
  height: 11px;
  border-radius: 2px;
  background: #a78bfa;
  opacity: 0.85;
}

.tree-file {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 3px 8px 3px 30px;
  border-radius: 6px;
  font: inherit;
  text-align: left;
  overflow: hidden;
  color: #8b8b94;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: default;
}

.tree-file.is-link {
  color: #d4d4d8;
  cursor: pointer;
}

.tree-file.is-link:hover {
  background: #1c1c22;
}

.tree-file.is-active {
  background: #27272a;
  color: #fafafa;
}

.tree-check {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: rgba(52, 211, 153, 0.16);
  color: #34d399;
}

.editor {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.code {
  flex: 1;
  min-height: 0;
  padding: 16px 0;
  overflow: auto;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  line-height: 1.7;
  color: #e4e4e7;
}

.code-line {
  display: flex;
  padding-right: 20px;
  white-space: pre;
}

.code-number {
  flex-shrink: 0;
  width: 44px;
  padding-right: 16px;
  text-align: right;
  color: #52525b;
  user-select: none;
}

.code :deep(.t-str) {
  color: #a5d6a7;
}

.code :deep(.t-var) {
  color: #f9a8d4;
}

.code :deep(.t-key) {
  color: #c4b5fd;
}

.code :deep(.t-op) {
  color: #71717a;
}

.code :deep(.t-fn) {
  color: #93c5fd;
}

.code :deep(.t-class) {
  color: #fcd34d;
}

.terminal {
  flex-shrink: 0;
  margin: 0;
  padding: 14px 20px 16px;
  overflow-x: auto;
  border-top: 1px solid #27272a;
  background: #08080b;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.7;
  color: #e4e4e7;
}

.t-prompt {
  color: #a78bfa;
}

.t-pass {
  padding: 0 6px;
  border-radius: 4px;
  background: #34d399;
  font-weight: 700;
  color: #0b0b0f;
}

.t-ok {
  color: #34d399;
}

.t-dim {
  color: #71717a;
}

.points {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin-top: 28px;
}

.point {
  display: flex;
  gap: 12px;
}

.point-icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 24px;
  height: 24px;
  margin-top: 1px;
  border-radius: 50%;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}

.point-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.point-text {
  margin-top: 4px;
  font-size: 14px;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  margin-top: 24px;
}

@media (max-width: 960px) {
  .ide-bar {
    flex-wrap: wrap;
  }

  .ide-tabs {
    margin-left: 0;
  }

  .ide-body {
    grid-template-columns: 1fr;
    height: auto;
  }

  .explorer {
    display: none;
  }

  .code {
    max-height: 420px;
  }

  .points {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .code {
    font-size: 12px;
  }

  .code-number {
    width: 34px;
    padding-right: 12px;
  }

  .terminal {
    padding: 12px 16px;
    font-size: 11.5px;
  }
}
</style>

---
title: Build and Develop Apps
description: Build Datadog Apps with Bits AI in App Builder, an AI coding agent, or the CLI.
further_reading:
- link: "/actions/datadog_apps/"
  tag: "Documentation"
  text: "Apps"
- link: "/actions/datadog_apps/embed_apps/"
  tag: "Documentation"
  text: "Embed Apps"
- link: "/bits_ai/bits_code/"
  tag: "Documentation"
  text: "Bits Code"
---

Build an app with Bits AI in App Builder, or develop locally with an AI coding agent or the CLI. You can't edit these apps in the Classic drag-and-drop editor or convert them to Classic apps.

## Build an app with Bits AI

You can build an app in App Builder by prompting [Bits Code][1]. Apps built with Bits AI are code-based. In the [App list][2], they appear as {{< ui >}}Apps AI{{< /ui >}} in the {{< ui >}}Built With{{< /ui >}} column.

To publish your app and use it across Datadog, you need a connected GitHub repository. The repository must include the Datadog Apps deploy workflow and deploy credentials. Complete the prerequisites and [repository setup](#set-up-a-repository-for-your-apps) before following the build steps.

### Bits AI prerequisites

To build and publish an app with Bits AI, you need:

- The Datadog GitHub App installed on the GitHub organization or personal account that stores your apps. For more information, see [Bits Code setup][3].
- Your GitHub account connected to Datadog through the {{< ui >}}Setup Guide{{< /ui >}}.
- Write access to a GitHub repository with the Datadog Apps deploy workflow and the `DATADOG_API_KEY` and `DATADOG_APP_KEY` repository secrets. See [Set up a repository for your apps](#set-up-a-repository-for-your-apps).
- [AI credits][4] enabled for your organization.
- The [Bits Code Write (`bits_dev_write`) permission][5].
- The [Apps View and Apps Write permissions][6].
- Permission for Bits Code to download npm packages.

To allow package downloads, select {{< ui >}}Default Allowlist{{< /ui >}} in the [{{< ui >}}Internet Access{{< /ui >}}][7] section of Bits Code settings. Custom allowlists that allow `registry.npmjs.org` also work. If your repository overrides this setting, its policy must allow package downloads. If you can't change the setting, contact a Datadog admin.

### Set up a repository for your apps

When you merge a pull request, the repository's deploy workflow publishes your app with the `DATADOG_API_KEY` and `DATADOG_APP_KEY` secrets. The app publishes to the Datadog organization that the keys belong to. If either key is missing, merging a pull request doesn't publish your app.

Use one of the following repositories:

- **Organization repository**: Requires GitHub Enterprise. Ask a Datadog admin to click {{< ui >}}Create Repo{{< /ui >}} in the {{< ui >}}Setup Guide{{< /ui >}} and create an organization repository for Datadog Apps. Datadog adds the deploy workflow and keys during setup.
- **Personal repository**: Create a private repository on your personal GitHub.com account. See the following steps.
- **Existing repository**: Use a repository that already has the Datadog Apps deploy workflow and both key secrets, such as one that a teammate set up.

To create a personal repository:

1. Install Node.js 22.18 or later in the Node.js 22 release line, or Node.js 23.6 or later. Install the [GitHub CLI][8] (`gh`), and sign in to your GitHub account with `gh auth login`.
1. In the Datadog organization where you want to publish your apps, create an API key and an application key with [Actions API Access][9] enabled.
1. Run the following command:
   ```shell
   npm create @datadog/apps@latest -- datadog-apps --monorepo --github-repo <GITHUB_USERNAME>/datadog-apps --site <DATADOG_SITE>
   ```
   Replace `<GITHUB_USERNAME>` with your GitHub username, and `<DATADOG_SITE>` with your Datadog site, such as `{{< region-param key="dd_site" >}}`. The command creates a private `datadog-apps` repository with the deploy workflow, and pushes it to GitHub.
1. When the command asks whether to set the Datadog deploy secrets, confirm, and enter your API key and application key.
1. If the Datadog GitHub App has access to selected repositories only, add the `datadog-apps` repository to its access list in GitHub.

### Build and publish an app

When setup is needed, App Builder opens the {{< ui >}}Setup Guide{{< /ui >}}. The guide helps you connect your GitHub account, set up a repository, and allow package installs. Authorize your GitHub organization's SSO if prompted. To reopen the guide, click {{< ui >}}Required Steps{{< /ui >}}, or open {{< ui >}}Settings{{< /ui >}} > {{< ui >}}GitHub & Repositories{{< /ui >}}.

1. In the [App list][2], click {{< ui >}}New App{{< /ui >}} > {{< ui >}}Build with Bits AI{{< /ui >}}.
1. If the {{< ui >}}Setup Guide{{< /ui >}} opens, connect your GitHub account, set up your repository, and complete {{< ui >}}Allow package installs{{< /ui >}}.
1. In the {{< ui >}}Repository{{< /ui >}} dropdown, select your repository.
1. In the prompt field, describe the app you want to build. Optionally, select a model.
1. As Bits Code works, view your app in the {{< ui >}}Preview{{< /ui >}} tab, and view its code in the {{< ui >}}Files{{< /ui >}} tab.
1. When the app is ready, click {{< ui >}}Create PR{{< /ui >}}. Review the title, branch name, and description, then click {{< ui >}}Create{{< /ui >}}.
1. Review and merge the pull request in GitHub. Merging the pull request triggers a GitHub Action that uploads and publishes the app.

The {{< ui >}}Preview{{< /ui >}} tab shows a live preview of your app, which runs on a temporary sandbox:

- If the sandbox shuts down, click {{< ui >}}Restart preview{{< /ui >}}. The restarted preview shows this session's version of the app.
- If the sandbox shuts down before you save the app to a repository, Bits Code rebuilds the app. The rebuilt app might look different.

After the GitHub Action succeeds, your app appears as {{< ui >}}Published{{< /ui >}} in the [App list][2].

To change a published app, open it and prompt Bits Code again, then create and merge a new pull request. If a pull request is still open, click {{< ui >}}Update PR{{< /ui >}} to add your changes to it.

**Preview without a repository**: You can build and preview an app without a repository by selecting {{< ui >}}No repository{{< /ui >}}. To publish it, click {{< ui >}}Save to Repo{{< /ui >}} and complete the [repository setup](#set-up-a-repository-for-your-apps). Select your repository and click {{< ui >}}Attach to Repository{{< /ui >}}. Wait for Bits Code to save the app and open a pull request, then review and merge it in GitHub.

## Build an app with an AI coding agent

The [`datadog-app` agent skill][10] gives AI coding agents guidance on Datadog Apps workflows, including scaffolding, local development, uploads, publishing, CI/CD, troubleshooting, DDSQL, and Action Catalog usage. The skill is available in the [agent-skills GitHub repository][11].

The agent runs the [CLI workflow](#build-an-app-with-the-cli) for you. Start with the [local development prerequisites](#local-development-prerequisites).

### Install the `datadog-app` skill

```shell
npx skills add datadog-labs/agent-skills \
  --skill datadog-app \
  --full-depth -y
```

The `skills` CLI supports Claude Code, Codex, Cursor, Gemini CLI, OpenCode, and other coding agents. To target a specific agent, see the [skills CLI documentation][12]. If the skill does not appear after installation, restart your coding agent.

For a local coding agent without an interactive terminal, sign in from your terminal first:

```shell
npx @datadog/apps-cli auth login
```

### Example prompts

- `Scaffold a Datadog App called my-app.`
- `Run this Datadog App locally.`
- `Upload and publish this Datadog App.`
- `Set up CI/CD for this Datadog App.`
- `Troubleshoot this Datadog App authentication error.`
- `Add a table component to this Datadog App using DRUIDS.`
- `Add a timeseries chart of average CPU usage by host to this Datadog App.`

## Build an app with the CLI

Use the CLI to scaffold, develop, and upload your app from your local environment.

### Local development prerequisites

These prerequisites apply when you build an app locally with the CLI or an AI coding agent.

- **Node.js version 20.12.0 or later**. Check your version:
  ```shell
  node --version
  ```
- Optional: A Datadog **API key** and an **application key** with [Actions API Access][9] enabled. Required for API-key-backed build telemetry (build metrics and Error Tracking sourcemap uploads) and for CI/CD uploads. For instructions, see [API and Application Keys][13].

  To enable Actions API Access on an application key:

  1. Navigate to [**Organization Settings > Application Keys**][14].
  1. Select your application key.
  1. Enable **Actions API Access**.

### Scaffold an app

1. Run the scaffolding command to create an app:
   ```shell
   npm create @datadog/apps@latest
   ```
2. Follow the interactive prompts to configure your app name and template.

#### Generated app structure

The scaffolded project includes:

| File or directory | Description |
|---|---|
| `src/App.tsx` | Root UI component (React) |
| `src/**/*.backend.ts` | Backend functions that run server-side with access to [Datadog connections][15] |
| `vite.config.ts` | Build configuration with [`@datadog/vite-plugin`][16] pre-configured |
| `datadog-app.config.json` | App configuration, such as the Datadog site and the IDs of the connections that store [the app's secrets](#use-secrets-in-backend-functions) |
| `package.json` | Dependencies and scripts (`dev`, `build`, `upload`) |

### Develop your app locally

1. Start the development server:
   ```shell
   npm run dev
   ```
2. Open the URL shown in the terminal (for example, `http://localhost:5173/`) to preview your app.

When the dev server needs to call Datadog, such as when running a backend function locally, it uses OAuth by default. If authorization is required, the command opens a browser prompt. After authorization completes, the token is cached in your operating system credential store.

If you set both `DD_API_KEY` and `DD_APP_KEY`, the generated app uses those keys instead of OAuth.

### Build and upload your app

Use `npm run build` to build the app locally without uploading it. This is the recommended default for local development, where you typically don't want to upload every build.

Use `npm run upload` to build and upload the app to Datadog. This runs `vite build` with `DD_APPS_UPLOAD_ASSETS=1`.

```shell
npm run upload
```

Uploads use OAuth by default and may open a browser authorization flow the first time. If you set both `DD_API_KEY` and `DD_APP_KEY`, uploads use API and application key authentication instead.

The following environment variables are available:

| Variable | Description |
|---|---|
| `DD_API_KEY` | Optional. Datadog API key used with `DD_APP_KEY` for local development and uploads. Also enables API-key-backed build telemetry, such as build metrics and Error Tracking sourcemap uploads. |
| `DD_APP_KEY` | Optional. Application key used with `DD_API_KEY` for local development and uploads. |
| `DD_APPS_AUTH_METHOD` | Optional. Set to `oauth` or `apiKey` to override the generated app's authentication method. |
| `DD_APPS_VERSION_NAME` | Optional. The version name for the uploaded app version. Must be a unique string per app. If unset, Datadog assigns a version name. |
| `DD_APPS_UPLOAD_ASSETS` | If set, uploads built assets to Datadog. Set automatically by `npm run upload`. |

For production deployments, [set up CI/CD with GitHub Actions](#set-up-cicd-with-github-actions). [`DataDog/apps-github-action`][17] handles the upload step for you.

After a successful upload, the build output displays a URL where your app is accessible in Datadog.

## Develop your app

The following sections apply to apps built with Bits AI, an AI coding agent, or the CLI.

### Backend functions

Files matching `*.backend.ts` or `*.backend.js` contain backend functions. Backend functions run server-side with access to your [connections][15]. The frontend imports and calls them like standard ES modules.

Backend functions can call any action in Datadog's [Action Catalog][18] through the [`@datadog/action-catalog`][19] library. The Action Catalog provides reusable, prebuilt actions for interacting with cloud providers, SaaS tools, and the Datadog API. You can build on top of existing integrations instead of writing API clients from scratch.

The library is a fully typed TypeScript client that wraps integrations, including AWS, Azure, GCP, the Datadog API, GitHub, GitLab, Slack, Jira, PagerDuty, ServiceNow, OpenAI, Anthropic, and generic HTTP. Importing actions from `@datadog/action-catalog` gives you typed inputs and responses for each action.

You can view backend utilities through the [`@datadog/apps-backend`][20] package. Use utilities to help with common actions such as retrieving the invoking user's information.

   ```
import { getInitiatingUser, type User } from '@datadog/apps-backend/user';

export async function getCurrentUser(): Promise<User> {
    return getInitiatingUser();
}
   ```

{{% collapse-content title="Example backend function" level="h4" expanded=false %}}

Create a backend function that lists hosts through the Action Catalog:

**src/listHosts.backend.ts**
```typescript
import { listHosts, type ListHostsResponse } from '@datadog/action-catalog/dd/hosts';

export async function getHosts(filter?: string): Promise<ListHostsResponse> {
    const response = await listHosts({
        inputs: {
            filter: filter ?? '*',
            count: 10,
            include_hosts_metadata: true,
        },
    });
    return response;
}
```

Then call it from your app's `App.tsx`:

**src/App.tsx**
```tsx
import { useState, useEffect } from 'react';
import { getHosts } from './listHosts.backend';

function App() {
    const [hostCount, setHostCount] = useState<number>(0);

    useEffect(() => {
        getHosts().then((response) => {
            setHostCount(response.host_list?.length ?? 0);
        });
    }, []);

    return (
        <div style={{ padding: '2rem', textAlign: 'center' }}>
            <h1>Welcome to my-app</h1>
            <p>Monitoring {hostCount} hosts</p>
        </div>
    );
}

export default App;
```
{{% /collapse-content %}}

### Use secrets in backend functions

To call a service that isn't in the Action Catalog, such as a third-party API, store its credentials as secrets with the [`@datadog/apps-cli`][21] `secrets` commands. The CLI stores your app's secrets in a connection that it creates and attaches to the app for you. Backend functions read each secret as an environment variable.

Run the `secrets` commands from your app's project directory, where `datadog-app.config.json` is located.

#### Add a secret

Add a secret and enter its value at the hidden prompt:

```shell
npx @datadog/apps-cli secrets add --name <SECRET_NAME>
```

Replace `<SECRET_NAME>` with a valid environment variable name, such as `STRIPE_API_KEY`. The first time you add a secret, the CLI creates a connection for your app and adds its ID to `customCredentialIds` in `datadog-app.config.json`. The file stores only connection IDs, never secret values.

In scripts, use `--value-env` to read the value from an environment variable that's already set:

```shell
npx @datadog/apps-cli secrets add --name <SECRET_NAME> --value-env <ENV_VAR_NAME>
```

<div class="alert alert-warning">The <code>--value</code> option passes the secret value on the command line, where it can appear in shell history and process lists. Use the hidden prompt or <code>--value-env</code> instead.</div>

#### Read a secret in a backend function

Read the secret from `process.env`:

**src/externalApi.backend.ts**
```typescript
export async function getItems() {
    const response = await fetch('https://api.example.com/v1/items', {
        headers: { Authorization: `Bearer ${process.env.<SECRET_NAME>}` },
    });
    return response.json();
}
```

When you run the app locally, set the variable in the shell that starts the dev server:

```shell
<SECRET_NAME>="<YOUR_LOCAL_VALUE>" npm run dev
```

Start the dev server in a trusted project, from a shell that has only the credentials you want the app's code to access.

In deployed apps, Datadog resolves your app's secrets with the permissions of the app's [run-as identity][22]. If your app runs as a service account, such as one used for CI/CD, [give the service account access to your secrets](#give-a-service-account-access-to-secrets).

#### Manage secrets

| Command | Description |
|---|---|
| `secrets list` | List your app's secret names and connection IDs. Secret values are never displayed. |
| `secrets update --name <SECRET_NAME>` | Change a secret's value. Deployed apps use the new value without a new upload. |
| `secrets delete --name <SECRET_NAME>` | Delete a secret. Run without `--name` to choose between deleting one secret and deleting the app's connection with all of its secrets. |

Deleting a secret removes it from Datadog, not only from your app. If you delete the last secret in a connection, the CLI also deletes the connection.

#### Give a service account access to secrets

Your app's secrets are stored in a Custom Credentials connection, which has its own [permissions][23]. A service account doesn't automatically get access to this connection. Your app runs as a service account if, for example, a CI/CD pipeline uploaded it for the first time. In that case, the service account needs the `connections_resolve` permission and {{< ui >}}Resolver{{< /ui >}} access to the connection. Otherwise, backend functions that read secrets fail. The Datadog Admin Role and the Datadog Standard Role include the `connections_resolve` permission.

<div class="alert alert-info">To change a connection's permissions, you need <strong>Editor</strong> access to the connection.</div>

1. In a terminal, from your app's project directory, run `npx @datadog/apps-cli secrets list`. Note the name of your app's connection.
1. In Datadog, navigate to [**Actions > Connections**][24] and find your app's connection. Hover over it and click the padlock ({{< ui >}}Permissions{{< /ui >}}) icon.
1. Add the service account that your app runs as and give it {{< ui >}}Resolver{{< /ui >}} access, then save.
1. To verify, open your app from the [App list][2]. Click the cog ({{< ui >}}Settings{{< /ui >}}) icon, then click {{< ui >}}App Identity{{< /ui >}}. Confirm that the service account you added is listed under {{< ui >}}Run As{{< /ui >}}.

### UI components

Use [`@datadog/druids`][25] to build your app's UI with the same React components used across Datadog products, such as tables, buttons, charts, and forms. Building with DRUIDS helps your app match the look and feel of the rest of Datadog.

Install the library:
```shell
npm install @datadog/druids
```

Import components the same way you import any React component:
```tsx
import { Button } from '@datadog/druids';
```

DRUIDS requires React 18 or 19 as a peer dependency. For the set of available components, see the [package on npm][25].

<div class="alert alert-info">
DRUIDS components are for use in Datadog Apps and App Builder only. See the package's license for details.
</div>

### Datadog visualizations

Use the `DatadogVisualization` component from [`@datadog/apps-frontend`][26] to render native Datadog charts in your app. You can use it to replace a dashboard with an app, or to build an app that combines charts with your own UI and actions.

#### Requirements

Apps scaffolded from the default template include the required packages and DRUIDS setup. If you add charts to an existing app, check that it has:

- [`@datadog/apps-frontend`][26] version 0.0.13 or later, with [`@datadog/action-catalog`][19] installed alongside it.
- [`@datadog/vite-plugin`][16] version 3.4.0 or later. With older versions, charts display an error instead of data.
- The [DRUIDS][25] stylesheet and environment. Import `@datadog/druids/styles.css` once in your app's entry file, and render charts inside `DruidsEnvironmentWithThemeInput` from `@datadog/apps-frontend/druids/react`.
- A Content Security Policy that allows scripts and styles from `https://static.datadoghq.com`, if your app sets one. The chart renderer loads from this domain at runtime.

#### Render a chart

Pass a widget definition in the same JSON format as the [Dashboards API][27]. For example, to render a timeseries of CPU usage by host:

```tsx
import { DatadogVisualization } from '@datadog/apps-frontend/visualizations/react';

<DatadogVisualization
  height={320}
  definition={{
    type: 'timeseries',
    title: 'System CPU by host',
    requests: [{
      response_format: 'timeseries',
      formulas: [{ formula: 'q1' }],
      queries: [{ name: 'q1', data_source: 'metrics', query: 'avg:system.cpu.user{*} by {host}' }],
    }],
  }}
/>
```

Definitions use the public widget format, so you can reuse widget JSON from an existing dashboard. For the format of each widget, see [Graphing with JSON][28] and the [widget documentation][29].

#### Supported widgets and data sources

Charts query data through Datadog's public query actions, so they support:

- Widgets whose data comes from timeseries or scalar formula queries, such as [timeseries][30], [query value][31], top list, change, table, treemap, sunburst, scatterplot, and geomap widgets.
- Queries on the `metrics` and `cloud_cost` data sources, and on `logs`, `rum`, and `dora` events.

A widget that needs any other data, such as APM spans or security signals, displays an error in the chart. The following limitations also apply:

- Scalar queries support sorting by a single formula. Sorting a query table by a group column is not supported.
- The `minimum_interval` parameter and heatmap pushdown parameters are not supported. For these requests, Datadog selects the rollup interval.

Charts run queries with your app's execution identity: the viewing user's permissions by default, or the app's configured **Run as** identity. Charts don't require a connection. If the identity lacks permission to read the queried data, such as `logs_read_data`, the chart displays a permission error.

#### Time frame

By default, charts follow your app's shared time frame, which you can read and set with `useDatadogAppTimeFrame` from `@datadog/apps-frontend/timeframe/react`:

- When the app is embedded in a dashboard, notebook, APM service page, or other surface with a time frame, charts sync with that time frame.
- When the app runs on its own, charts show a live view of the past hour.
- When a viewer brushes a timeseries chart, all charts that use the shared time frame update.

To pin a chart to its own range, pass the `timeFrame` prop.

#### Props

| Prop | Description |
|------|-------------|
| `definition` | Required. The widget definition, in the Dashboards API widget format. |
| `timeFrame` | An absolute time range as `{ start, end, isLive }`, where `start` and `end` are in milliseconds and `isLive` is a Boolean. If omitted, the chart follows the app's shared time frame. |
| `onTimeFrameChange` | Called with the new range when a viewer brushes a timeseries chart. If you pass `timeFrame`, brushing is enabled only when you also pass this handler. |
| `height` | Chart height, in pixels or as a CSS length. Defaults to 300 pixels. CSS lengths need a parent element with a set size. |
| `theme` | `'light'` or `'dark'`. Defaults to `'light'`. |
| `title` | The chart's accessible name, used as its ARIA label. Defaults to `Datadog visualization`. |
| `className` | A CSS class for the chart container. |
| `onError` | Called when the inputs are invalid, the renderer can't load, or the renderer can't display the definition. Query failures, such as timeouts or rate limits, display inside the chart, as they do on dashboards. |

## Share embedded app state with deep links

When an app is [embedded][32], its URL state mirrors into the host page's URL. This includes routes, tabs, hash values, and query parameters. Copying and sharing that host URL opens the app to the same in-app state.

Deep links are automatically supported with the `DatadogAppProvider` wrapper. If deep links don't work in your app, install [`@datadog/apps-frontend`][26] and wrap the app in `DatadogAppProvider` in `main.tsx`:

```shell
npm install @datadog/apps-frontend@latest
```

```tsx
import { DatadogAppProvider } from '@datadog/apps-frontend/embedding/react';

function App() {
  return (
    <DatadogAppProvider>
      {/* your app */}
    </DatadogAppProvider>
  );
}
```

No other code changes are required. Any `history.pushState`, `history.replaceState`, or hash navigation in the app mirrors into the host page's URL automatically.

To turn off deep links, pass the `datadog.deep-links` module to `disabledModules`:

```tsx
<DatadogAppProvider disabledModules={['datadog.deep-links']}>
  {/* your app */}
</DatadogAppProvider>
```

<div class="alert alert-info">
Deep links capture only state stored in the app's URL. They do not capture React component state or data in local storage.
</div>

## Set up CI/CD with GitHub Actions

To automatically upload your app on every push to the `main` branch, use the [`DataDog/apps-github-action`][17] GitHub Action. This action builds your app and uploads it to Datadog.

CI/CD uploads require API and application key authentication. Create a Datadog API key and an application key with [Actions API Access][9] enabled, then store them as GitHub secrets.

If your app uses secrets and runs as the service account that CI/CD uses, [give the service account access to your secrets](#give-a-service-account-access-to-secrets).

If your organization is not on US1 (`datadoghq.com`), set `auth.site` in `vite.config.ts` to your [Datadog site][33]. The build reads this configuration when uploading the app, so the same setting also applies to local development. Your Datadog site is `{{< region-param key="dd_site" >}}`.

{{< site-region region="us3,us5,eu,ap1,ap2,uk1" >}}

```ts
datadogVitePlugin({
  auth: {
    site: '<YOUR_DATADOG_SITE>',
  },
});
```
{{< /site-region >}}

Create `.github/workflows/cd.yml` in your app's repository:

```yaml
name: Continuous Deployment
on:
  push:
    branches:
      - main

permissions:
  contents: read

jobs:
  deploy-app:
    name: Deploy Datadog App
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write

    steps:
      - name: Checkout
        uses: actions/checkout@v6

      - name: Setup Node.js
        uses: actions/setup-node@v6

      - name: Deploy
        uses: DataDog/apps-github-action@v0.0.2
        with:
          datadog-api-key: ${{ secrets.DATADOG_API_KEY }}
          datadog-app-key: ${{ secrets.DATADOG_APP_KEY }}
          app-directory: .
```

## Troubleshooting

### Authentication errors

For local development and uploads, OAuth authentication errors may have one of these causes:

- The OAuth browser flow did not complete.
- The cached OAuth token is invalid.
- `auth.site` does not match your Datadog site.

Rerun the command and complete the browser authorization flow.

If you use API and application key authentication, authentication errors usually point to missing or invalid credentials. Backend function call failures can have the same cause. Verify that `DD_API_KEY` and `DD_APP_KEY` are set, and that the application key has [Actions API Access][9] enabled.

### Build succeeds but nothing uploads

Make sure you ran `npm run upload` (not `npm run build`), and that `dryRun` in `vite.config.ts` is not set to `true`.

### Node.js version errors during scaffolding

The scaffolding tool requires Node.js 20.12.0 or later. If you see errors even on a supported version, upgrade to v22. Use a version manager such as [nvm][34], [Volta][35], or [fnm][36], or download from the [Node.js website][37].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/bits_code/
[2]: https://app.datadoghq.com/app-builder/apps/list
[3]: /bits_ai/bits_code/setup/
[4]: /account_management/billing/ai_credits
[5]: /bits_ai/bits_code/setup/#prerequisites
[6]: /actions/app_builder/access_and_auth/#permissions-and-access-control
[7]: /bits_ai/bits_code/setup/#configure-internet-access
[8]: https://cli.github.com/
[9]: /account_management/api-app-keys/#actions-api-access
[10]: https://github.com/datadog-labs/agent-skills/tree/main/dd-apps/datadog-app
[11]: https://github.com/datadog-labs/agent-skills/blob/main/README.md
[12]: https://github.com/vercel-labs/skills
[13]: /account_management/api-app-keys/
[14]: https://app.datadoghq.com/organization-settings/application-keys
[15]: /actions/connections/
[16]: https://www.npmjs.com/package/@datadog/vite-plugin
[17]: https://github.com/DataDog/apps-github-action
[18]: /actions/actions_catalog/
[19]: https://www.npmjs.com/package/@datadog/action-catalog
[20]: https://www.npmjs.com/package/@datadog/apps-backend
[21]: https://www.npmjs.com/package/@datadog/apps-cli
[22]: /actions/app_builder/access_and_auth/#app-execution-identity
[23]: /actions/app_builder/access_and_auth/#restrict-access-to-a-specific-connection
[24]: https://app.datadoghq.com/actions/connections
[25]: https://www.npmjs.com/package/@datadog/druids
[26]: https://www.npmjs.com/package/@datadog/apps-frontend
[27]: /api/latest/dashboards/
[28]: /dashboards/guide/graphing_json/
[29]: /dashboards/widgets/
[30]: /dashboards/widgets/timeseries/
[31]: /dashboards/widgets/query_value/
[32]: /actions/datadog_apps/embed_apps/
[33]: /getting_started/site/
[34]: https://github.com/nvm-sh/nvm
[35]: https://volta.sh
[36]: https://github.com/Schniz/fnm
[37]: https://nodejs.org

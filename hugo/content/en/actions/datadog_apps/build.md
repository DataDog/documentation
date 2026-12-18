---
title: Build and Develop Apps
description: Build an app with Datadog Apps using Bits AI in App Builder, an AI coding agent, or the CLI.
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

## Overview

An app built with Datadog Apps is a React and TypeScript (or JavaScript) project, with optional backend functions that run server-side. You can build an app in the Datadog UI or in your local development environment:

- **In Datadog with Bits AI**: Describe the app you want in App Builder. Bits Code writes the code and opens a pull request in your GitHub repository, and merging the pull request publishes the app. See [Build an app with Bits AI](#build-an-app-with-bits-ai).
- **Locally with an AI agent**: Install the `datadog-app` skill in a coding agent, such as Claude Code, Cursor, or Codex. Then prompt the agent to scaffold, run, and upload your app. The agent runs the same commands as the CLI workflow for you. See [Build an app with an AI agent](#build-an-app-with-an-ai-agent).
- **Locally with the CLI**: Scaffold an app with `npm create @datadog/apps`, then develop, build, and upload it yourself. This workflow gives you full control over each step. See [Build an app with the CLI](#build-an-app-with-the-cli).

From the [App list][1], you can manage your app's permissions and embed it in other Datadog products.

## Build an app with Bits AI

<div class="alert alert-info">Building apps with Bits AI is in Preview and might not be available for your organization.</div>

You can build an app in App Builder by prompting [Bits Code][2].

Apps built with Bits AI are code-based. In the [App list][1], they appear as **Apps AI** in the **Built With** column. You can't edit these apps in the Classic drag-and-drop editor or convert them to Classic apps. To change an app, prompt Bits Code again or edit the code in your repository.

### Bits AI prerequisites

To build and publish an app with Bits AI, you need:

- **Bits Code access**: Bits Code must be enabled for your organization, and you need the [Bits Code Write (`bits_dev_write`) permission][3].
- **Datadog GitHub App**: Install the Datadog GitHub App on the GitHub organization or personal account that stores your apps. Installing the app on an organization might require approval from a GitHub organization owner. For details, see [Bits Code setup][4].
- **Package installs**: Bits Code installs packages to build your app, and you can't prompt Bits Code until package installs are allowed. In the [**Internet Access**][5] section of Bits Code settings, select **Default Allowlist**. If you can't change this setting, ask a Datadog admin.
- **A repository for your apps**: A GitHub repository that you have Write access to, with the Datadog Apps deploy workflow and the `DATADOG_API_KEY` and `DATADOG_APP_KEY` repository secrets. See [Set up a repository for your apps](#set-up-a-repository-for-your-apps).

You can start building before your repository is ready, but you need it to open a pull request and publish your app.

### Set up a repository for your apps

When you merge a pull request, the repository's deploy workflow publishes your app with the `DATADOG_API_KEY` and `DATADOG_APP_KEY` secrets. The app publishes to the Datadog organization that the keys belong to. If either key is missing, merging a pull request doesn't publish your app.

Use one of the following repositories:

- **Organization repository**: Requires GitHub Enterprise. Ask a Datadog admin to create an organization repository for Datadog Apps. Datadog adds the deploy workflow and keys when it creates the repository.
- **Personal repository**: Create a private repository on your personal GitHub.com account. See the following steps.
- **Existing repository**: Use a repository that already has the Datadog Apps deploy workflow and both key secrets, such as one that a teammate set up.

To create a personal repository:

1. Install Node.js 20.19 or later, or 22.13 or later, and the [GitHub CLI][6] (`gh`). Sign in to your GitHub account with `gh auth login`.
1. In the Datadog organization where you want to publish your apps, create an API key and an application key with [Actions API Access][7] enabled.
1. Run the following command:
   ```shell
   npm create @datadog/apps@latest -- datadog-apps --monorepo --github-repo <GITHUB_USERNAME>/datadog-apps --site <DATADOG_SITE>
   ```
   Replace `<GITHUB_USERNAME>` with your GitHub username, and `<DATADOG_SITE>` with your Datadog site, such as `{{< region-param key="dd_site" >}}`. The command creates a private `datadog-apps` repository with the deploy workflow, and pushes it to GitHub.
1. When the command asks whether to set the Datadog deploy secrets, confirm, and enter your API key and application key.
1. If the Datadog GitHub App has access to selected repositories only, add the `datadog-apps` repository to its access list in GitHub.

### Build and publish an app

1. In the [App list][1], click **New App** > **Build with Bits AI**.
1. In the **Repository** dropdown, select your repository. To start without one, select **No repository**.
1. In the prompt field, describe the app you want to build. Optionally, select a model.
1. As Bits Code works, view your app in the **Preview** tab, and view its code in the **Files** tab.
1. When the app is ready, click **Create PR**. If you started without a repository, click **Save to Repo** instead, and select your repository. Bits Code then opens the pull request.
1. Review and merge the pull request in GitHub. Merging the pull request triggers a GitHub Action that uploads and publishes the app.

The **Preview** tab shows a live preview of your app, which runs on a temporary sandbox:

- The sandbox shuts down after some time. To bring the preview back, click **Restart preview**. A restarted preview shows the session's version of the app, not the published version.
- If you haven't saved your app to a repository and the sandbox shuts down, Bits Code rebuilds the app, and the app might look different.

After the GitHub Action finishes, your app appears as **Published** in the [App list][1]. To change the app, open it and prompt Bits Code again. Then click **Update PR** and merge the pull request.

## Build an app with an AI agent

The [`datadog-app` agent skill][8] gives AI coding agents guidance on Datadog Apps workflows, including scaffolding, local development, uploads, publishing, CI/CD, troubleshooting, DDSQL, and Action Catalog usage. The skill is available in the [agent-skills GitHub repository][9].

With the skill installed, your agent runs the steps in [Build an app with the CLI](#build-an-app-with-the-cli) for you. Your environment needs the same [prerequisites](#prerequisites).

{{< skill-callout
    title="Build an app with an agent"
    text="Install the `datadog-app` skill in your AI coding agent for guided app development."
    action_name="copy_datadog_app_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill datadog-app --full-depth -y
{{< /skill-callout >}}

The `skills` CLI supports Claude Code, Codex, Cursor, Gemini CLI, OpenCode, and other coding agents. To target a specific agent, see the [skills CLI documentation][10]. If the skill does not appear after installation, restart your coding agent.

After you install the skill, describe what you want your agent to do. For example:

- `Scaffold a Datadog App called my-app.`
- `Run this Datadog App locally.`
- `Upload and publish this Datadog App.`
- `Set up CI/CD for this Datadog App.`
- `Troubleshoot this Datadog App authentication error.`
- `Add a table component to this Datadog App using DRUIDS.`
- `Add a timeseries chart of average CPU usage by host to this Datadog App.`

## Build an app with the CLI

Use the CLI to scaffold, develop, and upload your app from your local environment.

### Prerequisites

- **Node.js 20.19 or later, or 22.13 or later**. Node.js 21 and Node.js 22 releases earlier than 22.13 are not supported. To run backend functions locally, use Node.js 22 or later. Check your version:
  ```shell
  node --version
  ```
- Optional: A Datadog **API key** and an **application key** with [Actions API Access][7] enabled. Required for API-key-backed build telemetry (build metrics and Error Tracking sourcemap uploads) and for CI/CD uploads. For instructions, see [API and Application Keys][11].

  To enable Actions API Access on an application key:

  1. Navigate to [**Organization Settings > Application Keys**][12].
  1. Select your application key.
  1. Enable **Actions API Access**.

### Scaffold an app

1. Run the scaffolding command to create an app:
   ```shell
   npm create @datadog/apps@latest
   ```
2. Follow the interactive prompts to configure your app name and template.

The scaffolded project includes:

| File or directory | Description |
|---|---|
| `src/App.tsx` | Root UI component (React) |
| `src/**/*.backend.ts` | Backend functions that run server-side with access to [Datadog connections][13] |
| `vite.config.ts` | Build configuration with [`@datadog/vite-plugin`][14] pre-configured |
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

For production deployments, [set up CI/CD with GitHub Actions](#set-up-cicd-with-github-actions). [`DataDog/apps-github-action`][15] handles the upload step for you.

After a successful upload, the build output displays a URL where your app is accessible in Datadog.

### Set up CI/CD with GitHub Actions

To automatically upload your app on every push to the `main` branch, use the [`DataDog/apps-github-action`][15] GitHub Action. This action builds your app and uploads it to Datadog.

CI/CD uploads require API and application key authentication. Create a Datadog API key and an application key with [Actions API Access][7] enabled, then store them as GitHub secrets.

If your app uses secrets and runs as the service account that CI/CD uses, [give the service account access to your secrets](#give-a-service-account-access-to-secrets).

If your organization is not on US1 (`datadoghq.com`), set `auth.site` in `vite.config.ts` to your [Datadog site][16]. The build reads this configuration when uploading the app, so the same setting also applies to local development. Your Datadog site is `{{< region-param key="dd_site" >}}`.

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

## Develop your app

The following sections apply to any app built with Datadog Apps, whether you build it with Bits AI, an AI agent, or the CLI.

### Backend functions

Files matching `*.backend.ts` or `*.backend.js` contain backend functions. Backend functions run server-side with access to your [connections][13]. The frontend imports and calls them like standard ES modules.

Backend functions can call any action in Datadog's [Action Catalog][17] through the [`@datadog/action-catalog`][18] library. The Action Catalog provides reusable, prebuilt actions for interacting with cloud providers, SaaS tools, and the Datadog API. You can build on top of existing integrations instead of writing API clients from scratch.

The library is a fully typed TypeScript client that wraps integrations, including AWS, Azure, GCP, the Datadog API, GitHub, GitLab, Slack, Jira, PagerDuty, ServiceNow, OpenAI, Anthropic, and generic HTTP. Importing actions from `@datadog/action-catalog` gives you typed inputs and responses for each action.

You can view backend utilities through the [@datadog/apps-backend][19] package. Use utilities to help with common actions such as retrieving the invoking user's information.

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

To call a service that isn't in the Action Catalog, such as a third-party API, store its credentials as secrets with the [`@datadog/apps-cli`][20] `secrets` commands. The CLI stores your app's secrets in a connection that it creates and attaches to the app for you. Backend functions read each secret as an environment variable.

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

In deployed apps, Datadog resolves your app's secrets with the permissions of the app's [run-as identity][21]. If your app runs as a service account, such as one used for CI/CD, [give the service account access to your secrets](#give-a-service-account-access-to-secrets).

#### Manage secrets

| Command | Description |
|---|---|
| `secrets list` | List your app's secret names and connection IDs. Secret values are never displayed. |
| `secrets update --name <SECRET_NAME>` | Change a secret's value. Deployed apps use the new value without a new upload. |
| `secrets delete --name <SECRET_NAME>` | Delete a secret. Run without `--name` to choose between deleting one secret and deleting the app's connection with all of its secrets. |

Deleting a secret removes it from Datadog, not only from your app. If you delete the last secret in a connection, the CLI also deletes the connection.

#### Give a service account access to secrets

Your app's secrets are stored in a Custom Credentials connection, which has its own [permissions][22]. A service account doesn't automatically get access to this connection. Your app runs as a service account if, for example, a CI/CD pipeline uploaded it for the first time. In that case, the service account needs the `connections_resolve` permission and {{< ui >}}Resolver{{< /ui >}} access to the connection. Otherwise, backend functions that read secrets fail. The Datadog Admin Role and the Datadog Standard Role include the `connections_resolve` permission.

<div class="alert alert-info">To change a connection's permissions, you need <strong>Editor</strong> access to the connection.</div>

1. In a terminal, from your app's project directory, run `npx @datadog/apps-cli secrets list`. Note the name of your app's connection.
1. In Datadog, navigate to [**Actions > Connections**][23] and find your app's connection. Hover over it and click the padlock ({{< ui >}}Permissions{{< /ui >}}) icon.
1. Add the service account that your app runs as and give it {{< ui >}}Resolver{{< /ui >}} access, then save.
1. To verify, open your app from the [App list][1]. Click the cog ({{< ui >}}Settings{{< /ui >}}) icon, then click {{< ui >}}App Identity{{< /ui >}}. Confirm that the service account you added is listed under {{< ui >}}Run As{{< /ui >}}.

### UI components

Use [`@datadog/druids`][24] to build your app's UI with the same React components used across Datadog products, such as tables, buttons, charts, and forms. Building with DRUIDS helps your app match the look and feel of the rest of Datadog.

Install the library:
```shell
npm install @datadog/druids
```

Import components the same way you import any React component:
```tsx
import { Button } from '@datadog/druids';
```

DRUIDS requires React 18 or 19 as a peer dependency. For the set of available components, see the [package on npm][24].

<div class="alert alert-info">
DRUIDS components are for use in Datadog Apps and App Builder only. See the package's license for details.
</div>

### Datadog visualizations

Use the `DatadogVisualization` component from [`@datadog/apps-frontend`][25] to render native Datadog charts in your app. You can use it to replace a dashboard with an app, or to build an app that combines charts with your own UI and actions.

#### Requirements

Apps scaffolded from the default template include the required packages and DRUIDS setup. If you add charts to an existing app, check that it has:

- [`@datadog/apps-frontend`][25] version 0.0.13 or later, with [`@datadog/action-catalog`][18] installed alongside it.
- [`@datadog/vite-plugin`][14] version 3.4.0 or later. With older versions, charts display an error instead of data.
- The [DRUIDS][24] stylesheet and environment. Import `@datadog/druids/styles.css` once in your app's entry file, and render charts inside `DruidsEnvironmentWithThemeInput` from `@datadog/apps-frontend/druids/react`.
- A Content Security Policy that allows scripts and styles from `https://static.datadoghq.com`, if your app sets one. The chart renderer loads from this domain at runtime.

#### Render a chart

Pass a widget definition in the same JSON format as the [Dashboards API][26]. For example, to render a timeseries of CPU usage by host:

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

Definitions use the public widget format, so you can reuse widget JSON from an existing dashboard. For the format of each widget, see [Graphing with JSON][27] and the [widget documentation][28].

#### Supported widgets and data sources

Charts query data through Datadog's public query actions, so they support:

- Widgets whose data comes from timeseries or scalar formula queries, such as [timeseries][29], [query value][30], top list, change, table, treemap, sunburst, scatterplot, and geomap widgets.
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

When an app is [embedded][31], its URL state mirrors into the host page's URL. This includes routes, tabs, hash values, and query parameters. Copying and sharing that host URL opens the app to the same in-app state.

Deep links are automatically supported with the `DatadogAppProvider` wrapper. If deep links don't work in your app, install [`@datadog/apps-frontend`][25] and wrap the app in `DatadogAppProvider` in `main.tsx`:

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

## Troubleshooting

### Authentication errors

For local development and uploads, OAuth authentication errors may have one of these causes:

- The OAuth browser flow did not complete.
- The cached OAuth token is invalid.
- `auth.site` does not match your Datadog site.

Rerun the command and complete the browser authorization flow.

If you use API and application key authentication, authentication errors usually point to missing or invalid credentials. Backend function call failures can have the same cause. Verify that `DD_API_KEY` and `DD_APP_KEY` are set, and that the application key has [Actions API Access][7] enabled.

### Build succeeds but nothing uploads

Make sure you ran `npm run upload` (not `npm run build`), and that `dryRun` in `vite.config.ts` is not set to `true`.

### App doesn't appear after you merge a pull request

If your app doesn't appear in the [App list][1] after you merge a Bits Code pull request, check the deployment workflow in GitHub. On your repository's **Actions** tab, open the latest **Deploy affected apps** workflow run.

If the run failed with `Input required and not supplied: datadog-api-key`, the repository is missing its Datadog keys. To fix it:

1. In the Datadog organization where you want to publish the app, create an API key and an application key with [Actions API Access][7] enabled.
1. Run the following command, and enter the keys when prompted:
   ```shell
   npm create @datadog/apps@latest -- --set-secrets --github-repo <OWNER>/<REPOSITORY> --site <DATADOG_SITE>
   ```
   Replace `<DATADOG_SITE>` with your Datadog site, such as `{{< region-param key="dd_site" >}}`. The command stores the keys as the `DATADOG_API_KEY` and `DATADOG_APP_KEY` repository secrets. It requires the [GitHub CLI][6] (`gh`), signed in to your GitHub account.
1. In GitHub, open the failed workflow run and click **Re-run failed jobs**.

### Node.js version errors during scaffolding

The scaffolding tool requires Node.js 20.19 or later, or 22.13 or later. Node.js 21 and Node.js 22 releases earlier than 22.13 are not supported. If you see errors even on a supported version, upgrade to Node.js 22 or later. Use a version manager such as [nvm][32], [Volta][33], or [fnm][34], or download from the [Node.js website][35].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/app-builder/apps/list
[2]: /bits_ai/bits_code/
[3]: /bits_ai/bits_code/setup/#prerequisites
[4]: /bits_ai/bits_code/setup/
[5]: /bits_ai/bits_code/setup/#configure-internet-access
[6]: https://cli.github.com/
[7]: /account_management/api-app-keys/#actions-api-access
[8]: https://github.com/datadog-labs/agent-skills/tree/main/dd-apps/datadog-app
[9]: https://github.com/datadog-labs/agent-skills/blob/main/README.md
[10]: https://github.com/vercel-labs/skills
[11]: /account_management/api-app-keys/
[12]: https://app.datadoghq.com/organization-settings/application-keys
[13]: /actions/connections/
[14]: https://www.npmjs.com/package/@datadog/vite-plugin
[15]: https://github.com/DataDog/apps-github-action
[16]: /getting_started/site/
[17]: /actions/actions_catalog/
[18]: https://www.npmjs.com/package/@datadog/action-catalog
[19]: https://www.npmjs.com/package/@datadog/apps-backend
[20]: https://www.npmjs.com/package/@datadog/apps-cli
[21]: /actions/app_builder/access_and_auth/#app-execution-identity
[22]: /actions/app_builder/access_and_auth/#restrict-access-on-a-specific-connection
[23]: https://app.datadoghq.com/actions/connections
[24]: https://www.npmjs.com/package/@datadog/druids
[25]: https://www.npmjs.com/package/@datadog/apps-frontend
[26]: /api/latest/dashboards/
[27]: /dashboards/guide/graphing_json/
[28]: /dashboards/widgets/
[29]: /dashboards/widgets/timeseries/
[30]: /dashboards/widgets/query_value/
[31]: /actions/datadog_apps/embed_apps/
[32]: https://github.com/nvm-sh/nvm
[33]: https://volta.sh
[34]: https://github.com/Schniz/fnm
[35]: https://nodejs.org

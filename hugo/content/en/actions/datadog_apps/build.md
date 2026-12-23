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

An app built with Datadog Apps is a React and TypeScript (or JavaScript) project, with optional backend functions that run server-side. This page covers:

- [Build an app with Bits AI](#build-an-app-with-bits-ai): Prompt Bits Code in App Builder.
- [Build an app with an AI agent](#build-an-app-with-an-ai-agent): Prompt a local coding agent that has the `datadog-app` skill.
- [Build an app with the CLI](#build-an-app-with-the-cli): Run each command yourself.
- [Develop your app](#develop-your-app): Add backend functions, secrets, UI components, and Datadog visualizations.

## Build an app with Bits AI

<div class="alert alert-danger">Building apps with Bits AI is in Preview.</div>

You can build an app in App Builder by prompting [Bits Code][1]. Apps built with Bits AI are code-based. In the [App list][2], they appear as {{< ui >}}Apps AI{{< /ui >}} in the {{< ui >}}Built With{{< /ui >}} column. You can't edit these apps in the Classic drag-and-drop editor or convert them to Classic apps. To change an app, prompt Bits Code again or edit the code in your repository.

### Bits AI prerequisites

To build an app with Bits AI, you need:

- Bits Code enabled for your organization.
- The [Bits Code Write (`bits_dev_write`) permission][3].
- The [Apps View and Apps Write permissions][36].
- Permission for Bits Code to download npm packages.

To allow package downloads, select {{< ui >}}Default Allowlist{{< /ui >}} in the [{{< ui >}}Internet Access{{< /ui >}}][5] section of Bits Code settings. Custom allowlists that allow `registry.npmjs.org` also work. If your repository overrides this setting, its policy must allow package downloads. If you can't change the setting, contact a Datadog admin.

To save your app to a repository and publish it, you also need:

- The Datadog GitHub App installed on the GitHub organization or personal account that stores your apps. For more information, see [Bits Code setup][4].
- Your GitHub account connected to Datadog through the {{< ui >}}Setup Guide{{< /ui >}}.
- Write access to a GitHub repository with the Datadog Apps deploy workflow and the `DATADOG_API_KEY` and `DATADOG_APP_KEY` repository secrets. See [Set up a repository for your apps](#set-up-a-repository-for-your-apps).

You can start building without a repository and complete its setup when you're ready to save your app.

### Build and publish an app

When setup is needed, App Builder opens the {{< ui >}}Setup Guide{{< /ui >}}. The guide helps you connect your GitHub account, set up a repository, and allow package installs. Authorize your GitHub organization's SSO if prompted. To reopen the guide, click {{< ui >}}Required Steps{{< /ui >}}, or open {{< ui >}}Settings{{< /ui >}} > {{< ui >}}GitHub & Repositories{{< /ui >}}.

1. In the [App list][2], click {{< ui >}}New App{{< /ui >}} > {{< ui >}}Build with Bits AI{{< /ui >}}.
1. If the {{< ui >}}Setup Guide{{< /ui >}} opens, complete {{< ui >}}Allow package installs{{< /ui >}} and connect your GitHub account if you're using a repository.
1. In the {{< ui >}}Repository{{< /ui >}} dropdown, select your repository. To start without one, select {{< ui >}}No repository{{< /ui >}}.
1. In the prompt field, describe the app you want to build. Optionally, select a model.
1. As Bits Code works, view your app in the {{< ui >}}Preview{{< /ui >}} tab, and view its code in the {{< ui >}}Files{{< /ui >}} tab.
1. When the app is ready, create a pull request:
   - If you selected a repository, click {{< ui >}}Create PR{{< /ui >}}. Review the title, branch name, and description, then click {{< ui >}}Create{{< /ui >}}.
   - If you started without a repository, click {{< ui >}}Save to Repo{{< /ui >}}. Complete the [repository setup](#set-up-a-repository-for-your-apps), select your repository, and click {{< ui >}}Attach to Repository{{< /ui >}}. Wait for Bits Code to save the app and open a pull request.
1. Review and merge the pull request in GitHub. Merging the pull request triggers a GitHub Action that uploads and publishes the app.

The {{< ui >}}Preview{{< /ui >}} tab shows a live preview of your app, which runs on a temporary sandbox:

- If the sandbox shuts down, click {{< ui >}}Restart preview{{< /ui >}}. The restarted preview shows this session's version of the app.
- If you haven't saved your app to a repository and the sandbox shuts down, Bits Code rebuilds the app, and the app might look different.

After the GitHub Action succeeds, your app appears as {{< ui >}}Published{{< /ui >}} in the [App list][2].

To change a published app, open it and prompt Bits Code again, then create and merge a new pull request. If a pull request is still open, click {{< ui >}}Update PR{{< /ui >}} to add your changes to it.

### Set up a repository for your apps

When you merge a pull request, the repository's deploy workflow publishes your app with the `DATADOG_API_KEY` and `DATADOG_APP_KEY` secrets. The app publishes to the Datadog organization that the keys belong to. If either key is missing, merging a pull request doesn't publish your app.

Use one of the following repositories:

- **Organization repository**: Requires GitHub Enterprise. Ask a Datadog admin to click {{< ui >}}Create Repo{{< /ui >}} in the {{< ui >}}Setup Guide{{< /ui >}} and create an organization repository for Datadog Apps. Datadog adds the deploy workflow and keys during setup.
- **Personal repository**: Create a private repository on your personal GitHub.com account. See the following steps.
- **Existing repository**: Use a repository that already has the Datadog Apps deploy workflow and both key secrets, such as one that a teammate set up.

To create a personal repository:

1. Install Node.js 22.18 or later in the Node.js 22 release line, or Node.js 23.6 or later. Install the [GitHub CLI][6] (`gh`), and sign in to your GitHub account with `gh auth login`.
1. In the Datadog organization where you want to publish your apps, create an API key and an application key with [Actions API Access][7] enabled. If the application key is scoped, include `apps_run`, `apps_write`, and `connections_read`.
1. Run the following command:
   ```shell
   npm create @datadog/apps@latest -- datadog-apps --monorepo --github-repo <GITHUB_USERNAME>/datadog-apps --site <DATADOG_SITE>
   ```
   Replace `<GITHUB_USERNAME>` with your GitHub username, and `<DATADOG_SITE>` with your Datadog site, such as `{{< region-param key="dd_site" >}}`. The command creates a private `datadog-apps` repository with the deploy workflow, and pushes it to GitHub.
1. When the command asks whether to set the Datadog deploy secrets, confirm, and enter your API key and application key.
1. If the Datadog GitHub App has access to selected repositories only, add the `datadog-apps` repository to its access list in GitHub.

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

- **Node.js 20.19 or later in the Node.js 20 release line, or Node.js 22.13 or later**. To run backend functions locally, use Node.js 22.13 or later. Check your version:
  ```shell
  node --version
  ```
- Optional: A Datadog **API key** and an **application key** with [Actions API Access][7] enabled. Required for API-key-backed build telemetry (build metrics and Error Tracking sourcemap uploads) and for CI/CD uploads. If the application key is scoped, include `apps_run`, `apps_write`, and `connections_read`, along with the permissions your backend actions require. For instructions, see [API and Application Keys][11].

  To enable Actions API Access on an application key:

  1. Navigate to [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Application Keys{{< /ui >}}][12].
  1. Select your application key.
  1. Enable {{< ui >}}Actions API Access{{< /ui >}}.

### Scaffold an app

1. Run the scaffolding command to create an app:
   ```shell
   npm create @datadog/apps@latest -- my-app
   ```
1. Follow the interactive prompts to create a standalone app and choose a template.
1. Change to your app's directory:
   ```shell
   cd my-app
   ```

The scaffolded project includes:

| File or directory | Description |
|---|---|
| `src/App.tsx` | Root UI component (React) |
| `src/**/*.backend.ts` | Backend functions that run server-side with access to [Datadog connections][13] |
| `vite.config.ts` | Build configuration with [`@datadog/vite-plugin`][14] pre-configured |
| `datadog-app.config.json` | App configuration, such as the Datadog site and the IDs of the connections that store [the app's secrets](#use-secrets-in-backend-functions) |
| `package.json` | Dependencies and scripts (`dev`, `build`, `upload`) |

Before you develop or upload the app, check that `datadogSite` in `datadog-app.config.json` matches your [Datadog site][16]. Your site is `{{< region-param key="dd_site" >}}`. To change the site, update the existing `datadogSite` field, keeping the other fields in place:

```json
{
  "datadogSite": "<YOUR_DATADOG_SITE>"
}
```

### Develop your app locally

1. Start the development server:
   ```shell
   npm run dev
   ```
2. Open the URL shown in the terminal (for example, `http://localhost:5173/`) to preview your app.

The CLI resolves your Datadog credentials before it starts the dev server. It uses OAuth by default. In an interactive terminal, the command opens a browser authorization flow if you haven't signed in. The CLI stores the login in its local `credentials.json` file, under `~/.config/datadog-apps` by default.

If your coding agent runs commands without an interactive terminal, sign in first from your terminal:

```shell
npx @datadog/apps-cli auth login
```

If you set both `DD_API_KEY` and `DD_APP_KEY`, the generated app uses those keys instead of OAuth.

### Build and upload your app

Use `npm run build` to build the app locally without uploading it. This is the recommended default for local development, where you typically don't want to upload every build.

Use `npm run upload` to build, upload, and publish the app in Datadog. This runs `datadog-apps upload`.

```shell
npm run upload
```

Uploads use OAuth by default and may open a browser authorization flow the first time you run the command in an interactive terminal. If you set both `DD_API_KEY` and `DD_APP_KEY`, uploads use API and application key authentication instead.

The following environment variables are available:

| Variable | Description |
|---|---|
| `DD_API_KEY` | Optional. Datadog API key used with `DD_APP_KEY` for local development and uploads. Also enables API-key-backed build telemetry, such as build metrics and Error Tracking sourcemap uploads. |
| `DD_APP_KEY` | Optional. Application key used with `DD_API_KEY` for local development and uploads. |
| `DD_APPS_VERSION_NAME` | Optional. The version name for the uploaded app version. Must be a unique string per app. If unset, Datadog assigns a version name. |
| `DD_SITE` | Optional. Overrides `datadogSite` in `datadog-app.config.json` for local development and uploads. |

These variables also accept the `DATADOG_` prefix, such as `DATADOG_API_KEY` and `DATADOG_SITE`. If both prefixes are set for the same variable, the CLI uses the `DATADOG_` value.

For production deployments, [set up CI/CD with GitHub Actions](#set-up-cicd-with-github-actions). [`DataDog/apps-github-action`][15] handles the upload step for you.

After a successful upload, the CLI displays the published app's URL.

### Set up CI/CD with GitHub Actions

To automatically publish your app on every push to the `main` branch, use the [`DataDog/apps-github-action`][15] GitHub Action. This action builds, uploads, and publishes the app with the CLI.

CI/CD uploads require API and application key authentication. Create a Datadog API key and an application key that meet the [prerequisites](#prerequisites). Store them as the `DATADOG_API_KEY` and `DATADOG_APP_KEY` GitHub repository secrets.

If your app uses secrets and runs as the service account that CI/CD uses, [give the service account access to your secrets](#give-a-service-account-access-to-secrets).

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
    steps:
      - name: Checkout
        uses: actions/checkout@v6

      - name: Setup Node.js
        uses: actions/setup-node@v6
        with:
          node-version: '22'

      - name: Deploy
        uses: DataDog/apps-github-action@v0.1.1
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

```typescript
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

To call a third-party API with the Action Catalog's generic HTTP action, store its credentials as secrets with the [`@datadog/apps-cli`][20] `secrets` commands. The CLI stores your app's secrets in a connection that it creates and attaches to the app for you. Backend functions read each secret as an environment variable.

Run the `secrets` commands from your app's project directory, where `datadog-app.config.json` is located.

#### Add a secret

Add a secret and enter its value at the hidden prompt:

```shell
npx @datadog/apps-cli secrets add --name <SECRET_NAME>
```

Replace `<SECRET_NAME>` with a valid environment variable name, such as `STRIPE_API_KEY`. The first time you add a secret, the CLI creates a connection for your app and adds its ID to `customCredentialIds` in `datadog-app.config.json`. The file stores only connection IDs, never secret values. Rebuild and upload your app whenever `customCredentialIds` changes.

In scripts, use `--value-env` to read the value from an environment variable that's already set:

```shell
npx @datadog/apps-cli secrets add --name <SECRET_NAME> --value-env <ENV_VAR_NAME>
```

<div class="alert alert-warning">The <code>--value</code> option passes the secret value on the command line, where it can appear in shell history and process lists. Use the hidden prompt or <code>--value-env</code> instead.</div>

#### Read a secret in a backend function

Read the secret from `process.env` in a backend function. This example uses the secret name `STRIPE_API_KEY`. Replace the example URL with your API endpoint. Use the generic HTTP action for external requests:

**src/externalApi.backend.ts**
```typescript
import { request } from '@datadog/action-catalog/http/http';

export async function getItems() {
    const apiKey = process.env.STRIPE_API_KEY;
    if (!apiKey) {
        throw new Error('STRIPE_API_KEY is not configured.');
    }
    const response = await request({
        inputs: {
            verb: 'GET',
            url: 'https://api.example.com/v1/items',
            requestHeaders: [{ key: 'Authorization', value: [`Bearer ${apiKey}`] }],
            responseParsing: 'json',
            errorOnStatus: ['400-599'],
        },
    });
    return response.body;
}
```

When you run the app locally, set the variable in the shell that starts the dev server:

```shell
STRIPE_API_KEY="<YOUR_LOCAL_VALUE>" npm run dev
```

Start the dev server in a trusted project, from a shell that has only the credentials you want the app's code to access.

In deployed apps, Datadog resolves your app's secrets with the permissions of the app's [run-as identity][21]. If your app runs as a service account, such as one used for CI/CD, [give the service account access to your secrets](#give-a-service-account-access-to-secrets).

#### Manage secrets

| Command | Description |
|---|---|
| `secrets list` | List your app's secret names and connection IDs. Secret values are never displayed. |
| `secrets update --name <SECRET_NAME>` | Change a secret's value. Deployed apps use the new value without a new upload. |
| `secrets delete --name <SECRET_NAME>` | Delete a secret. Run without `--name` to choose between deleting one secret and deleting the app's connection with all of its secrets. |

Deleting a secret removes it from Datadog, not only from your app. If you delete the last secret in a connection, the CLI asks you to confirm deletion of the connection.

#### Give a service account access to secrets

Your app's secrets are stored in a Custom Credentials connection, which has its own [permissions][22]. A service account doesn't automatically get access to this connection. Your app runs as a service account if, for example, a CI/CD pipeline uploaded it for the first time. In that case, the service account needs the `connections_resolve` permission and {{< ui >}}Resolver{{< /ui >}} access to the connection. Otherwise, backend functions that read secrets fail. The Datadog Admin Role and the Datadog Standard Role include the `connections_resolve` permission.

<div class="alert alert-info">To change a connection's permissions, you need <strong>Editor</strong> access to the connection.</div>

1. In a terminal, from your app's project directory, run `npx @datadog/apps-cli secrets list`. Note the name of your app's connection.
1. In Datadog, navigate to [{{< ui >}}Actions{{< /ui >}} > {{< ui >}}Connections{{< /ui >}}][23] and find your app's connection. Hover over it and click the padlock ({{< ui >}}Permissions{{< /ui >}}) icon.
1. Add the service account that your app runs as and give it {{< ui >}}Resolver{{< /ui >}} access, then save.
1. To verify, open your app from the [App list][2]. Click the cog ({{< ui >}}Settings{{< /ui >}}) icon, then click {{< ui >}}App Identity{{< /ui >}}. Confirm that the service account you added is listed under {{< ui >}}Run As{{< /ui >}}.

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

Charts run queries with your app's [execution identity][21], which you can check under {{< ui >}}Settings{{< /ui >}} > {{< ui >}}App Identity{{< /ui >}}. Charts don't require a connection. If the identity lacks permission to read the queried data, such as `logs_read_data`, the chart displays a permission error.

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
| `theme` | `'light'` or `'dark'`. If omitted, follows the Datadog host's theme when embedded, and falls back to `'light'`. |
| `title` | The chart's accessible name, used as its ARIA label. Defaults to `Datadog visualization`. |
| `className` | A CSS class for the chart container. |
| `onError` | Called when the inputs are invalid, the renderer can't load, or the renderer can't display the definition. Query failures, such as timeouts or rate limits, display inside the chart, as they do on dashboards. |

## Share embedded app state with deep links

When an app is [embedded][31], its query parameters and URL fragment mirror into the host page's URL. Copying and sharing that host URL restores state stored in those values, such as the selected tab or a route stored in the hash. Deep links do not preserve changes to the app's pathname, such as `/items/123`. Use hash routing or query parameters for routes you want to share.

The standard scaffold includes `DatadogAppProvider`, which enables deep links automatically. If your app doesn't have the provider, install [`@datadog/apps-frontend`][25] and wrap its existing render tree in `main.tsx`. Keep any providers already in place and use your entry file's existing root element ID:

```shell
npm install @datadog/apps-frontend@latest
```

```tsx
import { DatadogAppProvider } from '@datadog/apps-frontend/embedding/react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('app')!).render(
  <DatadogAppProvider>
    <App />
  </DatadogAppProvider>,
);
```

Changes to the query string or fragment through `history.pushState`, `history.replaceState`, or hash navigation mirror into the host page's URL automatically.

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
- `datadogSite` in `datadog-app.config.json` does not match your Datadog site.

Rerun the command and complete the browser authorization flow.

If you use API and application key authentication, authentication errors usually point to missing or invalid credentials. Backend function call failures can have the same cause. Verify that `DD_API_KEY` and `DD_APP_KEY` are set, and that the application key has [Actions API Access][7] enabled.

### Build succeeds but nothing uploads

Make sure you ran `npm run upload` (not `npm run build`), and that `dryRun` in `vite.config.ts` is not set to `true`.

### Node.js version errors during scaffolding

The standalone app template requires Node.js 20.19 or later in the Node.js 20 release line, or Node.js 22.13 or later. If you see errors even on a supported version, upgrade to Node.js 22.13 or later. Use a version manager such as [nvm][32], [Volta][33], or [fnm][34], or download from the [Node.js website][35].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/bits_code/
[2]: https://app.datadoghq.com/app-builder/apps/list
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
[22]: /actions/app_builder/access_and_auth/#restrict-access-to-a-specific-connection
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
[36]: /actions/app_builder/access_and_auth/#permissions-and-access-control

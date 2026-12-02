---
title: Build and Develop Apps
description: Build an app with Datadog Apps using Bits AI in App Builder, an AI coding agent, or the CLI.
further_reading:
- link: "/actions/datadog_apps/"
  tag: "Documentation"
  text: "Datadog Apps"
- link: "/actions/datadog_apps/embed_apps/"
  tag: "Documentation"
  text: "Embed Apps"
- link: "/bits_ai/bits_code/"
  tag: "Documentation"
  text: "Bits Code"
---

## Overview

An app built with Datadog Apps is a React and TypeScript (or JavaScript) project, with optional backend functions that run server-side. You can build an app in the Datadog UI or in your local development environment:

- **In Datadog with Bits AI**: Describe the app you want in App Builder, and Bits Code writes the code for you. Bits Code works in a sandbox and opens a pull request in your GitHub repository. When you merge the pull request, a GitHub Action publishes the app. You don't need a local development environment, but to publish an app, you need a GitHub repository connected to Datadog. See [Build an app with Bits AI](#build-an-app-with-bits-ai).
- **Locally with an AI agent**: Install the `datadog-app` skill in a coding agent, such as Claude Code, Cursor, or Codex. Then prompt the agent to scaffold, run, and upload your app. The agent runs the same commands as the CLI workflow for you. See [Build an app with an AI agent](#build-an-app-with-an-ai-agent).
- **Locally with the CLI**: Scaffold an app with `npm create @datadog/apps`, then develop, build, and upload it yourself. This workflow gives you full control over each step. See [Build an app with the CLI](#build-an-app-with-the-cli).

From the [App list][1], you can publish your app, manage its permissions, and embed it in other Datadog products.

## Build an app with Bits AI

<div class="alert alert-info">Building apps with Bits AI is in Preview and might not be available for your organization.</div>

You can build an app in App Builder by prompting [Bits Code][2]. To view live previews of your app, Bits Code must be enabled for your organization, and your account needs Bits Code write access.

Apps built with Bits AI are code-based, and the [App list][1] shows them as **Apps AI** in the **Built With** column. You can't edit these apps in the Classic drag-and-drop editor or convert them to Classic apps. To change an app, prompt Bits Code again or edit the code in your repository.

### Set up your repository

Before you can create a pull request and publish an app, complete a one-time setup in the **Get started building apps** dialog. The dialog opens automatically in the app editor until you complete the setup. To open it yourself, click **Required Steps** in the editor toolbar. You can also start building without a repository and complete the setup when you save your app.

In the dialog, select **GitHub organization** or **Personal account**, depending on where you want to store your apps:

{{< tabs >}}
{{% tab "GitHub organization" %}}

1. **Connect your GitHub org to Datadog**: Install the Datadog GitHub App on your GitHub organization. For details, see [Bits Code setup][1].
1. **Connect your GitHub account**: Authorize Datadog to open pull requests for you.
1. **Create a repository for your org**: Click **Create**, then click **Create Repo**. To use an existing repository instead, select it in this step.

   Datadog creates the repository and a service account for deployments, then stores the account's keys as the `DATADOG_API_KEY` and `DATADOG_APP_KEY` repository secrets.
1. **Allow package installs**: In the [**Internet Access**][2] section of Bits Code settings, select **Default Allowlist** and save. This setting applies to all of Bits Code.

[1]: /bits_ai/bits_code/setup/
[2]: /bits_ai/bits_code/setup/#configure-internet-access

{{% /tab %}}
{{% tab "Personal account" %}}

1. **Install Datadog's GitHub app**: Install the Datadog GitHub App on your personal GitHub account. For details, see [Bits Code setup][1].
1. **Connect your GitHub account**: Authorize Datadog to open pull requests for you.
1. **Create a personal repository**: Copy the command shown in the dialog, run it in your terminal, then refresh the dialog. The command creates a private monorepo named `datadog-apps` on your account and has the following format:
   ```shell
   npm create @datadog/apps@latest -- datadog-apps --monorepo --github-repo <GITHUB_USERNAME>/datadog-apps --site <DATADOG_SITE> --yes
   ```
   The command requires Node.js 22.18 or later (Node.js 22) or 23.6 or later (Node.js 23 and later), and an authenticated [GitHub CLI][3] (`gh`).
1. **Add your keys**: Click **Generate keys**. Datadog creates an application key scoped to deployments and shows a `gh secret set` command that stores the keys as repository secrets. Copy the command and run it in your terminal.
1. **Allow package installs**: In the [**Internet Access**][2] section of Bits Code settings, select **Default Allowlist** and save. This setting applies to all of Bits Code.

[1]: /bits_ai/bits_code/setup/
[2]: /bits_ai/bits_code/setup/#configure-internet-access
[3]: https://cli.github.com/

{{% /tab %}}
{{< /tabs >}}

### Build and publish an app

1. In the [App list][1], click **New App** > **Build with Bits AI**.
1. In the **Repository** dropdown, select your repository. To start without one, select **No repository**.
1. In the prompt field, describe the app you want to build. Bits Code uses the **Auto** model by default.
1. As Bits Code works, view your app in the **Preview** tab, and view its code in the **Files** tab.
1. When the app is ready, click **Create PR**. If you started without a repository, click **Save to Repo** instead, and complete the [repository setup](#set-up-your-repository). Bits Code then opens the pull request.
1. Review and merge the pull request in GitHub. Merging the pull request triggers a GitHub Action that uploads and publishes the app.

The **Preview** tab shows a live preview of your app, which runs on a temporary sandbox:

- The sandbox shuts down after some time. To bring the preview back, click **Restart preview**. A restarted preview shows the session's version of the app, not the published version.
- If you haven't saved your app to a repository and the sandbox expires, Bits Code rebuilds the app, and the app might look different.

After the GitHub Action finishes, your app appears as **Published** in the [App list][1]. To change the app, open it and prompt Bits Code again. Then click **Update PR** and merge the pull request.

<!-- **Note**: To use Bits Code with an app you built locally, push its source code to a GitHub repository that Bits Code can access. -->

## Build an app with an AI agent

The [`datadog-app` agent skill][3] gives AI coding agents guidance on Datadog Apps workflows, including scaffolding, local development, uploads, publishing, CI/CD, troubleshooting, DDSQL, and Action Catalog usage. The skill is available in the [agent-skills GitHub repository][4].

With the skill installed, your agent runs the steps in [Build an app with the CLI](#build-an-app-with-the-cli) for you. Your environment needs the same [prerequisites](#prerequisites).

{{< skill-callout
    title="Build an app with an agent"
    text="Install the `datadog-app` skill in your AI coding agent for guided app development."
    action_name="copy_datadog_app_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill datadog-app --full-depth -y
{{< /skill-callout >}}

The `skills` CLI supports Claude Code, Codex, Cursor, Gemini CLI, OpenCode, and other coding agents. To target a specific agent, see the [skills CLI documentation][5]. If the skill does not appear after installation, restart your coding agent.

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

- **Node.js 20.19 or later (Node.js 20) or 22.13 or later (Node.js 22 and later)**. To run backend functions locally, use Node.js 22 or later. Check your version:
  ```shell
  node --version
  ```
- Optional: A Datadog **API key** and an **application key** with [Actions API Access][6] enabled. Required for API-key-backed build telemetry (build metrics and Error Tracking sourcemap uploads) and for CI/CD uploads. For instructions, see [API and Application Keys][7].

  To enable Actions API Access on an application key:

  1. Navigate to [**Organization Settings > Application Keys**][8].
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
| `src/**/*.backend.ts` | Backend functions that run server-side with access to [Datadog connections][9] |
| `vite.config.ts` | Build configuration with [`@datadog/vite-plugin`][10] pre-configured |
| `package.json` | Dependencies and scripts (`dev`, `build`, `upload`) |

### Develop your app locally

1. Start the development server:
   ```shell
   npm run dev
   ```
2. Open the URL shown in the terminal (for example, `http://localhost:5173/`) to preview your app.

When the dev server needs to call Datadog, such as when running a backend function locally, it uses OAuth by default. If authorization is required, the command opens a browser prompt. After authorization completes, the token is cached in your operating system credential store.

If you set both `DD_API_KEY` and `DD_APP_KEY`, the generated app uses those keys instead of OAuth.

#### Backend functions

Files matching `*.backend.ts` or `*.backend.js` contain backend functions. Backend functions run server-side with access to your [connections][9]. The frontend imports and calls them like standard ES modules.

Backend functions can call any action in Datadog's [Action Catalog][11] through the [`@datadog/action-catalog`][12] library. The Action Catalog provides reusable, prebuilt actions for interacting with cloud providers, SaaS tools, and the Datadog API. You can build on top of existing integrations instead of writing API clients from scratch.

The library is a fully typed TypeScript client that wraps integrations, including AWS, Azure, GCP, the Datadog API, GitHub, GitLab, Slack, Jira, PagerDuty, ServiceNow, OpenAI, Anthropic, and generic HTTP. Importing actions from `@datadog/action-catalog` gives you typed inputs and responses for each action.

You can view backend utilities through the [@datadog/apps-backend][13] package. Use utilities to help with common actions such as retrieving the invoking user's information.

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

#### UI components

Use [`@datadog/druids`][14] to build your app's UI with the same React components used across Datadog products, such as tables, buttons, charts, and forms. Building with DRUIDS helps your app match the look and feel of the rest of Datadog.

Install the library:
```shell
npm install @datadog/druids
```

Import components the same way you import any React component:
```tsx
import { Button } from '@datadog/druids';
```

DRUIDS requires React 18 or 19 as a peer dependency. For the set of available components, see the [package on npm][14].

<div class="alert alert-info">
DRUIDS components are for use in Datadog Apps and App Builder only. See the package's license for details.
</div>

#### Datadog visualizations

Use the `DatadogVisualization` component from [`@datadog/apps-frontend`][15] to render native Datadog charts in your app. You can use it to replace a dashboard with an app, or to build an app that combines charts with your own UI and actions.

##### Requirements

Apps scaffolded from the default template include the required packages and DRUIDS setup. If you add charts to an existing app, check that it has:

- [`@datadog/apps-frontend`][15] version 0.0.13 or later, with [`@datadog/action-catalog`][12] installed alongside it.
- [`@datadog/vite-plugin`][10] version 3.4.0 or later. With older versions, charts display an error instead of data.
- The [DRUIDS][14] stylesheet and environment. Import `@datadog/druids/styles.css` once in your app's entry file, and render charts inside `DruidsEnvironmentWithThemeInput` from `@datadog/apps-frontend/druids/react`.
- A Content Security Policy that allows scripts and styles from `https://static.datadoghq.com`, if your app sets one. The chart renderer loads from this domain at runtime.

##### Render a chart

Pass a widget definition in the same JSON format as the [Dashboards API][16]. For example, to render a timeseries of CPU usage by host:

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

Definitions use the public widget format, so you can reuse widget JSON from an existing dashboard. For the format of each widget, see [Graphing with JSON][17] and the [widget documentation][18].

##### Supported widgets and data sources

Charts query data through Datadog's public query actions, so they support:

- Widgets whose data comes from timeseries or scalar formula queries, such as [timeseries][19], [query value][20], top list, change, table, treemap, sunburst, scatterplot, and geomap widgets.
- Queries on the `metrics` and `cloud_cost` data sources, and on `logs`, `rum`, and `dora` events.

A widget that needs any other data, such as APM spans or security signals, displays an error in the chart. The following limitations also apply:

- Scalar queries support sorting by a single formula. Sorting a query table by a group column is not supported.
- The `minimum_interval` parameter and heatmap pushdown parameters are not supported. For these requests, Datadog selects the rollup interval.

Charts run queries with your app's execution identity: the viewing user's permissions by default, or the app's configured **Run as** identity. Charts don't require a connection. If the identity lacks permission to read the queried data, such as `logs_read_data`, the chart displays a permission error.

##### Time frame

By default, charts follow your app's shared time frame, which you can read and set with `useDatadogAppTimeFrame` from `@datadog/apps-frontend/timeframe/react`:

- When the app is embedded in a dashboard, notebook, APM service page, or other surface with a time frame, charts sync with that time frame.
- When the app runs on its own, charts show a live view of the past hour.
- When a viewer brushes a timeseries chart, all charts that use the shared time frame update.

To pin a chart to its own range, pass the `timeFrame` prop.

##### Props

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

For production deployments, [set up CI/CD with GitHub Actions](#set-up-cicd-with-github-actions). [`DataDog/apps-github-action`][21] handles the upload step for you.

After a successful upload, the build output displays a URL where your app is accessible in Datadog.

### Set up CI/CD with GitHub Actions

To automatically upload your app on every push to the `main` branch, use the [`DataDog/apps-github-action`][21] GitHub Action. This action builds your app and uploads it to Datadog.

CI/CD uploads require API and application key authentication. Create a Datadog API key and an application key with [Actions API Access][6] enabled, then store them as GitHub secrets.

If your organization is not on US1 (`datadoghq.com`), set `auth.site` in `vite.config.ts` to your [Datadog site][22]. The build reads this configuration when uploading the app, so the same setting also applies to local development. Your Datadog site is `{{< region-param key="dd_site" >}}`.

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

## Share embedded app state with deep links

When an app is [embedded][23], its URL state mirrors into the host page's URL. This includes routes, tabs, hash values, and query parameters. Copying and sharing that host URL opens the app to the same in-app state.

Deep links are automatically supported with the `DatadogAppProvider` wrapper. If deep links don't work in your app, install [`@datadog/apps-frontend`][15] and wrap the app in `DatadogAppProvider` in `main.tsx`:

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

If you use API and application key authentication, authentication errors usually point to missing or invalid credentials. Backend function call failures can have the same cause. Verify that `DD_API_KEY` and `DD_APP_KEY` are set, and that the application key has [Actions API Access][6] enabled.

### Build succeeds but nothing uploads

Make sure you ran `npm run upload` (not `npm run build`), and that `dryRun` in `vite.config.ts` is not set to `true`.

### Node.js version errors during scaffolding

The scaffolding tool requires Node.js 20.19 or later (Node.js 20) or 22.13 or later (Node.js 22 and later). If you see errors even on a supported version, upgrade to Node.js 22 or later. Use a version manager such as [nvm][24], [Volta][25], or [fnm][26], or download from the [Node.js website][27].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/app-builder/apps/list
[2]: /bits_ai/bits_code/
[3]: https://github.com/datadog-labs/agent-skills/tree/main/dd-apps/datadog-app
[4]: https://github.com/datadog-labs/agent-skills/blob/main/README.md
[5]: https://github.com/vercel-labs/skills
[6]: /account_management/api-app-keys/#actions-api-access
[7]: /account_management/api-app-keys/
[8]: https://app.datadoghq.com/organization-settings/application-keys
[9]: /actions/connections/
[10]: https://www.npmjs.com/package/@datadog/vite-plugin
[11]: /actions/actions_catalog/
[12]: https://www.npmjs.com/package/@datadog/action-catalog
[13]: https://www.npmjs.com/package/@datadog/apps-backend
[14]: https://www.npmjs.com/package/@datadog/druids
[15]: https://www.npmjs.com/package/@datadog/apps-frontend
[16]: /api/latest/dashboards/
[17]: /dashboards/guide/graphing_json/
[18]: /dashboards/widgets/
[19]: /dashboards/widgets/timeseries/
[20]: /dashboards/widgets/query_value/
[21]: https://github.com/DataDog/apps-github-action
[22]: /getting_started/site/
[23]: /actions/datadog_apps/embed_apps/
[24]: https://github.com/nvm-sh/nvm
[25]: https://volta.sh
[26]: https://github.com/Schniz/fnm
[27]: https://nodejs.org

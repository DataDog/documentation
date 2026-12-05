---
title: Apps
description: Build and deploy custom Apps locally using a code-based development workflow with React, backend functions, and a CLI.
aliases:
- /internal_developer_portal/plugins/
further_reading:
- link: "https://www.datadoghq.com/blog/internal-applications-datadog-apps/"
  tag: "Blog"
  text: "Ship internal applications from your AI Agent with Datadog Apps"
- link: "https://www.youtube.com/watch?v=HEDjpMyqkSE"
  tag: "Video"
  text: "Datadog Apps Demo"
- link: "/actions/app_builder/"
  tag: "Documentation"
  text: "App Builder"
- link: "/actions/app_builder/embedded_apps/"
  tag: "Documentation"
  text: "Embed App Builder Apps"
- link: "/account_management/org_settings/custom_landing/#use-a-datadog-app-as-the-landing-page"
  tag: "Documentation"
  text: "Use an app as the landing page"
- link: "/actions/app_builder/access_and_auth/"
  tag: "Documentation"
  text: "Access and Authentication"
- link: "https://www.datadoghq.com/blog/internal-applications-datadog-apps/"
  tag: "Blog"
  text: "Ship internal applications from your AI Agent with Datadog Apps"
- link: "https://www.datadoghq.com/blog/datadog-apps/"
  tag: "Blog"
  text: "Build the Datadog experience your team needs with Datadog Apps"
---

## Overview

With Apps, you build applications locally as code with React and TypeScript (or JavaScript), using your standard development workflow.

Apps use the same [permissions model][1] as [App Builder apps][2]. You can also embed them in other Datadog products, such as [dashboards and the Internal Developer Portal][3].

Choose Apps when you need:

- **Team collaboration**: Multiple engineers contributing to the same app, with code review and version history through your existing source control.
- **Source control and CI/CD**: Store your app in GitHub and deploy automatically on merge.
- **AI-assisted development**: Use your preferred local tooling (such as Cursor, GitHub Copilot, or Claude) to generate and refine code.
- **Custom cloud providers and APIs**: Integrate with services beyond the [Action Catalog][4] using your own backend code.
- **Complex UI and logic**: Full React and TypeScript control over components, state, and rendering.

## Prerequisites

- **Node.js version 20.19.0 or later, or 22.13.0 or later**. Check your version:
  ```shell
  node --version
  ```
- Optional: A Datadog **API key** and an **application key** with [Actions API Access][5] enabled. Required for API-key-backed build telemetry (build metrics and Error Tracking sourcemap uploads) and for CI/CD uploads. For instructions, see [API and Application Keys][6].

  To enable Actions API Access on an application key:

  1. Navigate to [**Organization Settings > Application Keys**][7].
  1. Select your application key.
  1. Enable **Actions API Access**.

## Scaffold an app

1. Run the scaffolding command to create an app:
   ```shell
   npm create @datadog/apps@latest
   ```
2. Follow the interactive prompts to configure your app name and template.

### Generated app structure

The scaffolded project includes:

| File or directory | Description |
|---|---|
| `src/App.tsx` | Root UI component (React) |
| `src/**/*.backend.ts` | Backend functions that run server-side with access to [Datadog connections][8] |
| `vite.config.ts` | Build configuration with [`@datadog/vite-plugin`][9] pre-configured |
| `package.json` | Dependencies and scripts (`dev`, `build`, `upload`) |

## Use the `datadog-app` skill

The [`datadog-app` agent skill][20] gives AI coding agents guidance on Datadog Apps workflows, including scaffolding, local development, uploads, publishing, CI/CD, troubleshooting, DDSQL, and Action Catalog usage. The skill is available in the [agent-skills GitHub repository][21].

### Install

```shell
npx skills add datadog-labs/agent-skills \
  --skill datadog-app \
  --full-depth -y
```

The `skills` CLI supports Claude Code, Codex, Cursor, Gemini CLI, OpenCode, and other coding agents. To target a specific agent, see the [skills CLI documentation][22]. If the skill does not appear after installation, restart your coding agent.

### Example prompts

- `Scaffold a Datadog App called my-app.`
- `Run this Datadog App locally.`
- `Upload and publish this Datadog App.`
- `Set up CI/CD for this Datadog App.`
- `Troubleshoot this Datadog App authentication error.`
- `Add a table component to this Datadog App using DRUIDS.`
- `Add a timeseries chart of average CPU usage by host to this Datadog App.`

## Develop your app locally

1. Start the development server:
   ```shell
   npm run dev
   ```
2. Open the URL shown in the terminal (for example, `http://localhost:5173/`) to preview your app.

When the dev server needs to call Datadog, such as when running a backend function locally, it uses OAuth by default. If authorization is required, the command opens a browser prompt. After authorization completes, the token is stored in a `credentials.json` file on your machine (by default, under `~/.config/datadog-apps`).

If you set both `DD_API_KEY` and `DD_APP_KEY`, the generated app uses those keys instead of OAuth.

### Backend functions

Files matching `*.backend.ts` or `*.backend.js` contain backend functions. Backend functions run server-side with access to your [connections][8]. The frontend imports and calls them like standard ES modules.

Backend functions can call any action in Datadog's [Action Catalog][4] through the [`@datadog/action-catalog`][10] library. The Action Catalog provides reusable, prebuilt actions for interacting with cloud providers, SaaS tools, and the Datadog API. You can build on top of existing integrations instead of writing API clients from scratch.

The library is a fully typed TypeScript client that wraps integrations, including AWS, Azure, GCP, the Datadog API, GitHub, GitLab, Slack, Jira, PagerDuty, ServiceNow, OpenAI, Anthropic, and generic HTTP. Importing actions from `@datadog/action-catalog` gives you typed inputs and responses for each action.

You can view backend utilities through the [@datadog/apps-backend][24] package. Use utilities to help with common actions such as retrieving the invoking user's information.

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

### UI components

Use [`@datadog/druids`][23] to build your app's UI with the same React components used across Datadog products, such as tables, buttons, charts, and forms. Building with DRUIDS helps your app match the look and feel of the rest of Datadog.

Install the library:
```shell
npm install @datadog/druids
```

Import components the same way you import any React component:
```tsx
import { Button } from '@datadog/druids';
```

DRUIDS requires React 18 or 19 as a peer dependency. For the set of available components, see the [package on npm][23].

<div class="alert alert-info">
DRUIDS components are for use in Datadog Apps and App Builder only. See the package's license for details.
</div>

### Datadog visualizations

Use the `DatadogVisualization` component from [`@datadog/apps-frontend`][25] to render native Datadog charts in your app. You can use it to replace a dashboard with an app, or to build an app that combines charts with your own UI and actions.

#### Requirements

Apps scaffolded from the default template include the required packages and DRUIDS setup. If you add charts to an existing app, check that it has:

- [`@datadog/apps-frontend`][25] version 0.0.13 or later, with [`@datadog/action-catalog`][10] installed alongside it.
- [`@datadog/vite-plugin`][9] version 3.4.0 or later. With older versions, charts display an error instead of data.
- The [DRUIDS][23] stylesheet and environment. Import `@datadog/druids/styles.css` once in your app's entry file, and render charts inside `DruidsEnvironmentWithThemeInput` from `@datadog/apps-frontend/druids/react`.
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

## Build and upload your app

Use `npm run build` to build the app locally without uploading it. This is the recommended default for local development, where you typically don't want to upload every build.

Use `npm run upload` to build, upload, and publish the app to Datadog. This runs the `datadog-apps upload` command from `@datadog/apps-cli`.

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
| `DD_APPS_UPLOAD_ASSETS` | If set, uploads built assets to Datadog. |

For production deployments, [set up CI/CD with GitHub Actions](#set-up-cicd-with-github-actions). [`DataDog/apps-github-action`][11] handles the upload step for you.

After a successful upload, the build output displays a URL where your app is accessible in Datadog.

## Publish and manage your apps

After you upload an app, it appears in your [App list][12]. From the App list, you can:

- [Publish your app][13]
- [Edit the app name and description][13]
- Manage [permissions][14]
- [Embed the app][3] in dashboards, notebooks, and the Internal Developer Portal

<div class="alert alert-danger">
The following features are not available for locally-built apps:
<ul>
<li>UI editing with drag-and-drop components</li>
<li>Variables, events, and expressions managed in the App Builder UI</li>
</ul>
To change an app's UI or logic, update the code in your local project and re-upload.
</div>

## Share embedded app state with deep links

When an app is [embedded][3], its URL state mirrors into the host page's URL. This includes routes, tabs, hash values, and query parameters. Copying and sharing that host URL opens the app to the same in-app state.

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

## Set up CI/CD with GitHub Actions

To automatically upload your app on every push to the `main` branch, use the [`DataDog/apps-github-action`][11] GitHub Action. This action builds your app and uploads it to Datadog.

CI/CD uploads require API and application key authentication. Create a Datadog API key and an application key with [Actions API Access][5] enabled, then store them as GitHub secrets.

If your organization is not on US1 (`datadoghq.com`), set `datadogSite` in `datadog-app.config.json` to your [Datadog site][15]. The build reads this configuration when uploading the app, so the same setting also applies to local development. Your Datadog site is `{{< region-param key="dd_site" >}}`.

{{< site-region region="us3,us5,eu,ap1,ap2,uk1" >}}

```json
{
  "datadogSite": "<YOUR_DATADOG_SITE>"
}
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
- `datadogSite` in `datadog-app.config.json` does not match your Datadog site.

Rerun the command and complete the browser authorization flow.

If you use API and application key authentication, authentication errors usually point to missing or invalid credentials. Backend function call failures can have the same cause. Verify that `DD_API_KEY` and `DD_APP_KEY` are set, and that the application key has [Actions API Access][5] enabled.

### Build succeeds but nothing uploads

Make sure you ran `npm run upload` (not `npm run build`), and that `dryRun` in `vite.config.ts` is not set to `true`.

### Node.js version errors during scaffolding

Scaffolded apps require Node.js 20.19.0 or later, or 22.13.0 or later. If you see errors even on a supported version, upgrade to v22. Use a version manager such as [nvm][16], [Volta][17], or [fnm][18], or download from the [Node.js website][19].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /actions/app_builder/access_and_auth/
[2]: /actions/app_builder/
[3]: /actions/datadog_apps/embed_apps/
[4]: /actions/actions_catalog/
[5]: /account_management/api-app-keys/#actions-api-access
[6]: /account_management/api-app-keys/
[7]: https://app.datadoghq.com/organization-settings/application-keys
[8]: /actions/connections/
[9]: https://www.npmjs.com/package/@datadog/vite-plugin
[10]: https://www.npmjs.com/package/@datadog/action-catalog
[11]: https://github.com/DataDog/apps-github-action
[12]: https://app.datadoghq.com/app-builder/apps/list
[13]: /actions/app_builder/build/#customize-your-app
[14]: /actions/app_builder/access_and_auth/#app-permissions
[15]: /getting_started/site/
[16]: https://github.com/nvm-sh/nvm
[17]: https://volta.sh
[18]: https://github.com/Schniz/fnm
[19]: https://nodejs.org
[20]: https://github.com/datadog-labs/agent-skills/tree/main/dd-apps/datadog-app
[21]: https://github.com/datadog-labs/agent-skills/blob/main/README.md
[22]: https://github.com/vercel-labs/skills
[23]: https://www.npmjs.com/package/@datadog/druids
[24]: https://www.npmjs.com/package/@datadog/apps-backend
[25]: https://www.npmjs.com/package/@datadog/apps-frontend
[26]: /api/latest/dashboards/
[27]: /dashboards/guide/graphing_json/
[28]: /dashboards/widgets/
[29]: /dashboards/widgets/timeseries/
[30]: /dashboards/widgets/query_value/

---
title: App Development Reference
description: Reference for backend functions, secrets, UI components, Datadog visualizations, and query editors in Datadog Apps.
further_reading:
- link: "/actions/datadog_apps/"
  tag: "Documentation"
  text: "Apps"
- link: "/actions/datadog_apps/build/"
  tag: "Documentation"
  text: "Build and Develop Apps"
- link: "/actions/datadog_apps/embed_apps/"
  tag: "Documentation"
  text: "Embed Apps"
---

Use this reference to add backend functions, secrets, UI components, Datadog visualizations, and query editors to an app.

## Backend functions

Files matching `*.backend.ts` or `*.backend.js` contain backend functions. Backend functions run server-side with access to your [connections][1]. The frontend imports and calls them like standard ES modules.

Backend functions can call any action in Datadog's [Action Catalog][2] through the [`@datadog/action-catalog`][3] library. The Action Catalog provides reusable, prebuilt actions for interacting with cloud providers, SaaS tools, and the Datadog API. You can build on top of existing integrations instead of writing API clients from scratch.

The library is a fully typed TypeScript client that wraps integrations, including AWS, Azure, GCP, the Datadog API, GitHub, GitLab, Slack, Jira, PagerDuty, ServiceNow, OpenAI, Anthropic, and generic HTTP. Importing actions from `@datadog/action-catalog` gives you typed inputs and responses for each action.

You can view backend utilities through the [`@datadog/apps-backend`][4] package. Use utilities to help with common actions such as retrieving the invoking user's information.

   ```
import { getInitiatingUser, type User } from '@datadog/apps-backend/user';

export async function getCurrentUser(): Promise<User> {
    return getInitiatingUser();
}
   ```

{{% collapse-content title="Example backend function" level="h3" expanded=false %}}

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

## Use secrets in backend functions

To call a service that isn't in the Action Catalog, such as a third-party API, store its credentials as secrets with the [`@datadog/apps-cli`][5] `secrets` commands. The CLI stores your app's secrets in a connection that it creates and attaches to the app for you. Backend functions read each secret as an environment variable.

Run the `secrets` commands from your app's project directory, where `datadog-app.config.json` is located.

### Add a secret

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

### Read a secret in a backend function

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

In deployed apps, Datadog resolves your app's secrets with the permissions of the app's [run-as identity][6]. If your app runs as a service account, such as one used for CI/CD, [give the service account access to your secrets](#give-a-service-account-access-to-secrets).

### Manage secrets

| Command | Description |
|---|---|
| `secrets list` | List your app's secret names and connection IDs. Secret values are never displayed. |
| `secrets update --name <SECRET_NAME>` | Change a secret's value. Deployed apps use the new value without a new upload. |
| `secrets delete --name <SECRET_NAME>` | Delete a secret. Run without `--name` to choose between deleting one secret and deleting the app's connection with all of its secrets. |

Deleting a secret removes it from Datadog, not only from your app. If you delete the last secret in a connection, the CLI also deletes the connection.

### Give a service account access to secrets

Your app's secrets are stored in a Custom Credentials connection, which has its own [permissions][7]. A service account doesn't automatically get access to this connection. Your app runs as a service account if, for example, a CI/CD pipeline uploaded it for the first time. In that case, the service account needs the `connections_resolve` permission and {{< ui >}}Resolver{{< /ui >}} access to the connection. Otherwise, backend functions that read secrets fail. The Datadog Admin Role and the Datadog Standard Role include the `connections_resolve` permission.

<div class="alert alert-info">To change a connection's permissions, you need <strong>Editor</strong> access to the connection.</div>

1. In a terminal, from your app's project directory, run `npx @datadog/apps-cli secrets list`. Note the name of your app's connection.
1. In Datadog, navigate to [**Actions > Connections**][8] and find your app's connection. Hover over it and click the padlock ({{< ui >}}Permissions{{< /ui >}}) icon.
1. Add the service account that your app runs as and give it {{< ui >}}Resolver{{< /ui >}} access, then save.
1. To verify, open your app from the [App list][9]. Click the cog ({{< ui >}}Settings{{< /ui >}}) icon, then click {{< ui >}}App Identity{{< /ui >}}. Confirm that the service account you added is listed under {{< ui >}}Run As{{< /ui >}}.

## UI components

Use [`@datadog/druids`][10] to build your app's UI with the same React components used across Datadog products, such as tables, buttons, charts, and forms. Building with DRUIDS helps your app match the look and feel of the rest of Datadog.

Install the library:
```shell
npm install @datadog/druids
```

Import components the same way you import any React component:
```tsx
import { Button } from '@datadog/druids';
```

DRUIDS requires React 18 or 19 as a peer dependency. For the set of available components, see the [package on npm][10].

<div class="alert alert-info">
DRUIDS components are for use in Datadog Apps and App Builder only. See the package's license for details.
</div>

## Datadog visualizations

Use the `DatadogVisualization` component from [`@datadog/apps-frontend`][11] to render native Datadog charts in your app. You can use it to replace a dashboard with an app, or to build an app that combines charts with your own UI and actions.

### Requirements

Apps scaffolded from the default template include the required packages and DRUIDS setup. If you add charts to an existing app, check that it has:

- [`@datadog/apps-frontend`][11] version 0.0.13 or later, with [`@datadog/action-catalog`][3] installed alongside it.
- [`@datadog/vite-plugin`][12] version 3.4.0 or later. With older versions, charts display an error instead of data.
- The [DRUIDS][10] stylesheet and environment. Import `@datadog/druids/styles.css` once in your app's entry file, and render charts inside `DruidsEnvironmentWithThemeInput` from `@datadog/apps-frontend/druids/react`.
- A Content Security Policy that allows scripts and styles from `https://static.datadoghq.com`, if your app sets one. The chart renderer loads from this domain at runtime.

### Render a chart

Pass a widget definition in the same JSON format as the [Dashboards API][13]. For example, to render a timeseries of CPU usage by host:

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

Definitions use the public widget format, so you can reuse widget JSON from an existing dashboard. For the format of each widget, see [Graphing with JSON][14] and the [widget documentation][15].

### Supported widgets and data sources

Charts query data through Datadog's public query actions, so they support:

- Widgets whose data comes from timeseries or scalar formula queries, such as [timeseries][16], [query value][17], top list, change, table, treemap, sunburst, scatterplot, and geomap widgets.
- Queries on the `metrics` and `cloud_cost` data sources, and on `logs`, `rum`, and `dora` events.

A widget that needs any other data, such as APM spans or security signals, displays an error in the chart. The following limitations also apply:

- Scalar queries support sorting by a single formula. Sorting a query table by a group column is not supported.
- The `minimum_interval` parameter and heatmap pushdown parameters are not supported. For these requests, Datadog selects the rollup interval.

Charts run queries with your app's execution identity: the viewing user's permissions by default, or the app's configured **Run as** identity. Charts don't require a connection. If the identity lacks permission to read the queried data, such as `logs_read_data`, the chart displays a permission error.

### Time frame

By default, charts follow your app's shared time frame, which you can read and set with `useDatadogAppTimeFrame` from `@datadog/apps-frontend/timeframe/react`:

- When the app is embedded in a dashboard, notebook, APM service page, or other surface with a time frame, charts sync with that time frame.
- When the app runs on its own, charts show a live view of the past hour.
- When a viewer brushes a timeseries chart, all charts that use the shared time frame update.

To pin a chart to its own range, pass the `timeFrame` prop.

### Props

| Prop | Description |
|------|-------------|
| `definition` | Required. The widget definition, in the Dashboards API widget format. |
| `timeFrame` | An absolute time range as `{ start, end, isLive }`, where `start` and `end` are in milliseconds and `isLive` is a Boolean. If omitted, the chart follows the app's shared time frame. |
| `onTimeFrameChange` | Called with the new range when a viewer brushes a timeseries chart. If you pass `timeFrame`, brushing is enabled only when you also pass this handler. |
| `height` | Chart height, in pixels or as a CSS length. Defaults to 300 pixels. CSS lengths need a parent element with a set size. |
| `theme` | With `@datadog/apps-frontend` 0.0.15 or later, follows the host Datadog theme when embedded, with a `'light'` fallback. Pass `'light'` or `'dark'` to override. |
| `title` | The chart's accessible name, used as its ARIA label. Defaults to `Datadog visualization`. |
| `className` | A CSS class for the chart container. |
| `onError` | Called when the inputs are invalid, the renderer can't load, or the renderer can't display the definition. Query failures, such as timeouts or rate limits, display inside the chart, as they do on dashboards. |

## Query editors

Use native Datadog query editors to let app users build metric queries with autocomplete and syntax validation. Import the components from `@datadog/apps-frontend/queries/react`:

- `DatadogMetricQueryInput`: A single metric query field for forms, such as SLO numerator and denominator inputs. Its `value` is a query string.
- `DatadogQueryBuilder`: Multiple metric queries and formulas for tools that combine or compare data. Its `value` is a `DatadogQueryValue` containing queries and optional formulas.

Query editors have the same [requirements](#requirements) as visualizations, except that they need [`@datadog/apps-frontend`][11] version 0.0.15 or later. To render charts, install [`@datadog/action-catalog`][3] in the range `>=0.0.7 <0.1.0`.

Use `onStateChange` to check whether a query is valid before rendering a chart or submitting a query. The callback reports `empty`, `invalid`, or `valid` in `state.status`. Convert valid builder values into a chart definition with `toVisualizationDefinition`:

```tsx
import { useState } from 'react';
import {
    toVisualizationDefinition,
    type DatadogQueryState,
    type DatadogQueryValue,
} from '@datadog/apps-frontend/queries';
import { DatadogQueryBuilder } from '@datadog/apps-frontend/queries/react';
import { DatadogVisualization } from '@datadog/apps-frontend/visualizations/react';

export function MetricExplorer() {
    const [query, setQuery] = useState<DatadogQueryValue>();
    const [queryState, setQueryState] = useState<DatadogQueryState>({ status: 'empty' });

    return (
        <>
            <DatadogQueryBuilder
                value={query}
                onChange={setQuery}
                onStateChange={setQueryState}
                mode="timeseries"
            />
            {query && queryState.status === 'valid' && (
                <DatadogVisualization
                    definition={toVisualizationDefinition(query, { type: 'timeseries' })}
                />
            )}
        </>
    );
}
```

### Builder props

The following table describes selected props for `DatadogQueryBuilder`.

| Prop | Description |
|------|-------------|
| `value` | The metric queries and optional formulas as a `DatadogQueryValue`. Pass `undefined` for an empty editor. |
| `onChange` | Required. Called with the query value and validation state when the user edits or clears the queries. |
| `onStateChange` | Called on mount and when validation changes, including after programmatic updates to `value` or `mode`. |
| `mode` | `'timeseries'` (default) or `'scalar'`. Scalar mode adds an aggregator for each query. |
| `allowMultipleQueries` | Whether users can add multiple queries. Defaults to `true`. |
| `allowFormulas` | Whether users can add and edit formulas. Defaults to `true`. |
| `disabled` | Set to `true` to prevent editing. Defaults to `false`. |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /actions/connections/
[2]: /actions/actions_catalog/
[3]: https://www.npmjs.com/package/@datadog/action-catalog
[4]: https://www.npmjs.com/package/@datadog/apps-backend
[5]: https://www.npmjs.com/package/@datadog/apps-cli
[6]: /actions/app_builder/access_and_auth/#app-execution-identity
[7]: /actions/app_builder/access_and_auth/#restrict-access-on-a-specific-connection
[8]: https://app.datadoghq.com/actions/connections
[9]: https://app.datadoghq.com/app-builder/apps/list
[10]: https://www.npmjs.com/package/@datadog/druids
[11]: https://www.npmjs.com/package/@datadog/apps-frontend
[12]: https://www.npmjs.com/package/@datadog/vite-plugin
[13]: /api/latest/dashboards/
[14]: /dashboards/guide/graphing_json/
[15]: /dashboards/widgets/
[16]: /dashboards/widgets/timeseries/
[17]: /dashboards/widgets/query_value/

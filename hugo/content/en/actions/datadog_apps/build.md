---
title: Build and Develop Apps
description: Scaffold, develop, and upload Datadog Apps with React, backend functions, and a CLI.
further_reading:
- link: "/actions/datadog_apps/"
  tag: "Documentation"
  text: "Apps"
- link: "/actions/datadog_apps/development_reference/"
  tag: "Documentation"
  text: "App Development Reference"
- link: "/actions/datadog_apps/embed_apps/"
  tag: "Documentation"
  text: "Embed Apps"
---

Build a Datadog app locally as code, then upload it to Datadog. For an overview of Datadog Apps, see [Apps][1].

## Prerequisites

- **Node.js version 20.12.0 or later**. Check your version:
  ```shell
  node --version
  ```
- Optional: A Datadog **API key** and an **application key** with [Actions API Access][2] enabled. Required for API-key-backed build telemetry (build metrics and Error Tracking sourcemap uploads) and for CI/CD uploads. For instructions, see [API and Application Keys][3].

  To enable Actions API Access on an application key:

  1. Navigate to [**Organization Settings > Application Keys**][4].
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
| `src/**/*.backend.ts` | Backend functions that run server-side with access to [Datadog connections][5] |
| `vite.config.ts` | Build configuration with [`@datadog/vite-plugin`][6] pre-configured |
| `datadog-app.config.json` | App configuration, such as the Datadog site and the IDs of the connections that store [the app's secrets][33] |
| `package.json` | Dependencies and scripts (`dev`, `build`, `upload`) |

## Use the `datadog-app` skill

The [`datadog-app` agent skill][7] gives AI coding agents guidance on Datadog Apps workflows, including scaffolding, local development, uploads, publishing, CI/CD, troubleshooting, DDSQL, and Action Catalog usage. The skill is available in the [agent-skills GitHub repository][8].

### Install

```shell
npx skills add datadog-labs/agent-skills \
  --skill datadog-app \
  --full-depth -y
```

The `skills` CLI supports Claude Code, Codex, Cursor, Gemini CLI, OpenCode, and other coding agents. To target a specific agent, see the [skills CLI documentation][9]. If the skill does not appear after installation, restart your coding agent.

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

When the dev server needs to call Datadog, such as when running a backend function locally, it uses OAuth by default. If authorization is required, the command opens a browser prompt. After authorization completes, the token is cached in your operating system credential store.

If you set both `DD_API_KEY` and `DD_APP_KEY`, the generated app uses those keys instead of OAuth.

### App development reference

For backend functions, secrets, UI components, and Datadog visualizations, see [App Development Reference][38].

- <a id="backend-functions"></a><a id="example-backend-function"></a>[Backend functions][32]
- <a id="use-secrets-in-backend-functions"></a><a id="add-a-secret"></a><a id="read-a-secret-in-a-backend-function"></a><a id="manage-secrets"></a><a id="give-a-service-account-access-to-secrets"></a>[Secrets][33]
- <a id="ui-components"></a>[UI components][34]
- <a id="datadog-visualizations"></a><a id="requirements"></a><a id="render-a-chart"></a><a id="supported-widgets-and-data-sources"></a><a id="time-frame"></a><a id="props"></a>[Datadog visualizations][35]

## Build and upload your app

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

For production deployments, [set up CI/CD with GitHub Actions](#set-up-cicd-with-github-actions). [`DataDog/apps-github-action`][25] handles the upload step for you.

After a successful upload, the build output displays a URL where your app is accessible in Datadog.

## Share embedded app state with deep links

See [Preserve state in shared links][36] for deep-link setup and configuration.

## Set up CI/CD with GitHub Actions

To automatically upload your app on every push to the `main` branch, use the [`DataDog/apps-github-action`][25] GitHub Action. This action builds your app and uploads it to Datadog.

CI/CD uploads require API and application key authentication. Create a Datadog API key and an application key with [Actions API Access][2] enabled, then store them as GitHub secrets.

If your app uses secrets and runs as the service account that CI/CD uses, [give the service account access to your secrets][37].

If your organization is not on US1 (`datadoghq.com`), set `auth.site` in `vite.config.ts` to your [Datadog site][27]. The build reads this configuration when uploading the app, so the same setting also applies to local development. Your Datadog site is `{{< region-param key="dd_site" >}}`.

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

If you use API and application key authentication, authentication errors usually point to missing or invalid credentials. Backend function call failures can have the same cause. Verify that `DD_API_KEY` and `DD_APP_KEY` are set, and that the application key has [Actions API Access][2] enabled.

### Build succeeds but nothing uploads

Make sure you ran `npm run upload` (not `npm run build`), and that `dryRun` in `vite.config.ts` is not set to `true`.

### Node.js version errors during scaffolding

The scaffolding tool requires Node.js 20.12.0 or later. If you see errors even on a supported version, upgrade to v22. Use a version manager such as [nvm][28], [Volta][29], or [fnm][30], or download from the [Node.js website][31].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /actions/datadog_apps/
[2]: /account_management/api-app-keys/#actions-api-access
[3]: /account_management/api-app-keys/
[4]: https://app.datadoghq.com/organization-settings/application-keys
[5]: /actions/connections/
[6]: https://www.npmjs.com/package/@datadog/vite-plugin
[7]: https://github.com/datadog-labs/agent-skills/tree/main/dd-apps/datadog-app
[8]: https://github.com/datadog-labs/agent-skills/blob/main/README.md
[9]: https://github.com/vercel-labs/skills
[25]: https://github.com/DataDog/apps-github-action
[27]: /getting_started/site/
[28]: https://github.com/nvm-sh/nvm
[29]: https://volta.sh
[30]: https://github.com/Schniz/fnm
[31]: https://nodejs.org
[32]: /actions/datadog_apps/development_reference/#backend-functions
[33]: /actions/datadog_apps/development_reference/#use-secrets-in-backend-functions
[34]: /actions/datadog_apps/development_reference/#ui-components
[35]: /actions/datadog_apps/development_reference/#datadog-visualizations
[36]: /actions/datadog_apps/embed_apps/#share-embedded-app-state-with-deep-links
[37]: /actions/datadog_apps/development_reference/#give-a-service-account-access-to-secrets
[38]: /actions/datadog_apps/development_reference/

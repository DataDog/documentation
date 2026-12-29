---
title: Build Apps
description: Build Datadog Apps with Bits AI in App Builder, an AI coding agent, or the CLI.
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
- link: "/bits_ai/bits_code/"
  tag: "Documentation"
  text: "Bits Code"
---

## Overview

Build an app with Bits AI in App Builder, or develop locally with an AI coding agent or the CLI.

<div class="alert alert-info">Apps are code-based. You can't edit them in the Classic drag-and-drop editor or convert them to Classic apps.</div>

| Workflow | Where you build | Choose this when |
|---|---|---|
| [Bits AI](#build-an-app-with-bits-ai) | App Builder | You want to describe your app in Datadog and publish through a GitHub pull request. No local development environment is required unless you set up a personal repository. |
| [AI coding agent](#build-an-app-with-an-ai-coding-agent) | Your local environment | You already use a coding agent and want it to scaffold, develop, and upload your app. |
| [CLI](#build-an-app-with-the-cli) | Your local environment | You want to run the scaffolding, development, and upload commands yourself. |

For backend functions, secrets, UI components, and Datadog visualizations, see [App Development Reference][1].

## Build an app with Bits AI

You can build an app in App Builder by prompting [Bits Code][2], the Bits AI coding assistant. In the [App list][3], these apps appear as {{< ui >}}Apps AI{{< /ui >}} in the {{< ui >}}Built With{{< /ui >}} column.

To publish your app and use it across Datadog, you need a connected GitHub repository. The repository must include the Datadog Apps deploy workflow and deploy credentials. Complete the prerequisites and [repository setup](#set-up-a-repository-for-your-apps) before following the build steps.

### Bits AI prerequisites

To build and publish an app with Bits AI, you need:

- The Datadog GitHub App installed on the GitHub organization or personal account that stores your apps. For more information, see [Bits Code setup][4].
- Your GitHub account connected to Datadog through the {{< ui >}}Setup Guide{{< /ui >}}.
- Write access to a GitHub repository with the Datadog Apps deploy workflow and the `DATADOG_API_KEY` and `DATADOG_APP_KEY` repository secrets. See [Set up a repository for your apps](#set-up-a-repository-for-your-apps).
- [AI credits][5] enabled for your organization.
- The [Bits Code Write (`bits_dev_write`) permission][6].
- The [Apps View and Apps Write permissions][7].
- Permission for Bits Code to download npm packages.

To allow package downloads, select {{< ui >}}Default Allowlist{{< /ui >}} in the [{{< ui >}}Internet Access{{< /ui >}}][8] section of Bits Code settings. Custom allowlists that allow `registry.npmjs.org` also work. If your repository overrides this setting, its policy must allow package downloads. If you can't change the setting, contact a Datadog admin.

### Set up a repository for your apps

When you merge a pull request, the repository's deploy workflow publishes your app with the `DATADOG_API_KEY` and `DATADOG_APP_KEY` secrets. The app publishes to the Datadog organization that the keys belong to. If either key is missing, merging a pull request doesn't publish your app.

Use one of the following repositories:

- **Organization repository**: Requires GitHub Enterprise. Ask a Datadog admin to click {{< ui >}}Create Repo{{< /ui >}} in the {{< ui >}}Setup Guide{{< /ui >}} and create an organization repository for Datadog Apps. Datadog adds the deploy workflow and keys during setup.
- **Personal repository**: Create a private repository on your personal GitHub.com account. See the following steps.
- **Existing repository**: Use a repository that already has the Datadog Apps deploy workflow and both key secrets, such as one that a teammate set up.

To create a personal repository:

1. Install Node.js 22.18 or later in the Node.js 22 release line, or Node.js 23.6 or later.
1. Install the [GitHub CLI][9] (`gh`), and sign in to your GitHub account with `gh auth login`.
1. In the Datadog organization where you want to publish your apps, create an API key and an application key with the Apps scope and [Actions API Access][10] enabled.
1. Run the following command:
   ```shell
   npm create @datadog/apps@latest -- datadog-apps --monorepo --github-repo <GITHUB_USERNAME>/datadog-apps --site <DATADOG_SITE>
   ```
   Replace `<GITHUB_USERNAME>` with your GitHub username and `<DATADOG_SITE>` with your Datadog site, such as `{{< region-param key="dd_site" >}}`. The command creates a private `datadog-apps` repository with the deploy workflow and pushes it to GitHub.
1. When the command asks whether to set the Datadog deploy secrets, confirm, then enter your API key and application key.
1. If the Datadog GitHub App has access to only selected repositories, add the `datadog-apps` repository to its access list in GitHub.

### Build and publish an app

1. In the [App list][3], click {{< ui >}}New App{{< /ui >}} > {{< ui >}}Build with Bits AI{{< /ui >}}.
1. If the {{< ui >}}Setup Guide{{< /ui >}} opens, connect your GitHub account, set up your repository, and complete {{< ui >}}Allow package installs{{< /ui >}}. Authorize your GitHub organization's SSO if prompted. To reopen the guide later, click {{< ui >}}Required Steps{{< /ui >}}, or open {{< ui >}}Settings{{< /ui >}} > {{< ui >}}GitHub & Repositories{{< /ui >}}.
1. In the {{< ui >}}Repository{{< /ui >}} dropdown, select your repository.
1. In the prompt field, describe the app you want to build. Optionally, select a model.
1. As Bits Code works, view your app in the {{< ui >}}Preview{{< /ui >}} tab, and view its code in the {{< ui >}}Files{{< /ui >}} tab.
1. When the app is ready, click {{< ui >}}Create PR{{< /ui >}}. Review the title, branch name, and description, then click {{< ui >}}Create{{< /ui >}}.
1. Review and merge the pull request in GitHub. Merging the pull request triggers a GitHub Action that uploads and publishes the app.

The {{< ui >}}Preview{{< /ui >}} tab shows a live preview of your app, which runs on a temporary sandbox:

- If the sandbox shuts down, click {{< ui >}}Restart preview{{< /ui >}}. The restarted preview shows this session's version of the app.
- If the sandbox shuts down before you save the app to a repository, Bits Code rebuilds the app. The rebuilt app might look different.

After the GitHub Action succeeds, your app appears as {{< ui >}}Published{{< /ui >}} in the [App list][3].

To change a published app, open it and prompt Bits Code again, then create and merge a new pull request. If a pull request is still open, click {{< ui >}}Update PR{{< /ui >}} to add your changes to it.

**Preview without a repository**: You can build and preview an app without a repository by selecting {{< ui >}}No repository{{< /ui >}}. To publish it, click {{< ui >}}Save to Repo{{< /ui >}} and complete the [repository setup](#set-up-a-repository-for-your-apps). Select your repository and click {{< ui >}}Attach to Repository{{< /ui >}}. Wait for Bits Code to save the app and open a pull request, then review and merge it in GitHub.

## Build an app with an AI coding agent

The [`datadog-app` agent skill][11] gives AI coding agents guidance on Datadog Apps workflows, including scaffolding, local development, uploads, publishing, CI/CD, troubleshooting, DDSQL, and Action Catalog usage. The skill is available in the [agent-skills GitHub repository][12].

The agent runs the [CLI workflow](#build-an-app-with-the-cli) for you. Start with the [local development prerequisites](#local-development-prerequisites).

### Install the `datadog-app` skill

The `skills` CLI requires Node.js 22.20.0 or later.

```shell
npx skills add datadog-labs/agent-skills \
  --skill datadog-app \
  --full-depth -y
```

The `skills` CLI supports Claude Code, Codex, Cursor, Gemini CLI, OpenCode, and other coding agents. To target a specific agent, see the [skills CLI documentation][13]. If the skill does not appear after installation, restart your coding agent.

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

- **Node.js**. For standalone apps, use Node.js 20.19 or later in the 20 release line or 22.13 or later in the 22 release line. For the `skills` CLI, use Node.js 22.20 or later. Check your version:
  ```shell
  node --version
  ```
- Optional: A Datadog **API key** and an **application key** with the Apps scope and [Actions API Access][10] enabled. Required for API-key-backed build telemetry (build metrics and Error Tracking sourcemap uploads) and for CI/CD uploads. For instructions, see [API and Application Keys][14].

  To enable Actions API Access on an application key:

  1. Navigate to [**Organization Settings > Application Keys**][15].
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
| `src/**/*.backend.ts` | Backend functions that run server-side with access to [Datadog connections][16] |
| `vite.config.ts` | Build configuration with [`@datadog/vite-plugin`][17] pre-configured |
| `datadog-app.config.json` | App configuration, such as the Datadog site and the IDs of the connections that store [the app's secrets][18] |
| `package.json` | Dependencies and scripts (`dev`, `build`, `upload`) |

### Develop your app locally

1. Start the development server:
   ```shell
   npm run dev
   ```
2. Open the URL shown in the terminal (for example, `http://localhost:5173/`) to preview your app.

When the dev server needs to call Datadog, such as when running a backend function locally, it uses OAuth by default. If authorization is required, the command opens a browser prompt. The Apps CLI saves your login locally in `credentials.json`.

If you set both `DD_API_KEY` and `DD_APP_KEY`, the generated app uses those keys instead of OAuth.

### Build and upload your app

Use `npm run build` to build the app locally without uploading it. This is the recommended default for local development, where you typically don't want to upload every build.

Run `npm run upload` to build, upload, and publish your app live. No separate publishing step is required.

```shell
npm run upload
```

Uploads use OAuth by default and may open a browser authorization flow the first time. If you set both `DD_API_KEY` and `DD_APP_KEY`, uploads use API and application key authentication instead.

The following environment variables are available:

| Variable | Description |
|---|---|
| `DD_API_KEY` | Optional. Datadog API key used with `DD_APP_KEY` for local development and uploads. Also enables API-key-backed build telemetry, such as build metrics and Error Tracking sourcemap uploads. |
| `DD_APP_KEY` | Optional. Application key used with `DD_API_KEY` for local development and uploads. |
| `DD_APPS_VERSION_NAME` | Optional. The version name for the uploaded app version. Must be a unique string per app. If unset, Datadog assigns a version name. |

For production deployments, [set up CI/CD with GitHub Actions](#set-up-cicd-with-github-actions). [`DataDog/apps-github-action`][19] handles the upload step for you.

After a successful upload, the build output displays a URL where your app is accessible in Datadog.

## Set up CI/CD with GitHub Actions

To automatically upload your app on every push to the `main` branch, use the [`DataDog/apps-github-action`][19] GitHub Action. This action builds your app and uploads it to Datadog.

CI/CD uploads require API and application key authentication. Create a Datadog API key and an application key with the Apps scope and [Actions API Access][10] enabled, then store them as GitHub secrets.

If your app uses secrets and runs as the service account that CI/CD uses, [give the service account access to your secrets][20].

If your organization is not on US1 (`datadoghq.com`), set `datadogSite` in `datadog-app.config.json` to your [Datadog site][21]. The build reads this configuration when uploading the app, so the same setting also applies to local development. Your Datadog site is `{{< region-param key="dd_site" >}}`.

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

If you use API and application key authentication, authentication errors usually point to missing or invalid credentials. Backend function call failures can have the same cause. Verify that `DD_API_KEY` and `DD_APP_KEY` are set, and that the application key has the Apps scope and [Actions API Access][10] enabled.

### Build succeeds but nothing uploads

Make sure you ran `npm run upload` (not `npm run build`), and that `dryRun` in `vite.config.ts` is not set to `true`.

### Node.js version errors during scaffolding

Check the [local development prerequisites](#local-development-prerequisites) and the Node.js version specified in your project's `package.json`. Use a version manager such as [nvm][22], [Volta][23], or [fnm][24], or download from the [Node.js website][25].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /actions/datadog_apps/development_reference/
[2]: /bits_ai/bits_code/
[3]: https://app.datadoghq.com/app-builder/apps/list
[4]: /bits_ai/bits_code/setup/
[5]: /account_management/billing/ai_credits
[6]: /bits_ai/bits_code/setup/#prerequisites
[7]: /actions/app_builder/access_and_auth/#permissions-and-access-control
[8]: /bits_ai/bits_code/setup/#configure-internet-access
[9]: https://cli.github.com/
[10]: /account_management/api-app-keys/#actions-api-access
[11]: https://github.com/datadog-labs/agent-skills/tree/main/dd-apps/datadog-app
[12]: https://github.com/datadog-labs/agent-skills/blob/main/README.md
[13]: https://github.com/vercel-labs/skills
[14]: /account_management/api-app-keys/
[15]: https://app.datadoghq.com/organization-settings/application-keys
[16]: /actions/connections/
[17]: https://www.npmjs.com/package/@datadog/vite-plugin
[18]: /actions/datadog_apps/development_reference/#use-secrets-in-backend-functions
[19]: https://github.com/DataDog/apps-github-action
[20]: /actions/datadog_apps/development_reference/#give-a-service-account-access-to-secrets
[21]: /getting_started/site/
[22]: https://github.com/nvm-sh/nvm
[23]: https://volta.sh
[24]: https://github.com/Schniz/fnm
[25]: https://nodejs.org

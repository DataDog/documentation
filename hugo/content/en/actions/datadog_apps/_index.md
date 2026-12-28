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

With Apps, you build applications as code with React and TypeScript (or JavaScript). Prompt [Bits Code][1] in App Builder, or develop locally with your standard development workflow.

Apps use the same [permissions model][2] as [App Builder apps][3]. You can also embed them in other Datadog products, such as [dashboards and the Internal Developer Portal][4].

Choose Apps when you need:

- **Team collaboration**: Multiple engineers contributing to the same app, with code review and version history through your existing source control.
- **Source control and CI/CD**: Store your app in GitHub and deploy automatically on merge.
- **AI-assisted development**: Prompt Bits Code in App Builder, or use your preferred local tooling (such as Cursor, GitHub Copilot, or Claude).
- **Custom cloud providers and APIs**: Integrate with services beyond the [Action Catalog][5] using your own backend code.
- **Complex UI and logic**: Full React and TypeScript control over components, state, and rendering.

## Choose a workflow to build an app

You can build an app in one of three ways:

| Workflow | Where you build | How it works |
|---|---|---|
| [Build with Bits AI][6] | App Builder | Describe your app in Datadog, preview it, then publish it through a pull request in GitHub. No local development environment is required unless you set up a personal repository. |
| [Build with an AI agent][7] | Your local environment | Install the `datadog-app` skill in your coding agent, then prompt the agent to scaffold, develop, and upload your app. |
| [Build with the CLI][8] | Your local environment | Run the scaffolding, development, and upload commands yourself. |

## Publish and manage your apps

After you upload an app, it appears in your [App list][9]. From the App list, you can:

- [Publish your app][10]
- [Edit the app name and description][10]
- Manage [permissions][11]
- [Embed the app][4] in dashboards, notebooks, and the Internal Developer Portal

<div class="alert alert-danger">
The following features are not available for locally-built apps:
<ul>
<li>UI editing with drag-and-drop components</li>
<li>Variables, events, and expressions managed in the App Builder UI</li>
</ul>
To change an app's UI or logic, update the code in your local project and re-upload.
</div>

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/bits_code/
[2]: /actions/app_builder/access_and_auth/
[3]: /actions/app_builder/
[4]: /actions/datadog_apps/embed_apps/
[5]: /actions/actions_catalog/
[6]: /actions/datadog_apps/build/#build-an-app-with-bits-ai
[7]: /actions/datadog_apps/build/#build-an-app-with-an-ai-coding-agent
[8]: /actions/datadog_apps/build/#build-an-app-with-the-cli
[9]: https://app.datadoghq.com/app-builder/apps/list
[10]: /actions/app_builder/build/#customize-your-app
[11]: /actions/app_builder/access_and_auth/#app-permissions

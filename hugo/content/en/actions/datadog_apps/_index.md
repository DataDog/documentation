---
title: Apps
description: Build and deploy custom Apps as code with React and backend functions, using Bits AI in App Builder, an AI coding agent, or the CLI.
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

With Apps, you build applications as code with React and TypeScript (or JavaScript). You can build an app in App Builder with Bits AI, which uses [Bits Code][1] to write the code, or locally with your standard development workflow. You can embed published apps in other Datadog products, such as [dashboards and the Internal Developer Portal][2].

Apps use the same [permissions model][3] as [App Builder apps][4].

Choose Apps when you need:

- **Team collaboration**: Multiple engineers contributing to the same app, with code review and version history through your existing source control.
- **Source control and CI/CD**: Store your app in GitHub and deploy automatically on merge.
- **AI-assisted development**: Prompt Bits Code in App Builder, or use your preferred local tooling (such as Cursor, GitHub Copilot, or Claude) to generate and refine code.
- **Custom cloud providers and APIs**: Integrate with services beyond the [Action Catalog][5] using your own backend code.
- **Complex UI and logic**: Full React and TypeScript control over components, state, and rendering.

## Choose a workflow

You can build an app in one of three ways:

| Workflow | Where you build | How it works |
|---|---|---|
| [Build with Bits AI][6] | App Builder | Describe your app in Datadog. Bits Code writes the code and opens a pull request in your GitHub repository. No local development environment required, unless you set up a personal repository. |
| [Build with an AI agent][7] | Your local environment | Install the `datadog-app` skill in your coding agent, then prompt the agent to scaffold, develop, and upload your app. |
| [Build with the CLI][8] | Your local environment | Run the scaffolding, development, and upload commands yourself. |

All three workflows produce the same kind of app. After you upload or publish an app, you manage it the same way. See [Publish and manage your apps](#publish-and-manage-your-apps).

**Note**: In the [App list][9], the **New App** menu also includes **Build with Classic**, which creates a drag-and-drop [App Builder app][4] instead of a code-based app.

## Publish and manage your apps

After you upload an app or merge a Bits Code pull request, the app appears in your [App list][9]. From the App list, you can:

- [Publish your app][10]
- [Edit the app name and description][10]
- Manage [permissions][11]
- [Embed the app][2] in dashboards, notebooks, and the Internal Developer Portal

<div class="alert alert-danger">
The following features are not available for Datadog Apps, including apps built with Bits AI:
<ul>
<li>UI editing with drag-and-drop components</li>
<li>Variables, events, and expressions managed in the App Builder UI</li>
</ul>
To change an app's UI or logic, update its code and re-upload, or prompt Bits Code and merge the pull request.
</div>

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/bits_code/
[2]: /actions/datadog_apps/embed_apps/
[3]: /actions/app_builder/access_and_auth/
[4]: /actions/app_builder/
[5]: /actions/actions_catalog/
[6]: /actions/datadog_apps/build/#build-an-app-with-bits-ai
[7]: /actions/datadog_apps/build/#build-an-app-with-an-ai-agent
[8]: /actions/datadog_apps/build/#build-an-app-with-the-cli
[9]: https://app.datadoghq.com/app-builder/apps/list
[10]: /actions/app_builder/build/#customize-your-app
[11]: /actions/app_builder/access_and_auth/#app-permissions

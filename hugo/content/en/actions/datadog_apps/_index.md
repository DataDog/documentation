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

To build an app, see [Build and Develop Apps][5].

For backend functions, secrets, UI components, and Datadog visualizations, see [App Development Reference][9].

## Publish and manage your apps

After you upload an app, it appears in your [App list][6]. From the App list, you can:

- [Publish your app][7]
- [Edit the app name and description][7]
- Manage [permissions][8]
- [Embed the app][3] in dashboards, notebooks, and the Internal Developer Portal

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

[1]: /actions/app_builder/access_and_auth/
[2]: /actions/app_builder/
[3]: /actions/datadog_apps/embed_apps/
[4]: /actions/actions_catalog/
[5]: /actions/datadog_apps/build/
[6]: https://app.datadoghq.com/app-builder/apps/list
[7]: /actions/app_builder/build/#customize-your-app
[8]: /actions/app_builder/access_and_auth/#app-permissions
[9]: /actions/datadog_apps/development_reference/

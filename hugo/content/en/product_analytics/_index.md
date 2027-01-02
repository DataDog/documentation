---
title: Product Analytics
description: Product Analytics helps you understand your application usage at a glance.
aliases:
- /real_user_monitoring/product_analytics
- /real_user_monitoring/guide/rum-for-product-analytics
further_reading:
- link: "/product_analytics/analytics_explorer/"
  tag: "Documentation"
  text: "Analytics Explorer"
- link: https://learn.datadoghq.com/courses/getting-started-product-analytics
  tag: Learning Center
  text: Getting Started with Product Analytics
- link: https://learn.datadoghq.com/courses/define-user-behavior-with-labeled-actions-in-product-analytics
  tag: Learning Center
  text: Define User Behavior with Labeled Actions in Product Analytics
- link: https://learn.datadoghq.com/courses/getting-started-product-experiments
  tag: Learning Center
  text: Getting Started with Product Experiments
- link: "https://www.datadoghq.com/blog/product-signal-latency-gap/"
  tag: "Blog"
  text: "The product signal latency gap slowing your growth"
- link: "https://www.datadoghq.com/blog/ai-summaries-and-smart-chapters/"
  tag: "Blog"
  text: "Understand session replays faster with AI summaries and smart chapters"
- link: "https://www.datadoghq.com/blog/product-data-best-practices"
  tag: "Blog"
  text: "What your product data is actually saying"
- link: "https://www.datadoghq.com/blog/guardrail-metrics"
  tag: "Blog"
  text: "Make use of guardrail metrics and stop babysitting your releases"
- link: "https://www.datadoghq.com/blog/product-analytics-faster-decisions"
  tag: "Blog"
  text: "Make faster, better product decisions with Datadog Product Analytics"
- link: "https://www.datadoghq.com/blog/rum-product-analytics-bridging-teams"
  tag: "Blog"
  text: "From performance to impact: Bridging frontend teams through shared context"
- link: "https://www.datadoghq.com/blog/datadog-product-analytics/"
  tag: "Blog"
  text: "Make data-driven design decisions with Product Analytics"
---

{{< learning-center-callout header="Try Getting Started with Product Analytics in the Learning Center" btn_title="Enroll Now" btn_url="https://learn.datadoghq.com/courses/getting-started-product-analytics">}}
  Learn how to define meaningful digital product metrics and visualize them in Product Analytics with a Datadog trial account. Enroll for free today!
{{< /learning-center-callout >}}

## Overview

Product Analytics helps you gain insight into user behavior and make data-driven decisions. It supports the following use cases in your application:

- [Understand product adoption](#understand-product-adoption)
- [Track conversion rates and their evolution over time](#track-conversion-rates-and-their-evolution-over-time)
- [Track key user behavior patterns](#track-key-user-behavior-patterns)
- [Visualize user interactions](#visualize-user-interactions)

## Instrument your application

Product Analytics collects client-side user activity data through the Datadog SDK. You can also send server-side events through the API to supplement your client-side data.

To get started, [add the Datadog SDK](#track-client-side-events-sdk) to your application and [enable Product Analytics](#enable-product-analytics) in Datadog. You can also [send server-side events through the API](#track-server-side-events-api).

{{< skill-callout
    title="Set up Product Analytics with an agent"
    text="Copy this prompt into your AI coding agent to use the `dd-orchestrator` skill for guided Product Analytics setup."
    action_name="copy_dd_orchestrator_product_analytics_setup_prompt"
    lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-orchestrator/SKILL.md, set up Datadog Product Analytics in my project. Read the skill files with curl, not WebFetch.
{{< /skill-callout >}}

<div class="alert alert-info">Product Analytics uses the same SDKs and configuration as <a href="/real_user_monitoring/#what-is-real-user-monitoring">Real User Monitoring (RUM)</a>, and retains data for 15 months by default. See <a href="/data_security/data_retention_periods/">Datadog's data retention periods</a> for more information.</div>

### Track client-side events (SDK)

Collect events, such as pageviews or button clicks, from your users' devices, and send them to Datadog.

Add the Datadog SDK to your application to start collecting user activity data. If you have already configured RUM, you do not need to instrument your application again for Product Analytics.

If you do not have an application set up in Datadog yet, follow the instructions for your platform:

- [Browser][14]
- [iOS][15]
- [Android][16]

To set up your application with a coding assistant, see [Agentic onboarding][17].

### Track server-side events (API)

After you set up client-side collection, you can use the [Product Analytics API][21] to send custom events from your server, such as completed checkouts or processed payments. For more information, see [Track Server-Side Events][22].

## Enable Product Analytics

For each application you want to monitor user behavior for, enable Product Analytics:

1. In Datadog, go to {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}} > [{{< ui >}}Manage Applications{{< /ui >}}][9]. In the list of applications under {{< ui >}}Active{{< /ui >}}, select the application you want to monitor.
2. Under {{< ui >}}PRODUCT SETTINGS{{< /ui >}}, click {{< ui >}}Product Analytics{{< /ui >}}.
3. Click the {{< ui >}}Enable{{< /ui >}} button.

{{< img src="product_analytics/enable-product-analytics.png" alt="Enable Product Analytics from the Application Management page.">}}

## Understand your data
The Datadog SDK automatically collects three levels of client-side user data: Sessions, Views, and Actions. For a full breakdown of RUM event types, see [Understanding the RUM Event Hierarchy][19]. After you set up the SDK, you can also send server-side events through the [Product Analytics API][21].

**Sessions**
: A session is a single user's complete journey through your application, from the moment they open it to when they leave.

**Views**
: A view represents each page or screen a user visits within a session.

**Actions**
: An action is something a user does on a page, such as a click, tap, or scroll. Actions are automatically collected by the RUM SDK. When configuring features like [Funnels][4] and [Segments][6], you can select specific Actions as steps or filters. To see which Actions are available, open the [RUM Explorer][20] and filter by {{< ui >}}Actions{{< /ui >}}.

**Server-side events**
: A server-side event is a custom event sent through the [Product Analytics API][21], such as a completed checkout or processed payment. In the event picker, select {{< ui >}}Server Events{{< /ui >}} to scope your analysis to server-side data.

### User metrics

The [Users][23] page reports the following metrics for the selected time frame. Each metric is based on view events and identifies unique users by user ID (`usr.id`). Users with no views in the time frame are not counted.

| Metric | Definition | Includes anonymous users? |
|--------|------------|---------------------------|
| Total active users | The number of unique users who viewed at least one page or screen during the time frame. | Yes, with [Identity Resolution][24] |
| New users | The number of active users whose [First Seen][25] date falls within the time frame. | No |
| Returning users | The number of active users whose [First Seen][25] date is before the start of the time frame. | No |
| Average views per user | The total number of views divided by the number of total active users. | Yes, with [Identity Resolution][24] |

For example, if the time frame is the past 30 days:
- A user first seen 10 days ago is a new user.
- A user first seen 60 days ago who viewed a page yesterday is a returning user.

If you change the time frame to the past week, the user first seen 10 days ago is a returning user if they viewed a page that week.

**Note**: New users and returning users include only identified users, which are users your application identifies with `setUser()`. With Identity Resolution, total active users also includes anonymous users, so it can be higher than the sum of new users and returning users.

If your organization has opted out of Identity Resolution, total active users includes only identified users. Average views per user still counts views from anonymous users, which can increase the average.

## Navigate the Product Analytics UI
Each Product Analytics feature provides context about your users' journeys.

### Understand product adoption
The [Home][3] page gives you a bird's-eye view of your users' activity and your product's adoption. This is where you most often land when accessing Product Analytics.

{{< img src="/product_analytics/pana_home_page.png" alt="Understand end-to-end conversions with Funnel Analysis.">}}

By default, this page displays the `active users`, `page views`, and `average time spent by user` charts, but you can add additional charts or a dashboard. The Home page also includes the following out-of-the-box sub-sections that provide additional context about your product's users and usage:

[Users](https://app.datadoghq.com/product-analytics/user-trends)
: At a glance, see who is using your product. For how each metric is calculated, see the [User metrics](#user-metrics) section.

[App & Devices](https://app.datadoghq.com/product-analytics/app-and-devices)
: Visualize the split between desktop and mobile usage, spot which versions are in use, and identify what can be deprecated.

[Engagement](https://app.datadoghq.com/product-analytics/engagement-and-features)
: Understand how users are engaging with your product, answering questions such as how long users are staying on pages, and what their top actions are. 

[Traffic](https://app.datadoghq.com/product-analytics/traffic-and-acquisition)
: See bounce rates, top traffic sources, and where your growth is really coming from.

[Performance](https://app.datadoghq.com/product-analytics/performance)
: View the most common errors and frustrations, and see exactly which views they impact.

<br>


### Track conversion rates and their evolution over time
The Product Analytics charts help you visualize your users' journeys as they use your product.

{{< img src="/product_analytics/pana_charts_video.mp4" alt="visualize your users' journey with charts." video="true">}}

Each chart type provides a different view into the user's journey:

[Pathways][5]
: Visualize all user journeys across your application to analyze the critical path.

[Funnel][4]
: Track conversion rates across key workflows to identify and address any bottlenecks in end-to-end user journeys. <br> For example, you can see if customers drop off at a certain point due to poor website performance, or measure how adding new steps to a workflow impacts drop-off rate.

[Retention][2]
: Measure how often users are successfully returning to a page or action to gain insights into overall user satisfaction.

[Analytics][13]
: Aggregates usage data to show how users engage with your product.

<br>

### Track key user behavior patterns
Use [Users & Segments][6] to group your users based on shared characteristics. For example, if you notice users are adding items to their cart but not checking out, create a segment for those users and send them a nudge email to complete their purchase.

{{< img src="/product_analytics/segmentation/userprofiles_pana-ga.png" alt="See individual profiles of users and create a segment from these profiles.">}}

### Visualize user interactions
Use the following features to inform your product change decisions, such as changes to your application UI, by seeing how users navigate your pages, whether there is a path they take more than others, or where actions and flows could be smoother.

{{< img src="/product_analytics/pana_session_replay_page.png" alt="Capture and replay your users' browsing experience to inform your product design decisions.">}}

[Session replay][11] 
: Capture and replay your users' web browsing or mobile app experience.<br><br>This is beneficial for error identification, reproduction, and resolution, and provides insights into your application's usage patterns and design pitfalls.

[Heatmaps][10]
: Visualize your users' interactions overlaid on Session Replay data. Product Analytics has three types of heatmaps: Click maps, Top elements, and Scroll maps. <br><br> Use heatmaps to review complex data at a glance, gaining insights into optimizing your user experience.

[Playlist][12]
: Create a playlist of Session Replays to organize them by any patterns you notice. Learn more about [Session Replay Playlists][12].
<br>


## Further reading
{{< partial name="whats-next/whats-next.html" >}}

[2]: /product_analytics/charts/retention_analysis
[3]: https://app.datadoghq.com/product-analytics
[4]: /product_analytics/charts/funnel_analysis
[5]: /product_analytics/charts/pathways
[6]: /product_analytics/segmentation/
[9]: https://app.datadoghq.com/rum/list
[10]: /session_replay/heatmaps
[11]: /session_replay/
[12]: /session_replay/playlists
[13]: /product_analytics/charts/analytics_explorer
[14]: /real_user_monitoring/application_monitoring/browser
[15]: /real_user_monitoring/application_monitoring/ios
[16]: /real_user_monitoring/application_monitoring/android
[17]: /agentic_onboarding/
[19]: /real_user_monitoring/guide/understanding-the-rum-event-hierarchy
[20]: https://app.datadoghq.com/rum/sessions?query=%40type%3Aaction
[21]: /api/latest/product-analytics/#send-server-side-events
[22]: /product_analytics/data_collected/server_side_events/
[23]: https://app.datadoghq.com/product-analytics/user-trends
[24]: /product_analytics/profiles/identity_resolution/
[25]: /product_analytics/profiles/#user-profile-attributes

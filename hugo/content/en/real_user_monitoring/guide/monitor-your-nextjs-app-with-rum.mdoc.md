---
title: Monitor Your Next.js App with RUM

description: Guide for monitoring Next.js applications with RUM.
further_reading:
- link: '/monitors/create/types/real_user_monitoring/'
  tag: 'Documentation'
  text: 'Learn about RUM Monitors'
---

## Overview

[Next.js][1] is a JavaScript framework created by [Vercel][7] for building React web applications and Node.js APIs. This guide shows you how to add Datadog RUM to your Next.js application to monitor frontend performance and user behavior.

## Prerequisites

Create a RUM application in Datadog to get your credentials:

1. Go to [{% ui %}Digital Experience{% /ui %} > {% ui %}Performance Summary{% /ui %}][2].
2. Click {% ui %}New Application{% /ui %}.
3. Select {% ui %}JS{% /ui %}, enter an application name, and click {% ui %}Create Application{% /ui %}.
4. Copy the `applicationId` and `clientToken` values.

{% alert level="info" %}
If you store these in `.env.local`, prefix them with `NEXT_PUBLIC_` to expose them to the browser. See [Next.js environment variables][16].
{% /alert %}

## Install the RUM SDK

For routing setup instructions, see the section that matches your Next.js configuration: [App Router](#app-router) or [Pages Router](#pages-router).

The code examples use the [Datadog site][17] selected on this page. For the CDN URL of each site, see [Browser SDK setup][18].

### App Router

**Note:** The [App Router][8] is available in Next.js v13+.

The App Router uses React Server Components by default. Since RUM must run in the browser, initialize it in a [Client Component][9].

{% tabs %}
{% tab label="npm" %}

1. Install the RUM SDK:

   ```bash
   npm install @datadog/browser-rum
   ```

2. Create a client component for RUM initialization:

   ```tsx {% filename="components/datadog-init.tsx" %}
   "use client";

   import { datadogRum } from "@datadog/browser-rum";

   datadogRum.init({
     applicationId: "<YOUR_APPLICATION_ID>",
     clientToken: "<CLIENT_TOKEN>",
     site: "{% region-param key="dd_site" /%}",
     service: "<SERVICE_NAME>",
     env: "<ENV_NAME>",
     sessionSampleRate: 100,
     sessionReplaySampleRate: 20,
     trackUserInteractions: true,
     trackResources: true,
     trackLongTasks: true,
   });

   export default function DatadogInit() {
     return null;
   }
   ```

3. Add the component to your [root layout][15]:

   ```tsx {% filename="app/layout.tsx" %}
   import DatadogInit from "@/components/datadog-init";

   export default function RootLayout({ children }: { children: React.ReactNode }) {
     return (
       <html lang="en">
         <body>
           <DatadogInit />
           {children}
         </body>
       </html>
     );
   }
   ```

{% /tab %}
{% tab label="CDN async" %}

Use the Next.js `Script` component to load RUM asynchronously:

```tsx {% filename="app/layout.tsx" %}
import Script from "next/script";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <Script id="datadog-rum">
        {`
          (function(h,o,u,n,d) {
            h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
            d=o.createElement(u);d.async=1;d.src=n;d.crossOrigin=''
            n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
          })(window,document,'script','https://www.datadoghq-browser-agent.com/{% region-param key="browser_rum_cdn_path" /%}','DD_RUM')
          window.DD_RUM.onReady(function() {
            window.DD_RUM.init({
              clientToken: '<CLIENT_TOKEN>',
              applicationId: '<YOUR_APPLICATION_ID>',
              site: '{% region-param key="dd_site" /%}',
              service: '<SERVICE_NAME>',
              env: '<ENV_NAME>',
              sessionSampleRate: 100,
              sessionReplaySampleRate: 20,
            });
          })
        `}
      </Script>
      <body>{children}</body>
    </html>
  );
}
```

{% /tab %}
{% tab label="CDN sync" %}

Use `strategy="beforeInteractive"` to load RUM synchronously before the page becomes interactive:

```tsx {% filename="app/layout.tsx" %}
import Script from "next/script";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Script
          id="dd-rum-sync"
          src="https://www.datadoghq-browser-agent.com/{% region-param key="browser_rum_cdn_path" /%}"
          crossOrigin=""
          type="text/javascript"
          strategy="beforeInteractive"
        />
        <Script id="datadog-rum">
          {`
            window.DD_RUM && window.DD_RUM.init({
              clientToken: '<CLIENT_TOKEN>',
              applicationId: '<YOUR_APPLICATION_ID>',
              site: '{% region-param key="dd_site" /%}',
              service: '<SERVICE_NAME>',
              env: '<ENV_NAME>',
              sessionSampleRate: 100,
              sessionReplaySampleRate: 20,
            });
          `}
        </Script>
        {children}
      </body>
    </html>
  );
}
```

{% /tab %}
{% /tabs %}

### Pages Router

The [Pages Router][10] runs on the client, so you can initialize RUM directly in [`_app.tsx`][11].

{% tabs %}
{% tab label="npm" %}

1. Install the RUM SDK:

   ```bash
   npm install @datadog/browser-rum
   ```

2. Initialize RUM in your custom App component:

   ```tsx {% filename="pages/_app.tsx" %}
   import type { AppProps } from "next/app";
   import { datadogRum } from "@datadog/browser-rum";

   datadogRum.init({
     applicationId: "<YOUR_APPLICATION_ID>",
     clientToken: "<CLIENT_TOKEN>",
     site: "{% region-param key="dd_site" /%}",
     service: "<SERVICE_NAME>",
     env: "<ENV_NAME>",
     sessionSampleRate: 100,
     sessionReplaySampleRate: 20,
     trackUserInteractions: true,
     trackResources: true,
     trackLongTasks: true,
   });

   export default function App({ Component, pageProps }: AppProps) {
     return <Component {...pageProps} />;
   }
   ```

{% /tab %}
{% tab label="CDN async" %}

Use the Next.js `Script` component to load RUM asynchronously:

```tsx {% filename="pages/_app.tsx" %}
import type { AppProps } from "next/app";
import Script from "next/script";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Script id="datadog-rum">
        {`
          (function(h,o,u,n,d) {
            h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
            d=o.createElement(u);d.async=1;d.src=n;d.crossOrigin=''
            n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
          })(window,document,'script','https://www.datadoghq-browser-agent.com/{% region-param key="browser_rum_cdn_path" /%}','DD_RUM')
          window.DD_RUM.onReady(function() {
            window.DD_RUM.init({
              clientToken: '<CLIENT_TOKEN>',
              applicationId: '<YOUR_APPLICATION_ID>',
              site: '{% region-param key="dd_site" /%}',
              service: '<SERVICE_NAME>',
              env: '<ENV_NAME>',
              sessionSampleRate: 100,
              sessionReplaySampleRate: 20,
            });
          })
        `}
      </Script>
      <Component {...pageProps} />
    </>
  );
}
```

{% /tab %}
{% tab label="CDN sync" %}

Use `strategy="beforeInteractive"` to load RUM synchronously before the page becomes interactive:

```tsx {% filename="pages/_app.tsx" %}
import type { AppProps } from "next/app";
import Script from "next/script";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Script
        id="dd-rum-sync"
        src="https://www.datadoghq-browser-agent.com/{% region-param key="browser_rum_cdn_path" /%}"
        crossOrigin=""
        type="text/javascript"
        strategy="beforeInteractive"
      />
      <Script id="datadog-rum">
        {`
          window.DD_RUM && window.DD_RUM.init({
            clientToken: '<CLIENT_TOKEN>',
            applicationId: '<YOUR_APPLICATION_ID>',
            site: '{% region-param key="dd_site" /%}',
            service: '<SERVICE_NAME>',
            env: '<ENV_NAME>',
            sessionSampleRate: 100,
            sessionReplaySampleRate: 20,
          });
        `}
      </Script>
      <Component {...pageProps} />
    </>
  );
}
```

{% /tab %}
{% /tabs %}

## Verify and deploy

1. Run your app locally and visualize the [data collected][12] in [dashboards][13] or create a search query in the [RUM Explorer][14].
2. Deploy your changes. While doing so, don't forget to change your env and version so you can find your production sessions later.

## Backend monitoring

To connect RUM with your backend traces:

1. Set up [RUM and Traces][5] to correlate frontend and backend data.
2. Configure [OpenTelemetry support][6] if using APM.

[1]: https://nextjs.org/
[2]: https://app.datadoghq.com/rum/performance-monitoring
[3]: /real_user_monitoring/setup/data_collected/?platform=browser
[4]: /real_user_monitoring/administer_and_extend_rum/dashboards/
[5]: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser#setup
[6]: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser#opentelemetry-support
[7]: https://vercel.com
[8]: https://nextjs.org/docs/app
[9]: https://nextjs.org/docs/app/building-your-application/rendering/client-components
[10]: https://nextjs.org/docs/pages
[11]: https://nextjs.org/docs/pages/building-your-application/routing/custom-app
[12]: /real_user_monitoring/setup/data_collected/?platform=browser
[13]: /real_user_monitoring/administer_and_extend_rum/dashboards/
[14]: https://app.datadoghq.com/rum/sessions
[15]: https://nextjs.org/docs/app/building-your-application/routing/layouts-and-templates
[16]: https://nextjs.org/docs/pages/building-your-application/configuring/environment-variables#bundling-environment-variables-for-the-browser
[17]: /getting_started/site/
[18]: /real_user_monitoring/setup/install/?platform=browser

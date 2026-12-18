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

1. Go to [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Performance Summary{{< /ui >}}][2].
2. Click {{< ui >}}New Application{{< /ui >}}.
3. Select {{< ui >}}JS{{< /ui >}}, enter an application name, and click {{< ui >}}Create Application{{< /ui >}}.
4. Copy the `applicationId` and `clientToken` values.

<div class="alert alert-info">If you store these in <code>.env.local</code>, prefix them with <code>NEXT_PUBLIC_</code> to expose them to the browser. See <a href="https://nextjs.org/docs/pages/building-your-application/configuring/environment-variables#bundling-environment-variables-for-the-browser" target="_blank">Next.js environment variables</a>.</div>

## Install the RUM SDK

For routing setup instructions, see the section that matches your Next.js configuration: [App Router](#app-router) or [Pages Router](#pages-router).

### App Router

**Note:** The [App Router][8] is available in Next.js v13+.

The App Router uses React Server Components by default. Since RUM must run in the browser, initialize it in a [Client Component][9].

{{< tabs >}}
{{% tab "npm" %}}

1. Install the RUM SDK:

   ```bash
   npm install @datadog/browser-rum
   ```

2. Create a client component for RUM initialization:

   {{< code-block lang="tsx" filename="components/datadog-init.tsx" disable_copy="false" region_params="dd_site" >}}
   "use client";

   import { datadogRum } from "@datadog/browser-rum";

   datadogRum.init({
     applicationId: "<YOUR_APPLICATION_ID>",
     clientToken: "<CLIENT_TOKEN>",
     site: "__DD_SITE__",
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
   {{< /code-block >}}

3. Add the component to your [root layout][1]:

   {{< code-block lang="tsx" filename="app/layout.tsx" disable_copy="false" >}}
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
   {{< /code-block >}}

[1]: https://nextjs.org/docs/app/building-your-application/routing/layouts-and-templates

{{% /tab %}}
{{% tab "CDN async" %}}

Use the Next.js `Script` component to load RUM asynchronously:

{{< code-block lang="tsx" filename="app/layout.tsx" disable_copy="false" region_params="dd_site,browser_rum_cdn_path" >}}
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
          })(window,document,'script','https://www.datadoghq-browser-agent.com/__BROWSER_RUM_CDN_PATH__','DD_RUM')
          window.DD_RUM.onReady(function() {
            window.DD_RUM.init({
              clientToken: '<CLIENT_TOKEN>',
              applicationId: '<YOUR_APPLICATION_ID>',
              site: '__DD_SITE__',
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
{{< /code-block >}}

{{% /tab %}}
{{% tab "CDN sync" %}}

Use `strategy="beforeInteractive"` to load RUM synchronously before the page becomes interactive:

{{< code-block lang="tsx" filename="app/layout.tsx" disable_copy="false" region_params="dd_site,browser_rum_cdn_path" >}}
import Script from "next/script";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Script
          id="dd-rum-sync"
          src="https://www.datadoghq-browser-agent.com/__BROWSER_RUM_CDN_PATH__"
          crossOrigin=""
          type="text/javascript"
          strategy="beforeInteractive"
        />
        <Script id="datadog-rum">
          {`
            window.DD_RUM && window.DD_RUM.init({
              clientToken: '<CLIENT_TOKEN>',
              applicationId: '<YOUR_APPLICATION_ID>',
              site: '__DD_SITE__',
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
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

### Pages Router

The [Pages Router][10] runs on the client, so you can initialize RUM directly in [`_app.tsx`][11].

{{< tabs >}}
{{% tab "npm" %}}

1. Install the RUM SDK:

   ```bash
   npm install @datadog/browser-rum
   ```

2. Initialize RUM in your custom App component:

   {{< code-block lang="tsx" filename="pages/_app.tsx" disable_copy="false" region_params="dd_site" >}}
   import type { AppProps } from "next/app";
   import { datadogRum } from "@datadog/browser-rum";

   datadogRum.init({
     applicationId: "<YOUR_APPLICATION_ID>",
     clientToken: "<CLIENT_TOKEN>",
     site: "__DD_SITE__",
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
   {{< /code-block >}}

{{% /tab %}}
{{% tab "CDN async" %}}

Use the Next.js `Script` component to load RUM asynchronously:

{{< code-block lang="tsx" filename="pages/_app.tsx" disable_copy="false" region_params="dd_site,browser_rum_cdn_path" >}}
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
          })(window,document,'script','https://www.datadoghq-browser-agent.com/__BROWSER_RUM_CDN_PATH__','DD_RUM')
          window.DD_RUM.onReady(function() {
            window.DD_RUM.init({
              clientToken: '<CLIENT_TOKEN>',
              applicationId: '<YOUR_APPLICATION_ID>',
              site: '__DD_SITE__',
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
{{< /code-block >}}

{{% /tab %}}
{{% tab "CDN sync" %}}

Use `strategy="beforeInteractive"` to load RUM synchronously before the page becomes interactive:

{{< code-block lang="tsx" filename="pages/_app.tsx" disable_copy="false" region_params="dd_site,browser_rum_cdn_path" >}}
import type { AppProps } from "next/app";
import Script from "next/script";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Script
        id="dd-rum-sync"
        src="https://www.datadoghq-browser-agent.com/__BROWSER_RUM_CDN_PATH__"
        crossOrigin=""
        type="text/javascript"
        strategy="beforeInteractive"
      />
      <Script id="datadog-rum">
        {`
          window.DD_RUM && window.DD_RUM.init({
            clientToken: '<CLIENT_TOKEN>',
            applicationId: '<YOUR_APPLICATION_ID>',
            site: '__DD_SITE__',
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
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## Verify and deploy

1. Run your app locally and visualize the [data collected][12] in [dashboards][13] or create a search query in the [RUM Explorer][14].
2. Deploy your changes. While doing so, don't forget to change your env and version so you can find your production sessions later.

## Backend monitoring

To connect RUM with your backend traces:

1. Set up [RUM and Traces][5] to correlate frontend and backend data.
2. Configure [OpenTelemetry support][6] if using APM.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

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

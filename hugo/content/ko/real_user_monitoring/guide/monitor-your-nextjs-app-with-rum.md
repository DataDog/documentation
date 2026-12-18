---
description: RUM을 사용한 Next.js 애플리케이션 모니터링 가이드
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: 설명서
  text: RUM 모니터에 대해 알아보기
title: RUM을 사용한 Next.js 앱 모니터링
---
## 개요 {#overview}

[Next.js][1]는 React 웹 애플리케이션 및 Node.js API를 구축하기 위해 [Vercel][7]에서 만든 JavaScript 프레임워크입니다. 이 가이드에서는 프론트엔드 성능과 사용자 행동을 모니터링하기 위해 Next.js 애플리케이션에 Datadog RUM을 추가하는 방법을 보여줍니다.

## 전제 조건 {#prerequisites}

Datadog에서 RUM 애플리케이션을 생성하여 자격 증명을 받으세요.

1. [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Performance Summary{{< /ui >}}][2]로 이동합니다.
2. {{< ui >}}New Application{{< /ui >}}을 클릭합니다.
3. {{< ui >}}JS{{< /ui >}}을 선택하고 애플리케이션 이름을 입력한 다음 {{< ui >}}Create Application{{< /ui >}}를 클릭합니다.
4. `applicationId` 및 `clientToken` 값을 복사합니다.

<div class="alert alert-info">이 값을 다음 위치에 저장하는 경우 <code>.env.local</code>, 접두사로 다음을 추가합니다. <code>NEXT_PUBLIC_</code> 브라우저에 노출하기 위해서입니다. <a href="https://nextjs.org/docs/pages/building-your-application/configuring/environment-variables#bundling-environment-variables-for-the-browser" target="_blank">Next.js 환경 변수</a>를 참조하세요.</div>

## RUM SDK 설치 {#install-the-rum-sdk}

라우팅 설정 지침은 Next.js 구성에 맞는 [App Router](#app-router) 또는 [Pages Router](#pages-router) 섹션을 참조하세요.

### App Router {#app-router}

**참고:** [App Router][8]는 Next.js v13 이상에서 사용할 수 있습니다.

App Router는 기본적으로 React Server Components를 사용합니다. RUM은 브라우저에서 실행되어야 하므로 [Client Component][9]에서 초기화하세요.

{{< tabs >}}
{{% tab "npm" %}}

1. RUM SDK 설치:

   ```bash
   npm install @datadog/browser-rum
   ```

2. RUM 초기화를 위한 클라이언트 컴포넌트를 생성합니다.

   {{< code-block lang="tsx" filename="components/datadog-init.tsx" disable_copy="false" >}}
   "use client";

   import { datadogRum } from "@datadog/browser-rum";

   datadogRum.init({
     applicationId: "<YOUR_APPLICATION_ID>",
     clientToken: "<CLIENT_TOKEN>",
     site: "datadoghq.com",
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

3. [루트 레이아웃][1]에 컴포넌트를 추가합니다.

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

Next.js `Script` 컴포넌트를 사용하여 RUM을 비동기식으로 로드합니다.

{{< code-block lang="tsx" filename="app/layout.tsx" disable_copy="false" >}}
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
          })(window,document,'script','https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js','DD_RUM')
          window.DD_RUM.onReady(function() {
            window.DD_RUM.init({
              clientToken: '<CLIENT_TOKEN>',
              applicationId: '<YOUR_APPLICATION_ID>',
              site: 'datadoghq.com',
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

`strategy="beforeInteractive"`을 사용하여 페이지가 상호작용 가능해지기 전에 RUM을 동기식으로 로드합니다.

{{< code-block lang="tsx" filename="app/layout.tsx" disable_copy="false" >}}
import Script from "next/script";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Script
          id="dd-rum-sync"
          src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js"
          crossOrigin=""
          type="text/javascript"
          strategy="beforeInteractive"
        />
        <Script id="datadog-rum">
          {`
            window.DD_RUM && window.DD_RUM.init({
              clientToken: '<CLIENT_TOKEN>',
              applicationId: '<YOUR_APPLICATION_ID>',
              site: 'datadoghq.com',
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

### Pages Router {#pages-router}

[Pages Router][10]는 클라이언트에서 실행되므로 [`_app.tsx`][11]에서 직접 RUM을 초기화할 수 있습니다.

{{< tabs >}}
{{% tab "npm" %}}

1. RUM SDK 설치:

   ```bash
   npm install @datadog/browser-rum
   ```

2. 사용자 지정 App 컴포넌트에서 RUM을 초기화합니다.

   {{< code-block lang="tsx" filename="pages/_app.tsx" disable_copy="false" >}}
   import type { AppProps } from "next/app";
   import { datadogRum } from "@datadog/browser-rum";

   datadogRum.init({
     applicationId: "<YOUR_APPLICATION_ID>",
     clientToken: "<CLIENT_TOKEN>",
     site: "datadoghq.com",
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

Next.js `Script` 컴포넌트를 사용하여 RUM을 비동기식으로 로드합니다.

{{< code-block lang="tsx" filename="pages/_app.tsx" disable_copy="false" >}}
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
          })(window,document,'script','https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js','DD_RUM')
          window.DD_RUM.onReady(function() {
            window.DD_RUM.init({
              clientToken: '<CLIENT_TOKEN>',
              applicationId: '<YOUR_APPLICATION_ID>',
              site: 'datadoghq.com',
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

`strategy="beforeInteractive"`을 사용하여 페이지가 상호작용 가능해지기 전에 RUM을 동기식으로 로드합니다.

{{< code-block lang="tsx" filename="pages/_app.tsx" disable_copy="false" >}}
import type { AppProps } from "next/app";
import Script from "next/script";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Script
        id="dd-rum-sync"
        src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js"
        crossOrigin=""
        type="text/javascript"
        strategy="beforeInteractive"
      />
      <Script id="datadog-rum">
        {`
          window.DD_RUM && window.DD_RUM.init({
            clientToken: '<CLIENT_TOKEN>',
            applicationId: '<YOUR_APPLICATION_ID>',
            site: 'datadoghq.com',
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

## 확인 및 배포 {#verify-and-deploy}

1. 앱을 로컬에서 실행하고 [대시보드][13]에서 [수집된 데이터][12]를 시각화하거나 [RUM Explorer][14]에서 검색 쿼리를 생성합니다.
2. 변경 사항을 배포합니다. 이 작업을 수행할 때 나중에 프로덕션 세션을 찾을 수 있도록 환경과 버전을 변경하는 것을 잊지 마세요.

## 백엔드 모니터링 {#backend-monitoring}

RUM과 백엔드 추적 연결:

1. 프론트엔드 및 백엔드 데이터를 연관시키려면 [RUM 및 추적][5]을 설정합니다.
2. APM을 사용하는 경우 [OpenTelemetry 지원][6]을 구성합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://nextjs.org/
[2]: https://app.datadoghq.com/rum/performance-monitoring
[3]: /ko/real_user_monitoring/setup/data_collected/?platform=browser
[4]: /ko/real_user_monitoring/administer_and_extend_rum/dashboards/
[5]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser#setup
[6]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser#opentelemetry-support
[7]: https://vercel.com
[8]: https://nextjs.org/docs/app
[9]: https://nextjs.org/docs/app/building-your-application/rendering/client-components
[10]: https://nextjs.org/docs/pages
[11]: https://nextjs.org/docs/pages/building-your-application/routing/custom-app
[12]: /ko/real_user_monitoring/setup/data_collected/?platform=browser
[13]: /ko/real_user_monitoring/administer_and_extend_rum/dashboards/
[14]: https://app.datadoghq.com/rum/sessions
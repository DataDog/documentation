---
description: RUM (リアルユーザーモニタリング) を使用した Next.js アプリケーションの監視ガイド
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: ドキュメント
  text: RUM Monitors について学ぶ
title: RUM を使用して Next.js アプリを監視する
---
## 概要 {#overview}

[Next.js][1] は、React Web アプリケーションおよび Node.js API (アプリケーションプログラミングインターフェース) を構築するために [Vercel][7] によって作成された JavaScript フレームワークです。このガイドでは、Datadog RUM を Next.js アプリケーションに追加して、フロントエンドのパフォーマンスとユーザーの行動を監視する方法を説明します。

## 前提条件 {#prerequisites}

Datadog で RUM アプリケーションを作成し、認証情報を取得します: 

1. [{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Performance Summary{{< /ui >}}][2] に移動します。
2. [{{< ui >}}New Application{{< /ui >}}] をクリックします。
3. [{{< ui >}}JS{{< /ui >}}] を選択し、アプリケーション名を入力して、[{{< ui >}}Create Application{{< /ui >}}] をクリックします。
4. [`applicationId`] と [`clientToken`] の値をコピーします。

<div class="alert alert-info">これらを保存する場合は、 <code>.env.local</code>、接頭辞として <code>NEXT_PUBLIC_</code> を付けてブラウザに公開します。<a href="https://nextjs.org/docs/pages/building-your-application/configuring/environment-variables#bundling-environment-variables-for-the-browser" target="_blank">Next.js の環境変数</a>を参照します。</div>

## RUM SDK (ソフトウェア開発キット) のインストール{#install-the-rum-sdk}

ルーティング設定の手順については、お使いの Next.js 構成に一致するセクション ([App Router](#app-router) または [Pages Router](#pages-router)) を参照します。

### App Router {#app-router}

**注記:**  [App Router][8] は Next.js v13 以降で利用可能です。

App Router はデフォルトで React Server Components を使用します。RUM はブラウザで実行する必要があるため、[Client Component][9] で初期化します。

{{< tabs >}}
{{% tab "npm" %}}

1. RUM SDK をインストールします: 

   ```bash
   npm install @datadog/browser-rum
   ```

2. RUM 初期化用のクライアントコンポーネントを作成します: 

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

3. コンポーネントを [ルートレイアウト][1] に追加します: 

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
{{% tab "CDN (コンテンツ配信ネットワーク) 非同期" %}}

Next.js の `Script` コンポーネントを使用して RUM を非同期的に読み込みます: 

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
{{% tab "CDN 同期" %}}

ページがインタラクティブになる前に `strategy="beforeInteractive"` を使用して RUM を同期的に読み込みます: 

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

[Pages Router][10] はクライアント側で実行されるため、[`_app.tsx`][11] で直接 RUM を初期化できます。

{{< tabs >}}
{{% tab "npm" %}}

1. RUM SDK をインストールします: 

   ```bash
   npm install @datadog/browser-rum
   ```

2. カスタム App コンポーネントで RUM を初期化します: 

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
{{% tab "CDN 非同期" %}}

Next.js の `Script` コンポーネントを使用して RUM を非同期的に読み込みます: 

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
{{% tab "CDN 同期" %}}

ページがインタラクティブになる前に `strategy="beforeInteractive"` を使用して RUM を同期的に読み込みます: 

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

## 検証とデプロイ {#verify-and-deploy}

1. アプリをローカルで実行し、[収集されたデータ][12] を [ダッシュボード][13] で可視化するか、[RUM Explorer][14] で検索クエリを作成します。
2. 変更をデプロイします。その際、後で本番環境のセッションを見つけられるように、env と version の値を変更することを忘れないでください。

## バックエンドモニタリング {#backend-monitoring}

RUM をバックエンドトレースに接続するには: 

1. [RUM and Traces][5] をセットアップして、フロントエンドとバックエンドのデータを関連付けます。
2. APM (アプリケーションパフォーマンスモニタリング) を使用している場合は、[OpenTelemetry サポート][6] を設定します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://nextjs.org/
[2]: https://app.datadoghq.com/rum/performance-monitoring
[3]: /ja/real_user_monitoring/setup/data_collected/?platform=browser
[4]: /ja/real_user_monitoring/administer_and_extend_rum/dashboards/
[5]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser#setup
[6]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser#opentelemetry-support
[7]: https://vercel.com
[8]: https://nextjs.org/docs/app
[9]: https://nextjs.org/docs/app/building-your-application/rendering/client-components
[10]: https://nextjs.org/docs/pages
[11]: https://nextjs.org/docs/pages/building-your-application/routing/custom-app
[12]: /ja/real_user_monitoring/setup/data_collected/?platform=browser
[13]: /ja/real_user_monitoring/administer_and_extend_rum/dashboards/
[14]: https://app.datadoghq.com/rum/sessions
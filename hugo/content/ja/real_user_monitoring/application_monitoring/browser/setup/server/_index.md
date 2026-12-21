---
aliases:
- /ja/real_user_monitoring/browser/setup/server
code_lang: server
code_lang_weight: 2
description: Web サーバーまたはプロキシの設定を通じて、RUM Browser SDK を HTML レスポンスに自動的に注入します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM Explorer について学ぶ
- link: /logs/log_collection/javascript/
  tag: ドキュメント
  text: Datadog Browser SDK for Logs について学ぶ
site_support_id: rum_server_auto_instrumentation
title: 自動インスツルメンテーション
type: multi-code-lang
---
## 概要 {#overview}

RUM Auto-Instrumentation を使用すると、Web アプリの HTML に RUM JS を追加できます。これは、Web サーバーまたはプロキシを通じて提供される HTML レスポンスに RUM Browser SDK を注入することで機能します。自動インスツルメンテーションの設定後、UI から設定を管理できます。

RUM Auto-Instrumentation には、Datadog Agent バージョン 7.34 以降が必要です。

## はじめに {#getting-started}

アプリケーションで RUM データの収集を開始するプラットフォームを選択します。

<div class="alert alert-info">ここに記載されていない Web サーバーのサポートをリクエストするには、<a href="https://www.datadoghq.com/private-beta/rum-sdk-auto-injection/">こちらのフォームにご記入ください。</a></div>

<br>
{{< card-grid >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/java" src="integrations_logos/java_servlet_large.svg" alt="java_servlet" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/nginx" src="integrations_logos/nginx_large.svg" alt="nginx" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/windows_iis" src="integrations_logos/windows_iis_large.svg" alt="windowsiis" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/apache" src="integrations_logos/apache_large.svg" alt="apache" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/ibm" src="integrations_logos/ibm_http_large.svg" alt="ibm" >}}
{{< /card-grid >}}

{{% rum-browser-auto-instrumentation-limitations %}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
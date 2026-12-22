---
aliases:
- /ja/tracing/languages
- /ja/tracing/setup_overview/setup/undefined
- /ja/tracing/setup_overview/setup/
- /ja/tracing/trace_collection/automatic_instrumentation/dd_libraries/
title: Datadog SDK の追加
---
## 概要 {#overview}

Datadog ライブラリを使用してアプリケーションを自動的にインスツルメントするには: 

1. [Agent をインストールして構成します](#install-and-configure-the-agent)。
2. [コードに Datadog SDK を追加します](#instrument-your-application)。

Datadog Agent の代わりに OTLP 経由で OpenTelemetry Collector にトレースをエクスポートするには、[DDOT SDK の使用][16]を参照してください。

## Agent のインストールと構成 {#install-and-configure-the-agent}

インスツルメントされたアプリケーションからトレースを受信するように Datadog Agent をインストールして構成します。デフォルトでは、Datadog Agent は `apm_config` 内の `datadog.yaml` ファイルで `enabled: true` を使用してトレースを受信するように構成されており、`http://localhost:8126` でトレースデータを待ち受けます。

コンテナ化された環境では、以下のリンク先の手順に従って、Datadog Agent でトレース収集を有効にします。

### コンテナ{#containers}

1. メインの [`datadog.yaml` 設定ファイル][8]の `apm_config` セクションで `apm_non_local_traffic: true` を設定します。
2. コンテナ化された環境で Agent がトレースを受信できるように設定するための具体的なセットアップ手順を参照します。

{{< card-grid card_width="170px" >}}
  {{< image-card href="/agent/docker/apm/?tab=java" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/agent/kubernetes/apm/?tab=helm" src="integrations_logos/kubernetes.png" alt="Kubernetes" >}}
  {{< image-card href="/agent/amazon_ecs/apm/?tab=python" src="integrations_logos/amazon_ecs.png" alt="Amazon ECS" >}}
  {{< image-card href="/integrations/ecs_fargate/#trace-collection" src="integrations_logos/ecs_fargate.png" alt="ECS Fargate" >}}
{{< /card-grid >}}

3. トレースクライアントは、デフォルトで Unix ドメインソケット `/var/run/datadog/apm.socket` にトレースを送信しようとします。ソケットが存在しない場合、トレースは `http://localhost:8126` に送信されます。

   別のソケット、ホスト、またはポートが必要な場合は、`DD_TRACE_AGENT_URL` 環境変数を使用します。例: 

   ```
   DD_TRACE_AGENT_URL=http://custom-hostname:1234
   DD_TRACE_AGENT_URL=unix:///var/run/datadog/apm.socket

   ```

   同様に、トレースクライアントは `/var/run/datadog/dsd.socket` Unix ドメインソケットに統計を送信しようとします。ソケットが存在しない場合、統計は `http://localhost:8125` に送信されます。

{{< site-region region="us3,us5,eu,gov,gov2,ap1,ap2,uk1" >}}

4. Datadog Agent で `DD_SITE` を設定して、 {{< region-param key="dd_site" code="true" >}} Agent が適切な Datadog の場所にデータを送信するようにします。

{{< /site-region >}}

### AWS Lambda {#aws-lambda}

AWS Lambda で Datadog APM をセットアップするには、[サーバーレス関数のトレース][9]ドキュメントを参照してください。

### その他の環境{#other-environments}

トレースは、[Heroku][10]、[Cloud Foundry][11]、[AWS Elastic Beanstalk][12]、[Azure App Service][13]など、他のいくつかの環境でも利用できます。

その他の環境については、その環境の[インテグレーション][14]ドキュメントを参照し、セットアップで問題が発生した場合は[サポートにお問い合わせください][15]。

## アプリケーションへのインスツルメンテーション導入 {#instrument-your-application}

以下の公式 Datadog SDK のいずれかを使用して、[トレース][2]を送信するようにアプリケーションをセットアップします。

{{< card-grid card_width="225px" image_width="200">}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/java" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/python" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/ruby" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/go" src="integrations_logos/go-metro.png" alt="go" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/nodejs" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/php" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/cpp" src="integrations_logos/cpp.png" alt="C++" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/rust/" src="integrations_logos/rust.png" alt="Rust" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/dotnet-core" src="integrations_logos/dotnet-core.png" alt=".Net" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/dotnet-framework" src="integrations_logos/dotnet-framework.png" alt=".Net" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/android" src="integrations_logos/android.png" alt="Android" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/ios" src="integrations_logos/ios_large.svg" alt="iOS" >}}
{{< /card-grid >}}

公式ライブラリでサポートされていない言語で記述されたアプリケーションにインスツルメンテーションを導入するには、[コミュニティ SDK][1]のリストを参照してください。


[1]: /ja/extend/community/libraries/#apm-tracing-client-libraries
[2]: /ja/tracing/glossary/#trace
[8]: /ja/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[9]: /ja/tracing/serverless_functions/
[10]: /ja/agent/basic_agent_usage/heroku/#installation
[11]: /ja/integrations/cloud_foundry/#trace-collection
[12]: /ja/integrations/amazon_elasticbeanstalk/
[13]: /ja/infrastructure/serverless/azure_app_services/#overview
[14]: /ja/integrations/
[15]: /ja/help/
[16]: /ja/opentelemetry/instrument/ddot_sdks/
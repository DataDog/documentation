---
description: APM(アプリケーションパフォーマンスモニタリング) テレメトリに Git 情報をタグ付けして、サービスをソースコードにリンクします。
further_reading:
- link: /tracing/
  tag: ドキュメント
  text: APM について学ぶ
- link: /tracing/trace_collection/dd_libraries/
  tag: ドキュメント
  text: Datadog SDK(ソフトウェア開発キット) について学ぶ
- link: /opentelemetry/
  tag: ドキュメント
  text: Datadog での OpenTelemetry について学ぶ
title: ソースコード統合のためのサービスマッピング
type: multi-code-lang
---
## 概要 {#overview}

APM の [スパン][3] を Git データに関連付けることで、実行中のアプリケーションバージョンを特定のリポジトリおよびコミットにリンクできます。これにより、APM を利用した製品の [ソースコード機能][4] が有効になります。

[デプロイ済みのビルド成果物に Git 情報を埋め込む](#embed-git-information-in-your-build-artifacts)ことで、[Datadog SDK][1] がそれを読み取り、すべてのスパンに `git.commit.sha` および `git.repository_url` タグを自動的に付与できるようにします。OpenTelemetry SDK を使用してサービスをインスツルメントしている場合は、[OpenTelemetry SDK を使用した Git 情報の埋め込み][5]を参照します。

<div class="alert alert-info">すでに <a href="/tracing/">APM</a> が設定されている場合は、<a href="https://app.datadoghq.com/source-code/setup/apm">{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Link Source Code{{< /ui >}}</a> に移動して、バックエンドサービスのソースコード統合を構成します。</div>

## ビルド成果物に Git 情報を埋め込む {#embed-git-information-in-your-build-artifacts}

リポジトリ URL とコミットハッシュをビルド成果物に埋め込むことができます。[Datadog SDK][1] は、この情報を使用して APM サービステレメトリにタグを自動的に追加します。[OpenTelemetry SDK][5] の場合は、Git 情報をリソース属性として設定します。

Git 情報の埋め込みをサポートする以下の SDK オプションから 1 つを選択します。

{{< card-grid >}}
  {{< image-card href="/source_code/service-mapping/dotnet/" src="integrations_logos/dotnet-core.png" alt=".NET" tooltip=".NET" >}}
  {{< image-card href="/source_code/service-mapping/go/" src="integrations_logos/go-metro.png" alt="Go" tooltip="Go" >}}
  {{< image-card href="/source_code/service-mapping/java/" src="integrations_logos/java.png" alt="Java" tooltip="Java" >}}
  {{< image-card href="/source_code/service-mapping/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" tooltip="Node.js" >}}
  {{< image-card href="/source_code/service-mapping/php/" src="integrations_logos/php.png" alt="PHP" tooltip="PHP" >}}
  {{< image-card href="/source_code/service-mapping/python/" src="integrations_logos/python.png" alt="Python" tooltip="Python" >}}
  {{< image-card href="/source_code/service-mapping/ruby/" src="integrations_logos/ruby.png" alt="Ruby" tooltip="Ruby" >}}
  {{< image-card href="/source_code/service-mapping/opentelemetry/" src="integrations_logos/otel.png" alt="OpenTelemetry" tooltip="OpenTelemetry SDKs" >}}
  {{< image-card href="/source_code/service-mapping/other/" title="その他の言語" tooltip="その他の言語" >}}
{{< /card-grid >}}

### OpenTelemetry SDK を使用して Git 情報を埋め込む {#embed-git-information-with-opentelemetry-sdks}

Datadog SDK の代わりに OpenTelemetry SDK を使用してサービスをインスツルメントする場合、手順はどの言語でも同じです。Git 情報を OpenTelemetry のリソース属性 `vcs.repository.url.full` および `vcs.ref.head.revision` として設定します。手順については、[OpenTelemetry SDK を使用した Git 情報の埋め込み][5]を参照します。

## Docker コンテナ内でビルドする {#build-inside-a-docker-container}

ビルドプロセスが CI 内の Docker コンテナで実行される場合は、[名前付きコンテキスト][2] を使用して、ビルド時に `.git` フォルダーを利用できるようにします。

1.  `.git` フォルダーを名前付きビルドコンテキストとして追加します:

   ```shell
   docker build [...] --build-context dotgit=<path to your local .git folder>
   ```

2.  `Dockerfile` で、ビルドを実行する前に `.git` フォルダーをマウントします:

   ```dockerfile
   RUN --mount=from=dotgit,target=<path to where you expect .git to be in your build container> <your build command>
   ```

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_collection/dd_libraries/
[2]: https://docs.docker.com/build/concepts/context/#named-contexts
[3]: /ja/glossary/#span
[4]: /ja/source_code/snippets-and-links/
[5]: /ja/source_code/service-mapping/opentelemetry/
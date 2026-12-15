---
code_lang: opentelemetry
code_lang_weight: 65
description: OpenTelemetry SDK でインスツルメントされたサービスをソースコードにリンクさせるため、Git 情報を OpenTelemetry
  リソース属性として設定します。
further_reading:
- link: /opentelemetry/
  tag: ドキュメント
  text: Datadog における OpenTelemetry について学ぶ
- link: https://opentelemetry.io/docs/languages/sdk-configuration/declarative-configuration/
  tag: 外部サイト
  text: OpenTelemetry の宣言的構成
title: OpenTelemetry SDK への Git 情報の埋め込み
type: multi-code-lang
---
## 概要 {#overview}

OpenTelemetry SDK、またはそれを基盤とするディストリビューションでサービスをインスツルメントしている場合は、Git 情報を OpenTelemetry リソース属性として設定します。

| リソース属性         | 値                                                               |
|----------------------------|---------------------------------------------------------------------|
| `vcs.repository.url.full`  | リポジトリの URL (例: `git-provider.example/me/my-repo`)。|
| `vcs.ref.head.revision`    | アプリケーションのビルドに使用されたコミット SHA。                     |

OpenTelemetry API と併用する場合も含め、Datadog SDK を使用している場合は、代わりに [各言語の手順][1] に従います。

## 前提条件 {#prerequisites}

- サービスが OpenTelemetry SDK でインスツルメントされていること。[アプリケーションのインスツルメンテーション][5] を参照します。
- OpenTelemetry データが Datadog に到達していること。[OpenTelemetry データを Datadog に送信する][2] を参照します。

## リソース属性を設定する {#set-the-resource-attributes}

ビルド時に `git rev-parse HEAD` を実行してコミット SHA を取得し、それをイメージに埋め込みます。SDK の設定方法に一致するオプションを選択します。

| セットアップ | オプション |
|---|---|
| OpenTelemetry 設定ファイルを使用して SDK を設定 | [設定ファイルに Git 情報を追加](#add-the-git-information-to-your-configuration-file-recommended) (推奨) |
| 環境変数を使用して SDK を設定 | [環境変数を使用](#use-environment-variables) |

### 設定ファイルに Git 情報を追加 (推奨) {#add-the-git-information-to-your-configuration-file-recommended}

OpenTelemetry の [宣言的設定][6] ファイルで SDK を設定する場合は、このオプションを使用します。

1. 設定ファイルの `resource.attributes` セクションに、以下のエントリを追加します:

   ```yaml
   resource:
     attributes:
       - name: vcs.repository.url.full
         value: ${VCS_REPOSITORY_URL_FULL}
       - name: vcs.ref.head.revision
         value: ${VCS_REF_HEAD_REVISION}
   ```

1. アプリケーションの Dockerfile に、以下の行を追加します:

   ```dockerfile
   ARG VCS_REPOSITORY_URL_FULL
   ARG VCS_REF_HEAD_REVISION
   ENV VCS_REPOSITORY_URL_FULL=${VCS_REPOSITORY_URL_FULL} \
       VCS_REF_HEAD_REVISION=${VCS_REF_HEAD_REVISION}
   ```

1. Docker ビルドコマンドに、以下の引数を追加します:

   ```shell
   docker build . \
     -t my-application \
     --build-arg VCS_REPOSITORY_URL_FULL=<git-provider.example/me/my-repo> \
     --build-arg VCS_REF_HEAD_REVISION=$(git rev-parse HEAD)
   ```

### 環境変数を使用 {#use-environment-variables}

環境変数で SDK を設定する場合は、以下のいずれかのオプションを使用します。代わりに設定ファイルを使用する場合は、[設定ファイルへの移行](#migrate-to-a-configuration-file)を参照します。

どちらのオプションでも、SDK が `OTEL_RESOURCE_ATTRIBUTES` 環境変数を読み取る必要があります。自動計測およびデフォルトの SDK セットアップでは、この変数が読み取られます。SDK リソースを手動で設定する場合は、環境リソース検出器を含めます。

{{% collapse-content title="起動時にリソース属性を追加する" level="h4" %}}
ビルド時にイメージに Git 情報を埋め込むには、このオプションを使用します。

`OTEL_RESOURCE_ATTRIBUTES` が実行時に (例えばポッド仕様や [OpenTelemetry Operator][3] によって) 設定されている場合、イメージに設定された `OTEL_RESOURCE_ATTRIBUTES` の値は上書きされます。以下の起動スクリプトは、ビルド時に定義された Git 情報と、実行時に提供された `OTEL_RESOURCE_ATTRIBUTES` の値をマージします。

このオプションには、イメージ内にシェルが必要です。distroless や `scratch` イメージなど、シェルが含まれていないイメージでは、このスクリプトを実行できません。これらのイメージで OpenTelemetry Operator を使用する場合は、代わりにアノテーションを使用します。

1. 次のスクリプトを `otel-env.sh` として Dockerfile と同じディレクトリに保存します:

   ```sh
   #!/bin/sh
   # Add Git information to OTEL_RESOURCE_ATTRIBUTES, then start the application.
   # Attributes already set in OTEL_RESOURCE_ATTRIBUTES are kept.
   set -e
   add() {
     [ -n "$2" ] || return 0
     case ",${OTEL_RESOURCE_ATTRIBUTES}," in *",$1="*) return 0 ;; esac
     # Percent-encode "%", "," and "=" as the OpenTelemetry specification requires.
     v=$(printf '%s' "$2" | sed -e 's/%/%25/g' -e 's/,/%2C/g' -e 's/=/%3D/g')
     OTEL_RESOURCE_ATTRIBUTES="${OTEL_RESOURCE_ATTRIBUTES:+$OTEL_RESOURCE_ATTRIBUTES,}$1=$v"
   }
   add vcs.repository.url.full "$VCS_REPOSITORY_URL_FULL"
   add vcs.ref.head.revision "$VCS_REF_HEAD_REVISION"
   export OTEL_RESOURCE_ATTRIBUTES
   exec "$@"
   ```

1. 次の行をアプリケーションの Dockerfile に追加します。既存のエントリポイントの前に `/otel-env.sh` を追加します:

   ```dockerfile
   ARG VCS_REPOSITORY_URL_FULL
   ARG VCS_REF_HEAD_REVISION
   ENV VCS_REPOSITORY_URL_FULL=${VCS_REPOSITORY_URL_FULL} \
       VCS_REF_HEAD_REVISION=${VCS_REF_HEAD_REVISION}
   COPY --chmod=755 otel-env.sh /otel-env.sh
   ENTRYPOINT ["/otel-env.sh", "<your application entrypoint>"]
   ```

1. Docker ビルドコマンドに、以下の引数を追加します:

   ```shell
   docker build . \
     -t my-application \
     --build-arg VCS_REPOSITORY_URL_FULL=<git-provider.example/me/my-repo> \
     --build-arg VCS_REF_HEAD_REVISION=$(git rev-parse HEAD)
   ```

**注**: Kubernetes ポッド仕様で `command` が設定されている場合、イメージの `ENTRYPOINT` は上書きされます。その場合は、`/otel-env.sh` を `command` の最初の要素として追加します。
{{% /collapse-content %}}

{{% collapse-content title="OpenTelemetry Kubernetes ポッドアノテーションを使用してリソース属性を設定する" level="h4" %}}
[OpenTelemetry Operator][3] を使用して Kubernetes ワークロードをインスツルメントする場合、または `otel_annotations: true` と共に OpenTelemetry Collector の [K8s Attributes プロセッサ][9] を使用しており、デプロイツールがデプロイ時にコミット SHA を提供できる場合は、このオプションを使用します。

次の [アノテーション][4] をポッドテンプレートに追加します:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-application
spec:
  template:
    metadata:
      annotations:
        resource.opentelemetry.io/vcs.repository.url.full: "<git-provider.example/me/my-repo>"
        resource.opentelemetry.io/vcs.ref.head.revision: "<commitSha>"
```

`<git-provider.example/me/my-repo>` をリポジトリ URL に置き換え、デプロイツールで `<commitSha>` をデプロイされたビルドのコミット SHA に置き換えます。Operator はアノテーションの値をエンコードせずに `OTEL_RESOURCE_ATTRIBUTES` にコピーするため、リポジトリ URL 内の `%`、`,`、または `=` は、`%25`、`%2C`、または `%3D` としてパーセントエンコードします。

**注**: コンテナの `OTEL_RESOURCE_ATTRIBUTES` 環境変数に既に設定されている属性については、Operator はこれらのアノテーションを無視します。
{{% /collapse-content %}}

### 設定ファイルへの移行 {#migrate-to-a-configuration-file}

SDK が宣言的構成をサポートしている場合は、環境変数から設定ファイルに移行できます:

1. [OpenTelemetry コンプライアンスマトリックス][7] で、SDK が宣言的構成をサポートしていることを確認します。一部の SDK では、サポートは実験的な段階です。
1. Follow the OpenTelemetry [migration instructions][8].移行設定ファイルは、既に使用している環境変数を設定ファイルの形式にマッピングします。
1. Git 情報を [設定ファイル](#add-the-git-information-to-your-configuration-file-recommended) に追加します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/source_code/service-mapping/#embed-git-information-in-your-build-artifacts
[2]: /ja/opentelemetry/setup/
[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/#configure-resource-attributes-with-annotations
[5]: /ja/opentelemetry/instrument/
[6]: https://opentelemetry.io/docs/languages/sdk-configuration/declarative-configuration/
[7]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/spec-compliance-matrix.md#declarative-configuration
[8]: https://opentelemetry.io/docs/languages/sdk-configuration/declarative-configuration/#migration-configuration
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/k8sattributesprocessor
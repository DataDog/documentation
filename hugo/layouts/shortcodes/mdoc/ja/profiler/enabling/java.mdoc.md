<!--
Java profiler setup — self-contained.
Runtime filter (jvm | graalvm_native_image) is declared by the parent page.
-->

プロファイラーは Datadog SDK に付属しています。アプリケーションで既に[トレースの収集に APM][1] を使用している場合は、ライブラリのインストールはスキップして、そのままプロファイラーの有効化に進んでください。

## 要件 {% #requirements %}

すべての言語における最小および推奨のランタイムバージョンとトレーサーバージョンの概要については、「[サポートされている言語とトレーサーのバージョン][2]」をお読みください。

<!-- JVM -->
{% if equals($runtime, "jvm") %}

{% tabs %}

{% tab label="Linux" %}

**利用可能なプロファイルタイプ**:
- CPU
- ウォールクロック (レイテンシー)
- アロケーション
- ライブヒープ (メモリリーク検出)
- 例外プロファイリング
- I/O プロファイリング

| JDK ディストリビューション | 最小バージョン | 備考 |
|------------------|-----------------|-------|
| OpenJDK | 8u352 以上、11.0.17 以上、17.0.5 以上、21 以上 | Amazon Corretto、Azul Zulu、Eclipse Temurin、BellSoft Liberica、その他の OpenJDK ベースのディストリビューションのビルドが含まれます。 |
| Oracle JDK | 8u351 以上、11.0.17 以上、17.0.5 以上、21 以上 | |
| OpenJ9 JDK | 8u372 以上、11.0.18 以上、17.0.6 以上 | Eclipse OpenJ9、IBM JDK、IBM Semeru Runtime が含まれます |
| Azul Platform Prime | 23.05.0.0 以上 | |

{% /tab %}

{% tab label="Windows" %}

**利用可能なプロファイルタイプ**:
- CPU
- アロケーション
- I/O プロファイリング
- 例外

| JDK ディストリビューション | 最小バージョン | 備考 |
|------------------|-----------------|-------|
| OpenJDK | 8u282 以上、11.0.17 以上、17.0.5 以上、21.0.3 以上 | Amazon Corretto、Azul Zulu、Eclipse Temurin、BellSoft Liberica、その他の OpenJDK ベースのディストリビューションのビルドが含まれます。 |
| Oracle JDK | 11.0.17 以上、17.0.5 以上、21.0.3 以上 | JFR には商用ライセンスが必要な場合があります。Oracle JDK 8u40 以上はサポートされていますが、機能が限定されます (CPU プロファイリングのみ)。 |
| Azul Zulu | 8u212 以上、11.0.17 以上、17.0.5 以上、21.0.3 以上 | |
| GraalVM | 17.0.11 以上、21.0.3 以上 | JIT モードと native-image (AOT) |

{% /tab %}

{% /tabs %}

- Java、Scala、Groovy、Kotlin、Clojure など、JVM ベースのすべての言語がサポートされています。
- プロファイラーは、現在もメンテナンスされている LTS JDK バージョンと、最新の GA (一般提供) JDK リリースのみをサポートしています。
- Continuous Profiler は、サーバーレスプラットフォームではサポートされていません。

{% /if %}
<!-- end JVM -->

<!-- GraalVM Native Image -->
{% if equals($runtime, "graalvm_native_image") %}

{% alert level="warning" %}
GraalVM native-image に対する Datadog プロファイラーのサポートはプレビュー版です。Datadog では、本番環境にデプロイする前に、機密情報が含まれない環境でプロファイラーを評価することを推奨しています。
{% /alert %}

最小バージョン
: GraalVM 17 以上

サポート対象のプラットフォーム
: Linux、Windows、macOS

利用可能なプロファイルタイプ
: CPU、アロケーション

{% /if %}
<!-- end GraalVM Native Image -->

## インストール {% #installation %}

アプリケーションのプロファイリングを開始するには、次のようにします。

1. Datadog Agent v6 以上をインストールして実行します。Datadog では、[Datadog Agent v7 以上][3]の使用を推奨しています。アプリケーションから Datadog にデータが送信されるように設定するための APM が有効になっていない場合は、Agent で `DD_APM_ENABLED` 環境変数を `true` に設定し、ポートを `8126/TCP` に設定します。

<!-- JVM -->
{% if equals($runtime, "jvm") %}

2. Java Agent クラスファイルを含む `dd-java-agent.jar` をダウンロードします。

   {% tabs %}

   {% tab label="Wget" %}
   ```shell
   wget -O dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```
   {% /tab %}

   {% tab label="cURL" %}
   ```shell
   curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```
   {% /tab %}

   {% tab label="Dockerfile" %}
   ```dockerfile
   ADD 'https://dtdg.co/latest-java-tracer' dd-java-agent.jar
   ```
   {% /tab %}

   {% /tabs %}

3. プロファイラーを有効にし、サービス、環境、バージョンを指定します。

   {% tabs %}

   {% tab label="コマンド引数" %}
   ```shell
   java \
       -javaagent:dd-java-agent.jar \
       -Ddd.service=<YOUR_SERVICE> \
       -Ddd.env=<YOUR_ENVIRONMENT> \
       -Ddd.version=<YOUR_VERSION> \
       -Ddd.profiling.enabled=true \
       -jar <YOUR_SERVICE>.jar <YOUR_SERVICE_FLAGS>
   ```
   {% /tab %}

   {% tab label="環境変数" %}
   ```shell
   export DD_SERVICE=<YOUR_SERVICE>
   export DD_ENV=<YOUR_ENV>
   export DD_VERSION=<YOUR_VERSION>
   export DD_PROFILING_ENABLED=true
   java \
       -javaagent:dd-java-agent.jar \
       -jar <YOUR_SERVICE>.jar <YOUR_SERVICE_FLAGS>
   ```
   {% /tab %}

   {% /tabs %}

   {% alert %}
   `-javaagent` 引数は `-jar` より前に指定する必要があります。こうすると、アプリケーション引数ではなく JVM オプションとして追加されます。詳細については、[Oracle のドキュメント][4]を参照してください。
   {% /alert %}

4. オプション: [Source Code Integration][5] をセットアップして、プロファイリングデータを Git リポジトリに接続します。

5. 数分後に、[[Datadog APM] > [Profiler] (プロファイラー) ページ][6]にプロファイルが表示されます。表示されない場合は、[トラブルシューティング][10]ガイドを参照してください。

利用可能なプロファイルタイプの詳細については、[プロファイルタイプ][7]を参照してください。

{% alert %}
GraalVM native-image アプリケーションの場合は、上記の [**Runtime**] (ランタイム) フィルターを [**GraalVM Native Image**] (GraalVM ネイティブイメージ) に切り替えます。
{% /alert %}

{% /if %}
<!-- end JVM -->

<!-- GraalVM Native Image -->
{% if equals($runtime, "graalvm_native_image") %}

2. [トレーサーのセットアップ手順][8]に従って、Datadog Java プロファイラーのインスツルメンテーションを使用して GraalVM ネイティブイメージをビルドします。

3. プロファイリングを有効にして実行します。

   ```shell
   export DD_SERVICE=<YOUR_SERVICE>
   export DD_ENV=<YOUR_ENV>
   export DD_VERSION=<YOUR_VERSION>
   export DD_PROFILING_ENABLED=true
   export DD_PROFILING_DIRECTALLOCATION_ENABLED=true
   ./my_service
   ```

4. 数分後に、[[Datadog APM] > [Profiler] (プロファイラー) ページ][6]にプロファイルが表示されます。

### 制限事項 {% #limitations %}

- GraalVM native-image アプリケーションでは、JFR ベースのプロファイリングのみがサポートされています。
- ウォールクロックプロファイリングおよびライブヒーププロファイリングは使用できません。

{% /if %}
<!-- end GraalVM Native Image -->

## 構成 {% #configuration %}

インストール手順に示されている環境、サービス、バージョンの変数に加えて、`DD_TAGS` (`layer:api, team:intake` のような `<key>:<value>` ペアのカンマ区切りリスト) を使用して、アップロードされたプロファイルにカスタムタグを適用できます。

<!-- JVM -->
{% if equals($runtime, "jvm") %}
その他の構成オプションについては、トラブルシューティングガイドの[構成リファレンス][9]を参照してください。
{% /if %}
<!-- end JVM -->

<!-- GraalVM Native Image -->
{% if equals($runtime, "graalvm_native_image") %}
プロファイルタイプの構成オプションについては、Java プロファイラーのトラブルシューティングガイドの[構成リファレンス][9]を参照してください。
{% /if %}
<!-- end GraalVM Native Image -->



[1]: /ja/tracing/trace_collection/
[2]: /ja/profiler/enabling/supported_versions/
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[4]: https://docs.oracle.com/javase/7/docs/technotes/tools/solaris/java.html
[5]: /ja/integrations/guide/source-code-integration/?tab=java
[6]: https://app.datadoghq.com/profiling
[7]: /ja/profiler/profile_types/?tab=java
[8]: /ja/tracing/trace_collection/compatibility/java/?tab=graalvm#setup
[9]: /ja/profiler/profiler_troubleshooting/java/#configuration-reference
[10]: /ja/profiler/profiler_troubleshooting/java/

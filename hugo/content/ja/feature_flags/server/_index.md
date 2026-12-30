---
description: サーバーサイドアプリケーション用に Datadog Feature Flags をセットアップします。
further_reading:
- link: /feature_flags/#how-feature-flags-sdks-work
  tag: ドキュメント
  text: Feature Flags SDK の仕組み
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイド Feature Flags
- link: /remote_configuration/
  tag: ドキュメント
  text: Remote Configuration
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: ガイド
  text: サーバーサイドのフラグ評価メトリクスのセットアップ
- link: /feature_flags/concepts/flag_graphs/
  tag: コンセプト
  text: Feature Flag Graphs
- link: /feature_flags/implementation_patterns/serverless/
  tag: ドキュメント
  text: サーバーレス環境と Feature Flags
- link: /feature_flags/concepts/configuration_sources/
  tag: コンセプト
  text: サーバー SDK 構成ソース
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: ガイド
  text: Feature Flags の APM トレースエンリッチメントのセットアップ
title: サーバーサイド Feature Flags
---
## 概要 {#overview}

Datadog Feature Flags のサーバー SDK はエージェントレス配信を使用し、Datadog が管理する CDN からフラグ設定を直接受信して、フラグをローカルで評価します。エージェントレス配信には Datadog Agent が不要です。

SDK は [OpenFeature 標準](https://openfeature.dev/docs/reference/intro/)を実装しています。OpenFeature に Datadog プロバイダーを登録して、その評価 API を使用します。

クライアント SDK とサーバー SDK を比較する場合や、評価コンテキストやバケッティングなどの共通概念について知りたい場合は、Feature Flags の概要の [Feature Flags SDK の仕組み][21] セクションを参照します。

## はじめに {#getting-started}

最小限のインストール、構成、評価の例に使用する言語を選択します: 

{{< card-grid card_width="200px" >}}
  {{< image-card href="/feature_flags/server/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/feature_flags/server/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
  {{< image-card href="/feature_flags/server/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/feature_flags/server/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/feature_flags/server/php/" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="/feature_flags/server/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/feature_flags/server/ruby/" src="integrations_logos/ruby.png" alt="Ruby" >}}
{{< /card-grid >}}

以下の SDK バージョン以降を使用します。これらは、言語ガイドおよび共有手順の基準です。

| SDK | 本ガイドの最小バージョン |
|---|---|
| Java `dd-openfeature` | 1.69.0 |
| Node.js `dd-trace` | 6.24.0 |
| Python `ddtrace` | 4.17.0 |
| .NET トレーサーおよび `Datadog.FeatureFlags.OpenFeature` | 3.57.0 と 2.3.2 |
| Ruby `datadog` | 2.49.0 |
| Go `dd-trace-go` | 2.12.0 |
| PHP `datadog/dd-trace` | 1.28.0 |

**Server** 配信チャネルを有効にしてフラグを作成します。アプリケーションプロセスで Datadog の [API キー][2] とフラグ環境を設定します: 

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

組織が `datadoghq.com` 以外のサイトを使用している場合は、`DD_SITE` を設定します。選択したサイトには、次を使用します {{< region-param key="dd_site" code="true" >}}.

次に、言語ページに示されているように、プロバイダーを初期化し、フラグを評価します。PHP を除き、新規セットアップで Feature Flags の有効化やソース設定は必要ありません: 

```bash
# PHP requires explicit source selection before startup.
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
```

Java はスタンドアロンの `dd-openfeature` 依存関係を使用します。.NETでは、引き続き自動インスツルメンテーションでトレーサーを読み込む必要があります。PHP では、引き続きネイティブ拡張機能が必要です。ランタイム要件については、各言語のガイドを参照してください。

`DD_SERVICE`および`DD_VERSION`はオプションのアトリビューション設定です。メトリクス、トレーシング、およびカスタムポーリング設定は、フラグを受信するために必須ではありません。

## サーバー SDK が構成を受信する仕組み {#how-server-sdks-receive-configuration}

サーバー SDK は、`DD_ENV` によって選択された環境のターゲティングルールをダウンロードし、メモリ内に保持します。[設定ソース][8] によって、ルールの取得方法が決まります: 

エージェントレス配信
: 新規セットアップのデフォルトです。SDK は、アプリケーションで設定された API キーを使用し、デフォルトでは約 30 秒ごとに HTTPS 経由で Datadog が管理するコンテンツ配信ネットワーク (CDN) をポーリングします。PHP では、Datadog サイドカープロセスが構成をポーリングし、同じホスト上の PHP ワーカープロセスと共有します。

エージェント配信
: `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config`を設定します。Datadog Agent は [Remote Configuration][1] を通じてフラグ構成を受信し、SDK の Remote Configuration クライアントはデフォルトで 5 秒ごとに Agent をポーリングします。

ポーリング、タイムアウト、エンドポイントの設定を変更するには、サーバー SDK 構成ソースページの [エージェントレス配信の設定][22] セクションを参照します。

各評価は、その評価に渡された評価コンテキストに対して、メモリ内でターゲティングルールを実行します。単一のプロセスで、追加の設定をダウンロードすることなく、多くのユーザー、セッション、またはリクエストのフラグを評価できます。

## サーバー SDK のキャッシュ {#server-sdk-caching}

サーバー SDK はフラグ構成を保存し、構成が欠落している場合や古くなっている場合は、以下の方法で対処します: 

- サーバー SDK はフラグ構成をメモリ内に保持し、ディスクには書き込みません。
- ネットワークエラー、エラーレスポンス、または無効なペイロードが原因でポーリングが失敗した場合、SDK は最後に受け入れた構成を使用して評価を継続します。
- SDK が最初の構成を受信する前は、評価はコードで渡されたデフォルト値と `PROVIDER_NOT_READY` エラーコードを返します。これは、Datadog に到達できない状態でプロセスを再起動した後にも適用されます。
- プロバイダーの初期化は、最初の構成を待機できます。待機時間やタイムアウトの報告方法は言語によって異なります。使用する言語のセットアップガイドについては、[はじめに](#getting-started) セクションを参照します。

エージェント配信については、サーバー SDK 構成ソースページの [エージェントの可用性][23] セクションを参照します。

## フラグ評価を含むトレースの収集{#collect-traces-with-flag-evaluations}

このオプションのセットアップを使用して、フラグバリアントごとのリクエストエラーとレイテンシーを調査します。APM トレーシングを設定し、対応する SDK で [APM トレースエンリッチメント][13] を有効にします。SDK はフラグ評価データをアクティブなリクエストトレースに付加します。

Java の場合は、`dd-java-agent` 1.69.0 以降を読み込んでトレースを収集し、フラグ評価を付加します。[Java でフラグ評価を含むトレースを収集する][16] を参照します。トレーシングを追加する際は、アプリケーションの既存のフラグ構成ソースを維持します。

既存の OpenTelemetry セットアップに Feature Flags のみを追加するには、[オプション B: Datadog SDK を OpenTelemetry と併用する][17] を使用します。これは既存のトレーシングプロバイダーとエクスポーターを維持します。

## オプションのテレメトリー {#optional-telemetry}

構成配信、イベント配信、メトリクス、APM トレーシングは、それぞれ別のパスを使用します: 

- [Feature Flags テレメトリーの送信][15]: 実験への露出と集計されたフラグ評価イベント。対応する直接配信またはローカルリレーを使用します。
- [サーバーサイド評価イベントとプライバシー][19]: 評価イベント収集の制御、ターゲティングキーのハッシュ化、および直接配信の制限。
- [サーバーサイドフラグ評価メトリクス][6]: 個別の `feature_flag.evaluations` OTLP メトリクス。
- [APMトレースのエンリッチメント][13]: APMトレースに付加されたフラグ評価データ。

Feature Flags を無効にするには、`DD_FEATURE_FLAGS_ENABLED=false` を設定します。配信が開始されるタイミングについては、[有効化と請求][14] を参照します。

## エージェント配信からの移行 {#migrate-from-agent-delivery}

既存のデプロイメントは、レガシーの有効化設定により、エージェント配信のままにすることができます。[既存の Remote Configuration セットアップの移行][7] に従って、認証情報をアプリケーションに移し、エージェントレス配信を選択して、更新を確認します。

## エージェント配信の使用 {#use-agent-delivery}

エージェント配信を維持するには、Remote Configuration を有効にし、API キーを設定して、Datadog Agent 7.55 以降を構成します。アプリケーションでこの変数を設定します。

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Java の場合は、`dd-java-agent` 1.69.0 以降を `-javaagent` とともに読み込みます。`dd-openfeature` 1.69.0 以降を使用します。[Java Remote Configuration のセットアップ][12]を参照します。

Agent の要件、ソースの優先順位、配信設定については、[サーバー SDK 構成ソース][8]を参照します。

## インメモリプロバイダーによるテスト {#testing-with-in-memory-providers}

Datadog は、以下のテスト方法をサポートしています。

- **統合テスト**: `DatadogProvider` を専用のテスト環境に向け、Datadog UI からフラグ値を制御します。これにより、実際のプロバイダーと選択した構成ソースをエンドツーエンドでテストできます。
- **ユニットテスト**: `DatadogProvider` を OpenFeature の標準 `InMemoryProvider` (その言語でインメモリプロバイダーを利用できない場合は、同等のテストスタブ)に置き換え、テストコード内でフラグ値を直接設定します。これにより、テストを外部環境から分離し、オフラインで実行できます。

このセクションでは、インメモリのアプローチについて説明します。OpenFeature API は実行時にプロバイダーを交換できるように設計されているため、アプリケーションコードは変更せず、テストのセットアップ時に登録するプロバイダーだけを変更します。

一般的なテストは、次のパターンに従います。

1. テストセットアップで、フラグキーとバリアントのマップを作成します。
2. OpenFeature API を通じて、そのマップを使って `InMemoryProvider` を登録します。
3. テスト対象のユニットで OpenFeature クライアントを呼び出します。`InMemoryProvider`は、テストセットアップ時に構成されたフラグの割り当てを返します。
4. テストのティアダウンでプロバイダーをリセットし、テスト間での状態の漏洩を防ぎます。

具体的なテスト例については、このページの上部で言語を選択し、その言語の SDK ページを参照します。

## コンテキスト属性の要件 {#context-attribute-requirements}

<div class="alert alert-warning">
評価コンテキストの属性は、フラットなプリミティブ値(文字列、数値、ブール値)である必要があります。ネストされたオブジェクトや配列は <strong>サポートされておらず</strong>、エクスポージャーイベントが通知なしに破棄されます。
</div>

Datadogでは、属性の数、文字列値の長さ、イベントサイズにも制限があります。[属性の制限][20]を参照します。

評価コンテキストではフラットな属性を使用します。

{{< code-block lang="javascript" >}}
const evaluationContext = {
  targetingKey: req.session?.userID,
  companyId: req.session?.companyID,
  tier: 'enterprise'
};

const value = client.getBooleanValue('my-flag', false, evaluationContext);
{{< /code-block >}}

ネストされたオブジェクトや配列を避けます。

{{< code-block lang="javascript" >}}
// These attributes will cause exposure events to be dropped
const evaluationContext = {
  targetingKey: req.session?.userID,
  company: { id: req.session?.companyID },  // nested object - NOT SUPPORTED
  roles: ['admin', 'user']                   // array - NOT SUPPORTED
};
{{< /code-block >}}

## 個別のサブジェクトをオプトアウトする{#opt-out-individual-subjects}

サブジェクトごとに、評価テレメトリと実験への参加を個別に設定します。サポートとリリースの要件は SDK によって異なります。サポートマトリックス、モードの動作、言語別の例については、[フラグ評価と実験への参加のオプトアウト][18]を参照します。

各評価のコンテキストで、対象の設定を指定します。個々のサーバーリクエストに対して、共有グローバルコンテキストを変更しません。

## 参考資料 {#further-reading}

割合に基づくロールアウトと決定論的なバケット分けについては、[トラフィック分割とランダム化](/feature_flags/concepts/traffic_splitting/)を参照します。

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/remote_configuration
[2]: /ja/account_management/api-app-keys/#api-keys
[3]: https://app.datadoghq.com/organization-settings/remote-config
[4]: /ja/tracing/guide/#tutorials-enabling-tracing
[5]: /ja/feature_flags/implementation_patterns/serverless/
[7]: /ja/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[8]: /ja/feature_flags/concepts/configuration_sources/
[9]: /ja/feature_flags/server/nodejs/
[10]: /ja/feature_flags/server/java/
[11]: /ja/feature_flags/server/python/

[6]: /ja/feature_flags/guide/server_flag_evaluation_metrics/
[12]: /ja/feature_flags/server/java/#use-agent-delivery
[13]: /ja/feature_flags/guide/apm_trace_enrichment/
[14]: /ja/feature_flags/concepts/configuration_sources/#activation-and-billing

[15]: /ja/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[16]: /ja/feature_flags/server/java/#collect-traces-with-flag-evaluations
[17]: /ja/feature_flags/implementation_patterns/opentelemetry/#option-b-run-the-datadog-sdk-alongside-opentelemetry
[18]: /ja/feature_flags/concepts/opt_out/
[19]: /ja/feature_flags/guide/server_evaluation_events/
[20]: /ja/feature_flags/concepts/evaluation_context/#attribute-limits
[21]: /ja/feature_flags/#how-feature-flags-sdks-work
[22]: /ja/feature_flags/concepts/configuration_sources/#configure-agentless-delivery
[23]: /ja/feature_flags/concepts/configuration_sources/#agent-availability
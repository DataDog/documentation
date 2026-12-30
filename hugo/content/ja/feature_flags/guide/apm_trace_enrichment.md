---
description: APMトレースに機能フラグの評価データを自動的に付与することで、フラグのバリアントごとにトレースを調査し、カナリアロールアウトでAPMメトリクスを使用できるようになります。
further_reading:
- link: /feature_flags/server/
  tag: ドキュメント
  text: サーバーサイド機能フラグ
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: ガイド
  text: サーバーサイドフラグ評価メトリクスの設定
- link: /feature_flags/use_cases/progressive_rollouts/
  tag: ドキュメント
  text: プログレッシブロールアウトとカナリア
- link: /tracing/trace_explorer/
  tag: ドキュメント
  text: Trace Explorer
title: 機能フラグのAPMトレースエンリッチメントの設定
---
## 概要 {#overview}

APMトレースエンリッチメントは、APMトレースに機能フラグの評価データを自動的に付与します。トレースされたリクエスト中に機能フラグが評価されると、SDKはどのフラグが評価され、どのバリアントが返されたかを記録します。このデータはルートスパンに書き込まれ、サーバー側で処理されるため、以下のことが可能になります。

- **[Trace Explorer][1]で`@feature_flags.<flag_key>:<variant>`ファセットを使用して、フラグのバリアントでトレースをフィルタリング**します。
- **スパンの所要時間、エラー率、数値のスパン属性をカナリアロールアウトのガードレールメトリクスとして使用**します。
- **エラー発生時にどのフラグが有効だったかを確認して、フラグ関連の問題をデバッグ**します。

<div class="alert alert-warning">APMトレースエンリッチメントは実験的な機能であり、将来のリリースで変更される可能性があります。</div>

APMトレースエンリッチメントは、以下のSDKで利用可能です。

| 言語 | 最小バージョン |
| -------- | --------------- |
| Go       | 2.12.0          |
| Java     | 1.69.0          |
| Node.js  | 6.24.0          |

フラグが正常に評価されるようになってから、必要に応じてこの設定を行います。トレーシングやエンリッチメントを追加する際は、アプリケーションのフラグ設定ソースを維持してください。

## 前提条件 {#prerequisites}

APM トレースエンリッチメントをセットアップする前に、以下を確認します。

- サーバーサイドの機能フラグがすでに設定されており、アプリケーションでフラグが評価されていること。
- [APMトレーシング][3]が有効になっており、トレースがDatadogに送信されていること。
- Javaの場合、`dd-java-agent` 1.69.0以降が`-javaagent`とともに読み込まれている必要があります。[Java トレーシングのセットアップ][5]を参照します。

## APMトレースエンリッチメントの仕組み {#how-apm-trace-enrichment-works}

APMトレースエンリッチメントが有効な場合、Datadog OpenFeatureプロバイダーは評価ライフサイクルにフックします。

1. フラグが評価されるたびに、SDK は評価メタデータ (フラグシリアル ID、ターゲティングキー、デフォルトのフォールバック値) をキャプチャします。
2. メタデータは、現在のトレースのルートスパンに蓄積されます。
3. ルートスパンが終了すると、SDK は蓄積されたデータをコンパクトなスパンタグ (`ffe_flags_enc`、`ffe_subjects_enc`、`ffe_runtime_defaults`) として書き込みます。
4. Datadog バックエンドはこれらのタグをデコードし、人間が読める形式の `@feature_flags.<flag_key>` ファセットをスパンに書き込むため、Trace Explorer で検索可能になります。

SDK側のタグは転送専用であり、サーバー側で削除されます。Trace Explorer で確認できるタグは、デコードされた `@feature_flags.<flag_key>` ファセットです。

## APM トレースエンリッチメントの有効化 {#enable-apm-trace-enrichment}

スパンエンリッチメントを有効にするには、次の環境変数を設定します。

{{< code-block lang="bash" >}}
DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED=true
{{< /code-block >}}

上記のSDKの場合、この変数はDatadog OpenFeatureプロバイダーが初期化されるときにエンリッチメントをアクティブにします。Node.jsでは、以下に示すようにコードレベルの設定もサポートされています。

### 言語固有の設定{#language-specific-configuration}

{{< tabs >}}
{{% tab "Go" %}}

追加のコード設定は不要です。`DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED`環境変数は、`DatadogProvider`が初期化されるときにスパンエンリッチメントを有効にします。

{{< code-block lang="go" filename="main.go" >}}
package main

import (
    "log"

    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
)

func main() {
    tracer.Start()
    defer tracer.Stop()

    provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
    if err != nil {
        log.Fatalf("Failed to create provider: %v", err)
    }
    if ddProvider, ok := provider.(*ddopenfeature.DatadogProvider); ok {
        defer ddProvider.Shutdown()
    }

    if err := openfeature.SetProviderAndWait(provider); err != nil {
        log.Fatalf("Failed to set provider: %v", err)
    }

    client := openfeature.NewClient("my-service")
    // Flag evaluations now enrich APM spans automatically
}
{{< /code-block >}}

{{% /tab %}}
{{% tab "Java" %}}

Java APM トレーシングを設定した状態で、`DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED=true` を設定し、`dd-java-agent` でアプリケーションを起動します。

```bash
java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
```

Javaでは、エンリッチメント環境変数の代替としてシステムプロパティ`-Ddd.experimental.flagging.provider.span.enrichment.enabled=true`もサポートされています。

{{< code-block lang="java" filename="Main.java" >}}
import dev.openfeature.sdk.OpenFeatureAPI;
import dev.openfeature.sdk.Client;
import com.datadog.openfeature.Provider;

OpenFeatureAPI api = OpenFeatureAPI.getInstance();
api.setProviderAndWait(new Provider());
Client client = api.getClient("my-app");
// Flag evaluations now enrich APM spans automatically
{{< /code-block >}}

{{% /tab %}}
{{% tab "Node.js" %}}

コード内でスパンエンリッチメントを有効にすることもできます。

以下のエンリッチメントオプションのみを設定します。非推奨の外側の `flaggingProvider.enabled` 設定も、ソースが明示されていない場合に Agent 配信を選択します。

{{< code-block lang="javascript" filename="app.js" >}}
import tracer from 'dd-trace';

tracer.init({
  experimental: {
    flaggingProvider: {
      spanEnrichment: {
        enabled: true,
      },
    },
  },
});
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## APM トレースエンリッチメントの確認 {#verify-apm-trace-enrichment}

スパンエンリッチメントを有効にしてデプロイした後:

1. アプリケーションで機能フラグを評価するリクエストをトリガーします。
2. [Trace Explorer][1]に移動し、サービスの最近のトレースを検索します。
3. トレースを開き、ルートスパン上の `@feature_flags.<flag_key>` 属性を探します。

SDK は、コンパクトにエンコードされたタグ (`ffe_flags_enc`、`ffe_subjects_enc`、`ffe_runtime_defaults`) をルートスパンに書き込みます。Datadogバックエンドはこれらをデコードし、人間が読める形式の`@feature_flags.<flag_key>`ファセットを生成します。この処理は、スパンが取り込まれてから数秒かかります。

バックエンド処理後、ルートスパンには次のような属性が含まれます。

| 属性の例| 値の例|
| --------- | ------------- |
| `@feature_flags.checkout-flow` | `treatment` |
| `@feature_flags.dark-mode` | `control` |

各属性キーは`@feature_flags.<flag_key>`であり、値は評価によって返されたバリアントです。

### トラブルシューティング{#troubleshooting}

`@feature_flags.<flag_key>` 属性がトレースに表示されない場合:

- スパンエンリッチメントが有効になっていることを確認します (`DD_EXPERIMENTAL_FLAGGING_PROVIDER_SPAN_ENRICHMENT_ENABLED=true`)。
- アプリケーションがトレースされたリクエスト中にフラグを評価していることを確認します。エンリッチメントは、トレースがアクティブな間にフラグが評価された場合にのみ発生します。
- スパンが取り込まれてから数秒待ちます。`@feature_flags.<flag_key>`ファセットはバックエンド処理によって導出されるため、生のスパンメタデータには表示されません。
- デバッグを行うには、生のスパンメタデータで `ffe_flags_enc` タグを確認します。このタグが存在する場合、SDKはエンリッチメントデータを出力しています。バックエンドがまだ処理していないか、組織で機能フラグゲートが有効になっていない可能性があります。
- フラグがまったく評価されない場合は、セットアップおよび言語固有のトラブルシューティングについて [Server-Side Feature Flags][2]を参照します。

## フラグのバリアントによる検索とフィルタリング {#search-and-filter-by-flag-variant}

これらの例では、`@feature_flags.<flag_key>`ファセットを使用してTrace Explorerでトレースをフィルタリングします。

| ユースケース| クエリ例|
| -------- | ------------- |
| 特定のバリアントのトレース| `@feature_flags.checkout-flow:treatment` |
| 特定のバリアントで発生したエラー| `@feature_flags.checkout-flow:treatment status:error` |
| フラグが評価されたすべてのトレース| `@feature_flags.checkout-flow:*` |
| 同一リクエストに対する複数のフラグ| `@feature_flags.checkout-flow:treatment @feature_flags.new-search:enabled` |
| サービスと環境による絞り込み | `env:production service:api-gateway @feature_flags.rate-limit-v2:enabled` |

## Datadog 全体でのエンリッチされたトレースの活用 {#use-enriched-traces-across-datadog}

トレース上の機能フラグ属性は、Datadog 全体で利用可能です。

- **モニター**: 特定のバリアントのエラー数がしきい値を超えた場合にアラートを出し、バリアント固有のリグレッションを検知します。
- **ダッシュボード**: `@feature_flags.<flag_key>`をグループ化ディメンションとして使用し、バリアント間のp99レイテンシーを比較する時系列ウィジェットを追加します。
- **ノートブック**: 機能フラグのバリアント間でパフォーマンスを比較する調査用ノートブックを作成します。
- **可視化**: Trace Explorer の [Top List](トップリスト) ビューを使用して、ロールアウトのトラフィック分散がターゲティングルールと一致していることを確認します。

## カナリアロールアウトで使用 {#use-with-canary-rollouts}

<div class="alert alert-info">カナリアロールアウト向けの APM ガードレールメトリクスはプレビュー版です。アクセスをリクエストするには、Datadog 担当者までお問い合わせください。</div>

[カナリアロールアウト][4]のガードレールとして APM メトリクスを使用するには、APM トレースのエンリッチメントが必要です。エンリッチメントにより、保持された各トレースが、カナリアで使用されるフィーチャーフラグの割り当て、バリアント、およびサブジェクトと関連付けられます。このメタデータがないと、カナリアはコントロールグループとトリートメントグループ間でAPMデータを比較できません。

カナリアロールアウトは、以下の APM ガードレールメトリクスをサポートしています: 

- スパンの平均所要時間
- エラー率
- スパンの所要時間の P90
- 数値スパン属性の平均

カナリア分析では、APM メトリクスクエリに一致する保持されたトレースを使用します。保持されたトレースの量が少ないと、サンプリングされたサブジェクトとイベントが十分に利用可能になるまで、判定が遅れる可能性があります。ランダムに保持されるサンプルを増やすには、カナリア用に一時的なトレース保持を設定します。

{{< img src="feature_flags/apm_canaries/apm-canary-metric-monitored-with-retention.png" alt="スパンの所要時間の P90 をガードレールとし、中止アクション、一時的な APM トレース保持、およびコントロールバリアントを使用したカナリア設定。" style="width:90%;" >}}

セットアップの手順については、[段階的ロールアウトとカナリア][4]を参照してください。

## 制限 {#limits}

SDK は、ペイロードサイズを制限するために、スパンごとに以下の制限を適用します: 

| 制限 | 値 |
| ----- | ----- |
| フラグシリアル ID (スパンあたり) | 128〜200 (SDK により異なる) |
| サブジェクト (スパンあたり) | 10〜25 (SDK により異なる) |
| ランタイムのデフォルトキー (スパンあたり) | 5 |
| ランタイムのデフォルト値の長さ | 64 文字 (切り詰め) |

これらの制限を超える評価は、そのスパンについては破棄されます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_explorer/
[2]: /ja/feature_flags/server/
[3]: /ja/tracing/
[4]: /ja/feature_flags/use_cases/progressive_rollouts/
[5]: /ja/tracing/trace_collection/dd_libraries/java/
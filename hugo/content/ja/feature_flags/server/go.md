---
description: Go アプリケーション向けに Datadog Feature Flags をセットアップします。
further_reading:
- link: /feature_flags/server/
  tag: ドキュメント
  text: サーバーサイドフィーチャーフラグ
- link: /tracing/trace_collection/dd_libraries/go/
  tag: ドキュメント
  text: Go トレーシング
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: ガイド
  text: サーバーサイドフラグ評価メトリクスのセットアップ
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: ガイド
  text: フィーチャーフラグの APM(アプリケーションパフォーマンスモニタリング) トレースエンリッチメントのセットアップ
- link: /feature_flags/concepts/flag_graphs/
  tag: コンセプト
  text: フィーチャーフラググラフ
title: Go フィーチャーフラグ
---
## 概要 {#overview}

Datadog Go SDK は、デフォルトで Datadog から直接フラグ設定を受信し、ローカルでフラグを評価します。Datadog Agent やトレーサーの起動は不要です。このプロバイダーは [OpenFeature][1] を実装しています。

## はじめに {#getting-started}

`dd-trace-go` 2.12.0 以降と、そのリリースでサポートされている Go ランタイムを使用します。`my-flag` という名前のブール値フラグを作成します。その [**Server**](サーバー) 配信チャネルを有効にし、対象環境でも有効にします。

プロバイダーと OpenFeature SDK をインストールします: 

```bash
go get github.com/DataDog/dd-trace-go/v2/openfeature@v2.12.0
go get github.com/open-feature/go-sdk/openfeature
```

起動前にアプリケーションの [API キー][3] とフラグ環境を設定します: 

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

組織で `datadoghq.com` 以外のサイトを使用している場合は、`DD_SITE` を設定します。選択したサイトでは、以下を使用します {{< region-param key="dd_site" code="true" >}}.

プロバイダーを登録し、フラグを評価します: 

```go
package main

import (
    "context"
    "log"

    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
)

func main() {
    provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
    if err != nil {
        log.Fatal(err)
    }
    defer openfeature.Shutdown()

    if err := openfeature.SetProviderAndWait(provider); err != nil {
        log.Print(err)
        return
    }
    client := openfeature.NewClient("my-service")
    enabled, err := client.BooleanValue(context.Background(), "my-flag", false,
        openfeature.NewEvaluationContext("user-123", nil))
    if err != nil {
        log.Print(err)
    }
    log.Println(enabled)
}
```

新規セットアップの場合、`tracer.Start()`、フィーチャーフラグの有効化、またはソース設定は不要です。プロバイダーをアプリケーションの実行期間中保持し、アプリケーションの終了時にシャットダウンします。既存の Agent 設定については、[既存の Remote Configuration 設定を移行する][8] に従います。

## 初期化オプション {#initialization-options}

`SetProviderAndWait` は最初の設定を待機します。プロバイダーのタイムアウトはデフォルトで 10 秒です。アプリケーションの期限を設定するには、`SetProviderWithContextAndWait` を使用します: 

```go
ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
defer cancel()
err := openfeature.SetProviderWithContextAndWait(ctx, provider)
```

バックグラウンド初期化には `openfeature.SetProvider(provider)` を使用します。設定が届くまでは、評価は呼び出し元が提供したデフォルト値を返します。

## Agent 配信の使用 {#use-agent-delivery}

Agent 配信を維持するには、[Remote Configuration][2] と API キーを使用して Datadog Agent 7.55 以降を構成します。起動前にこのアプリケーション変数を設定します: 

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

上記のようにプロバイダーを登録します。アプリケーションで APM を使用している場合は、そのトレーサーの起動とシャットダウンを維持します。アプリケーションより先に Agent を起動します。[Agent の可用性][6] を参照します。

Agent を使用しない配信では、互換性のあるローカルリレーが利用可能な場合、SDK はそのリレー経由で実験のエクスポージャーデータと集計されたフラグ評価イベントを送信します。それ以外の場合は、アプリケーションの API キーを使用して HTTPS 経由で取り込み先に直接送信します。`feature_flag.evaluations` OTLP メトリクスには、個別の [メトリクス設定][4] が必要です。

## クライアントの作成 {#create-a-client}

フラグを評価するための OpenFeature クライアントを作成します。アプリケーションの異なる部分に対して、異なる名前を持つ複数のクライアントを作成できます。

{{< code-block lang="go" >}}
// Create a client for your application
client := openfeature.NewClient("my-service")
{{< /code-block >}}

## 評価コンテキストの設定 {#set-the-evaluation-context}

フラグターゲティングのためにユーザーまたはエンティティを識別する評価コンテキストを定義します。評価コンテキストには、どのフラグバリエーションを返すかを決定するために使用される属性が含まれます。

<div class="alert alert-warning">Datadog Feature Flags では、評価コンテキストの属性は、文字列、数値、ブール値などのフラットなプリミティブ値である必要があります。ネストされたオブジェクトや配列はサポートされておらず、エクスポージャーデータが破棄される可能性があるため、渡さないでください。</div>

{{< code-block lang="go" >}}
evalCtx := openfeature.NewEvaluationContext(
    "user-123", // Targeting key (typically user ID)
    map[string]interface{}{
        "email":   "user@example.com",
        "country": "US",
        "tier":    "premium",
        "age":     25,
    },
)
{{< /code-block >}}

ターゲティングキーは、一貫したトラフィック分散(パーセンテージロールアウト)に使用されます。追加の属性により、上記の例にある「米国のユーザーに対して有効にする」や「プレミアムティアのユーザーに対して有効にする」といったターゲティングルールを設定できます。

## フラグ評価テレメトリと実験参加の制御 {#control-flag-evaluation-telemetry-and-experiment-participation}

どちらの制御にも、`dd-trace-go/v2` バージョン `2.12.0` 以降が必要です。これらは独立しており、デフォルトでは無効になっています。共通の動作については、[フラグ評価と実験のオプトアウト][10] を参照します。

プロバイダーを構築する前に、これらの変数を設定します: 

```bash
export DD_FEATURE_FLAGS_EVALUATION_TELEMETRY_PER_SUBJECT_OPT_OUT_ENABLED=true
export DD_FEATURE_FLAGS_EXPERIMENTATION_OPT_OUT_MODE=immediate
```

起動時にプロバイダーを登録します。各対象者の評価時に、両方の選択設定を渡します: 

```go
import (
    "context"
    "log"

    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
)

provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
if err != nil {
    log.Fatal(err)
}
if err := openfeature.SetProviderAndWait(provider); err != nil {
    log.Printf("Feature Flags initialization failed: %v", err)
}
client := openfeature.NewClient("my-service")

evalCtx := openfeature.NewEvaluationContext("user-123", map[string]any{
    "dd_evaluation_telemetry_opt_out": true,
    "dd_experimentation_opt_out_at": "2026-10-30T12:00:00Z",
})
enabled, err := client.BooleanValue(context.Background(), "new-checkout", false, evalCtx)
```

アプリケーションの起動関数に初期化処理を配置します。例のタイムスタンプを、対象者について保存されている選択設定に置き換えます。

プログラムによる構成の場合は、`ProviderConfig.EnableEvaluationTelemetryOptOutParameter` を `*bool` に設定します。`ProviderConfig.ExperimentationOptOutMode` を `ExperimentationOptOutImmediate`、`ExperimentationOptOutFutureExperimentsOnly`、または `ExperimentationOptOutDisabled` に設定します。明示的な値は環境設定を上書きします。nil のブールポインターと `ExperimentationOptOutDefault` は環境設定を使用します。

保存されたタイムスタンプより厳密に前にアクティブ化された割り当てを保持するには、`future_experiments_only` を使用します。将来の実験のみのモードでは、過去の登録ではなく、割り当てのアクティブ化を確認します。対象者のタイムスタンプが無効な場合、どちらのモードが有効でも、`INVALID_CONTEXT`とともにデフォルト値が返されます。オプトアウトした対象者が将来の実験のみのモードを使用する場合、アクティブ化のメタデータが無効だと、影響を受けるフラグについて `PARSE_ERROR` が返されます。

テレメトリのオプトアウトは、新しい評価イベント、評価メトリクス、および自動フラグスパン注釈を抑制します。エクスポージャーは、対象となる割り当てに対して有効なままです。リクエストごとに個別のコンテキストを指定します。テレメトリを再開するには、ブール値 `false` を指定するか、属性を削除します。実験を再度許可するには、タイムスタンプを削除します。継承されたコンテキスト値の適用方法については、[サーバー SDK の構成][11] を参照します。

## フラグの評価 {#evaluate-flags}

プロバイダーをセットアップし、クライアントを作成した後、アプリケーション全体でフラグを評価できます。フラグの評価はローカルで高速に行われ、SDK はローカルにキャッシュされた構成データを使用するため、評価中にネットワークリクエストは発生しません。

各フラグはキー（一意の文字列）によって識別され、期待される型の値を返す型付きメソッドで評価できます。フラグが存在しない場合、または評価できない場合、SDK は指定されたデフォルト値を返します。

### ブール型フラグ{#boolean-flags}

オン/オフや真/偽の条件を表すフラグには、`BooleanValue` を使用します: 

{{< code-block lang="go" >}}
ctx := context.Background()

enabled, err := client.BooleanValue(ctx, "new-checkout-flow", false, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

if enabled {
    showNewCheckout()
} else {
    showLegacyCheckout()
}
{{< /code-block >}}

### 文字列型フラグ{#string-flags}

複数のバリアントや構成文字列を選択するフラグには、`StringValue` を使用します: 

{{< code-block lang="go" >}}
theme, err := client.StringValue(ctx, "ui-theme", "light", evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

switch theme {
case "dark":
    setDarkTheme()
case "light":
    setLightTheme()
default:
    setLightTheme()
}
{{< /code-block >}}

### 数値型フラグ{#numeric-flags}

数値型フラグには、`IntValue` または `FloatValue` を使用します。これらは、機能が制限値、割合、乗数などの数値パラメーターに依存する場合に適しています: 

{{< code-block lang="go" >}}
maxItems, err := client.IntValue(ctx, "cart-max-items", 20, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

discountRate, err := client.FloatValue(ctx, "discount-rate", 0.0, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}
{{< /code-block >}}

### オブジェクト型フラグ{#object-flags}

構造化データには、`ObjectValue` を使用します。これは、マップやその他の複合型に型アサーションできる値を返します: 

{{< code-block lang="go" >}}
config, err := client.ObjectValue(ctx, "feature-config", map[string]interface{}{
    "maxRetries": 3,
    "timeout":    30,
}, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

// Type assert to access the configuration
if configMap, ok := config.(map[string]interface{}); ok {
    maxRetries := configMap["maxRetries"]
    timeout := configMap["timeout"]
    // Use configuration values
}
{{< /code-block >}}

### フラグ評価の詳細{#flag-evaluation-details}

フラグの値以外の情報も必要な場合は、`*ValueDetails` メソッドを使用します。これらは、評価された値と、その評価を説明するメタデータの両方を返します: 

{{< code-block lang="go" >}}
details, err := client.BooleanValueDetails(ctx, "new-feature", false, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

fmt.Printf("Value: %v\n", details.Value)
fmt.Printf("Variant: %s\n", details.Variant)
fmt.Printf("Reason: %s\n", details.Reason)
fmt.Printf("Error: %v\n", details.Error())
{{< /code-block >}}

フラグの詳細は、評価の動作をデバッグし、なぜユーザーが特定の値を受け取ったのかを理解するのに役立ちます。

## ポーリングと初期化のタイムアウトの設定 {#configure-polling-and-initialization-timeouts}

カスタムエンドポイント、ソースの選択、移行については、[サーバー SDK の構成ソース][12] を参照します。Agent を使用しない配信でのポーリング間隔はデフォルトで 30 秒、リクエストのタイムアウトは 5 秒です。Go では無効な値が指定されるとこれらのデフォルト値が使用され、サポートされる上限はポーリングが 3600 秒、リクエストが 300 秒です。

デフォルトの 10 秒の初期化待機時間を変更するには、`DD_EXPERIMENTAL_FLAGGING_PROVIDER_INITIALIZATION_TIMEOUT_MS` を正のミリ秒数に設定します。`SetProviderWithContextAndWait`に渡された期限が優先されます。

## 評価イベントとプライバシー{#evaluation-events-and-privacy}

Go はデフォルトで、集計された EVP フラグ評価イベントを送信します。これらのイベントのみを無効にするには、`DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false`を設定します。エージェントレスモードでは、評価イベントと実験エクスポージャーの両方が、互換性のあるローカルリレーを優先します。これらは、アプリケーションの`DD_API_KEY`および`DD_SITE`を使用して直接取り込みにフォールバックできます。

ターゲティングキーのハッシュ化、コンテキスト収集、および直接配信の制限については、[サーバーサイド評価イベントとプライバシー][9]を参照してください。イベント配信は、`feature_flag.evaluations` OTLP メトリクスとは別です。

## 独自データストアにエクスポージャーを記録する{#record-exposures-in-your-own-data-store}

`ddopenfeature.NewExposureHook`を使用して、独自のログ、データウェアハウス、または分析パイプラインにエクスポージャーを記録します。各フラグ評価の後、プロバイダーが Datadog 向けに使用するものと同じエクスポージャー判定を渡して、ユーザーのコードを呼び出します。Datadog へのエクスポージャーの送信を停止するには、`DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`を設定します。[独自のデータストアに機能フラグのエクスポージャーを記録する][7]を参照してください。

## 評価テレメトリとエクスポージャーを設定する{#configure-evaluation-telemetry-and-exposures}

両方のオプションはデフォルトで有効になっており、設定したプロバイダーにのみ適用されます。

| プロバイダーオプション| `false` |に設定した場合
| --- | --- |
| `EvaluationTelemetryEnabled` | プロバイダーはフラグ評価イベントを送信せず、`feature_flag.evaluations`メトリクスを記録せず、APM スパンにフラグ評価データを追加しません。|
| `ExposuresEnabled` | プロバイダーを介した評価は、エクスポージャーとして記録されません。プロバイダーは Datadog にエクスポージャーを送信せず、`ddopenfeature.NewExposureHook`で作成されたフックにも報告しません。これらの評価は、他のプロバイダーのエクスポージャー重複排除にはカウントされません。|

2つのオプションは独立しています。どちらもフラグの値や割り当てを変更しません。プロバイダーは作成時にそれらを読み取ります。

`ProviderConfig`でオプションを設定します。それぞれが`*bool`を受け取ります。nil ポインターの場合は、デフォルト値が維持されます: 

```go
evaluationTelemetry := false
exposures := false

provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{
    EvaluationTelemetryEnabled: &evaluationTelemetry,
    ExposuresEnabled:           &exposures,
})
if err != nil {
    log.Fatal(err)
}
```

プロセス全体を制御するには、これらの環境変数を使用します: 

- `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`は Datadog へのエクスポージャーの送信を停止します。`ExposuresEnabled`を`false`に設定する場合とは異なり、エクスポージャーの記録は継続され、`ddopenfeature.NewExposureHook`で作成されたフックは引き続きそれらを受け取ります。
- `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false`フラグ評価イベントのみを停止します。

### 後の評価でエクスポージャーを記録する {#record-the-exposure-at-a-later-evaluation}

一部のアプリケーションでは、対象者がバリアントを体験する前に、そのバリアントを割り当てます。例えば、アプリケーションが送信する通知のバージョンを選択し、対象者は通知を開いたときにそのバージョンを目にします。後の評価でのみエクスポージャーを記録するには、両方のオプションを`false`に設定して、独自の OpenFeature ドメインの下に 2 番目のプロバイダーを登録します。他のすべての評価にはデフォルトのプロバイダーを使用します。

```go
noExposures := false

provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
if err != nil {
    log.Fatal(err)
}
noExposuresProvider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{
    EvaluationTelemetryEnabled: &noExposures,
    ExposuresEnabled:           &noExposures,
})
if err != nil {
    log.Fatal(err)
}

if err := openfeature.SetProviderAndWait(provider); err != nil {
    log.Fatal(err)
}
if err := openfeature.SetNamedProviderAndWait("no-exposures", noExposuresProvider); err != nil {
    log.Fatal(err)
}

client := openfeature.NewClient("my-service")
noExposuresClient := openfeature.NewClient("no-exposures")
evalCtx := openfeature.NewEvaluationContext("user-123", nil)

// When sending the notification: the variant, with no exposure or evaluation telemetry.
planned, err := noExposuresClient.StringValue(ctx, "digest-subject-line", "control", evalCtx)

// When the subject opens the notification: the same variant, and the exposure.
seen, err := client.StringValue(ctx, "digest-subject-line", "control", evalCtx)
```

- 両方のプロバイダーは同じフラグ構成を使用するため、同じフラグ、ターゲティングキー、および属性に対して同じバリアントを返します。
- `no-exposures`クライアントを介した評価では対象者がエクスポージャー済みとしてマークされないため、デフォルトクライアントを介した後の評価で引き続きエクスポージャーが記録されます。
- 実験結果には、記録されたエクスポージャーのみがカウントされます。デフォルトプロバイダーを介した評価なしで対象者がバリアントを体験した場合、その対象者は結果に含まれません。`no-exposures`クライアントは、エクスポージャーを記録する評価よりも前に行われる評価に対してのみ使用します。
- Remote Configuration を使用すると、両方のプロバイダーが同じ構成更新を受け取ります。エージェントレス配信では、各プロバイダーが独自のスケジュールでポーリングを行うため、フラグ変更直後に2つのプロバイダーが一時的に異なる構成を保持する可能性があります。

## テスト{#testing}

実際の`DatadogProvider`を使用して専用の Datadog テスト環境に対してテストを行うか、OpenFeature のインメモリプロバイダーに置き換えてテストコード内で直接フラグ値を制御することができます。このセクションでは、テストを他から隔離し、オフラインで実行できるインメモリ方式について説明します。インメモリプロバイダーは、アップストリームの`go-sdk`モジュールの`github.com/open-feature/go-sdk/openfeature/memprovider`配下に同梱されているため、追加の依存関係は必要ありません。

デフォルトのグローバルプロバイダーではなく、**名前付きクライアント**にインメモリプロバイダーを登録します。デフォルトのプロバイダーはプロセス全体で共有されるため、`t.Parallel()`が壊れ、フラグの状態がテスト間で引き継がれてしまいます。名前付きクライアントを使用すると、プロバイダーのスコープが各テストに限定されます。

{{< code-block lang="go" >}}
package checkout

import (
    "context"
    "testing"

    "github.com/open-feature/go-sdk/openfeature"
    "github.com/open-feature/go-sdk/openfeature/memprovider"
)

func TestNewCheckoutFlow(t *testing.T) {
    cases := []struct {
        name string
        tier string
        want bool
    }{
        {"premium user sees new flow", "premium", true},
        {"free user sees legacy", "free", false},
    }

    for _, tc := range cases {
        t.Run(tc.name, func(t *testing.T) {
            evalByTier := func(flag memprovider.InMemoryFlag, flatCtx openfeature.FlattenedContext) (any, openfeature.ProviderResolutionDetail) {
                if flatCtx["tier"] == "premium" {
                    return flag.Variants["on"], openfeature.ProviderResolutionDetail{Reason: openfeature.TargetingMatchReason, Variant: "on"}
                }
                return flag.Variants[flag.DefaultVariant], openfeature.ProviderResolutionDetail{Reason: openfeature.DefaultReason, Variant: flag.DefaultVariant}
            }

            provider := memprovider.NewInMemoryProvider(map[string]memprovider.InMemoryFlag{
                "new-checkout-flow": {
                    State:            memprovider.Enabled,
                    DefaultVariant:   "off",
                    Variants:         map[string]any{"on": true, "off": false},
                    ContextEvaluator: &evalByTier,
                },
            })

            name := "test-" + t.Name()
            if err := openfeature.SetNamedProviderAndWait(name, provider); err != nil {
                t.Fatal(err)
            }
            t.Cleanup(func() {
                _ = openfeature.SetNamedProviderAndWait(name, openfeature.NoopProvider{})
            })

            client := openfeature.NewClient(name)
            got, err := client.BooleanValue(context.Background(), "new-checkout-flow", false, openfeature.NewEvaluationContext("user-1", map[string]any{"tier": tc.tier}))
            if err != nil {
                t.Fatal(err)
            }
            if got != tc.want {
                t.Errorf("got %v, want %v", got, tc.want)
            }
        })
    }
}
{{< /code-block >}}

`ContextEvaluator`は`*func(...)`、つまり関数へのポインターとして定義されます。上記のように、評価関数をローカル変数で定義し、`&`を使用してそのアドレスを渡します。常に`DefaultVariant`を返すには、`ContextEvaluator`を完全に省略します。

[1]: https://openfeature.dev/
[2]: /ja/agent/remote_config/
[3]: /ja/account_management/api-app-keys/#api-keys
[4]: /ja/feature_flags/guide/server_flag_evaluation_metrics/
[5]: /ja/feature_flags/concepts/flag_graphs/
[6]: /ja/feature_flags/concepts/configuration_sources/#agent-availability
[7]: /ja/feature_flags/guide/record_exposures_in_your_own_data_store/

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[8]: /ja/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[9]: /ja/feature_flags/guide/server_evaluation_events/
[10]: /ja/feature_flags/concepts/opt_out/
[11]: /ja/feature_flags/concepts/opt_out/#configure-server-sdks
[12]: /ja/feature_flags/concepts/configuration_sources/
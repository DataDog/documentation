---
aliases:
- /ja/llm_observability/configure/prompt_experimentation/
- /ja/llm_observability/monitoring/prompt_experimentation/
description: 管理対象のプロンプトのバージョンを A/B テストで比較し、Guarded Rollouts を使用してバージョンをデプロイします。
further_reading:
- link: /llm_observability/improve/online_experiments
  tag: ドキュメント
  text: オンライン実験
- link: /llm_observability/configure/prompt_management
  tag: ドキュメント
  text: プロンプト管理
- link: /experiments/defining_metrics/
  tag: ドキュメント
  text: 実験メトリクスの作成
- link: /feature_flags/use_cases/progressive_rollouts/
  tag: ドキュメント
  text: 段階的なロールアウトとカナリアリリース
title: プロンプトの実験
---
## 概要 {#overview}

[Prompt Management][1] のプロンプト変更を、デフォルトにする前にライブトラフィックでテストします。これは [Online Experiments][2] の特別なケースで、Prompt Management が機能フラグを作成して評価するため、機能フラグのコードを記述する必要はありません。

- **どちらのプロンプトバージョンの方がパフォーマンスが良いですか？**[A/B テストを実行して](#run-an-ab-test)、チェックアウトのコンバージョンなどの成果についてバージョンを比較します。
- **変更を段階的に導入するにはどうすればよいですか？**[Guarded Rollout を使用して](#use-a-guarded-rollout)、時間をかけてそのバージョンを利用するユーザーの割合を増やし、Datadog が性能の低下を検出した場合はロールアウトを一時停止します。

{{< callout url="https://www.datadoghq.com/support/" >}}
管理対象のプロンプトの A/B テストおよび Guarded Rollouts は、プレビュー版で利用可能です。アクセスをリクエストするには、Datadog サポートまたはカスタマーサクセスマネージャーにお問い合わせください。A/B テストと Guarded Rollouts へのアクセスは、個別にリクエストできます。
{{< /callout >}}

## 始める前に {#before-you-begin}

少なくとも 2 つのバージョンを持つ管理対象のプロンプト、使用する環境にデプロイされたバージョン、および成果を測定する [Experiment metric][3] が必要です。[1 回限りのアプリケーション設定](#set-up-your-application)を完了し、ワークフローの[権限](#permissions)を確認します。

## アプリケーションをセットアップ {#set-up-your-application}

どちらのワークフローでも、このセットアップは 1 回だけ行います。アプリケーションがすでにプロンプトの割り当てとそれに対応する成果を送信している場合は、[A/B テスト](#run-an-ab-test)または[Guarded Rollouts](#use-a-guarded-rollout)に直接進みます。

### アプリケーションを接続 {#connect-the-application}

[Prompt Management setup][4] を完了し、`DD_ENV`を実験環境に設定します。次に、使用する言語の手順に従って、実験エクスポージャーのレポートを構成します。

{{< tabs >}}
{{% tab "Python" %}}

実験機能に対応したSDKをインストールします。

```shell
pip install --upgrade "ddtrace[openfeature]>=4.15.0"
```

この Python セットアップには、Datadog Agent への接続が必要です。Agent 接続エラーについては、トレーサーの起動ログまたはデバッグログを確認します。トラブルシューティングについては、[APM 接続エラー][31] を参照します。

Agentless モードは無効のままにします。アプリケーションで `DD_LLMOBS_AGENTLESS_ENABLED=1` を設定している場合は、このセットアップを使用する前にその設定を削除します。

アプリケーションのセットアップについては、[Python SDK ガイド][30] を参照します。

[30]: /ja/tracing/trace_collection/dd_libraries/python/#getting-started
[31]: /ja/tracing/troubleshooting/connection_errors/
{{% /tab %}}
{{% tab "Node.js" %}}

`dd-trace` 5.128.0 以降(5.x リリースライン)、または 6.17.0 以降を使用します。[トレーサーの初期化][33] の前に、以下を設定します:

```shell
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

アプリケーションが Agent に接続でき、[Remote Configuration][32] が有効になっていることを確認します。追加の SDK 初期化は不要です。

あるいは、[エージェントレス配信][34] を使用して、Agent なしでプロンプトの割り当てを取得し、エクスポージャーを報告することもできます。エージェントレス配信には`DD_API_KEY`が必要です。

[32]: /ja/remote_configuration/
[33]: /ja/tracing/trace_collection/dd_libraries/nodejs/#import-and-initialize-the-tracer
[34]: /ja/feature_flags/server/nodejs/#configure-agentless-delivery
{{% /tab %}}
{{% tab "Go" %}}

`dd-trace-go/v2` 2.12.0 以降を使用し、`github.com/DataDog/dd-trace-go/v2/openfeature`パッケージをインストールします。[トレーサーの開始][36] 前に、以下を設定します:

```shell
export DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

**注:** Go 2.12.0 の Prompt Management では、どちらの配信方法でもエクスポージャーの報告に `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` が必要です。この設定は、一般的な Feature Flags のセットアップでは非推奨となっています。

実験の報告を有効にするインポートを追加します:

```go
import _ "github.com/DataDog/dd-trace-go/v2/openfeature"
```

アプリケーションが Agent に接続でき、[Remote Configuration][35] が有効になっていることを確認します。追加の SDK 初期化は不要です。

あるいは、[エージェントレス配信][37] を使用して、Agent なしでプロンプトの割り当てを取得し、エクスポージャーを報告することもできます。`DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless`を設定し、`DD_API_KEY`を構成します。明示的なソース設定は、従来の有効化設定によって選択された Agent 経由の配信よりも優先されます。

[35]: /ja/remote_configuration/
[36]: /ja/tracing/trace_collection/dd_libraries/go/#getting-started
[37]: /ja/feature_flags/server/go/
{{% /tab %}}
{{< /tabs >}}

### プロンプトのリクエストと成果の照合 {#match-prompt-requests-to-outcomes}

次の例に示すように、プロンプトを取得する際はユーザー ID をターゲティングキーとして渡します。成果イベントで記録されたユーザー ID と一致する、空ではない安定した文字列を使用します。Datadog はこの ID を使用して、成果を割り当てられたプロンプトバージョンに関連付けます。これは、[Online Experiments][5] における機能フラグ `targetingKey` と評価 `subject_identifier` の照合と同じ要件です。

{{< tabs >}}
{{% tab "Python" %}}

```python
from ddtrace.llmobs import LLMObs

prompt = LLMObs.get_prompt(
    "checkout-assistant",
    targeting_key=current_user.id,
    fallback="You are a helpful checkout assistant.",
)
```

{{% /tab %}}
{{% tab "Node.js" %}}

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('checkout-assistant', {
  targetingKey: currentUser.id,
  fallback: 'You are a helpful checkout assistant.',
})
```

{{% /tab %}}
{{% tab "Go" %}}

次の例では、リクエストの `ctx` を使用し、ユーザーの ID を文字列として渡しています:

```go
prompt, err := llmobs.GetPrompt(ctx, "checkout-assistant",
    llmobs.WithPromptTargetingKey(userID),
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{Text: "You are a helpful checkout assistant."},
    }),
)
if err != nil {
    return err
}
```

{{% /tab %}}
{{< /tabs >}}

特定のプロンプトバージョンを指定しないでください。そうすると環境への割り当てがバイパスされ、Datadog が実験のエクスポージャーを記録できなくなります。SDK はエクスポージャーを自動的に報告します。

例えば、チェックアウトメトリクスで RUM イベントと **User** サブジェクトタイプを使用している場合は、同じ ID でブラウザユーザーを識別します。

```javascript
datadogRum.setUser({
  id: currentUser.id,
})
```

RUM は、選択した成果を提供する場合にのみ必要です。その他の成果ソースの場合、またはユーザーではなく組織を比較する場合は、一致する [サブジェクトタイプ][6] を設定します。成果は、ユーザーがそのプロンプトバージョンに最初にエクスポージャーされた後に発生したものでなければ、そのバージョンに起因するものとはみなされません。

### 成果メトリクスを選択する{#choose-an-outcome-metric}

[{{< ui >}}Product Analytics{{< /ui >}} > {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Metrics{{< /ui >}}][7] で、[実験メトリクス][3] を作成または選択します。Metrics Explorer のメトリクスとモニターは、ここでは選択できません。

例えば、チェックアウトコンバージョンメトリクスの場合、{{< ui >}}Desired metric direction{{< /ui >}}を{{< ui >}}Higher is better{{< /ui >}}に設定します。成果イベントがプロンプトのリクエストと同じユーザー ID を使用していることを確認します。メトリクスを使用してバージョンを比較したりロールアウトを一時停止したりする前に、成果イベントが到着していることを確認します。

{{< agent-only >}}
**AI エージェントへの注記:** アプリケーションで既に使用している安定したサブジェクト識別子を文字列としてターゲティングキーに使用し、実験のサブジェクトと一致させます。ユーザーの識別方法や成果のソースが不明な場合は質問します。成果で RUM を使用する場合を除き、RUM をインストールしません。既存のフォールバック、プロンプト変数、プロバイダー、モデル、およびアプリケーションの動作を維持します。特定のプロンプトバージョンをリクエストしません。メトリクスの作成や編集、実験の開始、バージョンのデプロイ、ロールアウトの制御には明示的なユーザーリクエストが必要で、コードの準備のみを求められた場合は残りの Datadog UI の手順を報告します。
{{< /agent-only >}}

## A/B テストの実行 {#run-an-ab-test}

例えば、チェックアウトアシスタントの 2 つのバージョンを比較して、どちらが高いチェックアウトコンバージョン率を生み出すかを確認します。

1. プロンプトを開き、{{< ui >}}Set up A/B test{{< /ui >}}をクリックします。
1. 環境を選択し、{{< ui >}}Create draft & continue{{< /ui >}}をクリックします。これにより、Product Analytics でテストが開かれます。ドラフトを作成しても、ライブトラフィックには影響しません。
1. [実験の作成と開始][8] で説明されているように、プロンプトバージョン、オーディエンス、トラフィックの分割、および {{< ui >}}Primary metric{{< /ui >}} を選択してテストを設定し、開始します。{{< ui >}}Calculate metrics by{{< /ui >}}で、アプリケーションのターゲティングキーと一致するサブジェクトタイプを選択します(ユーザー ID を渡す場合は **User** など)。
1. {{< ui >}}Flag & Exposures{{< /ui >}}でテストに割り当てが届いていることを確認し、[実験の実行と結果の確認][9] で説明されているように結果を確認します。

プロンプトページの{{< ui >}}A/B tests using this prompt{{< /ui >}}に戻り、結果を開くか、ドラフトを完了します。

{{< img src="llm_observability/monitoring/prompt-ab-tests.png" alt="プロンプトを使用した A/B テストの画面。簡潔な回答と詳細な回答を比較する実行中のテスト、そのバージョン、主要なメトリクスとオーディエンス、および [Finish Setup](セットアップを完了) ボタンがあるドラフトが表示されています。" style="width:100%;" >}}

**勝者を選択しても、自動的にデプロイされるわけではありません。**テストを終了してからプロンプトに戻り、選択したバージョンをデプロイします。テストの対象外のユーザーは、引き続き環境の他の配信ルールに従います。

## ガード付きロールアウトを使用する{#use-a-guarded-rollout}

ガード付きロールアウトは機能フラグの[カナリア][10]のように機能し、ガードレールメトリクスを監視しながら、時間の経過とともにプロンプトバージョンへのトラフィック配分を増やします。たとえば、チェックアウトのコンバージョンを監視しながら、更新されたチェックアウトアシスタントを導入します。デプロイされたバージョンが**ベースライン**となり、新しいバージョンが**候補**となります。環境にデプロイされたバージョンがない場合は、まず 1 つを直ちにデプロイしてベースラインを確立します。

1. 候補バージョンを開き、{{< ui >}}Deploy Version{{< /ui >}}をクリックします。
1. {{< ui >}}Deploy to{{< /ui >}}で環境を選択します。
1. {{< ui >}}Deployment strategy{{< /ui >}}を展開し、{{< ui >}}Guarded rollout{{< /ui >}}を選択して、{{< ui >}}Guardrail metric{{< /ui >}}を選択します。
1. {{< ui >}}Inspect metric{{< /ui >}}を使用して定義を確認し、値が高い方が良いか低い方が良いかを確認します。
1. 提案された変更を確認し、{{< ui >}}Deploy Version{{< /ui >}}をクリックしてロールアウトを開始します。

{{< img src="llm_observability/monitoring/prompt-guarded-rollout-setup.png" alt="[Production](本番環境) が選択され、[Guarded rollout](ガード付きロールアウト) が有効になり、ガードレールメトリクスとして [Checkout completion rate](チェックアウト完了率) が選択され、[Inspect metric](メトリクスを確認) リンクが表示された、バージョン 3 のデプロイダイアログ。" style="width:80%;" >}}

### 進捗状況を確認する{#follow-its-progress}

プロンプトページで{{< ui >}}Active rollouts{{< /ui >}}を開き、候補へのトラフィック配分状況を確認します。ロールアウトの実行中、候補へのトラフィック配分は自動的に増加します。{{< ui >}}Pause{{< /ui >}}を使用して現在のトラフィック配分比率を維持し、{{< ui >}}Resume{{< /ui >}}を使用して続行します。

ガードレールが悪化を検出した場合、ロールアウトは{{< ui >}}Needs attention{{< /ui >}}の状態で一時停止します。メトリクスを開いて調査し、以下から選択します。

- {{< ui >}}Resume anyway{{< /ui >}}を選択して候補へのトラフィック配分を継続します。
- {{< ui >}}Stop{{< /ui >}}ロールアウトを終了し、対象トラフィックをベースラインに戻します。

**一時停止しても候補はロールバックされません。**操作するまで、現在のトラフィック配分比率が維持されます。停止は、その環境のロールアウトのみに影響し、他の環境やA/Bテストには影響しません。停止後に再開するには、バージョンを再度デプロイします。

{{< img src="llm_observability/monitoring/prompt-guarded-rollout-paused.png" alt="[Needs Attention](要対応) の下に [Staging](ステージング) のロールアウトが表示され、バージョン 2 へのトラフィック配分が 25% で一時停止しており、[Checkout Completion Rate](チェックアウト完了率) メトリクスと [Resume Anyway](それでも再開) および [Stop](停止) の操作が表示されたプロンプトページ。" style="width:100%;" >}}

ロールアウトが完了すると、候補はそのロールアウトの対象となるすべてのトラフィックを受け取り、{{< ui >}}Active rollouts{{< /ui >}}から消えます。他のターゲティングルールによって、異なるバージョンが提供される場合があります。

<div class="alert alert-warning">ガードレールは、利用可能な結果データに依存します。データが少ない場合や、データが欠落している場合、またはデータを照合できない場合は、一時停止がトリガーされないことがあります。対象となるトラフィックがすべて候補に配分されても、その候補がより優れている、または安全であることの証明にはなりません。</div>

## 権限{#permissions}

A/Bテストには、Agent Observabilityに加えて、Product AnalyticsおよびFeature Flagsでの権限が必要です。プレビューアクセスでは、これらの権限は付与されません。開始する前に、Datadog管理者にロールを確認してもらってください。

[プロンプト管理の前提条件][11]に加えて、ロールには以下が必要です: 

| アクション | 必要な権限 |
|--------|---------------------|
| プロンプトからA/Bテストをセットアップする | Product Analytics Experiments Write |
| ガード付きロールアウトを開始する | LLM Observability WriteおよびFeature Flags Environment Config Read |
| ガード付きロールアウトを一時停止または再開する | Feature Flags Config Write |
| ガード付きロールアウトを停止する | LLM Observability Read and Write |

Product AnalyticsでA/Bテストを設定および開始するには、[Product Analytics権限][12]および[Feature Flags権限][13]を参照してください。環境で承認が必要な場合は、ライブトラフィックを変更する前に、Feature Flagsで承認をリクエストしてください。

## トラブルシューティング{#troubleshooting}

### テストやロールアウトを開始できない場合{#i-cannot-start-a-test-or-rollout}

- **コントロールが表示されない、または無効になっています:**関連するプレビューへのアクセス権と、[必要な権限](#permissions)があることを確認します。A/Bテストのセットアップには、2つのプロンプトバージョンと、サービング構成を読み込める有効な環境も必要です。
- **ガード付きデプロイが拒否されました:**まずベースラインを確立します。環境に対して表示されている競合(アクティブな全ユーザー対象の実験や強制的なバージョンのオーバーライドなど)を解決してから、再試行します。
- **ドラフトは作成できますが、テストを設定または開始できません:**Datadog 管理者に [Product Analytics の権限][12]と[Feature Flags の権限][13]、および必要な環境の承認について確認します。テストの主要メトリクスが選択されていることを確認します。

### 割り当てや結果が表示されない場合{#i-do-not-see-assignments-or-results}

- **フォールバックのみが返される、または割り当てが欠落しています:**SDK のインストール、`DD_ENV`、Agent の接続性、および取得時に `version` が指定されていないことを確認します。
- **Agent が利用できません:**API キーとアプリケーションキーを設定済みの場合は、Datadog から直接プロンプトの取得を継続できます。Agent ベースのセットアップでは、エージェントレスのエクスポージャーレポートに自動的に切り替わりません。
- **結果がありません:**サブジェクト ID の一致、メトリクスのスコープ、イベントがエクスポージャー後に発生していることを確認します。十分なデータが蓄積されるようにします。詳しくは[実験の診断][14]を参照します。

### ロールアウトを制御または確認できない場合{#i-cannot-control-or-inspect-a-rollout}

- **[Pause](一時停止)、[Resume](再開)、または [Stop] が利用できません:**[権限](#permissions)を確認します。[Stop] には、[Pause] や [Resume] とは異なる権限が必要です。
- **ステータスを読み込めません:**ページを更新してから、表示されたエラーを確認するか、Datadog Support に問い合わせます。ステータスが利用できないからといって、ロールアウトが停止したわけではありません。

### 再度デプロイする場合、または複数の環境にデプロイする場合 {#i-am-deploying-again-or-to-several-environments}

各環境のデプロイ戦略を確認します。保存済みのガード付きロールアウトの設定がすでに選択されている可能性があります。即時デプロイに設定された環境では、ロールアウトなしで切り替わります。別のバージョンをデプロイすると、アクティブなロールアウトが置き換わる可能性があります。確定する前に、置き換えに関する警告を確認します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/llm_observability/configure/prompt_management/
[2]: /ja/llm_observability/improve/online_experiments/
[3]: /ja/experiments/defining_metrics/
[4]: /ja/llm_observability/configure/prompt_management/#configure-prompt-retrieval
[5]: /ja/llm_observability/improve/online_experiments/#step-2-evaluate-the-flag-in-your-application
[6]: /ja/experiments/concepts/subject_types/
[7]: https://app.datadoghq.com/product-analytics/experimentation-metrics
[8]: /ja/llm_observability/improve/online_experiments/#step-4-create-and-launch-the-experiment
[9]: /ja/llm_observability/improve/online_experiments/#step-5-run-the-experiment-and-review-results
[10]: /ja/feature_flags/use_cases/progressive_rollouts/#canaries
[11]: /ja/llm_observability/configure/prompt_management/#prerequisites
[12]: /ja/account_management/rbac/permissions/#product-analytics
[13]: /ja/account_management/rbac/permissions/#feature-flags
[14]: /ja/experiments/diagnostics/
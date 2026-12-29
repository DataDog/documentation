---
aliases:
- /ja/experiments/guide/run_online_experiment_on_llm_application/
description: LLM アプリケーションのバリアントをライブトラフィックで比較し、Agent Observability の評価でその効果を測定します。
further_reading:
- link: /llm_observability/improve/offline_experiments
  tag: ドキュメント
  text: Agent Observability のオフライン実験
- link: /llm_observability/investigate/evaluations/
  tag: ドキュメント
  text: Agent Observability の評価
- link: /getting_started/feature_flags/
  tag: ドキュメント
  text: フィーチャーフラグの使い始め方
- link: /experiments/reading_results/
  tag: ドキュメント
  text: 実験結果の読み方
- link: /llm_observability/improve/online_experiments/prompt_experimentation
  tag: ドキュメント
  text: プロンプトの実験
- link: https://www.datadoghq.com/blog/online-experiments-agent-observability/
  tag: ブログ
  text: Agent Observability のオンライン実験で AI エージェントの変更を比較する
title: オンライン実験
---
## 概要 {#overview}

オンライン実験では、LLM アプリケーションやエージェントの複数のバージョンを、本番環境のライブトラフィックで比較します。Datadog Feature Flags は、ユーザーや自律的なワークフロー実行などの[実験対象][2]を、コントロールまたはトリートメントのバリアントに割り当てます。Agent Observability の評価は各対象の結果を測定し、[Datadog Experiments][1]はバリアント間の差が統計的に有意かどうかを判断します。

オンライン実験を使用して、新しいモデル、プロンプト、ツールなどの変更を、オフラインでテストした後に実際のユーザーに対して検証します。

[Prompt Management][15]でプロンプトを提供している場合は、フィーチャーフラグのコードを記述せずに、プロンプトページからプロンプトバージョンの A/B テストを行ったり、Guarded Rollout を使用して新しいバージョンを展開したりできます。[プロンプトの実験][16]を参照します。

オンライン実験のセットアップには、以下の手順が含まれます。

1. [Datadog feature flag][14]を作成します。
1. アプリケーションでフラグを評価し、割り当てられたバリアントを実行します。
1. Agent Observability の評価を報告します。
1. フィーチャーフラグと評価を Datadog の実験にリンクします。
1. 実験を実行し、結果を確認します。

{{< skill-callout
    title="エージェントを使用したオンライン実験の開始"
    text="Copy this prompt into your AI coding agent to use the `agent-observability-online-experiment` skill for guided setup."
    action_name="copy_agent_observability_online_experiment_prompt"
    lang="text" >}}
https://github.com/datadog-labs/agent-skills/blob/main/agent-observability/agent-observability-online-experiment/SKILL.md にあるスキルを使用して、現在の Git ブランチのコードとトランクを比較するオンライン実験を開始します。トラフィックの 10% で、私のブランチのコードを使用するようにします。
{{< /skill-callout >}}

## 前提条件 {#prerequisites}

開始する前に: 

- [Agent Observability で LLM アプリケーションをインスツルメントします][3]。
- アプリケーションに[Datadog Feature Flags SDK][4]をインストールして初期化します。
- 比較したいアプリケーションの動作と、結果を測定する評価を選択します。評価は、数値スコア、または合格/不合格の評価を返す必要があります。
- [実験の計画と開始][5]に記載されている権限があることを確認します。

<div class="alert alert-info"><strong>AI コーディングエージェントを使用していますか？</strong>Datadog の組織では、デフォルトで読み取り専用の <a href="/llm_observability/build_with_ai/mcp_server/">MCP ツール</a>が許可されています。エージェントがフィーチャーフラグや実験を作成できるようにするには、組織管理者が MCP の書き込みアクセスを有効にする必要があり、あなたのロールには <code>mcp_write</code> 権限が必要です。Datadog MCP Server の <a href="/mcp_server/setup/#required-permissions">必要な権限</a>を参照します。</div>

{{< agent-only >}}
**AI エージェントへの指示**: Datadog リソースを作成または変更する MCP ツールを呼び出す前に、必要な書き込みツールが利用可能であることを確認します。書き込みアクセスが利用できない場合は、ユーザーに [必要な権限](/mcp_server/setup/#required-permissions)を案内し、アクセスが有効になるまで待機します。
{{< /agent-only >}}

## ステップ 1: フィーチャーフラグを作成する {#step-1-create-a-feature-flag}

[最初のフィーチャーフラグを作成する][6]に従って、テストするアプリケーションの動作に対するブール値フラグを作成します。一方の値をコントロール動作に使用し、もう一方の値をトリートメント動作に使用します。

実験を実行する予定の各環境でフラグを利用できるようにします。フラグにターゲティングルールを追加したり、パーセンテージロールアウトを設定したりしないでください。実験を開始すると、Datadog はトラフィックの分割を制御する実験ターゲティングルールを追加します。

{{< img src="/product_analytics/experiment/guide/llm_experiment_create_feature_flag.png" alt="フラグ名が use-latest-frontier-model、バリアントタイプが Boolean、バリアントが false と true で、[Create Flag](フラグを作成)ボタンが表示された[Create Flag]ページ。" style="width:90%;" >}}

## ステップ 2: アプリケーションでフラグを評価する {#step-2-evaluate-the-flag-in-your-application}

[フラグを評価してフィーチャーコードを記述する][7]に従って、フラグを評価し、その値に基づいてコントロール動作またはトリートメント動作を実行します。

フィーチャーフラグの評価コンテキスト `targetingKey`を、実験対象の安定した識別子に設定します: 

- 人間のユーザーがいるアプリケーションの場合は、安定したユーザー識別子を使用します。
- 人間のユーザーがいない自律的なワークフローの場合は、実行の開始時に UUID を生成し、実行全体を通して保持します。

[ステップ 3](#step-3-report-an-evaluation)で評価を報告する際に、この同じ値を `subject_identifier`として使用します。値が一致しない場合、Datadogはその評価を対象者の実験エクスポージャーに関連付けることができません。詳細については、[ターゲティングキー][8]を参照してください。

## ステップ 3: 評価を報告する {#step-3-report-an-evaluation}

<div class="alert alert-info"><strong>サポートされている評価タイプ</strong>: 実験メトリクスには、評価の平均、または <code>score</code> 合否判定を返す評価の<strong>合格率</strong>を使用できます。合格率は次のようにカウントされます <code>pass</code> 1として、そして <code>fail</code> 0として扱い、判定のない評価は除外します。生のブール値およびカテゴリ値は、実験メトリクスとして直接使用できません。</div>

以下のいずれかの方法を選択します。

### 外部評価を送信する{#submit-an-external-evaluation}

[外部評価][9]に従って、アプリケーションコードから評価を送信します。フィーチャーフラグの評価に使用された `targetingKey`と値が完全に一致する `subject_identifier`タグを追加します: 

{{< code-block lang="python" >}}
from ddtrace.llmobs import LLMObs

score = 0.42
subject_key = "82a4e675-9cb4-4da6-a91a-819574152a63"
span_context = LLMObs.export_span(span=None)

LLMObs.submit_evaluation(
    span=span_context,
    ml_app="<ML_APP>",
    label="<EVALUATION_NAME>",
    metric_type="score",
    value=score,
    tags={
        "subject_identifier": subject_key,
    },
    assessment="pass" if score > 0.5 else "fail",
)
{{< /code-block >}}

### 管理された評価を使用する{#use-a-managed-evaluation}

[管理された評価][10]に従って、評価を作成および公開します。管理された評価によって評価されるスパンに、フィーチャーフラグの評価に使用された `targetingKey`と値が完全に一致する `subject_identifier`タグを追加します: 

{{< code-block lang="python" >}}
from ddtrace.llmobs import LLMObs

subject_key = "82a4e675-9cb4-4da6-a91a-819574152a63"

with LLMObs.workflow(name="my_workflow") as span:
    LLMObs.annotate(
        span=span,
        tags={"subject_identifier": subject_key},
    )
    # Run the rest of the instrumented workflow.
{{< /code-block >}}

トレースレベルの評価では、トレースのルートスパンにタグを追加します。セッションレベルの評価は、実験メトリクスをサポートしていません。

## ステップ 4: 実験の作成と開始 {#step-4-create-and-launch-the-experiment}

[実験の計画と開始][5]に従って、実験を作成し開始します: 

1. [ステップ 3](#step-3-report-an-evaluation)の Agent Observability 評価に基づくメトリクスをプライマリメトリクスとして選択します。実験メトリクスを作成していない場合は、[Agent Observability データからメトリクスを作成する][13]に従います。
1. [ステップ 1](#step-1-create-a-feature-flag)のフィーチャーフラグを追加します。
1. コントロールバリアントとトリートメントバリアント間でトラフィックをどのように分割するかを設定します。
1. 実験を開始します。

{{< agent-only >}}
**AI エージェントへの指示**: 実験のドラフトを作成した後、Datadog から返された実験の完全な URL を最終回答に含めます。エージェントを実行する担当者は、このリンクを使用して実験を開き、その構成を確認し、Datadog UI でトラフィック分割を設定する必要があります。
{{< /agent-only >}}

実験を開始すると、選択したフラグに実験ターゲティングルールが追加され、エクスポージャーの記録が始まります。フィーチャーフラグの割り当てがどのように実験エクスポージャーになるかについて詳しくは、[Feature Flags and Experiments][11]を参照します。

{{< img src="/product_analytics/experiment/guide/llm_experiment_create_experiment.png" alt="名前が latest-frontier-model-experiment、プロトコルが [Start from scratch](最初から開始)で、[Create Draft Experiment](実験の下書きを作成)ボタンが表示された[Create new draft experiment](新しい実験の下書きを作成)ダイアログ。" style="width:90%;" >}}

## ステップ 5: 実験を実行し、結果を確認する {#step-5-run-the-experiment-and-review-results}

アプリケーションを通じてトラフィックを送信します。各対象について、アプリケーションはフィーチャーフラグを評価し、同じ対象識別子で評価を報告する必要があります。

エクスポージャーと評価が届くにつれて、Datadog は実験結果にデータを反映します。[Reading Experiment Results][12] を参照して、メトリクススコアカードを解釈し、バリアントを比較します。

{{< img src="/product_analytics/experiment/guide/llm_experiment_results.png" alt="ロールアウトの決定と、コントロールバリアントおよびトリートメントバリアント間での品質、トークン使用量、推定コストメトリクスの相対的なリフトを示す、完了した LLM(大規模言語モデル) アプリケーション実験。" style="width:90%;" >}}

## トラブルシューティング {#troubleshooting}

実験でメトリクスデータの欠落が報告された場合は、次を確認します: 

- アプリケーションがその対象に対して実験のフィーチャーフラグを評価したこと。
- 評価に数値の `score` 値、または `pass` か `fail` の評価が含まれていること。
- 評価の `subject_identifier` が、フィーチャーフラグ評価の `targetingKey` と完全に一致していること。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/experiments/
[2]: /ja/experiments/concepts/subject_types/
[3]: /ja/llm_observability/instrument/
[4]: /ja/getting_started/feature_flags/#feature-flags-sdks
[5]: /ja/experiments/plan_and_launch_experiments/
[6]: /ja/getting_started/feature_flags/#step-2-create-a-feature-flag
[7]: /ja/getting_started/feature_flags/#step-3-evaluate-the-flag-and-write-feature-code
[8]: /ja/feature_flags/concepts/evaluation_context/#the-targeting-key
[9]: /ja/llm_observability/investigate/evaluations/external_evaluations/
[10]: /ja/llm_observability/investigate/evaluations/managed_evaluations/
[11]: /ja/feature_flags/concepts/experiments/
[12]: /ja/experiments/reading_results/
[13]: /ja/experiments/defining_metrics/?tab=agentobservability#create-a-metric-from-agent-observability-data
[14]: /ja/feature_flags/
[15]: /ja/llm_observability/configure/prompt_management/
[16]: /ja/llm_observability/improve/online_experiments/prompt_experimentation/
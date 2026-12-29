---
aliases:
- /ja/llm_observability/evaluations/end_user_feedback/
- /ja/llm_observability/configure/evaluations/end_user_feedback/
description: エンドユーザーからのフィードバックを Agent Observability に送信し、スパン、トレース、セッション、または外部エンティティに紐付けます。
further_reading:
- link: /llm_observability/instrument/api/#evaluations-api
  tag: ドキュメント
  text: Evaluations API について学ぶ
- link: /llm_observability/investigate/evaluations/external_evaluations
  tag: ドキュメント
  text: 外部評価の送信について学ぶ
- link: /llm_observability/investigate/annotation_queues
  tag: ドキュメント
  text: Annotation Queues について学ぶ
- link: https://www.datadoghq.com/blog/debug-and-evaluate-your-ai-app-from-your-coding-agent/
  tag: ブログ
  text: Datadog Agent Observability を使用して、コーディングエージェントから AI アプリをデバッグ・評価する
title: エンドユーザーフィードバック
---
## 概要 {#overview}

エンドユーザーからのフィードバックは、Agent Observability で LLM アプリケーションのユーザーからの入力を収集します。例としては、高評価や低評価のレーティング、ユーザーがエージェントの変更を受け入れたかどうか、回答に関する自由記述のコメントなどが挙げられます。

フィードバックは評価とは異なります。エンドユーザーが送信したシグナルには、フィードバックを使用します。独自の評価ロジックが生成した結果で、評価の送信者が重要でない場合は、[external evaluations][1] を使用します。チームが実施する構造化されたレビューワークフローには、[Annotation Queues][2] を使用します。

送信されたフィードバックは、Agent Observability のセッション、トレース、またはスパンを表示すると確認できます。

## フィードバックを送信する {#submit-feedback}

`event_kind` を `feedback` に設定して、[Evaluations API][3] でフィードバックを送信します。

フィードバックイベントには、以下が必要です:

- `event_kind: "feedback"`
- `submitter.id` (フィードバックを送信したユーザーまたはエージェントを識別します)
- ターゲットフィールドは、`span_id`、`trace_id`、`session_id`、または `feedback_join_key` のいずれか 1 つだけを指定する必要があります。
- `metric_type`と一致する値フィールド

フィードバックイベントには`join_on`を含めないでください。`eval_scope` が省略された場合、Datadog はターゲットフィールドからそれを推測します。`eval_scope`が指定されている場合、選択したターゲットと一致する必要があります。

### フィードバックの対象 {#target-feedback}

| ターゲット | フィールド | 使用する場合 |
|--------|-------|----------|
| スパン | `span_id` | フィードバックは 1 つのスパンに適用されます。|
| トレース | `trace_id` | フィードバックはトレース全体に適用されます。|
| セッション | `session_id` | フィードバックはセッション全体に適用されます。|
| 外部エンティティ | `feedback_join_key` | フィードバックは、インシデント ID、レポート ID、タスク ID、リリースチェック ID など、顧客が定義したエンティティに適用されます。 |

### フィードバック結合キーを使用する {#use-a-feedback-join-key}

フィードバックが単一のスパン、トレース、またはセッションに関連付けられていない場合は、`feedback_join_key` を使用します。まず、SDK の [Enriching spans][4] ワークフローまたは [Spans API][5] を使用して、外部エンティティに関連する `feedback_join_key` タグでスパンをエンリッチします。次に、同じ`feedback_join_key`を使用してフィードバックを送信します。

## 例 {#examples}

### スパンに対する低評価フィードバックを送信する {#submit-thumbs-down-feedback-for-a-span}

{{< code-block lang="json" >}}
{
  "data": {
    "type": "evaluation_metric",
    "attributes": {
      "metrics": [
        {
          "event_kind": "feedback",
          "span_id": "20245611112024561111",
          "ml_app": "weather-bot",
          "timestamp_ms": 1765990800016,
          "metric_type": "categorical",
          "label": "thumbs",
          "categorical_value": "down",
          "assessment": "fail",
          "submitter": {
            "id": "user-123",
            "type": "user"
          }
        }
      ]
    }
  }
}
{{< /code-block >}}

### フィードバック結合キーを使用して自由記述のフィードバックを送信する {#submit-free-text-feedback-with-a-feedback-join-key}

{{< code-block lang="json" >}}
{
  "data": {
    "type": "evaluation_metric",
    "attributes": {
      "metrics": [
        {
          "event_kind": "feedback",
          "feedback_join_key": "incident-123",
          "ml_app": "incident-agent",
          "timestamp_ms": 1765990800016,
          "metric_type": "text",
          "label": "user_comment",
          "text_value": "The investigation missed the customer impact.",
          "assessment": "fail",
          "submitter": {
            "id": "user-123",
            "type": "user"
          }
        }
      ]
    }
  }
}
{{< /code-block >}}

## フィードバックを分析する {#analyze-feedback}

フィードバックは LLM Observability データソース内のイベントタイプであり、別のデータソースではありません。フィードバック用のダッシュボードウィジェットを作成するには、評価の場合と同様にウィジェットを作成し、データソースとして **LLM Observability** を選択して、`@event_kind:feedback` でフィードバックイベントをフィルタリングします。

Dashboards API または Terraform を使用してウィジェットを構築するには、イベントクエリ `data_source` を `llm_observability` に設定し、次のような検索クエリを使用します。

```
@event_type:eval-metric @event_kind:feedback @ml_app:<ML_APP_NAME>
```

フィードバックによってスパンやトレースを検索およびフィルタリングするには、Trace Explorer を使用します。[Feedback queries][6] を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/llm_observability/investigate/evaluations/external_evaluations
[2]: /ja/llm_observability/investigate/annotation_queues
[3]: /ja/llm_observability/instrument/api/#evaluations-api
[4]: /ja/llm_observability/instrument/sdk/?tab=python#enriching-spans
[5]: /ja/llm_observability/instrument/api/?tab=model#spans-api
[6]: /ja/llm_observability/investigate/querying/#feedback-queries
---
description: AI Gateway のリクエスト、トークン、支出、エラー、レイテンシを確認し、Agent Observability でリクエストを調査します。
further_reading:
- link: /ai_gateway/
  tag: ドキュメント
  text: AI Gateway
title: AI Gateway のアクティビティの監視
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
AI Gateway はプレビュー版です。
{{< /callout >}}

<!-- vale Datadog.words_case_insensitive = NO -->

[{{< ui >}}Overview{{< /ui >}}][3] ページには、選択した期間について次の 2 つのタブがあります: 

- {{< ui >}}Cost{{< /ui >}}: 料金設定の適用範囲、予算上限への到達、LLM 呼び出しを含む合計コストと、コスト、トークン、LLM 呼び出し別の使用状況。日別、またはユーザー、チーム、アプリケーション別の使用状況を表示します。
- {{< ui >}}Operations{{< /ui >}}: 失敗した呼び出し、失敗が発生したプロバイダーアカウントまたはモデル、エラーカテゴリ、経時的およびモデル別のレイテンシ、プロバイダーのプロンプトキャッシュメトリクス。{{< ui >}}Cache hit rate{{< /ui >}} は、キャッシュ読み取り入力トークンを合計入力トークンで割った値です。{{< ui >}}Cache reuse{{< /ui >}} は、キャッシュ書き込みあたりのキャッシュ読み取り回数です。

[Overview](概要) では、LLM 呼び出しをカウントします。各リトライまたはフォールバックの試行は、1回の呼び出しとしてカウントされます。

<!-- vale Datadog.words_case_insensitive = YES -->

チャートでは、リクエストとコストをモデルまたはプロバイダー別に分類します。

リクエストを調査するには: 

1.  が含まれる期間を選択します。
2.  モデルまたはプロバイダー別の内訳を使用して、影響を受けているトラフィックを見つけます。
3.  バーまたはエラーをクリックして {{< ui >}}View traces{{< /ui >}} を選択するか、ランキング内の行をクリックします。その選択内容に対してフィルターがすでに設定された状態で、{{< ui >}}Traces{{< /ui >}} ページが開きます。
4.  リクエストが失敗した場合は、ルーティングルールやプロバイダーを変更する前に、そのエラータイプとトレース、およびプロバイダーのエラー率を確認します。

利用可能なメトリクスとタグについては、[AI Gateway メトリクス][16] を参照します。

##  リクエストの帰属先の特定と関連付け {#attribute-and-correlate-requests}

AI Gateway のトラフィックの帰属先を送信元アプリケーションとして特定し、コストおよびポリシー分析用のディメンションを追加し、リクエストを既存のエージェントトレースに関連付けます。アプリケーションタグ、呼び出し元の識別情報、チーム選択、セッション、および親トレースは、それぞれ異なる目的で使用されます。

###  始める前に {#before-you-begin}

-  [AI Gateway のセットアップ][correlation-1] を完了し、呼び出し元がリクエストを送信できることを確認します。
-  [データキャプチャ][correlation-2] を確認します。プロンプトやレスポンスの内容が記録されていない場合でも、アトリビューションや運用メトリクスは有用です。
-  AI Gateway スパンを既存のエージェントスパンの下にネストする場合は、[Agent Observability][correlation-3] を使用して呼び出し元をインスツルメントし、そのコンテキストを伝播させます。

###  アトリビューションヘッダーの選択 {#choose-attribution-headers}

|  ヘッダー |  目的 |
|---|---|
| `x-dd-tag-ml_app` |  Agent Observability でアプリケーション名を設定します。|
| `x-dd-tag-<KEY>` |  フィルタリングやポリシー範囲の照合のために、`project` や `workflow` などのカスタムディメンションを追加します。|
| `x-ai-gateway-team` |  チーム単位の集計とポリシーのために、認証された呼び出し元が所属するチームを選択します。|
| `x-session-id` |  関連するリクエストをセッションに関連付けます。|
|  分散トレースヘッダー |  利用可能な場合は Agent Observability の親コンテキストを含め、呼び出し元のトレースコンテキストを継続します。|

認証された Datadog の認証情報によって、呼び出し元の識別情報が決まります。タグを設定しても、ユーザーになりすましたり、モデルへのアクセス権を付与したりすることはありません。チームの選択によっても、モデルへのアクセス権が付与されることはありません。

タグやセッションには、機密性のない安定した値を使用してください。これらのヘッダーには、プロンプト、メールアドレス、認証情報、およびその他の機密データを含めないでください。

###  リクエストのアプリケーションへの帰属 {#attribute-requests-to-an-application}

同じアプリケーションからのリクエストに `x-dd-tag-ml_app` を設定します。明示的なアプリケーション名や伝播されたアプリケーションコンテキストがない場合、AI Gateway のトレースは `datadog-ai-gateway` の下に表示されます。

以下のリクエストでは、カスタム `project` タグも追加されます。Datadog トークンをシークレットマネージャーから `DD_AI_GATEWAY_TOKEN` に読み込みます: 

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -H "x-dd-tag-ml_app: support-assistant" \
  -H "x-dd-tag-project: gateway-verification" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "Reply with one word: ready."
  }'
```

お使いの [Datadog サイト][correlation-4] に対応する AI Gateway のホスト名と、呼び出し元が使用できるモデルまたはルーティングルールを使用します。

リクエストされた宛先を表すために `x-dd-tag-model` や `x-dd-tag-provider` を使用しないでください。AI Gateway はこれらのディメンションを予約し、実際にリクエストを処理したモデルとプロバイダーを記録します。

カスタムキーは小文字で始める必要があり、その後に小文字、数字、アンダースコア、ピリオド、スラッシュ、またはハイフン (`^[a-z][a-z0-9_./-]*$`) を続ける必要があります。ヘッダーキーについては、HTTP ヘッダー名で許可されていないため、スラッシュの使用は避けてください。タグキーの長さ制限は個別に定義されていませんが、HTTP ヘッダーサイズの制限は引き続き適用されます。予約済みの `_dd.*` 名前空間にあるキーは無視されます。

###  チームの選択 {#select-a-team}

呼び出し元が所属するチームのスラッグを含む、以下のヘッダーを追加します: 

```text
x-ai-gateway-team: <TEAM_SLUG>
```

この選択は、該当するチームの予算とレート制限、およびデータキャプチャに影響します。個人および組織全体のポリシーが引き続き適用される場合があります。

このヘッダーがない場合、リクエストは呼び出し元が直接所属するすべてのチームの予算およびレート制限と一致する可能性があります。その全コストは、一致する各チームの予算に対してカウントされます。チームデータキャプチャのオーバーライドには、ヘッダーによる明示的な選択が必要です。スラッグが無効であるか、呼び出し元がメンバーでない場合は、[チーム選択エラー][correlation-5] を確認します。

###  トレースコンテキストの伝播 {#propagate-trace-context}

呼び出し元の Datadog インスツルメンテーションを設定し、アクティブなコンテキストを送信先の AI Gateway リクエストに挿入します。呼び出し元が AI Gateway を呼び出す際は、エージェントスパンやワークフロースパンなど、アクティブな Agent Observability スパンを持っている必要があります。セットアップの手順については、[分散トレース][correlation-8] を参照します。プロパゲーターが生成するすべてのヘッダーを、プロキシおよび HTTP クライアントを通じて保持します。

AI Gateway は、Datadog のトレース伝播および W3C Trace Context を受け入れます。AI Gateway スパンを Agent Observability スパンの下にネストするには、伝播されるコンテキストに Agent Observability のトレース ID と親スパン ID の両方が含まれている必要があります。アプリケーション名や APM トレース ID だけでは、Agent Observability の親は確立されません。そのコンテキストがない場合、各 AI Gateway リクエストは独自のトレースを開始します。実行時のリクエストをグループ化するには、それらをセッションに関連付けます。

Smart Routing ルールやフォールバック付きのルールなど、複数のモデルを呼び出す可能性のあるリクエストは、ワークフロースパンを持つ 1 つのトレースを生成します。ルーティングの決定、ルーティングされたモデルの呼び出し、およびフォールバックの試行はすべて、そのスパンの子として表示されます。

統合にすでに Agent Observability のトレースと親スパンがあるものの、分散トレース伝播を使用していない場合は、両方の ID をリクエストヘッダーとして送信します: 

```text
x-dd-tag-llmobs_trace_id: <EXISTING_LLMOBS_TRACE_ID>
x-dd-tag-llmobs_parent_id: <EXISTING_LLMOBS_PARENT_SPAN_ID>
```

同じ Datadog 組織内の既存のスパンの ID を使用します。各 HTTP 呼び出しに対して無関係な ID を生成しないでください。AI Gateway は、不完全または不正な形式のペアを無視します。分散トレースで伝播された有効な Agent Observability の親コンテキストも存在する場合、そのコンテキストがこれら 2 つのタグよりも優先されます。

明示的な `x-dd-tag-ml_app` は、伝播されたコンテキストに含まれるアプリケーション名を上書きします。呼び出し元と AI Gateway のスパンを一緒に表示する場合は、一貫したアプリケーション名を使用します。

### セッションを関連付ける{#associate-a-session}

会話またはエージェント実行内のリクエストに対して、同じ`x-session-id`値を送信します。独立したセッションには、個別の値を使用します: 

```text
x-session-id: gateway-verification-session
```

1つの`x-session-id`値を送信します。制御文字を含まない有効な UTF-8 を使用し、256 バイト以内に収めます。無効な値を指定すると、セッションの関連付けができない場合があります。

セッションは、Agent Observability で関連するアクティビティをグループ化します。ルーティングルールでは、会話を 1 つの宛先に維持するためにも使用されます。[セッション](/ai_gateway/routing/#sessions)を参照してください。セッションは、トレース親を確立したりアクセス権を付与したりするものではありません。

### 既知のリクエストを追跡する{#follow-a-known-request}

概要を使用して、リクエスト数、トークン使用量、コスト、エラー、およびレイテンシを確認します。特定のリクエストを見つけるには: 

1. アプリケーション名と検証用に予約されたカスタムタグ値を指定して、無害なリクエストを送信します。
2. [[Agent Observability traces][correlation-traces]](Agent Observability のトレース) を開きます。
3. リクエストが含まれる時間範囲を選択します。
4. アプリケーションとカスタムタグでフィルタリングします。
5. 呼び出し元と、実際にリクエストを処理した宛先を確認します。
6. 親コンテキストを指定した場合は、トレースを開いて、AI Gateway のアクティビティが意図した親の下に表示されることを確認します。
7. セッションを指定した場合は、そのセッションの関連付けを確認します。
8. 記録されたコンテンツが有効なデータキャプチャ設定と一致していることを確認します。メタデータのみのリクエストでも、プロンプトや応答のテキストは含まれず、運用情報は含まれている必要があります。

ルーティングルールは、再試行やフォールバックを通じて、複数のプロバイダーへの試行を生成する可能性があります。要求されたエイリアスと実際のプロバイダーおよびモデルを比較する際は、応答を提供した試行を調べます。集計の定義については、[AI Gateway メトリクス][correlation-7]を参照します。

### アトリビューションのトラブルシューティング {#troubleshoot-attribution}

| 症状 | 確認 |
|---|---|
| リクエストがデフォルトのアプリケーションに表示される | アプリケーションヘッダーが AI Gateway に届いていることと、正しい時間範囲を表示していることを確認します。|
| 呼び出し元が想定したユーザーと異なる | アプリケーションが実際に送信している Datadog 認証情報を確認します。呼び出し元のタグは認証を変更しません。|
| チームへの利用量の計上が想定と異なる | 選択したチーム、直接のメンバーシップ、および条件に一致するすべての予算とレート制限を確認します。|
| AI Gateway のアクティビティが別のトレースに表示される | アクティブな Agent Observability の親が存在し、トレース ID、親スパン ID、完全な分散コンテキストが AI Gateway に届いていることを確認します。|
| タグがない | キーと値を確認し、予約済みのディメンションを避け、クライアントがヘッダーを送信していることを確認します。|
| プロンプトまたは応答のテキストがない | 欠落しているコンテンツをアトリビューションの問題として扱う前に、有効なキャプチャポリシーを確認します。|

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: https://app.datadoghq.com/llm/gateway
[16]: /ja/llm_observability/investigate/metrics/#gateway-metrics

[correlation-1]: /ai_gateway/getting_started/
[correlation-2]: /ai_gateway/security/#configure-data-capture
[correlation-3]: /llm_observability/instrument/
[correlation-4]: /getting_started/site/
[correlation-5]: /ai_gateway/troubleshooting/#error-codes
[correlation-traces]: https://app.datadoghq.com/llm/traces
[correlation-7]: /llm_observability/investigate/metrics/#gateway-metrics
[correlation-8]: /llm_observability/instrument/sdk/#distributed-tracing
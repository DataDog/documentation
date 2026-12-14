---
title: AWS Step Functions のサーバーレスモニタリングのトラブルシューティング
---
## トレースが表示されません {#i-cannot-see-any-traces}

#### Step Function がすべてのログを送信するように構成されていることを確認します {#verify-that-your-step-function-is-configured-to-send-all-logs}
- トレースが有効になっていることを確認します。Datadog の [[Generate APM Traces][9]](APM トレースを生成) 設定を確認するか、AWS コンソールの Step Function で `DD_TRACE_ENABLED` タグが `true` に設定されていることを確認します。
- Step Function の `DD_TRACE_ENABLED` タグが `false` に設定されている場合、そのタグが Datadog の設定よりも優先され、Step Function はトレースされません。
- AWS コンソールで、Step Function のログ記録タブを開きます。{{< ui >}}Log level{{< /ui >}} が `ALL` に設定され、{{< ui >}}Include execution data{{< /ui >}} が選択されていることを確認します。
- CloudWatch ロググループ (ログ記録タブにもあります) に、同じリージョンの Datadog Lambda Forwarder へのサブスクリプションフィルターがあることを確認します。

#### ログが Datadog に正常に転送されていることを確認します {#verify-that-logs-are-forwarded-successfully-to-datadog}
- Datadog Lambda Forwarder にエラーメッセージがないか確認します。API キーと Datadog サイトが正しく設定されていることを確認します。
- 環境変数 `DD_LOG_LEVEL` を `debug` に設定し、Datadog Lambda Forwarder で `DEBUG` ログを有効にします。

#### Live Search でログが検索できることを確認します {#verify-that-logs-are-searchable-on-live-search}
Datadog で、[{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Log Stream{{< /ui >}}][2] に移動します。`source:stepfunction` を検索します。ステートマシンを数回トリガーする必要がある場合があります。Datadog Lambda Forwarder を古いバージョンからアップグレードする必要がある場合は、アップグレード後に Forwarder の `DD_FETCH_STEP_FUNCTIONS_TAGS` タグが `true` に設定されていることを確認します。アップグレードされた Forwarder に `DD_FETCH_STEP_FUNCTIONS_TAGS` タグがない場合、Forwarder が正しくアップグレードされていない可能性があります。

タグを使用してトレースを有効にし、Forwarder とステートマシンのタグを正しく設定すると、ログに `DD_TRACE_ENABLED:true` タグが付与されます。Datadog の [[Generate APM Traces][9]] 設定でのみトレースを有効にした場合、ログにはこのタグが含まれません。その場合は、代わりに Datadog の設定を確認します。

#### Step Function が最新バージョンを使用していることを確認します {#verify-that-your-step-function-is-using-the-latest-version}
- AWS は Step Function API の更新をリリースしたり、Step Function 定義の新しいバージョンを導入したりする場合があります。古いバージョンを使用すると、予期しないログ形式や動作が発生する可能性があります。
- ログの転送方法に不一致が生じないよう、最新バージョンの Datadog Lambda Forwarder を使用することも推奨されます。

#### カスタムログパイプライン使用時の注意 {#caution-when-using-custom-log-pipelines}
- カスタムログパイプラインはログ処理に柔軟性をもたらしますが、ログ形式を変更しすぎると、ログが解析または認識されないなど、後続の処理で問題が発生する可能性があります。
- JSON 形式を変更するような Step Function のログ構造の大幅な変更は避けます。

## Lambda トレースが Step Function トレースとマージされない {#lambda-traces-are-not-merging-with-step-function-traces}
- Datadog で Lambda トレースと Step Function トレースの両方を確認します。
- [trace merging][6] ガイドに従い、正しいレイヤーまたはトレーサーのバージョンを使用していることを確認します。また、ステートマシンの定義で Lambda ステップがインスツルメントされていることを確認します。
- Step Function を 1 回実行し、Lambda ステップの `TaskScheduled` イベントログのペイロードに [Step Function context object][4] のデータが含まれていることを確認します。
- Lambda に `DD_TRACE_EXTRACTOR` 環境変数が設定されている場合、そのトレースはマージできません。

## `aws.stepfunctions` ルートスパンは確認できるが、ステップスパンは確認できない {#i-can-see-the-awsstepfunctions-root-span-but-i-cannot-see-any-step-spans}
ステートマシンのログ記録で {{< ui >}}Include execution data{{< /ui >}} オプションを有効にします。このオプションを有効にすると、実行入力、ステート間で渡されるデータ、および実行出力がログに記録されます。Datadog バックエンドは、これらのログを使用してステップスパンを構築します。

## トレースが断続的に欠落する {#traces-are-missing-intermittently}
トレースを検索する際は、右上隅の [{{< ui >}}Live Search{{< /ui >}}] オプションを選択します。Live Search にトレースが表示されたら、[保持フィルター](https://docs.datadoghq.com/ja/tracing/trace_pipeline/trace_retention/#retention-filters)に @trace_type:stepfunctions を追加し、希望する保持率を設定します。デバッグのために、Datadog では保持率を 100% に設定することを推奨しています。デバッグ完了後、フィルターは無効にできます。

## トレース内の一部のステップスパンが欠落 {#some-step-spans-are-missing-in-the-traces}
- Lambda、DynamoDB、StepFunction、およびその他のほとんどの AWS サービスのアクションがサポートされています。
- `Wait`、`Choice`、`Success`、`Fail`、`Pass`、`Inline MapState`、および `Parallel` はサポートされていますが、[`Distributed MapState`][8] はサポートが限定的です。

## 過去のログの検索 {#search-historic-logs}
過去のログの検索を有効にするには、転送されたログに一時的なインデックスを追加します。Datadog で、Logs の [{{< ui >}}Indexes{{< /ui >}}][3] タブを開きます。右上の [{{< ui >}}New Index{{< /ui >}}] ボタンをクリックします。

名前を選択し、インデックスフィルターを `Source:stepfunction` に設定し、その他はすべてデフォルト値のままにして保存します。

{{< img src="serverless/step_functions/log_index.png" alt="New Log index" style="width:80%;" >}}

組織に制限の低い包括的なインデックスが既に存在する場合は、新しいインデックスを一番上に配置してください。

**注記**: ログのインデックス作成はトレースを取得するための必須要件ではなく、追加費用が発生する可能性があります。特定の問題をトラブルシューティングする場合は、一時的にログをインデックスに送信してデバッグを行い、その後インデックスを削除することをお勧めします。詳細については、[Indexes][5]を参照してください。

## 実行内のログが欠落している{#missing-logs-within-an-execution}
[除外フィルター][7]を使用して、特定の`execution_arn`を持つログの一定割合を除外できます。除外フィルターを使用しても、トレーシングには影響しません。

次の例では、フィルターは`@execution_arn`の90%のログを除外します。

{{< img src="serverless/step_functions/exclusion_filter.png" alt="Step Functionsという名前の除外フィルター。「Define exclusion query」ボックスには「source:stepfunction」が含まれています。「Set exclusion percentage」で、フィルターは@execution_arnに該当するログの90%を除外するように設定されています。" style="width:80%;" >}}

## Datadog Lambda Forwarder のカスタムデプロイ方法 {#customized-way-to-deploy-datadog-lambda-forwarder}
独自の方法で Datadog Lambda Forwarder をデプロイしている場合は、Step Functions のトレースを有効にする際のデバッグに役立つヒントを以下に示します。
- フォワーダーで、環境変数 `DD_FETCH_STEP_FUNCTIONS_TAGS` を `true` に設定します。
- Datadog バックエンドで Step Functions のトレース生成を有効にするには、Datadog-Forwarder レイヤーのバージョンが 31 より大きい必要があります。このバージョンでは、必要な `DD_TRACE_ENABLED` タグを含むステートマシンのタグを取得できます。
- v3.121.0 以降では、Forwarder レベルで `DD_STEP_FUNCTIONS_TRACE_ENABLED` タグを設定して、その Forwarder を使用するすべての Step Functions のトレースを有効にすることもできます。
- フォワーダーの IAM (ID およびアクセス管理) ロールには `tags:getResources` 権限が必要です。
- ステートマシンの CloudWatch ロググループに、Datadog フォワーダーへのサブスクリプションフィルターを設定します。
- ログが Datadog バックエンドに到達しているか確認するには、{{< ui >}}Log Explorer{{< /ui >}} ページを開き、{{< ui >}}Live{{< /ui >}} の検索期間で `source:stepfunction` を検索します (Datadog のログ取り込みに入るすべてのログが表示されます)。ログが表示されない場合は、API キーが間違っている、または無効であるといったエラーログが Datadog Forwarder にないか確認します。環境変数 `DD_LOG_LEVEL` を `DEBUG` に設定すると、Forwarder の問題のデバッグに役立ちます。Step Functions のログが表示され、タグを使ったトレースを有効にしている場合は、ログに `dd_trace_enable:true` タグが付いていることを確認します (すべてのタグは正規化されます)。Datadog の [Generate APM Traces][9] 設定でのみトレースを有効にした場合、ログにはこのタグが含まれません。ログに関連付けられた Step Function のトレースは、数分以内に表示されます。


[1]: /ja/logs
[2]: /ja/logs/livetail
[3]: /ja/logs/pipelines/indexes
[4]: https://docs.aws.amazon.com/step-functions/latest/dg/input-output-contextobject.html
[5]: /ja/logs/log_configuration/indexes/
[6]: /ja/serverless/step_functions/merge-step-functions-lambda/?tab=serverlessframework#merge-step-functions-traces-with-downstream-lambda-traces
[7]: /ja/logs/log_configuration/indexes/#exclusion-filters
[8]: /ja/serverless/step_functions/distributed-maps
[9]: https://app.datadoghq.com/logs/apm-traces#step_functions
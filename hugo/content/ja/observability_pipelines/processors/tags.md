---
aliases:
- /ja/observability_pipelines/processors/tag_control/logs/
description: Datadog Agent からのログについて、Tags プロセッサを使用して Datadog タグ配列内の特定のタグを除外または含める方法を学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Tags プロセッサ
---
{{< product-availability >}}

## 概要 {#overview}

Datadog Agent からのログについては、このプロセッサを使用して Datadog タグの配列 (`ddtags`) 内の特定のタグを除外または含めることができます。除外または含められないタグは削除され、送信ログのボリュームが削減される場合があります。

このプロセッサはタグをキーのみで照合します。タグキーを除外または含める場合、そのキーを持つすべてのタグは、値に関係なく削除または保持されます。例えば、`env` タグキーを除外すると、`ddtags` 配列から `env:prod`、`env:staging`、`env` が削除されます。

タグキーの照合は完全一致であり、大文字と小文字を区別します。例えば、タグキー `env` は `Env:prod` と一致しません。タグに複数のコロンが含まれている場合、最初のコロンより前の部分がタグキーになります。例えば、`a:b:c` のタグキーは `a` です。

**注**: このプロセッサは、`ddtags` 配列に既に存在するタグのみを保持または削除します。ログに新しいタグや属性を追加することはありません。ログに新しい属性を追加するには、[Edit Fields][2] プロセッサを使用します。

## セットアップ {#setup}

プロセッサをセットアップするには: 

1. {{< ui >}}filter query{{< /ui >}}を定義します。詳細については、[Logs Search Syntax][1] を参照してください。
   - フィルターに一致するログのみが処理されます。
   - フィルタークエリに一致するかどうかに関係なく、すべてのログがパイプラインの次のステップに送信されます。
1. (オプション) `["env:prod", "service:web", "team"]` のような Datadog タグ配列のサンプルを {{< ui >}}Input Datadog Tags array{{< /ui >}} フィールドに貼り付けます。プロセッサは配列からタグキー (この例では `env`、`service`、`team`) を抽出し、次のステップで選択できるように一覧表示します。配列内のタグ値は使用されず、配列は特定の `key:value` ペアでタグをフィルタリングしません。
1. {{< ui >}}Configure tags{{< /ui >}} セクションで、{{< ui >}}Exclude tags{{< /ui >}} するか {{< ui >}}Include tags{{< /ui >}} するかを選択します。次に、リストから設定するタグキーを選択するか、タグキーを手動で追加します。**注**: 選択できるタグキーは最大 100 個です。

## トラブルシューティング {#troubleshooting}

### タグがフィルタリングされず、Worker がエラーを記録する {#tags-are-not-filtered-and-the-worker-logs-an-error}

プロセッサは、 の値が `["env:prod", "team"]` のような文字列の配列である場合にのみ、`ddtags` をフィルタリングします。`ddtags` が他のデータ型である場合、または文字列以外の要素を含む配列である場合、プロセッサは `ddtags` の値全体を変更せずにそのままにします。ログは引き続きパイプラインの次のステップに送信されます。Worker は次のエラーをログに記録します: 

```
Failed to apply datadog tags processing, leaving value as is.
```

エラーには理由 `Value at source must be an array of strings.` が含まれ、`error_code:did_not_apply_datadog_tags_processing` タグ付きの `component_errors_total` メトリクスがインクリメントされます。

この問題を解決するには、[Edit Fields][2] や [Custom Processor][3] など、パイプラインの前のプロセッサが `ddtags` フィールドを変更していないか確認してください。

### 一部のログがエラーなしで変更されずに通過する {#some-logs-pass-through-unchanged-without-an-error}

ログに `ddtags` フィールドがない場合、プロセッサはエラーをログに記録せずにそのログをスキップします。Datadog Agent からのものではないログには、通常 `ddtags` フィールドが含まれていません。プロセッサのフィルタークエリに一致しないログも、変更されずに次のステップに送信されます。

### ログからすべてのタグが削除される {#all-tags-are-removed-from-a-log}

{{< ui >}}Include tags{{< /ui >}} を選択し、ログに選択したタグキーが含まれていない場合、プロセッサはログのすべてのタグを削除します。ログの `ddtags` フィールドは空の配列 (`[]`) になります。ログは引き続きパイプラインの次のステップに送信されます。選択したタグキーが、大文字と小文字を含め、ログ内のタグキーと完全に一致していることを確認してください。

### タグキーを手動で追加できない {#you-cant-add-a-tag-key-manually}

{{< ui >}}Configure tags{{< /ui >}} セクションでタグキーを追加できない場合、そのキーには無効な文字が含まれています。タグキーには、ASCII 英字、数字、アンダースコア (`_`)、ハイフン (`-`)、ピリオド (`.`)、およびスラッシュ (`/`) のみを使用できます。タグキーを空にしたり、コロンやスペースを含めたりすることはできません。例えば、`env:prod` の代わりに `env` と入力します。

[1]: /ja/observability_pipelines/search_syntax/logs/
[2]: /ja/observability_pipelines/processors/edit_fields/
[3]: /ja/observability_pipelines/processors/custom_processor/
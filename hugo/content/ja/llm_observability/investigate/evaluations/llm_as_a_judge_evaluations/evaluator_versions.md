---
description: カスタム評価器へのすべての変更を番号付きバージョンとして追跡し、バージョンを比較し、以前のバージョンを復元し、評価結果をバージョンでフィルタリングします。
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: ドキュメント
  text: カスタム LLM-as-a-Judge 評価器
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/prompt_templating
  tag: ドキュメント
  text: プロンプトテンプレート
title: 評価器のバージョン
---
Datadog は、カスタム評価器に保存したすべての変更の番号付きバージョンを保持します。各評価結果にはそれを生成したバージョンが記録されるため、以下のことが可能です。

- 評価器の2つのバージョン間で何が変更されたかを確認する
- 自分のデータに対する 2 つのバージョンのパフォーマンスを比較する
- 変更によって結果が悪化した場合に、以前のバージョンを復元する
- 評価結果を単一のバージョンにフィルタリングする

バージョンはカスタム評価器に適用されます。[マネージド評価器][1]にはバージョンがありません。

## バージョンの作成方法 {#how-versions-are-created}

評価器を保存すると、バージョンが作成されます。データ上で一度に実行されるのは、公開済みの1つのバージョンのみです。

- {{< ui >}}Save and Publish{{< /ui >}}: 変更を新しいバージョンとして保存し、公開します。新しいバージョンが実行を開始し、以前に公開されたバージョンは停止します。
- {{< ui >}}Save as Draft{{< /ui >}}: 変更を公開せずに新しいバージョンとして保存します。公開されたバージョンは実行を継続し、ドラフトは結果を生成しません。評価器にはドラフトを最大1つ作成できます。ドラフトを再度保存すると、別のバージョンを作成するのではなく、既存のドラフトが更新されます。
- {{< ui >}}Publish{{< /ui >}}: ドラフトを表示すると、{{< ui >}}Save and Publish{{< /ui >}} ボタンの表示が {{< ui >}}Publish{{< /ui >}} になります。これを選択すると、そのドラフトが公開バージョンになります。
- {{< ui >}}Enable{{< /ui >}}および {{< ui >}}Disable{{< /ui >}}: 評価器のオプションメニューで、{{< ui >}}Enable{{< /ui >}} と {{< ui >}}Disable{{< /ui >}} を使用すると、バージョンを作成せずに評価器を起動または停止できます。

エディターには、表示しているバージョンが{{< ui >}}Published{{< /ui >}}か{{< ui >}}Draft{{< /ui >}}かが表示されます。

## バージョン履歴を表示{#view-version-history}

1. Datadogで、Agent Observabilityの[Evaluatorsページ][2]に移動し、カスタム評価器を開きます。
1. 評価器のオプションメニューで、{{< ui >}}Version History{{< /ui >}}を選択します。

パネルには、評価器のすべてのバージョンが新しい順に表示され、保存された日付と変更内容が示されます。バージョンを選択して、その構成を表示します。

バージョンをエディターに読み込むには、{{< ui >}}Open in Editor{{< /ui >}}を選択します。古いバージョンは読み取り専用で開かれます。古いバージョンを編集するには、まず復元します。

## 2つのバージョンを比較する{#compare-two-versions}

1. {{< ui >}}Version History{{< /ui >}}で、{{< ui >}}Compare{{< /ui >}}を選択します。
1. 比較したい2つのバージョンを選択します。

比較画面には、プロンプト、モデル、評価範囲の変更など、2つの構成間の違いが表示されます。また、各バージョンの評価件数、合格率、コスト、トークン使用量などのパフォーマンスも表示されます。左右に表示されるバージョンを切り替えるには、{{< ui >}}Swap versions{{< /ui >}}を選択します。

## バージョンを復元する{#restore-a-version}

1. {{< ui >}}Version History{{< /ui >}}で、戻したいバージョンを見つけます。
1. {{< ui >}}Restore this version{{< /ui >}}を選択します。

Datadogは、復元された構成を新しいバージョンとして公開します。以前のバージョンが変更されることはないため、履歴には保存したすべてのバージョンが引き続き表示されます。

評価器にドラフトがある場合、Datadog は確認を求めます。バージョンを復元すると、ドラフトが置き換えられます。

## バージョンで結果をフィルタリング{#filter-results-by-version}

評価器の{{< ui >}}Results{{< /ui >}}タブと{{< ui >}}Health{{< /ui >}}タブで、{{< ui >}}Version{{< /ui >}}セレクターを使用して1つのバージョンの結果を表示します。デフォルトでは、タブには{{< ui >}}All versions{{< /ui >}}が表示されます。公開されたバージョンには{{< ui >}}(published){{< /ui >}}というラベルが付けられます。

このセレクターは、評価器に少なくとも2つの公開済みバージョンがある場合に表示されます。ドラフトは結果を生成しないため、リストには表示されません。チャートには各バージョンの最初の結果が表示される時点がマークされるため、変更がいつ有効になったかを確認できます。

Agent Observability の他の場所で特定のバージョンの結果をクエリまたは視覚化するには、構文 `@evaluation.<evaluation_name>.eval_version` を使用します。

例:

```
@evaluation.helpfulness-check.eval_version:3
```

評価器にバージョンが設定される前に生成された結果には、バージョンは含まれません。

## 詳細はこちら{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/llm_observability/investigate/evaluations/managed_evaluations
[2]: https://app.datadoghq.com/llm/evaluations
---
description: Sample プロセッサを使用して、ログまたはトレースの代表的なサブセットを保持し、定義したレートで残りを破棄する方法を学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Sample プロセッサ
---
{{< product-availability >}}

## 概要 {#overview}

このプロセッサは、定義したレートでログの代表的なサブセットをサンプリングし、残りのイベントを破棄します。例えば、このプロセッサを使用して、ノイズの多い重要度の低いサービスからイベントの 20% をサンプリングできます。

サンプリングはフィルタクエリに一致するイベントにのみ適用され、他のイベントには影響しません。このプロセッサでイベントが破棄された場合、そのイベントは後続のプロセッサには送信されません。

## セットアップ {#setup}

Sample プロセッサをセットアップするには: 
1. {{< ui >}}filter query{{< /ui >}} を定義します。詳細については [Logs Search Syntax][1] を参照してください。
    - 指定したフィルタクエリに一致するイベントのみが、指定した保持率でサンプリングされます。
    - サンプリングされたイベントとフィルタクエリに一致しないイベントは、パイプラインの次のステップに送信されます。
1. 希望するサンプリングレートを {{< ui >}}Retain{{< /ui >}} フィールドに入力します。例えば、`2` と入力すると、フィルタクエリに一致するすべてのイベントのうち、2% のイベントが保持されます。
1. オプションで {{< ui >}}Group By{{< /ui >}} フィールドを指定すると、そのフィールドの一意の値ごとに個別のサンプリンググループを作成できます。例えば、`status:error` と `status:info` は 2 つの一意のフィールド値です。同じフィールド値を持つイベントの各グループは、個別にサンプリングされます。パーティション分割に使用するフィールドを追加する場合は、{{< ui >}}Add Field{{< /ui >}} をクリックします。[グループ化の例](#group-by-example) を参照してください。

### グループ化の例 {#group-by-example}

Sample プロセッサに対して以下の設定がある場合: 
- フィルタクエリ: `env:staging`
- 保持: 一致するイベントの `40%`
- グループ化: `status` および `service`

{{< img src="observability_pipelines/processors/group-by-example-service.png" alt="サンプル値を使用した Sample プロセッサ" style="width:40%;" >}}

その場合、`env:staging` からの `status` と `service` の一意の組み合わせごとに、イベントの 40% が保持されます。例: 

- `status:info` と `service:networks` を持つイベントの 40% が保持されます。
- `status:info` と `service:core-web` を持つイベントの 40% が保持されます。
- `status:error` と `service:networks` を持つイベントの 40% が保持されます。
- `status:error` と `service:core-web` を持つイベントの 40% が保持されます。

[1]: /ja/observability_pipelines/search_syntax/logs/
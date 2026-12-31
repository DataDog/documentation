---
aliases:
- /ja/tracing/services/inferred_entity_remapping_rules/
- /ja/tracing/services/renaming_rules/
further_reading:
- link: https://www.datadoghq.com/blog/service-remapping/
  tag: ブログ
  text: サービスリマッピングを使用してサービスデータを包括的に接続する
title: サービスリマッピングルール
---
## 概要 {#overview}

トレーサー構成を変更したりコードを再デプロイしたりすることなく、Datadog 全体でサービスの表示方法を更新します。サービスリマッピングルールを使用すると、Datadog UI からインフラストラクチャータグに基づいてサービスの名前変更、マージ、分割、または新しいサービスの作成を行うことができます。推論されたサービス、データストア、キューなど、他のエンティティタイプのリマッピングルールを作成することもできます。

<div class="alert alert-info">各組織に最大 100 個のリマッピングルールを含めることができます。</div>

**注**: ID のみが異なるリソースを統合するなど、APM リソース名を書き換える方法については、[リソース名の変更ルール][17] を参照してください。

## 前提条件 {#prerequisites}

リマッピングルールを作成、編集、削除するには、**APM サービスリマッピング書き込み**権限 (`apm_service_renaming_write`) が必要です。Datadog のロールベースのアクセス制御の詳細については、[権限][1]を参照してください。

### トレーサーバージョンの要件 {#tracer-version-requirements}

サービスリマッピングルールは、サポートされているトレーサーバージョンでインスツルメントされたサービスに対してのみ作成できます。サービスが古いトレーサーバージョンから報告されている場合は、そのサービスのリマッピングルールを作成する前に SDK をアップグレードしてください。

**注**: これは、インスツルメントされたサービスにのみ適用されます。推論されたサービス、データストア、またはキューをリマップするためのトレーサーバージョンの要件はありません。

| 言語   | サポートされる最小トレーサーバージョン |
|------------|----------------------------------|
| C++        | すべてのバージョンをサポート           |
| Dotnet     | [3.4.0][3]                       |
| Go         | [1.55.0][6]                      |
| Java       | [1.20.0][2]                      |
| JavaScript | [3.37.0][16]-3.x または [4.16.0][4]  |
| PHP        | [0.94.1][7]                      |
| Python     | [1.19.0][5]                      |
| Ruby       | [1.15.0][8]                      |

## サービスリマッピングルールを作成する {#create-a-service-remapping-rule}

### ステップ 1: リマッピングアクションとターゲットエンティティを選択する {#step-1-select-remapping-action-and-entities-to-target}

1. Datadog で、[{{< ui >}}APM{{< /ui >}}] > [{{< ui >}}Catalog{{< /ui >}}] (カタログ) > [{{< ui >}}Manage{{< /ui >}}] (管理) > [[{{< ui >}}Service Remapping{{< /ui >}}] (サービスリマッピング)][13] の順に移動します。[{{< ui >}}Add Service Rule{{< /ui >}}] (サービスのルールを追加) をクリックして、インスツルメントされたサービスをリマップします。推論されたサービス、データストア、またはキューをリマップするには、[{{< ui >}}Inferred Entity Rules{{< /ui >}}] (推論されたエンティティのルール) タブを選択して [{{< ui >}}Add Inferred Entity Rule{{< /ui >}}] (推論されたエンティティのルールを追加) をクリックします。

   または、[{{< ui >}}APM{{< /ui >}}] > [[{{< ui >}}Catalog{{< /ui >}}]][14] に移動し、サービスをクリックしてサービスサイドパネルを開きます。そこから、[{{< ui >}}Service Page{{< /ui >}}] (サービス詳細画面) > [{{< ui >}}Service Remapping{{< /ui >}}] (サービスリマッピング) をクリックします。
   {{< img src="tracing/services/renaming_rules/service-side-panel.png" alt="[Service Remapping] オプションを含む [Service Page] ドロップダウンメニューが表示されている、サービスのサイドパネル" style="width:100%;" >}}
1. 新しいリマッピングルールに対して実行するリマッピングアクションを選択します。
   - 単一のエンティティの分割または名前変更や、複数のエンティティのマージまたは名前変更を行うには、[{{< ui >}}Remap services{{< /ui >}}] (サービスのリマップ) を選択します。
   - インフラストラクチャータグに基づいてサービスを識別するには、[{{< ui >}}Correlate telemetry{{< /ui >}}] (テレメトリの相関付け) を選択します。
1. 検索バーを使用して、再マッピングするエンティティのクエリを作成します。
   - 1 つ以上のエンティティを選択できますが、すべて同じタイプ (サービス、推論されたサービス、データストア、またはキュー) である必要があります。表示名のメタデータではなく、`service` タグまたは `peer.service` タグに基づいてサービスを選択します。
   - ワイルドカード (*) を使用して、複数のエンティティを一度に選択することもできます。
   - サービスクエリでは、すべてのタグと次の属性がサポートされています: `@language`、`@http.endpoint`、`@http.method`、`@peer.*`。
   - サービスをインフラストラクチャータグと相関付ける場合は、_1 つ_のサービスのみを選択できます。テレメトリを相関付けるインフラストラクチャータグを選択します。選択したサービスと同じインフラストラクチャータグを持つすべてのテレメトリが、単一の統合されたサービス名にリマップされます。

### ステップ 2: 新しいエンティティ名を指定する{#step-2-specify-new-entity-name}

テキストボックスに、選択したエンティティの一意の名前を入力します。または、`{{tagName}}` 構文でタグ値を使用して、エンティティのタグに基づいてリマップします。入力すると、新しいサービス名のプレビューが表示されます。
   1. タグ値が特定のパターンに従っている場合は、正規表現を適用して、名前に必要な部分のみを抽出します。
**注**: プレビューは網羅的ではありません。複数の値を持つタグに基づいてサービスをリマップする場合は、スパン数が最も多い値のみがプレビューに表示されます。

### ステップ 3: ルールに名前を付けて確認する{#step-3-name-your-rule-and-review}

1. オプションとして、後で識別できるようにリマッピングルールにわかりやすい名前を付けます。
1. リマッピングルールを確認して保存します。ルールを保存した後、_有効になるまでに約 1 分かかる場合があります_。

## Bits Chat によるサービス再マッピング{#service-remapping-with-bits-chat}
Bits Chat のサービス再マッピングスキルを使用して、サービスの名前を変更します。スキルを有効にするには、**Bits AI** > **Bits Chat** > [**Settings**](設定) に移動します。[**Skills**](スキル) に移動し、`service-remapping` をオンにします。次に、Bits Chat にプロンプトを入力して、再マッピングルールを作成、削除、または更新します。

## リマッピングルールの動作{#remapping-rules-behavior}

リマッピングルールは、サービスのリマッピングでは `service` タグ、推論されたサービス、データストア、キューのリマッピングでは `peer.service` タグを上書きすることで機能します。サービスは取り込み時にリマップされます。リマッピングルールが作成されても、サービス名を指定する既存の構成は変更されません。サービスリマッピングルールは、他のすべてのサービス名の構成よりも優先されます。

リマッピングルールは、APM、ログ、メトリクス、USM、DSM、DJM、DBM、プロファイリング、NPM、Live Processes、Live Containers、Kubernetes、およびイベント全体に適用されます。

- **履歴データ:**リマッピングルールによる変更は、ルールがアクティブな間に取り込まれたテレメトリにのみ影響します。過去のデータは遡及的に更新されません。ルールを削除または変更すると、新しいデータへの適用は停止されますが、以前に取り込まれたデータの名前は元に戻りません。
- **ルールの順序:** サービスリマッピングルールは順番に適用されます。ルールリストの先頭にあるルールが最初に適用されます。サービスは、最初にキャプチャされたルールによってのみリマップされます (同じサービスに複数のルールは適用されません)。
- **正規表現:** 正規表現を使用して新しいサービス名を定義できますが、キャプチャグループ内で貪欲な量指定子を使用することはできません。
- **ログサービスリマッパー:** サービスリマッピングルールは、ログパイプラインの前に適用されます。ログサービスリマッパーとリマッピングルールの両方がサービスに適用される場合、リマッピングルールが優先されます。
- **ダッシュボードとモニター:** 古いサービス名を参照する既存のクエリは、自動的に更新されません。手動で確認して更新してください。
**インテグレーションオーバーライドとカスタムオーバーライド:** インテグレーションオーバーライドまたはカスタムオーバーライドがリマッピングルールのスコープ内にある場合、それらもリマップされます。最適な APM エクスペリエンスを得るには、[インテグレーションオーバーライドを削除][15]してください。
- **サービス命名階層:** サービス名は、優先度の高い順に以下の階層によって決定されます。
  1. サービスリマッピングルール
  2. コード内で定義されたサービス (`tracer.Start(WithService(xx))`)
  3. システムプロパティで定義されたサービス (`-Ddd.service={}`)
  4. 環境変数で定義されたサービス (`DD_SERVICE`)
  5. 構成ファイルで定義されたサービス (`application_monitoring.yaml`)

[1]: /ja/account_management/rbac/permissions
[2]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.20.0
[3]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v3.4.0
[4]: https://github.com/DataDog/dd-trace-js/releases/tag/v4.16.0
[5]: https://github.com/DataDog/dd-trace-py/releases/tag/v1.19.0
[6]: https://github.com/DataDog/dd-trace-go/releases/tag/v1.55.0
[7]: https://github.com/DataDog/dd-trace-php/releases/tag/0.94.1
[8]: https://github.com/DataDog/dd-trace-rb/releases/tag/v1.15.0
[9]: /ja/tracing/services/
[10]: /ja/internal_developer_portal/catalog/
[11]: /ja/logs/explorer/
[12]: /ja/metrics/explorer/
[13]: https://app.datadoghq.com/software/settings/service-rename
[14]: https://app.datadoghq.com/software
[15]: /ja/tracing/services/service_override_removal
[16]: https://github.com/DataDog/dd-trace-js/releases/tag/v3.37.0
[17]: /ja/tracing/services/resource_renaming_rules/

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
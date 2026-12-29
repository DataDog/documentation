---
aliases:
- /ja/developers/integrations/check_references/
description: Datadog インテグレーションを準備する際に含める必要があるさまざまなアセットについて学びます。
further_reading:
- link: https://github.com/DataDog/documentation/blob/master/CONTRIBUTING.md
  tag: ソースコード
  text: ドキュメントサイトの貢献ガイドライン
- link: /extend/integrations/
  tag: ドキュメント
  text: Agent ベースまたは API ベースのインテグレーションの作成
- link: /extend/integrations/api_integration/
  tag: ドキュメント
  text: API ベースのインテグレーションでの OAuth の使用
title: インテグレーションアセットリファレンス
---
## 概要 {#overview}

このページでは、[**[Integrations](インテグレーション)** ページ][12]または[**[Marketplace](マーケットプレイス)** ページ][9]に掲載するオファリングを作成するために、内容を記入する必要があるファイルについて説明します。

<div class="alert alert-info">一部のファイルは、Integration Developer Platform を使用して作成され<em>なかった</em>レガシーインテグレーションにのみ適用されます。</div>

## 設定ファイル {#configuration-file}

新しいインテグレーションを準備する際は、必要なオプションと妥当なデフォルト値を含む設定例を含める必要があります。この場合`<CHECK_NAME>/datadog_checks/<CHECK_NAME>/data/conf.yaml.example`にある設定例ファイルには、`init_config`と`instances`という2つのトップレベル要素があります。

`init_config` 配下の設定はインテグレーション全体に適用され、すべてのインスタンスで使用されますが、`instances` 内の設定は個々のインスタンスに固有です。

どちらのセクションでも、設定ブロックは次の形式をとります。

```yaml
## @<COMMAND> [- <ARGS>]
## <DESCRIPTION LINE 1>
## <DESCRIPTION LINE 2>
#
<KEY>: <VALUE>
```

設定ブロックは、いくつかのガイドラインに従います。

- 説明を空にすることはできません。
- プレースホルダーには常に `<THIS_IS_A_PLACEHOLDER>` という形式を使用します。詳細については、[ドキュメントサイトの貢献ガイドライン][1]を参照してください。
- すべての必須パラメーターは、デフォルトでコメントアウト**されていません**。
- すべてのオプションパラメーターは、デフォルトでコメントアウトされています。
- プレースホルダーにインテグレーションのデフォルト値（インテグレーションのステータスエンドポイントなど）がある場合は、汎用プレースホルダーの代わりにその値を使用できます。

### `@param`仕様 {#param-specification}

`@param`コマンドを使用して、設定ブロックについて記述し、設定のドキュメントを提供できます。

`@param`は、以下のいずれかの形式を使用して実装されます。

```text
@param <name> - <type> - required
@param <name> - <type> - optional
@param <name> - <type> - optional - default: <defval>
```

**引数**:

- `name`: パラメーターの名前（例: `search_string`）（必須）。
- `type`: パラメーター値のデータ型（必須）。
          指定可能な値は次のとおりです。_boolean_、_string_、_integer_、_double_、_float_、_dictionary_、_list\*_、および_object\*_。
- `defval`: パラメーターのデフォルト値。空にすることも可能です（任意）。

`list`および`object`変数は複数行にまたがり、特別なルールが適用されます。

- `list` では、個々の要素は `@param` 仕様で文書化されません。
- `object` では、要素を `@param` 仕様で個別に文書化するか、オブジェクト自体の仕様に続く共通のトップレベルの説明を記述するかを選択できます。

### オプションパラメーター {#optional-parameters}

オプションパラメーターは、デフォルトでコメントアウトされている必要があります。パラメーターがまたがるすべての行の先頭に、`@param` 仕様と同じインデントで `#` を追加します。

### ブロックコメント {#block-comments}

以下のルールに従って、設定ファイルのどこにでもブロックコメントを追加できます。

- コメントは`##`で始まります。
- コメントは、他の変数と同様にインデントする必要があります（ハイフンはカウントされません）。

YAML構文の詳細については、[YAMLに関するWikipediaの記事][2]を参照してください。[オンラインYAMLパーサー][3]も試すことができます。

## マニフェストファイル {#manifest-file}

[**Integrations** ページ][4]または[**Marketplace** ページ][11]にあるすべてのオファリングには、動作パラメーター、Datadog インテグレーションエコシステム全体における位置付け、および追加のメタデータを定義する `manifest.json` ファイルが含まれています。

{{% integration-assets-reference %}}

### 分類タグ {#classifier-tags}

`classifier_tags`パラメーターを使用して、複数のカテゴリーを設定し、インテグレーションが送信またはクエリするデータの種類を定義できます。

`manifest.json`ファイルの分類タグの完全なリストは、以下で確認できます。

{{< integration_categories >}}

## サービスチェックファイル {#service-check-file}

`service_check.json`ファイルは、インテグレーションによって行われるサービスチェックについて説明しています。

`service_checks.json`ファイルに必要な属性の完全なリストは、以下で確認できます。

| 属性       | 説明                                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `agent_version` | サポートされる Agent の最小バージョン。                                                                                          |
| `integration`   | このサービスチェックを発行するインテグレーションの名前。`manifest.json`の非正規化された`tile.title`である必要があります。  |
| `check`         | サービスチェックの名前。一意である必要があります。                                                                             |
| `statuses`      | チェックのさまざまなステータスのリスト。`ok`、`warning`、`critical`から選択します。`unknown`も選択可能です。  |
| `groups`        | サービスチェックと共に送信される[タグ][8]。                                                                                    |
| `name`          | サービスチェックの表示名。表示名は、すべてのインテグレーション間で一意であり、それ自体で内容がわかるものである必要があります。      |
| `description`   | サービスチェックの説明。                                                                                          |


## メトリクスのメタデータファイル {#metrics-metadata-file}

`metadata.csv`ファイルは、インテグレーションによって収集可能なすべてのメトリクスについて記述しています。

`metadata.csv`ファイルの必須属性および任意属性の完全なリストは、以下で確認できます。

| 列名     | 必須または任意 | 説明                                                                                                                                                                                                                                                                                                                             |
| --------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `metric_name`   | 必須          | メトリクスの名前。                                                                                                                                                                                                                                                                                                                    |
| `metric_type`   | 必須          | Datadog がデータをどのように処理および保存するかを決定するメトリクスのタイプ。サポートされているタイプの完全なリストについては、[Datadog アプリ内のタイプ][6]を参照してください。                                                                                                                                                                                                                                                                                                               |
| `interval`      | 任意           | メトリクスの収集間隔（秒単位）。                                                                                                                                                                                                                                                                                           |
| `unit_name`     | 任意           | メトリクスの単位。サポートされている単位の完全なリストについては、[メトリクスの単位][7]を参照してください。                                                                                                                                                                                                                                                                             |
| `per_unit_name` | 任意           | `request per second`のような単位の細分化がある場合。                                                                                                                                                                                                                                                                              |
| `description`   | 任意           | メトリクスの説明。                                                                                                                                                                                                                                                                                                             |
| `orientation`   | 必須          | `myapp.turnover`のように、メトリクスが増加すると想定される場合は`1`に設定します。メトリクスの変動が関係ない場合は`0`に設定します。`myapp.latency` のようにメトリクスが減少すると想定される場合は、`-1` に設定します。                                                                                                                                                        |
| `integration`   | 必須          | メトリクスを出力するインテグレーションの名前。`manifest.json`ファイルの`tile.title`の正規化バージョンである必要があります。文字、アンダースコア、ダッシュ、数字以外の文字は、アンダースコアに変換されます。例: `Openstack Controller` -> `openstack_controller`、`ASP.NET` -> `asp_net`、および `CRI-o` -> `cri-o`。|
| `short_name`    | 必須          | 人が読んでわかる、メトリクス名の短縮形。インテグレーション名を繰り返さないようにします。たとえば、`postgresql.index_blocks_hit` は `idx blks hit` に短縮します。                                                                                                                                                                                                                                                                                                    |
| `curated_metric`| 任意           | 指定されたタイプについて、インテグレーションのどのメトリクスが注目に値するかを示します(`cpu` と `memory` の両方が使用できます)。これらは UI(ユーザーインターフェース) で、インテグレーションの他のメトリクスより上に表示されます。|
| `sample_tags` | 任意           | メトリクスに関連付けられたタグの例を、カンマで区切り(スペースなし)、引用符で囲んだリスト。例: `"host,region,deployment"`。|

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/documentation/blob/master/CONTRIBUTING.md#code-substitution
[2]: https://en.wikipedia.org/wiki/YAML
[3]: http://yaml-online-parser.appspot.com/
[4]: https://docs.datadoghq.com/ja/integrations/
[5]: https://www.uuidgenerator.net
[6]: https://docs.datadoghq.com/ja/metrics/types/?tab=distribution#submission-types-and-datadog-in-app-types
[7]: https://docs.datadoghq.com/ja/metrics/units/#unit-list
[8]: https://docs.datadoghq.com/ja/getting_started/tagging/
[9]: https://app.datadoghq.com/marketplace/
[10]: https://docs.datadoghq.com/ja/extend/datadog_apps/
[11]: https://docs.datadoghq.com/ja/extend/integrations/marketplace_offering
[12]: https://app.datadoghq.com/integrations
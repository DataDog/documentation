---
aliases:
- /ja/continuous_integration/explorer/facets/
description: CI Visibility Explorer でパイプライン実行を検索するために使用できるデフォルトのファセットについて学習します。
further_reading:
- link: continuous_integration/search/
  tag: ドキュメント
  text: パイプラインの検索方法
- link: continuous_integration/explorer/
  tag: ドキュメント
  text: CI Visibility Explorer の概要
title: パイプライン実行ファセット
---
## 概要 {#overview}

ファセットは、パイプラインのユーザー定義タグおよび属性です。これらは、[定性的](#qualitative-facets)および[定量的](#quantitative-measures)なデータ分析の両方に役立ちます。ファセットを使用すると、[CI Pipeline monitors][1] 内や、[ダッシュボード][2] および [ノートブック][3] に表示される検索クエリでパイプラインを操作できます。

[ファセットの作成](#creating-facets)は、[パイプライン実行の検索][5] には**必須ではありません**。オートコンプリート機能では既存のファセットを使用しますが、受信したパイプライン実行に一致する入力も使用できます。

## 一般的なファセット {#common-facets}

[[**Software Delivery**] (ソフトウェアデリバリー) > [**CI Visibility**] > [**Executions**] (実行)][7] に移動して、パイプライン実行リストの左側にあるファセットのリストにアクセスします。

{{< img src="/continuous_integration/facets-pipelines.png" text="Facets list on the Pipeline Executions page of the CI Visibility Explorer" style="width:100%" >}}

[CI Visibility Explorer][4] には、以下のすぐに使えるファセットが含まれています。

| ファセット | 説明 |
|---|---|
| CI プロバイダー | CI プロバイダーの名前(GitHub、GitLab など)。|
| パイプライン名 | CI パイプラインの名前。|
| ノード名 | パイプライン、ステージ、またはジョブを実行した CI ノードの名前。|
| ノードラベル | パイプライン、ステージ、またはジョブを実行した CI ノードに関連付けられたラベル。|
| パイプライン URL | パイプライン実行のプロバイダー URL。|
| パイプライン ID | パイプラインの ID。|
| パイプライン番号 | CI プロバイダーによって提供される CI パイプラインの実行番号。これは、パイプラインを部分的に再試行する際に増加します。|
| ジョブ URL | ジョブ実行のプロバイダー URL。|
| ステージ名 | CI ステージの名前。|
| ジョブ名 | CI ジョブの名前。|
| Kubernetes 名前空間 | Kubernetes Pod が実行されている名前空間。|
| Kubernetes Pod 名 | Kubernetes Pod の名前。|
| イメージタグ | Kubernetes Container のイメージタグ。|
| コンテナ名 | Kubernetes Container の名前タグ。|
| イメージ名 | Kubernetes Container のイメージ名タグ。|
| コンテナ ID | Kubernetes Container の ID。 |
| Kubernetes Container 名 | Kubernetes Container の名前。|
| Kubernetes Deployment | Pod が属する Kubernetes Deployment。|
| Kubernetes StatefulSet | Pod が属する Kubernetes StatefulSet。|
| リポジトリ URL | Git リポジトリの URL。|
| リポジトリ ID | Git リポジトリを一意に識別する ID。|
| コミット SHA | Git コミット SHA。|
| ブランチ | Git ブランチ。|
| タグ | Git タグ。|
| 作成者メールアドレス | Git 作成者メールアドレス。|
| コミッターメールアドレス | Git コミッターメールアドレス。|
| コミッターの日付 | Git コミッターの日付。|
| 作成者の日付 | Git 作成者の日付。|
| 環境 | CI パイプラインが実行されている環境。|
| リソース | CI パイプラインが使用するリソース。|
| 操作名 | CI パイプライン内で実行される操作。|
| エラータイプ | CI 実行中に発生したエラーのタイプ。|
| タイプ | CI 実行またはエンティティのタイプ。|
| 完全なトレース | CI パイプライン実行の完全なトレース。|
| 所要時間 | 実行にかかった時間(単位: s)。|
| バージョン | 使用されている CI パイプラインまたはツールのバージョン。|
| デフォルトブランチか | Git リポジトリのデフォルトブランチで実行されたかどうか。|

CI Visibility Explorer のファセットを使用して、以下のことができます。

- [パイプライン実行を検索、フィルタリングする][5]
- パイプラインを分析する
- パイプラインの完了後にトラブルシューティングを開始する


### 定性的ファセット {#qualitative-facets}

次のような場合に定性的ファセットを使用します。

値について- **相対的なインサイトを得ます**。
- **一意の値を数えます**。
- パイプライン実行を特定の値で頻繁に**フィルタリングします**。たとえば、環境タグのファセットを作成して、トラブルシューティングの対象を開発、ステージング、または本番環境に絞り込みます。<br>

**注:** タグでのフィルタリングにファセットは必須ではありませんが、調査中によく使用するタグのファセットを定義しておくと、解決までの時間を短縮するのに役立ちます。

### 定量的なメジャー{#quantitative-measures}

次のような場合に定量的なメジャーを使用します。

複数のパイプライン実行の値を- **集計します**。
パイプライン実行を- **範囲でフィルタリングします**。
パイプライン実行をその値で- **並べ替えます**。

#### タイプ{#types}

メジャーの値には、同等の機能を持つ long 型整数または double 型のいずれかを使用できます。

#### 単位{#units}

メジャーは、クエリ時と表示時に桁の異なる値を扱うため、単位(**時間**は s、**サイズ**はバイト)をサポートしています。単位はフィールドではなく、メジャー自体のプロパティです。

たとえば、ns 単位の `duration` メジャーを考えます。`service:A` からのパイプライン実行に `duration:10000000` があると仮定すると、それは `10 milliseconds` を意味します。`service:B` からのパイプライン実行に `duration:5000000` があると仮定すると、それは `5 milliseconds` を意味します。両方のサービスのパイプライン実行タグを一度に一貫してクエリするには、`duration:>2ms` を使用します。検索クエリの詳細については、[Search Syntax][6] を参照してください。

## ファセットパネル{#facet-panel}

検索バーは、データをフィルタリングおよびグループ化するための最も包括的なインタラクションを提供します。ただし、多くの場合、ファセットパネルはデータ内をナビゲートするための簡単な方法です。ファセットを開くと、現在のクエリの範囲におけるそのコンテンツの概要が表示されます。

検索バーと URL は、ファセットパネルでの選択内容を自動的に反映します。

- **ファセット(定性的)**には、一意の値の上位リストと、それぞれの値に一致するパイプライン実行数が表示されます。
- **メジャー(定量的)**には、最小値と最大値を示すスライダーが付いています。スライダーを使用するか、数値を入力して、検索クエリの範囲に異なる上下限を設定します。


### ファセットのグループ化{#grouping-facets}

ファセットは、ファセットリスト内で意味のあるテーマごとにグループ化されています。ファセットのグループを割り当てたり再割り当てしたりすると、ファセットリストにのみ影響し、検索や分析には影響しません。

### ファセットのフィルタリング{#filtering-facets}

ファセットパネルの [Search facets](ファセットを検索) ボックスを使用して、ファセットリスト全体を絞り込み、操作するファセットに移動します。[Search facets] では、ファセットの表示名とフィールド名を使用して結果を絞り込みます。

## ファセットの作成{#creating-facets}

パイプライン実行の属性またはタグにファセットを作成することは、パイプライン実行を検索するための必須ステップではありません。特定のパイプライン実行属性に意味のある説明を追加したい場合や、属性値を [Facets](ファセット) リストに表示させたい場合に、ファセットが役立ちます。

### [Pipeline Executions](パイプライン実行) サイドパネルからのファセットの作成 {#creating-facets-from-the-pipeline-executions-side-panels}

ファセットを作成する最も簡単な方法は、[Pipeline Executions] サイドパネルから追加することです。そうすると、ファセットの詳細のほとんどが自動的に入力されます。

{{< img src="continuous_integration/create_facet.png" alt="[CI Pipeline Execution](CI(継続的インテグレーション) パイプライン実行) サイドパネルからのファセットの作成" style="width:100%;">}}

1. [CI Visibility Explorer][4]で、ファセットを作成するフィールドを含む、目的のパイプライン実行に移動します。
2. リストからパイプライン実行を選択して、[Pipeline Executions] サイドパネルを開きます。
3. 目的のフィールド(パイプライン実行のスパンの [**Info**](情報) タブ内)をクリックし、そこからファセットを作成します: 

   - フィールドに数値が含まれている場合は、ファセットまたはメジャーのいずれかを作成できます。
   - フィールドに文字列が含まれている場合は、ファセットのみ作成できます。

### ファセットリストからのファセットの作成 {#creating-facets-from-the-facet-list}

目的のフィールドを持つパイプライン実行を見つけることができない場合は、{{< ui >}}\+ Add{{< /ui >}} をクリックしてファセットパネルから直接ファセットを作成します。

{{< img src="continuous_integration/add_facet.png" alt="ファセットサイドパネルからファセットを追加" style="width:30%;">}}

このファセットの基盤となるフィールド(キー)名を定義します: 

- インフラストラクチャタグにはタグキー名を使用します。
- パイプライン実行属性には属性パスを使用し、`@` プレフィックスを付けます。

現在のビューのパイプライン実行の内容に基づくオートコンプリート機能を使用して、適切なフィールド名を定義できます。ただし、Datadog が一致するパイプライン実行をまだ受信していない場合など、ここでは実質的にどのような値でも使用できます。

## 詳細はこちら {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/monitors/types/ci
[2]: /ja/dashboards/
[3]: /ja/notebooks/
[4]: /ja/continuous_integration/explorer
[5]: /ja/continuous_integration/search
[6]: /ja/continuous_integration/explorer/search_syntax/
[7]: https://app.datadoghq.com/ci/pipeline-executions
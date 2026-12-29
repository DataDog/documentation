---
description: ダッシュボードにライブの Cloudcraft アーキテクチャ図を表示します。
further_reading:
- link: /datadog_cloudcraft/
  tag: ドキュメント
  text: Datadog における Cloudcraft
- link: /datadog_cloudcraft/overlays/
  tag: ドキュメント
  text: Cloudcraft Overlays
- link: /dashboards/graphing_json/
  tag: ドキュメント
  text: JSON を使用したダッシュボードの構築
title: Cloudcraft Diagram Widget
widget_type: cloud_graph
---
{{< img src="/dashboards/widgets/cloudcraft/cloudcraft_widget_2.png" alt="Observability オーバーレイの Agent バージョンビューでクラウドアーキテクチャ図を表示する Cloudcraft Diagram ウィジェットの例" style="width:100%;" >}}

Cloudcraft Diagram ウィジェットは、AWS、Azure、または GCP インフラストラクチャのライブアーキテクチャ図をダッシュボードに直接表示します。他のウィジェットと併用して、インフラストラクチャのコンテキストをメトリクス、ログ、またはアラートと関連付けます。

## セットアップ {#setup}

### 構成 {#configuration}

1. クラウドプロバイダーを選択します: {{< ui >}}AWS{{< /ui >}}、{{< ui >}}Azure{{< /ui >}}、または {{< ui >}}GCP{{< /ui >}}。
1. 図に表示する情報を指定するため、[オーバーレイ][1] を選択します: 
   [- **Infrastructure**](インフラストラクチャ): サービスとリソースの概要を表示します。
   [- **Observability**](オブザーバビリティ): Datadog Agent がインストールされているホストを示します。
   [- **Security**](セキュリティ): IAM、ファイアウォール、セキュリティグループの可視性。
   [- **Cost**](コスト): リソースへの支出を追跡し、最適化します(AWS と Azure のみ)。
   [- **APM**]: クラウドリソース間の分散トレースを可視化します(AWS のみ、プレビュー)。
1. 図に表示するアカウント(AWS)、サブスクリプション(Azure)、またはプロジェクト(GCP)を選択します。
1. オプションで、リソースタイプ、リージョン、またはタグで図をフィルタリングします。利用可能なフィルターはプロバイダーによって異なります。
1. 必要に応じて [**Group by**](グループ化)を設定し、リソースをセクションに整理します。プロバイダー固有のグループ化、または任意のリソースタグでグループ化できます。
1. ウィジェットのタイトルを入力します。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

### 図のコントロール {#diagram-controls}

保存後、以下のコントロールをウィジェット上で直接利用できます。

| コントロール | 説明 |
|---------|-------------|
| ズームイン／ズームアウト | 図のズームレベルを調整します。|
| 2D / 3D切り替え | トップダウン（2D）投影とアイソメトリック（3D）投影を切り替えます。|
| ビューのリセット | 図をデフォルトのズームと位置に戻します。|
| 図内で検索 | 名前または ID でリソースを検索し、ハイライトしてズームインします。|

**注**: Cloudcraft Diagram ウィジェットは、[[**Infrastructure**](インフラストラクチャ) > [**Resources**](リソース) > [**Cloudcraft**]][2] にあるフルページの Cloudcraft ビューとは独立しています。一方での変更や選択は、もう一方には影響しません。ウィジェットに同じビューを表示するには、同じプロバイダー、アカウント、フィルター設定でウィジェットを構成します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/datadog_cloudcraft/overlays/
[2]: https://app.datadoghq.com/cloud-maps
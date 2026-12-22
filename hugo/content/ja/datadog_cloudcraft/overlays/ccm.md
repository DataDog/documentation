---
description: Cloudcraft の Cloud Cost Management オーバーレイを使用して、リソースレベルのコストを表示し、アーキテクチャ図上で直接コスト削減の機会を見つけます。
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: ドキュメント
  text: インフラストラクチャオーバーレイ
- link: /datadog_cloudcraft/overlays/observability/
  tag: ドキュメント
  text: エージェントオーバーレイ
- link: /datadog_cloudcraft/overlays/security/
  tag: ドキュメント
  text: セキュリティオーバーレイ
- link: /cloud_cost_management/
  tag: ドキュメント
  text: Cloud Cost Management
title: Cloud Cost Management
---
## 概要 {#overview}

<div class="alert alert-info">Cloud Cost Management オーバーレイは、vSphere アカウントでは利用できません。</div>

Cloud Cost オーバーレイを使用すると、クラウドアーキテクチャ図内でリソースレベルのコストを可視化し、コスト削減の機会を特定できます。このオーバーレイには、[{{< ui >}}Cost{{< /ui >}}](#cost-view) と [{{< ui >}}Recommendations{{< /ui >}}](#recommendations-view) の 2 つのビューがあります。

**注**: GCP(Google Cloud Platform) および OCI(Oracle Cloud Infrastructure) アカウントでは、[Recommendations](推奨事項) ビューのみが利用可能です。

## [Cost](コスト) ビュー {#cost-view}

[Cost] ビューには過去 30 日間のリソースレベルのクラウドコストが表示され、アーキテクチャ全体の支出パターンを把握できます。

### コストでフィルタリング {#filter-by-cost}

画面下部のスライダーフィルターを使用して、コスト範囲を設定します。図が動的に更新され、選択した範囲内のリソースが強調表示されます。

リージョンでフィルタリングして、インフラストラクチャの特定の箇所に焦点を当てることもできます。

### リソースの詳細 {#resource-details}

リソースをクリックしてミニパネルを開き、{{< ui >}}View Full Details{{< /ui >}} をクリックしてサイドパネルを開くと、以下が表示されます: 

- 過去 30 日間のコスト内訳
- リソースに関連付けられたタグ情報
- {{< ui >}}Top Cost Changes{{< /ui >}} セクション(該当する場合): 大幅なコスト変動を強調表示

**注**: 期間はデフォルトで過去 30 日間に設定されており、変更できません。

{{< img src="datadog_cloudcraft/overlays/cloudcraft_ccm_cost_view_3.png" alt="リソースレベルのコストを表示する [Cost] ビューを示した、Cloudcraft の Cloud Cost Management オーバーレイ。" style="width:100%;" >}} 

## [Recommendations] ビュー {#recommendations-view}

[Recommendations] ビューでは、推定月間削減額とともに、コスト削減の機会がリソース上に直接表示されます(例: 未使用の RDS(Relational Database Service) インスタンスの停止、ストレージクラスの移行)。

画面下部のフィルターを使用して、以下の項目で推奨事項を絞り込みます: 

- 見込まれる月間削減額の範囲
- 推奨事項の種類: {{< ui >}}Terminate{{< /ui >}}、{{< ui >}}Migrate{{< /ui >}}、{{< ui >}}Downsize{{< /ui >}}、または {{< ui >}}Purchase{{< /ui >}}

### リソースの詳細 {#resource-details-1}

リソースをクリックすると、ミニパネルが開きます。{{< ui >}}View Full Details{{< /ui >}} をクリックして詳細なサイドパネルを開くと、以下が表示されます: 

- 現在および予測される月額コスト
- 推奨される変更の説明
- Jira 課題またはサポートケースを作成するためのクイックアクション
- 推奨事項を説明するメトリクスと使用パターン

これにより、ビューを切り替えることなく、その場でより迅速にコストを最適化できます。

{{< img src="datadog_cloudcraft/overlays/cloudcraft_ccm_overlay_7.png" alt="コスト削減の機会が強調表示された [Recommendations] ビューを示す Cloudcraft の Cloud Cost Management オーバーレイ。" style="width:100%;" >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
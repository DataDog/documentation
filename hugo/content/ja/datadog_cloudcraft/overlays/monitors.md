---
description: Cloudcraft の [Monitors] オーバーレイを使用して、リソースとサービスのモニター状態を表示し、Bits Investigation
  でアラートが発生しているモニターを調査します。
further_reading:
- link: /bits_ai/bits_investigation/
  tag: ドキュメント
  text: Bits Investigation
site_support_id: cloudcraft_monitors_overlay
title: Monitors
---
{{< callout btn_hidden="true" header="" >}}
[Monitors] オーバーレイはプレビュー版です。
{{< /callout >}}

## 概要 {#overview}

[Monitors] オーバーレイには、クラウドのリソースとサービスに関連付けられたモニターと、その現在の状態 (`Alert`、`Warn`、または `OK`) が表示されます。このオーバーレイを使用して、インフラストラクチャ図上で直接、本番環境の問題を特定および調査します。

## モニターのステータス表示 {#view-monitor-status}

モニターが関連付けられている各リソースまたはサービスには、以下を示すアイコンが表示されます。

- 最も高い状態にあるモニターの数 (`Alert` は `Warn` より優先され、 は `OK` より優先されます)
- 最も優先度の高いモニターのタイトル

最も高い状態にあるモニターが 1 つだけの場合、図には数ではなくモニターアイコンが表示されます。

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_diagram_2.png" alt="リソース上のモニターアイコンと数を示す [Monitors] オーバーレイが表示された Cloudcraft の図" style="width:100%;" >}}

## モニターのフィルタリング {#filter-monitors}

図の下部にある凡例を使用して、アラートステータスとモニターの優先度でモニターをフィルタリングします。

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_legend_2.png" alt="アラートステータスとモニター優先度のフィルタオプションが表示された Cloudcraft の [Monitors] オーバーレイの凡例。" style="width:50%;" >}}

## モニターの調査 {#investigate-monitors}

### ミニパネル {#mini-panel}

モニターが関連付けられたリソースまたはサービスをクリックして、ミニパネルを開きます。リソースの場合、ミニパネルにはそのリソースのモニターが、アカウント、リージョン、タグとともに一覧表示されます。サービスの場合、そのサービスの正常性ステータスとサービス情報が表示されます。{{< ui >}}Investigate with Bits{{< /ui >}} をクリックして、[Bits Investigation][1] を開始するか、既存の調査を表示します。

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_mini_panel.png" alt="EC2 インスタンスの Cloudcraft [Monitors] オーバーレイのミニパネル。モニター、アカウント、リージョン、タグが一覧表示され、[Investigate with Bits](Bits で調査) ボタンと [View Full Details](詳細を表示) ボタンがあります。" style="width:80%;" >}}

詳細については、[Bits Investigation][1] を参照してください。

### サイドパネル {#side-panel}

ミニパネルで {{< ui >}}View Full Details{{< /ui >}} をクリックすると、そのリソースまたはサービスに関連付けられたすべてのモニターと、それらの状態の概要が一覧表示されるサイドパネルが開きます。リソースモニターの場合、このパネルからアラートを発しているモニターの [Bits Investigation][1] を開始または表示することもできます。

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_side_panel_2.png" alt="サービスの監視概要と、そのサービスに関連付けられたモニターのリストを表示する Cloudcraft [Monitors] オーバーレイのサイドパネル。" style="width:100%;" >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_investigation/
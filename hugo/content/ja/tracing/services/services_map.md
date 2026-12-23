---
aliases:
- /ja/tracing/servicemap
- /ja/tracing/visualization/services_map/
description: Service Map は、Datadog APM によって収集されているデータを可視化します。
further_reading:
- link: /tracing/trace_collection/
  tag: ドキュメント
  text: アプリケーションで APM トレーシングをセットアップする方法
- link: https://www.datadoghq.com/blog/service-map/
  tag: ブログ
  text: Datadog における Service Map の紹介
- link: https://www.datadoghq.com/videos/dash-keynote-creating-context-with-service-maps/
  tag: ブログ
  text: サービスマップによるコンテキストの作成（Datadog + Airbnb）
title: Service Map
---
Service Map は、アプリケーションをすべての構成[サービス][1]に分解し、それらのサービス間の観測された依存関係をリアルタイムで描画するため、ボトルネックを特定し、データがアーキテクチャ内をどのように流れるかを理解できます。

{{< img src="tracing/visualization/services_map/service_map_overview_3.png" alt="Service Map の概要" >}}

## セットアップ {#setup}

Service Map は、Datadog APM および RUM によって収集されたデータを可視化します。[サービス][1]を表示するためのセットアップは不要です。

## 使用方法{#ways-to-use-it}

Service Map は、サービスとその健全性の概要を提供します。これにより、ノイズが排除され、問題のある領域が特定されます。また、このビューから直接、Datadog が収集した他のテレメトリにアクセスすることもできます。

## サービスの依存関係の特定{#identifying-a-services-dependencies}

Service Map は、異なる環境にあるものを含め、サービスの依存関係の全体像を提供します。例えば、サービスが環境 `prod` にのみデプロイされている場合でも、マップには `staging` (およびその他の環境) のサービスへの接続が表示されます。

## チームまたはアプリケーションによるグループ化{#grouping-by-team-or-application}

Service Map では、チームやアプリケーションごとにグループ化して、サービスの所有権とアプリケーションの依存関係を明確に把握できます。これは、複雑なマイクロサービスアーキテクチャをより詳細なレベルで可視化し、組織が必要な情報に迅速に到達できるようにするため、特に役立ちます。

## フィルタリングとスコープの変更{#filtering-versus-changing-scopes}

Service Map は、ファセットまたはサービス名のあいまい検索を使用してフィルタリングできます。ファセットは、Datadog がサービスデータに自動的に適用するタグであり、サービスタイプ (例: Web サーバー、データベース、キャッシュ)、最終デプロイ時間、モニターのステータスなどが含まれます。フィルタリングは、数百から数千のノードが存在するマイクロサービス環境で特に役立ちます。サービスはインシデントステータスでフィルタリングすることもでき、進行中または解決済みのインシデントに関与しているサービスを特定し、関連する [Service Page] (サービスページ) からインシデントデータ、リソース、Datadog Teams の情報などの重要な情報を抽出できます。さらに、Service Map のスコープを特定の時間範囲に設定できるため、変化するアーキテクチャを追跡するのに役立ちます。

サービスのスコープは `env`、およびオプションの [Second Primary Tag][3] によっても設定されます。ドロップダウンを使用して別のスコープを選択すると、そのスコープ内のサービスで構成される全く別のマップが描画されます。これらのサービスは、他の環境にあるサービスを呼び出すことも、他の環境にあるサービスから呼び出されることもできません。

## 調査{#inspection}

サービスにマウスを合わせると、そのサービスが強調表示され、リクエストトラフィックがアニメーション化された線として表示されるため、方向性がより明確になります。

{{< img src="tracing/visualization/services_map/servicemap-anim.mp4" alt="Service Map" video="true" width="90%" >}}

サービスをクリックすると、そのサービスを調査するオプションが表示されます。これにより、そのサービスが分離され、他のサービスからのリクエストのソースと、そのサービスが他のサービスに送信したデータリクエストが表示されます。一般的に、左側のサービスは顧客に近く、右側のサービスは根本原因である可能性が高くなります。

調査ページでは、各ノードを調査できるため、Service Map 上で依存関係を 1 つずつたどることができます。

{{< img src="tracing/visualization/services_map/servicemap.png" alt="Service Map" style="width:90%;">}}

フィルター (検索バーまたはファセットから適用) 内に 2 つのサービスがあり、それらがフィルターに含まれていない 1 つ以上のサービスによって接続されている場合、ノードは折りたたまれます。

{{< img src="tracing/visualization/services_map/service_map_collapsed.png" alt="Service Map の折りたたまれたノード" style="width:50%;">}}

## "service" タグ{#the-service-tag}

サービスをクリックすると、さらにフィルタリングオプションが表示されます。

{{< img src="tracing/visualization/services_map/service_map_inspect_menu_2.png" alt="Service Map タグ" style="width:40%;">}}

service タグは Datadog において特別な意味を持ち、APM サービスを識別し、製品の他の部分にリンクするために使用されます。

次のスクリーンショットは、`service:fse-auto-process` のダッシュボードクエリを示しています。これは APM によって自動的にタグ付けされます。

{{< img src="tracing/visualization/services_map/servicedash.png" alt="Service Map ダッシュボード" style="width:90%;">}}

ホストマップやログでも同じキーのタグを使用すると、Datadog はアプリケーションをログ、インフラストラクチャー、またはカスタムビジネスメトリクスと関連付けることができます。上に表示されている視覚化メニューでは、各オプションを選択すると、`service` にスコープを絞って収集したデータの適切なビューに切り替わります。

{{< img src="tracing/visualization/services_map/servicemaptags.png" alt="Service Map タグ" style="width:80%;">}}

さらに、モニターは {{< ui >}}Say what's happening{{< /ui >}} (発生している事象を述べる) セクションでサービスごとにタグ付けできます。これにより、カスタムビジネスメトリクスを含むあらゆるメトリクスのモニターをサービスに関連付けることができます。モニターのステータスは Service Map 上に直接表示されます。

{{< img src="tracing/visualization/services_map/servicemon.png" alt="Service Map モニター" style="width:90%;">}}

## データの鮮度と意味{#data-freshness-and-meaning}

### ノードとエッジ{#nodes-and-edges}

ノードは、APM で計測されたとおりのサービスを表し、[カタログ][4]内のサービスと一致します。エッジは、あるサービスから別のサービスへの集計された呼び出しを表します。これらのインタラクションは、個々の[トレース][5]についてフレームチャートに表示されます。

新しいサービスやコネクションは、計測後すぐに表示され、対応するトレースが 30 日間確認されない場合は自動的に表示されなくなります。任意の Service Map にクエリを実行して、過去 30 日以内にデータがあるノードを表示できます。ノードは、選択した期間内にデータがある場合にのみグラフに表示されます。

{{< img src="tracing/visualization/services_map/servicenodes.mp4" alt="Service Map ノード" video="true" width="90%">}}

### 色{#color}

サービスノードの境界線は、それぞれのサービスの健全性の状態に応じて赤または黄色で表示されます。[サービスの健全性][7]は、Watchdog の異常、ページングモニター、インシデントからのシグナルを、各サービスの単一の健全性状態に統合します。サービスの健全性を使用すると、すぐに対応が必要なサービスを特定できます。

### 可用性{#availability}

Service Map は、ルートスパンを含む完全なトレースに基づいてレンダリングされます。指定したクエリ期間中に一部のスパンが欠落している場合、その期間のマップビューは利用できないことがあります。これは、[APM コネクションエラー][6] が発生してスパンがドロップされた場合に起こる可能性があります。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/glossary/#services
[3]: /ja/tracing/guide/setting_primary_tags_to_scope/#add-a-second-primary-tag-in-datadog
[4]: https://app.datadoghq.com/services
[5]: /ja/tracing/glossary/#trace
[6]: /ja/tracing/troubleshooting/connection_errors
[7]: /ja/tracing/services/service_page/#service-health
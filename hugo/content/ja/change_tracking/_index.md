---
description: Change Tracking を使用して、デプロイ、フィーチャーフラグ、構成変更、その他のサービスへの変更を監視することで、トラブルシューティングを簡素化します。
further_reading:
- link: https://www.datadoghq.com/blog/change-tracking/
  tag: ブログ
  text: サービスと依存関係への変更の可視性を統合
- link: https://www.datadoghq.com/blog/change-overlays/
  tag: ブログ
  text: Change Overlays を使用して問題のあるデプロイを迅速に特定し、元に戻す
title: Change Tracking
---
## 概要 {#overview}

Change Tracking は、コードデプロイ、フィーチャーフラグの変更、インフラストラクチャや構成の編集など、システム全体で発生している変更を収集します。これらの変更をテレメトリと並べて表示するため、問題が発生したときに、その原因となった変更を特定し、より迅速に修正できます。次のモニターのステータスページは、アラートグラフの上のタイムラインに変更を表示しています。

{{< img src="/change_tracking/change-tracking-overview-monitor-status.png" alt="アラートグラフ上の変更タイムラインにデプロイが表示されているモニターのステータスページ。" style="width:100%;" >}}

Change Tracking を使用すると、次のことが可能です。

- サービスへの変更を、すでに確認しているグラフと並べて表示します。
- リグレッションを特定のデプロイ、フラグ、または構成の編集に絞り込み、デプロイの場合は、その原因となったコミットや CI(継続的インテグレーション) の実行を開きます。

また、Bits Chat や Datadog MCP Server を介した独自の AI(人工知能) エージェントに、何が変更されたかを自然言語で尋ねることもできます。

追跡される変更の種類の全リストについては、[追跡される変更の種類][1]を参照してください。

## Datadog で変更を調査する {#investigate-changes-in-datadog}

Change Tracking は、Datadog のいくつかのページで利用できます。

- **[Dashboards](ダッシュボード)**: ダッシュボード上の変更タイムライン、時系列ウィジェット上の変更オーバーレイ、ダッシュボードの異常から開くトリアージカード内の変更。
- **モニターのステータスページ**: アラートのイベントグラフと位置を揃えた変更タイムライン。
- **サービスページ**: {{< ui >}}Service Summary{{< /ui >}}内の変更タイムライン。
- **RUM Explorer**: フロントエンドのリグレッションと、フロントエンドのデプロイやフィーチャーフラグの変更を関連付けるための、RUM Explorer のリストビューのグラフ上部に表示される変更マーカー。

詳細については、[関連する変更を使った調査][2]を参照してください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/change_tracking/change_types/
[2]: /ja/change_tracking/investigate/
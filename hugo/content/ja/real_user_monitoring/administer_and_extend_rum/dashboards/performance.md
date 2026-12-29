---
aliases:
- /ja/real_user_monitoring/dashboards/performance_overview_dashboard/
- /ja/real_user_monitoring/dashboards/resources_dashboard
- /ja/real_user_monitoring/dashboards/mobile_dashboard
- /ja/real_user_monitoring/platform/dashboards/performance_overview_dashboard/
- /ja/real_user_monitoring/platform/dashboards/resources_dashboard
- /ja/real_user_monitoring/platform/dashboards/mobile_dashboard
- /ja/real_user_monitoring/platform/dashboards/performance
description: Core Web Vitals、読み込み時間、リソースパフォーマンス、モバイルメトリクスを網羅したダッシュボードで、アプリケーションのパフォーマンスを可視化します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM Explorer について学ぶ
title: パフォーマンスダッシュボード
---
## Web アプリのパフォーマンス {#web-app-performance}


Web アプリのパフォーマンスダッシュボードでは、RUM Web アプリケーションの全体像を把握できます。表示内容は次のとおりです: 

- **Core Web Vitals**: 
  すべてのビューで、Largest Contentful Paint(最大コンテンツの描画)、First Input Delay(初回入力遅延)、Cumulative Layout Shift(累積レイアウトシフト)など、追加のブラウザー KPI(重要業績評価指標)が強調表示されます。Load Time など、その他のパフォーマンステレメトリも利用できます。
- **XHR(XMLHttpRequest)および Fetch リクエストとリソース**: 
  すべてのビューにおいて、アプリケーションの読み込み時にボトルネックを特定します。
- **ロングタスク**: ブラウザーのメインスレッドを 50 ms を超えてブロックするイベント。

{{< img src="real_user_monitoring/dashboards/dashboard-performance -web-app.png" alt="すぐに使える RUM Web アプリパフォーマンス概要ダッシュボード" style="width:100%" >}}

表示されるデータの詳細については、[RUM ブラウザーで収集されるデータ][1]を参照してください。

## モバイルアプリのパフォーマンス {#mobile-app-performance}


モバイルアプリパフォーマンスダッシュボードでは、RUMモバイルアプリケーションの概要を確認できます。表示内容は次のとおりです: 

- **モバイルバイタル**: 
  すべての画面で、低速なレンダリング、1 秒あたりの CPU(中央処理装置)ティック数、フリーズしたフレーム、メモリ使用量など、追加のモバイル KPI が強調表示されます。クラッシュフリーセッションなど、その他のパフォーマンステレメトリも利用可能です。
- **リソース分析**: 
  すべての画面について、アプリケーションがコンテンツをリクエストする際のボトルネックを特定します。
- **クラッシュとエラー**: 
  アプリケーション内でクラッシュやエラーが発生する可能性のある箇所を特定します。

{{< img src="real_user_monitoring/dashboards/dashboard-performance -mobile-app.png" alt="すぐに使える RUM モバイルアプリパフォーマンス概要ダッシュボード" style="width:100%" >}}

表示されるデータの詳細については、各プラットフォームのドキュメントを参照してください: [iOS RUM][2]、[Android RUM][3]、[React Native RUM][4]、[Flutter RUM][5]。

## リソース {#resources}


RUM リソースダッシュボードは、どのリソースがアプリケーションに最も大きな影響を与えているかを特定するのに役立ちます。表示内容は次のとおりです: 

- **最もリクエストの多いリソース**: 
  どのリソースが最も多く読み込まれているかを可視化し、そのサイズと読み込み時間を測定します。
- **XHR および Fetch リクエスト**: 
  リクエストの分布、メソッド、およびエラーのステータスコード。
- **リソースの読み込み時間**: 
  ブラウザー SDK(ソフトウェア開発キット)が収集したリソースの各タイミング (DNS(ドメインネームシステム)ルックアップ、初期接続、最初のバイトまでの時間、ダウンロード) の傾向を監視します。
- **サードパーティーリソース**: 
  どのサードパーティリソースがアプリケーションに最も大きな影響を与えているかを把握します。

{{< img src="real_user_monitoring/dashboards/dashboard-performance-resources.png" alt="すぐに使える RUM リソースダッシュボード" style="width:100%" >}}

表示されるデータの詳細については、[RUM ブラウザーで収集されるデータ][1]を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=ios
[3]: /ja/real_user_monitoring/setup/data_collected/?platform=android
[4]: /ja/real_user_monitoring/setup/data_collected/?platform=react_native
[5]: /ja/real_user_monitoring/setup/data_collected/?platform=flutter
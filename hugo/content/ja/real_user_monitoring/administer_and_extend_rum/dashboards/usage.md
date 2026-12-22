---
aliases:
- /ja/real_user_monitoring/dashboards/frustration_signals_dashboard
- /ja/real_user_monitoring/dashboards/user_sessions_dashboard
- /ja/real_user_monitoring/platform/dashboards/frustration_signals_dashboard
- /ja/real_user_monitoring/platform/dashboards/user_sessions_dashboard
- /ja/real_user_monitoring/platform/dashboards/usage
description: ユーザーセッション、フラストレーションシグナル、アプリケーションの使用パターンを表示するダッシュボードで、ユーザーのエンゲージメントと行動を追跡します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM Explorer について学ぶ
title: 使用状況ダッシュボード
---
## Web 使用状況 {#web-usage}


RUM Web アプリ使用状況ダッシュボードは、顧客がアプリケーションをどのように使用しているかについての洞察を提供します。次の項目を表示します: 

- **アプリケーションの使用状況**: 
  平均セッション時間、セッションあたりのページビュー、セッションあたりのアクション、セッションあたりのエラーのグラフを確認します。以下の表は、最初にアクセスしたページと最後にアクセスしたページに基づく使用状況メトリクスを一覧表示しています。
- **ユーザーのジャーニー**: 
  ユーザーが最も時間を費やしているページを確認し、アプリケーション内でセッションがどこで開始され、どこで終了しているかを確認します。
- **エンゲージメントマトリックス**: 
  ユーザーのうち、どのようなアクションを実行している人がどのくらいの割合を占めるかを確認します。
- **ユーザーの属性**: 
  国別のセッション数と、アプリケーションの利用が多い国、デバイス、オペレーティングシステムを確認します。主要なブラウザの使用シェアのグラフを表示することもできます。

{{< img src="real_user_monitoring/dashboards/dashboard-usage-web-app.png" alt="すぐに使える RUM Web アプリ使用状況ダッシュボード" style="width:100%" >}}

表示されるデータの詳細については、[RUM Browser Data Collected][1] を参照してください。

## モバイル使用状況 {#mobile-usage}


RUM モバイルアプリ使用状況ダッシュボードは、顧客がアプリケーションをどのように使用しているかについての洞察を提供します。

- **アプリケーションの使用状況**: 
  ユーザーが使用しているアプリケーションのバージョン、Datadog SDK のバージョン、デバイスを把握することで、ユーザーの状況をより深く理解できます。今週と先週のセッションを比較します。全体的な直帰率を確認します。
- **ユーザーのジャーニー**: 
  ユーザーが最も時間を費やしている画面を確認し、アプリケーション内でセッションがどこで開始され、どこで終了しているかを確認します。
- **エンゲージメントマトリックス**: 
  ユーザーのうち、どのようなアクションを実行している人がどのくらいの割合を占めるかを確認します。
- **ユーザーの属性**: 
  国別のセッション数と、アプリケーションの利用が多い国、デバイス、オペレーティングシステムを確認します。主要なデバイスの利用シェアのグラフを表示することもできます。

{{< img src="real_user_monitoring/dashboards/dashboard-usage-mobile-app.png" alt="すぐに使える RUM モバイルアプリ使用状況ダッシュボード" style="width:100%" >}}

表示されるデータの詳細については、各プラットフォームのドキュメントを参照してください: [iOS RUM][2]、[Android RUM][3]、[React Native RUM][4]、[Flutter RUM][5]。

## ユーザー属性 {#user-demographics}


RUM ユーザー属性ダッシュボードは、アプリケーションの地域別の導入状況に関するインサイトを提供します。

- **グローバルデータ**: 
  ユーザーのグローバルな状況を把握し、どの国、地域、都市でアプリケーションが最も利用されているかを確認できます。
- **大陸別の比較と国別の比較**: 
  大陸や国によって、ユーザーがアプリケーションをどのように体験しているかの違いを確認できます。

{{< img src="real_user_monitoring/dashboards/dashboard-usage-user-demographics.png" alt="すぐに使える RUM ユーザー属性ダッシュボード" style="width:100%" >}}

表示されるデータの詳細については、[RUM Browser Data Collected][1] を参照してください。

## フラストレーションシグナル {#frustration-signals}


RUM フラストレーションシグナルダッシュボードは、ユーザーがワークフローのどこでフラストレーションを感じたり、不快に思ったり、操作を妨げられたりしているかについてのインサイトを提供します。フラストレーションシグナルは、次の 3 つのタイプに分類されます: 

- **レイジクリック**: 
  ユーザーが 1 秒間のスライディングウィンドウ内で同じボタンを 3 回を超えてクリックした場合。
- **エラークリック**: 
  ユーザーが要素をクリックした際に JavaScript エラーが発生した場合。
- **デッドクリック**: 
  ユーザーが、クリックしてもページ上で何も起こらない静的な要素をクリックした場合。

{{< img src="real_user_monitoring/dashboards/dashboard-usage-frustration-signals.png" alt="すぐに使える RUM フラストレーションシグナルダッシュボード" style="width:100%" >}}

表示されるデータの詳細については、[RUM Browser Data Collected][1] を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=ios
[3]: /ja/real_user_monitoring/setup/data_collected/?platform=android
[4]: /ja/real_user_monitoring/setup/data_collected/?platform=react_native
[5]: /ja/real_user_monitoring/setup/data_collected/?platform=flutter
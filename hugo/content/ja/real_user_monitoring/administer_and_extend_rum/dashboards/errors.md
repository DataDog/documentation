---
aliases:
- /ja/real_user_monitoring/platform/dashboards/errors_dashboard
- /ja/real_user_monitoring/platform/dashboards/errors
description: エラーの傾向、影響を受けるユーザー、スタックトレース情報を示す包括的なダッシュボードを使用して、RUM エラーを監視および分析します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM Explorer について学ぶ
title: エラーダッシュボード
---
## Web アプリのエラー {#web-app-errors}


RUM Web アプリのエラーダッシュボードは、アプリケーションのエラーに関する洞察を提供します。最も多くのエラーが発生しているビューやバージョンに注目するのに役立ちます。以下を表示します: 

- {{< ui >}}Code errors{{< /ui >}}:
  アプリケーションのどの部分で最も多くのエラーが発生しているかの概要を把握します。詳細を調査するには、[Error Tracking][1] を参照して、重要なフロントエンドエラーを調査し、新しいエラーがいつ発生するかを確認します。
- {{< ui >}}Network errors{{< /ui >}}:
  どのリソースで最も多くのエラーが発生しているかを監視します。

{{< img src="real_user_monitoring/dashboards/dashboard-errors-web.png" alt="すぐに使える RUM Web アプリエラーダッシュボード" style="width:100%" >}}

表示されるデータの詳細については、[RUM Browser Data Collected][2] を参照します。

## モバイルアプリのクラッシュとエラー {#mobile-app-crashes-and-errors}


RUM モバイルアプリのクラッシュおよびエラーダッシュボードは、モバイルアプリケーションのエラーに関する洞察を提供します。最も多くのエラーが発生しているビューやバージョンに注目するのに役立ちます。以下を表示します: 

- {{< ui >}}Code errors{{< /ui >}}:
  アプリケーションのどの部分で最も多くのエラーが発生しているかの概要を把握します。詳細を調査するには、[Error Tracking][1] を参照して、重要なフロントエンドエラーを調査し、新しいエラーがいつ発生するかを確認します。
- {{< ui >}}Network errors{{< /ui >}}:
  どのリソースで最も多くのエラーが発生しているかを監視します。

{{< img src="real_user_monitoring/dashboards/dashboard-errors-mobile.png" alt="すぐに使える RUM モバイルアプリエラーダッシュボード" style="width:100%" >}}

表示されるデータの詳細については、各プラットフォームのドキュメントを参照します: [iOS RUM][3]、[Android RUM][4]、[React Native RUM][5]、[Flutter RUM][6]。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=browser
[3]: /ja/real_user_monitoring/setup/data_collected/?platform=ios
[4]: /ja/real_user_monitoring/setup/data_collected/?platform=android
[5]: /ja/real_user_monitoring/setup/data_collected/?platform=react_native
[6]: /ja/real_user_monitoring/setup/data_collected/?platform=flutter
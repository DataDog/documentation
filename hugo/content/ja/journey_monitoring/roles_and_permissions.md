---
description: ジャーニーおよびそのリンクされたアセットへのアクセスを制御するロール、権限、および制限ポリシーを確認します。
further_reading:
- link: /journey_monitoring/
  tag: ドキュメント
  text: Journey Monitoring について学ぶ
- link: /journey_monitoring/configuring_journeys/
  tag: ドキュメント
  text: Datadog Journey Monitoring でジャーニーを設定する
- link: /account_management/rbac/permissions/
  tag: ドキュメント
  text: Datadog のロール権限の全リストを確認する
title: ジャーニーのロールと権限
---
## 概要 {#overview}

ジャーニーには、[Product Analytics][2]、[Real User Monitoring (RUM)][3]、および [Synthetic Monitoring & Testing][4] のアセットを含めることができます。ジャーニーまたはそのアセットのいずれかを管理するには、対応する [Journey Monitoring の権限][1] と製品の権限が必要です。

## ジャーニーの作成と編集 {#create-and-edit-journeys}

| アクション | 必要なアクセス権 |
|--------|-----------------|
| ジャーニーの作成または編集 | Journey Monitoring の書き込み権限 |
| ジャーニーの [Synthetic テストスイート][5] の作成 | Journey Monitoring の書き込み権限および Synthetic Monitoring の書き込み権限 |
| [Critical Operations][6] のリンクまたは編集 | Journey Monitoring の書き込み権限および RUM の書き込み権限 |

ジャーニーを作成するには、Journey Monitoring の書き込みアクセス権があれば十分です。Datadog が Synthetic テストスイートを作成するのは、Synthetic Monitoring の書き込みアクセス権も持っている場合のみです。それ以外の場合、Datadog はテストスイートなしでジャーニーを作成します。必要なアクセス権を取得した後で、テストスイートを追加します。

## ジャーニーとリンクされたアセットの表示 {#view-journeys-and-linked-assets}

| アクション | 必要なアクセス権 |
|--------|-----------------|
| イベントベースのジャーニーとその詳細を表示する | Journey Monitoring の読み取り権限、およびジャーニーの RUM アプリケーションに対する RUM の読み取り権限 |
| Synthetics のみのジャーニーを表示する | Journey Monitoring の読み取り権限 |
| テストスイート、そのテスト、および [uptime SLO][7] を表示する | Synthetic Monitoring の読み取り権限、およびスイートの読み取りを許可する制限ポリシー |
| リンクされたオペレーションを表示する | Journey Monitoring の読み取り権限および RUM の読み取り権限 |
| オペレーションの SLO を表示する | SLO の読み取り権限 |
| ジャーニーの [Session Replays][8] を表示する | RUM の読み取り権限 (RUM データアクセス制御の対象) |

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/rbac/permissions/#digital-experience-monitoring
[2]: /ja/product_analytics/
[3]: /ja/real_user_monitoring/
[4]: /ja/synthetics/
[5]: /ja/synthetics/test_suites/
[6]: /ja/real_user_monitoring/operations_monitoring/
[7]: /ja/synthetics/test_suites/#service-level-objectives
[8]: /ja/session_replay/
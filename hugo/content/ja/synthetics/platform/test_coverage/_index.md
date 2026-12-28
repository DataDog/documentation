---
aliases:
- /ja/synthetics/dashboards/testing_coverage
- /ja/synthetics/test_coverage
description: ブラウザアクションに対するテストスイートの網羅率を評価します。
further_reading:
- link: https://www.datadoghq.com/blog/test-coverage-monitoring-datadog/
  tag: ブログ
  text: Datadog RUM および Synthetic Monitoring でテストカバレッジを追跡
- link: /synthetics/browser_tests
  tag: ドキュメント
  text: Synthetic ブラウザテストについて学ぶ
- link: /real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser
  tag: ドキュメント
  text: RUM アクションについて学ぶ
- link: /real_user_monitoring/session_replay
  tag: ドキュメント
  text: Session Replay について学ぶ
title: テストカバレッジ
---
## 概要 {#overview}

{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Synthetic Monitoring & Testing{{< /ui >}} にある [{{< ui >}}Test Coverage{{< /ui >}} ページ][1]で、RUM ブラウザアクションに対するテストスイートの Synthetic テストカバレッジを確認します。

[{{< ui >}}Test Coverage{{< /ui >}} ページ][1]では、[RUM アプリケーション][2]全体のテストカバレッジに関する、対策に役立つ知見が得られます。[Browser RUM SDK から収集されたデータ][3]と [Synthetic ブラウザテストの結果][4]を使用します。

{{< img src="synthetics/test_coverage/browser_actions.png" alt="[Overview](概要) セクション、[Untested Actions](未テストのアクション) セクション、[Tested Actions](テスト済みアクション) セクションを備えた [Test Coverage](テストカバレッジ) ページ" style="width:100%" >}}

[Test Coverage] ページには、以下の情報が表示されます。

- 最もアクセスされている Web ページ
- テスト済みの [RUM アクション][5]の割合
- テスト済みアクション数とアクション総数
- アクションをカバーするブラウザテストの数
- 実際のユーザーインタラクションの数 

## アプリケーションまたはビュー {#investigate-test-coverage-for-an-application-or-view} のテストカバレッジを調査します

[Test Coverage] ページで未テストのアクションを特定し、実際のユーザーインタラクションと関連付けることで、より包括的で正確なテストスイートを構築します。

アプリケーションまたはビューでブラウザテストを作成すべき領域を特定するには: 

1. {{< ui >}}Application{{< /ui >}} ドロップダウンメニューから RUM アプリケーションを選択するか、{{< ui >}}View Name{{< /ui >}} ドロップダウンメニューからビューを選択します。
2. 一意であり、生成されたアクションより正確なカバレッジ結果を得られる [カスタムアクション][5]でデータをフィルタリングするには、{{< ui >}}Custom{{< /ui >}} をクリックします。テストカバレッジ分析に生成されたアクションを含める場合は、{{< ui >}}All Actions{{< /ui >}} を選択します。
3. 以下のセクションに表示される情報を確認して、テストカバレッジのギャップを特定します。

   {{< ui >}}Test Coverage Overview{{< /ui >}}
   : テスト中のアクションの割合、実際のユーザーインタラクション数で重み付けしたテスト中のアクションの割合、およびユーザーセッション数、ブラウザテスト数、テスト中のアクションの割合を示す上位ビューのリストが表示されます。

   {{< ui >}}Untested Actions{{< /ui >}}
   : テストされていないユーザーアクション数、収集されたアクションの総数、および実際のユーザーが最も頻繁に操作しているものの _テストされていない_ 上位アクションのリストが表示されます。

   {{< ui >}}Tested Actions{{< /ui >}}
   : ユーザーアクションをカバーするブラウザテスト数、実際のユーザーインタラクション数、および実際のユーザーが最も頻繁に操作し、_テストされている_ 上位アクションのリストが表示されます。

[Test Coverage ページ][1]には、頻繁に使用されるアクションが表示され、アプリケーションであまり使用されないアクションは非表示になります。表示されるデータの詳細については、[Synthetic Monitoring Metrics][6]を参照してください。

## リプレイの表示とテストの追加 {#view-replays-and-add-tests}

[Test Coverage ページ][1]の情報を使用して、以下の質問に答えます。

- アプリケーションでテストされていないアクションは何ですか？
- ユーザーにとって最も人気のあるビューは何ですか？
- より多くのブラウザテストが必要なアクションは何ですか？
- ユーザーアクションをカバーしているブラウザテストの割合はどのくらいですか？

### セッションリプレイの表示 {#view-session-replays}

{{< ui >}}Untested Actions{{< /ui >}} テーブル内のアクションの横にある {{< ui >}}Play{{< /ui >}} アイコンをクリックすると、[Session Replay][8]で [実際のユーザーインタラクションの記録][7]を確認できます。

### アクションの確認 {#examine-actions}

アクションをクリックすると、そのアクションを含むテスト、ビュー、セッションの数、およびそれらのサブセットにアクセスできます。

{{< img src="synthetics/test_coverage/tested_action.png" alt="関連する Synthetic テスト、RUM ビュー、セッションリプレイを表示するタブを備えたアクションサイドパネル" style="width:100%" >}}

アプリケーションで最も頻繁に利用されるセクションを新規または既存のブラウザテストに追加することで、コードの変更がアプリケーション内の主要なユーザー操作に悪影響を及ぼした場合に通知を受け取れます。

 テストを作成するには、[Test Coverage ページ][1]の右上にある {{< ui >}}+ New Test{{< /ui >}} をクリックします。[CI/CD パイプラインで直接][9]テストを実行すると、本番環境にコードをリリースする前にリグレッションが発生していないことを確認できます。 

[1]: https://app.datadoghq.com/synthetics/test-coverage/browser
[2]: /ja/synthetics/guide/explore-rum-through-synthetics/
[3]: /ja/real_user_monitoring/setup/data_collected/?platform=browser
[4]: /ja/synthetics/browser_tests/
[5]: /ja/real_user_monitoring/guide/send-rum-custom-actions/
[6]: /ja/synthetics/metrics/
[7]: /ja/session_replay/
[8]: https://app.datadoghq.com/rum/explorer/
[9]: /ja/continuous_testing/

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/synthetics/test-coverage/browser
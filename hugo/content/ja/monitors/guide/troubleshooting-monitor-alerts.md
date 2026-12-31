---
description: 状態の不一致、データ検証、アラート条件、通知の問題など、一般的なモニターアラートの問題をトラブルシューティングします。
further_reading:
- link: https://docs.datadoghq.com/monitors/guide/alert-on-no-change-in-value/
  tag: ガイド
  text: 値に変化がない場合にアラートを送信する
- link: https://docs.datadoghq.com/monitors/guide/set-up-an-alert-for-when-a-specific-tag-stops-reporting/
  tag: ガイド
  text: 特定のタグからのデータが報告されなくなった場合のアラートを設定する
- link: https://docs.datadoghq.com/monitors/guide/prevent-alerts-from-monitors-that-were-in-downtime/
  tag: ガイド
  text: ダウンタイム中だったモニターからのアラートを防ぐ
- link: https://www.datadoghq.com/blog/datadog-recommended-monitors/
  tag: ブログ
  text: モニターテンプレートを使用して事前設定されたアラートを有効にする
- link: https://www.datadoghq.com/blog/datadog-recommended-monitors/
  tag: ブログ
  text: OpsGenie と Datadog でアラートとイベントを監視する
- link: https://www.datadoghq.com/blog/set-and-monitor-slas/
  tag: ブログ
  text: Datadog を使用したサービスの監視と SLA の設定
title: モニターアラートのトラブルシューティング
---
## 概要 {#overview}

このガイドでは、モニターのアラート動作が妥当かどうかを判断する上で役立つ基本的な概念の概要を説明します。モニターの評価が基盤となるデータを正確に反映していないと思われる場合は、このガイドを使用してモニターを調査し、以下の項目をトラブルシューティングしてください。
- [モニターの状態とステータスの動作](#monitor-state-and-status)
- [データの可用性と評価の問題](#data-availability-and-evaluation-issues)
- [アラート条件の構成](#alert-conditions)
- [モニターグループと保持期間](#monitor-groups-and-retention)
- [通知の問題](#notification-issues)

## モニターの状態とステータス {#monitor-state-and-status}

モニターの*評価*はステートレスです。つまり、特定の評価結果は以前の評価結果に依存しませんが、モニター自体はステートフルであり、その状態はクエリと構成の評価結果に基づいて更新されます。特定のステータスでのモニター評価が、必ずしもモニターの状態を同じステータスに変更するとは限りません。

### ステータスの追跡方法 {#how-status-is-tracked}

モニターの評価と状態の両方において、ステータスはグループごとに追跡されます。マルチアラートモニターの場合、グループは各グループ化キーに対して 1 つの値を持つタグのセットです (例: `env` と `host` でグループ化されたモニターでは `env:dev, host:myhost`)。シンプルアラートの場合、グループは 1 つだけ (`*`) であり、モニターのスコープ内のすべてを表します。

### 状態が評価と一致しない場合 {#when-state-doesnt-match-evaluation}

モニターの状態は、モニターの評価が行われない場合でも更新されることがあります。例えば、[自動解決][4]によって更新される場合もあります。

## データの可用性と評価の問題 {#data-availability-and-evaluation-issues}

モニターの状態やステータスが期待どおりでない場合は、基盤となるデータソースの動作を確認してください。メトリクスモニターの場合、[履歴][2]グラフを使用して、メトリクスクエリによって取得されているデータポイントを表示できます。`N/A` グループはモニターには含まれませんが、ダッシュボードクエリには表示されます。

### スパースメトリクス {#sparse-metrics}

モニターの評価期間にメトリクスが存在せず、モニターが[データなしの状態][1]を予期するように構成されていない場合、評価は `skipped` になる可能性があります。そのような場合、モニターの状態は更新されないため、以前に `OK` 状態であったモニターは `OK` のままとなり、`Alert` 状態のモニターも同様です。モニターステータスページにある[履歴][2]グラフを使用し、対象のグループと期間を選択してください。データがまばらにしか存在しない場合は、[モニターの算術演算とスパースメトリクス][3]を参照してください。

### ロールアップ関数を使用した「データなし」ステータス {#no-data-status-with-rollup-functions}

モニターが予期せず「データなし」ステータスで評価されている場合は、ロールアップ期間および評価期間の設定を見直すことを検討してください。例えば、モニターのロールアップが 4 分、評価期間が 20 分の場合、4 分ごとに 1 つのデータポイントが生成され、期間内には最大で 5 つのデータポイントが生成されます。{{< ui >}}Require Full Window{{< /ui >}} オプションが有効になっている場合、期間が完全に埋まっていないため、評価結果が「データなし」になる可能性があります。

ほとんどのユースケースでは、正確な評価のために完全なデータが必要な特定のシナリオでない限り、{{< ui >}}Require Full Window{{< /ui >}} 設定を無効にします。詳細については、[モニターでのロールアップ][21]を参照してください。

### クラウドメトリクスの遅延 {#cloud-metric-delays}

モニターがクローラーベースのクラウドメトリクスをクエリする場合は、モニターの評価前にメトリクスが受信されていることを確認しやすくするため、[評価遅延][11]を使用します。クラウドインテグレーションのクローラースケジュールの詳細については、[クラウドメトリクスの遅延][12]を参照してください。

## アラート条件 {#alert-conditions}

予期しないモニターの動作は、[モニタータイプ][6]によって異なる[アラート条件][5]の構成ミスが原因である場合があります。モニタークエリで `as_count()` 関数を使用している場合は、[モニター評価における `as_count()`][7] ガイドを確認してください。

モニターが予期せずアラートを送信している場合は、ユースケースに適したアグリゲーターを使用していることを確認してください。各集計方法がアラートの動作にどのように影響するかの例については、[モニターの集計ガイド][22]を参照してください。

復旧しきい値を使用している場合は、[復旧しきい値ガイド][8]に記載されている条件を確認し、その動作が期待どおりかどうかを確認してください。

### 新しいグループ遅延 {#new-group-delays}

マルチアラートモニターのスコープ内で新しいモニターグループを作成することが予想される場合は、これらの新しいグループの評価に遅延を設定することをお勧めします。これにより、新しいコンテナの作成に伴う高いリソース使用率など、新しいグループの予期される動作によるアラートを回避できます。詳細については、[新しいグループ遅延][10]を参照してください。

## モニターグループと保持期間 {#monitor-groups-and-retention}

Datadog は、クエリが変更されない限り、モニターグループがデータの送信を停止した後も、保持期間中は UI でモニターグループを利用可能な状態に保ちます。この保持期間は、モニターグループが表示されたままになり、評価が継続される期間に影響します。保持期間は、モニターのタイプと構成によって異なります。詳細については、[グループの保持期間][23]を参照してください。

アラートに表示され続ける名前変更済みまたは廃止されたホストの処理方法など、モニターグループの永続性に関する詳細については、[モニター設定の変更が反映されない][9]を参照してください。

## 通知の問題 {#notification-issues}

モニターが期待どおりに動作しているにもかかわらず不要な通知が生成される場合は、次の方法で通知を減らしたり抑制したりできます。

- 状態が急速に変化するモニターについては、アラート疲労を最小限に抑える方法として[アラートのフラッピングを軽減する][13]を参照してください。
- 予期されている、または組織にとって有用ではないアラートについては、[ダウンタイム][14]を使用して不要な通知を抑制します。
- アラートルーティングを制御するには、[テンプレート変数][15]を使用し、[条件付き変数][16]で {{< ui >}}warning{{< /ui >}} または {{< ui >}}alert{{< /ui >}} の状態を分離します。

### 通知が届かない {#missing-notifications}

通知が適切に配信されていないと思われる場合は、以下の項目を確認して、通知が配信可能であることを確認します。

- 受信者の[メール設定][17]を確認し、{{< ui >}}Notification from monitor alerts{{< /ui >}} がチェックされていることを確認します。
- [Events Explorer][18] で `@evt.type:integration_sync_failure` を検索します。Datadog は、Slack、Microsoft Teams、PagerDuty、Opsgenie、または Webhook への通知失敗など、インテグレーションへの送信時に発生するエラーに対してこのイベントタイプを使用します。タイトルはインテグレーションによって異なるため、イベントのタイトルとメッセージを確認して、影響を受ける送信先を特定します。
- メール通知ではこれらのイベントは作成されません。

### Opsgenie のマルチ通知 {#opsgenie-multi-notifications}

モニターで複数の `@opsgenie-[...]` 通知を使用している場合、それらの通知を同じエイリアスで Opsgenie に送信します。[Opsgenie 機能][19]により、Opsgenie は重複とみなされるものを破棄します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/monitors/configuration/?tabs=thresholdalert#no-data
[2]: /ja/monitors/status/#history
[3]: /ja/monitors/guide/monitor-arithmetic-and-sparse-metrics/
[4]: /ja/monitors/configuration/?tabs=thresholdalert#auto-resolve
[5]: /ja/monitors/configuration/?tabs=thresholdalert#set-alert-conditions
[6]: /ja/monitors/types
[7]: /ja/monitors/guide/as-count-in-monitor-evaluations/
[8]: /ja/monitors/guide/recovery-thresholds/#behavior
[9]: /ja/monitors/guide/why-did-my-monitor-settings-change-not-take-effect
[10]: /ja/monitors/configuration/?tabs=thresholdalert#new-group-delay
[11]: /ja/monitors/configuration/?tabs=thresholdalert#evaluation-delay
[12]: /ja/integrations/faq/cloud-metric-delay/
[13]: /ja/monitors/guide/reduce-alert-flapping/
[14]: /ja/monitors/guide/suppress-alert-with-downtimes/
[15]: /ja/monitors/notify/variables/?tab=is_alert&tabs=is_alert#template-variables
[16]: /ja/monitors/notify/variables/?tab=is_alert&tabs=is_alert#conditional-variables
[17]: /ja/account_management/#preferences
[18]: /ja/events/explorer/
[19]: https://docs.opsgenie.com/docs/alert-deduplication
[20]: /ja/notebooks
[21]: /ja/dashboards/functions/rollup/#rollups-in-monitors
[22]: /ja/monitors/guide/monitor_aggregators/
[23]: /ja/monitors/configuration/?tab=thresholdalert#group-retention-time
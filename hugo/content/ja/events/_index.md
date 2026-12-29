---
aliases:
- /ja/guides/eventcorrelation/
- /ja/guides/markdown/
- /ja/service_management/events/
further_reading:
- link: /api/latest/events/
  tag: ドキュメント
  text: Datadog Events API
- link: /events/guides/recommended_event_tags/
  tag: ドキュメント
  text: イベントタグ付けのベストプラクティス
- link: https://www.datadoghq.com/blog/identify-sensitive-data-leakage-in-apm-rum-with-sensitive-data-scanner/
  tag: ブログ
  text: Sensitive Data Scanner を使用して Events 内の機密データを特定し、マスキングする
- link: https://app.datadoghq.com/event/settings/quick-start
  tag: アプリ
  text: クイックスタートガイド
- link: https://www.datadoghq.com/blog/datadog-event-management
  tag: ブログ
  text: AIOps を活用した Event Management でアラートの集計、関連付けを行い、アラートに迅速に対応する
- link: https://www.datadoghq.com/blog/datadog-service-management/
  tag: ブログ
  text: Datadog Service Management で高いサービス可用性を確保する
title: Event Management
---
{{< img src="events/correlation/event_management.png" alt="Event Management とは" style="width:100%;" >}}

## 概要 {#overview}

任意のソースからのイベントの取り込み、エンリッチメント、正規化、関連付けを行って、実用的なインサイトを取得します。Datadog は、モニター、Watchdog、Error Tracking を含むさまざまな製品から自動的にイベントを作成します。Agent やインストール済みのインテグレーションから生成されたイベントを追跡することもできます。Event Management は、サードパーティからのアラートイベント、変更リクエスト、デプロイメント、構成変更など、あらゆるソースからのイベントを取り込むことができます。

100 を超える Datadog インテグレーションがイベント収集をサポートしています。これには、[Kubernetes][1]、[Docker][2]、[Jenkins][3]、[Chef][4]、[Puppet][5]、[Amazon ECS][6] または [Autoscaling][7]、[Sentry][8]、[Nagios][9] などがあります。

<div class="alert alert-tip">Datadog のグローバル検索から Event Management ページを開くには、<kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> キーを押して、 <code>event explorer</code>を検索します。</div>

**2025 年 3 月 1 日より適用される、Datadog モニターイベントの `aggregation_key` の更新:** Datadog モニターイベントの `aggregation_key` は、各 Monitor ID に固有です。3 月 1 日より、このキーには Monitor Group も含まれ、*Monitor ID と Monitor Group* の組み合わせごとに固有となります。ダッシュボードクエリまたはイベント API でモニターイベント `aggregation_key` を使用している場合は、`@monitor.id` を使用するように移行する必要があります。ご不明な点がありましたら、[サポート][10]までお問い合わせください。

## コンポーネント {#components}

{{< whatsnext desc="Event Management の機能:">}}
    {{< nextlink href="/events/ingest/" >}}<u>イベントの取り込み</u> - Datadog にイベントを送信する方法を学ぶ{{< /nextlink >}}
     {{< nextlink href="/events/triage_inbox" >}}<u>トリアージ受信トレイ</u> - インシデントのトリアージ、調査、コラボレーション、解決を行う{{< /nextlink >}}
     {{< nextlink href="/events/pipelines_and_processors/">}}<u>パイプラインとプロセッサー</u> - イベントのエンリッチメントと正規化を行う{{< /nextlink >}}
    {{< nextlink href="/events/explorer/" >}}<u>Events Explorer</u> - Datadog に送信されるイベントの表示、検索、通知の送信を行う{{< /nextlink >}}
    {{< nextlink href="/events/guides/usage/" >}}<u>イベントの使用</u> - イベントの分析、調査、監視を行う {{< /nextlink >}}
    {{< nextlink href="/events/correlation/" >}}<u>関連付け</u> - アラート疲れを軽減し、受信するチケット/通知の数を削減する {{< /nextlink >}}

{{< /whatsnext >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/kubernetes/#event-collection
[2]: /ja/agent/docker/#events
[3]: /ja/integrations/jenkins/#events
[4]: /ja/integrations/chef/#report-handler
[5]: /ja/integrations/puppet/#events
[6]: /ja/integrations/amazon_ecs/#events
[7]: /ja/integrations/amazon_auto_scaling/#events
[8]: /ja/integrations/sentry/
[9]: /ja/integrations/nagios/#events
[10]: /ja/help/
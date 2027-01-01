---
aliases:
- /ja/partners/delivering-value/
description: Datadog にデータが流れ始めた後の推奨手順
title: 価値の提供
---
データインジェストを設定した後、クライアントにとっての価値を最大化するために、さらにいくつかの手順を実行できます。ここでは、焦点を当てるべきいくつかの重要な領域を紹介します。

## モニターとダウンタイムの設定 {#setting-up-monitors-and-downtimes}

モニターとアラートは、確認や対応が必要な特定のシステムやサービスに担当者の注意を向けます。アラートを生成するために、Datadog は以下を提供します。
- モニター - アラート条件の定義
- ダウンタイム - アラートを発生させる、または抑制する期間

モニターの概念全般について理解を深めるには、以下のリソースを参照してください。
- [Alerting][1]
- [モニタリングの基礎 - 重要なことへのアラート][2] (ブログ)。
- [モニタリング入門][3] (トレーニング)。

### モニターの移行 {#monitor-migrations}

サービスプロバイダーは、クライアントを別のモニタリングまたはオブザーバビリティプラットフォームから Datadog へ移行する必要があることがよくあります。そのような場合、以前のソリューションにあるすべてのモニターを Datadog でそのまま再現するのが妥当と思えるかもしれません。このアプローチでは、Datadog の最も有用な機能の多くが使用されないままになることがよくあります。特に、問題の検出や解決時間を短縮したり、アラート疲れを軽減したりする機能を活用し損ねないようにしてください。

移行プロジェクトを開始する前に、既存のアラートとしきい値の定義を見直し、以下の質問への答えを確認します。
- そのメトリクスには時間的な変動がありますか？[異常検知モニター][4] の方が適したアプローチかもしれません。
- そのメトリクスには負荷に基づいた変動がありますか？メトリクスと負荷を示すメトリクスを組み合わせる [算術演算モニター][5] が最適かもしれません。例えば、サービスを利用するユーザーが増えると、システムへの負荷が高くなる可能性があります。
- メトリクスの絶対値よりも変化率の方が重要ではありませんか？[変化モニター][6] または [予測モニター][7] が最適かもしれません。
- メトリクスの値そのものよりも、他のホストやエンティティの値と異なっているかどうかが重要ではありませんか？例えば、クラスター内の1つのノードで高レイテンシーが発生している一方で、他のノードでは発生していないということはありませんか？このシナリオでは、[外れ値モニター][8] が最善のアプローチです。
- 複数のメトリクスを組み合わせた場合にのみ、対応が必要な状況が示されますか？[複合モニター][9] は、スクリプトを必要としない解決策を提供します。

### プログラムによるモニター管理 {#programmatic-monitor-management}

サービスプロバイダーとして、自社とクライアントのモニターを管理するには、以下のいずれかの方法でプログラムから行うのが最適です。
- [Datadog Monitors API][10]
- Terraform
  - [Terraform を使用して Datadog リソースを管理する方法][11] (動画)
  - [Terraform Datadog プロバイダーによるモニタリングの自動化][12] (HashiCorp チュートリアル)

多数のモニターを容易に管理できるよう、必ず [モニターにタグを付けて][13] ください。

### モニターテンプレート {#monitor-templates}

お客様が運用しているテクノロジーの中には、経験があまりないものがあるかもしれません。[Datadog Monitor Templates][14] を使用すると、新しいテクノロジーの監視を迅速かつ安心して開始できます。

モニターの詳細については、以下を参照してください。
- [モニターの管理][15]
- [モニター][16]
- [タグ値を使用した動的アラートの作成][17] (動画)
- [モニター設定の変更が反映されない][18]

### ダウンタイム {#downtimes}

モニターとアラートに関する一般的な問題の 1 つは、過剰なアラームや通知によってアラームに対する感度が低下するアラート疲れです。アラート疲れに対処する1つの方法は、誤検知アラームの数を制限することです。これは、計画的なシステムシャットダウン、メンテナンス、アップグレード期間など、管理された状況において特に重要です。

Datadog のダウンタイムを使用すると、自社とクライアントは計画的な (または臨時の) メンテナンス中にモニターをミュートできます。

ダウンタイムの管理、特にプログラムによる管理の詳細については、以下を参照してください。
- [ダウンタイム][19]
- [計画的なダウンタイム中に Datadog アラートをミュートする][20] (ブログ)
- [Terraform を使用した Datadog の管理][21] (ブログ)
- [Downtime API][22]
- [ダウンタイム中だったモニターからのアラートを防止する][23]

### 通知 {#notifications}

通知に関する一般的なガイドラインをいくつか紹介します。
- アラートは積極的に、担当者の呼び出しは慎重に
- 原因ではなく、症状に基づいて担当者を呼び出す

Datadog は、自社やクライアントが重要なアラートについてユーザーに通知するためのさまざまなチャネルを提供します。

- メール通知
- 次のようなインテグレーション:
  - [Slack][24]
  - [PagerDuty][25]
  - [ServiceNow][27]
  - [Google Chat][28]
  - [Microsoft Teams][29]
  - その他 [多数のインテグレーション][19]

汎用的な [Webhooks インテグレーション][30] を使用して、任意の REST API を呼び出すこともできます。Webhooks インテグレーションを使用すると、ユーザーへの通知だけでなく、自動修復ワークフローをトリガーすることもできます。

通知の詳細については、以下を参照してください。
- [通知][31]
- [Webhooks と Twilio を使用した SMS アラートの送信][32] (ブログ)

## ダッシュボードを使用した可視化の設定 {#setting-up-visualizations-with-dashboards}

可視化は、複雑な技術スタックや収集される膨大なメトリクスとイベントの全体像をクライアントに明確に伝えるための優れた方法です。ダッシュボードは、自社またはクライアントがモニターから通知を受けた潜在的な問題を調査する際の出発点となります。

### すぐに使えるダッシュボード {#out-of-the-box-dashboards}

Agent または Cloud Integration を設定すると、Datadog は新しく統合されたサービスやテクノロジー向けのすぐに使えるダッシュボードを自動的に有効にし、すぐに状況を把握できるようにします。すぐに使えるダッシュボードを複製することもでき、カスタムダッシュボードを作成する際の優れた出発点となります。

### カスタムダッシュボードの構築 {#building-custom-dashboards}

さまざまなペルソナに合わせたビジネス中心の視点を提供することで、付加価値を高め、競合他社との差別化を図ることができます。

ダッシュボードを構築する際に考慮すべき、ダッシュボードのベストプラクティスをいくつか紹介します。
- リソースメトリクスを重視しすぎず、ワークメトリクスに焦点を当てます。違いを理解するには、[モニタリングの基礎: 適切なデータの収集][33] (ブログ) を参照します。
- [イベントオーバーレイ][34] を使用して、メトリクスとイベントを関連付けます。
- ダッシュボードに表示されるデータと、ダッシュボードが問題を示した場合の対処方法を、[フリーテキスト情報][35] を使って注記します。

ダッシュボードの詳細については、以下を参照してください。
- [より良いダッシュボードの構築][36] (トレーニング)
- [Datadog Notebooks][37] 機能を使用して、探索的にデータを収集し、ダッシュボードの下書きを作成します。
- [Datadog でデータセンターとネットワークを監視する][38] (ブログ)
- [関連付けられたテンプレート変数を使用する][39] (ブログ)
- [Datadog ダッシュボード API][40]
- [Terraform と Datadog でオブザーバビリティをコードとして構成する][41] (HashiCorp ウェビナー)

### Datadog にアクセスできないユーザー向けの可視化 {#visualizations-for-users-without-datadog-access}

ビジネスモデルによっては、クライアント自身が Datadog にアクセスする必要がない場合があります。それでも、クライアントに Datadog の可視化情報を提供したい場合があります。Datadog の可視化情報を提供するには、以下の方法があります。
- [ダッシュボードの共有][42]: 読み取り専用ダッシュボードへの公開 URL を共有してクライアントにステータスページを提供するか、個別のメールアドレスを使用してダッシュボードを非公開で共有します。
  - サービスプロバイダーとして、ビジネスを拡張できる必要があります。[Datadog の API を使用した共有ダッシュボードの管理][40] が最も効率的な方法です。
- 埋め込み可能なグラフ: Datadog の情報を表示したいクライアントポータルがある場合は、埋め込み可能なグラフが最適です。パラメーターを使用すると、ニーズに合わせてデータをフィルタリングできます。詳細については、以下を参照してください。
  - [埋め込み可能なグラフ API][43]
  - [テンプレート変数を使用した埋め込み可能なグラフ][44]

### サービスレベル目標の設定 {#setting-up-service-level-objectives}

サービスの品質とレベルを、透明性のある方法でクライアントに継続的に提示することをお勧めします。サービスレベル目標 (SLO) は、クライアントに代わってサービス品質を監視および可視化するための優れた方法であり、クライアントが社内でサービスレベルに基づくレポートを導入するのにも役立ちます。

SLO の設定および管理を行う際に、以下の資料が役立つ場合があります。
- まず、[Service Level Objectives 101: Establishing Effective SLOs][45] (ブログ) を参照します。
- [SLO Checklist][46]
- [Datadog で SLO を管理するためのベストプラクティス][47] (ブログ)
- [Datadog ですべての SLO のステータスを追跡する][48] (ブログ)
- [Datadog SLO API][49]

## Watchdog の使用 {#using-watchdog}

Watchdog は、アプリケーションやインフラストラクチャの潜在的な問題を自動的に検出するアルゴリズム機能です。

Watchdog が新たな異常を検出したときに通知されるよう、自社のスタッフまたはクライアント向けに Watchdog Monitor を設定します。

詳細については、[Watchdog][50] を参照してください。

## 次のステップ{#whats-next}

[Billing and Usage Reporting][51] を使用して、複数組織のアカウント設定で Datadog プラットフォームのクライアントごとの利用状況と全体の利用状況を監視する方法を確認します。

[1]: /ja/monitors
[2]: https://www.datadoghq.com/blog/monitoring-101-alerting/
[3]: https://learn.datadoghq.com/courses/introduction-to-observability
[4]: /ja/monitors/types/anomaly/
[5]: /ja/monitors/guide/monitor-arithmetic-and-sparse-metrics/
[6]: /ja/monitors/types/metric/?tab=change
[7]: /ja/monitors/types/forecasts/?tab=linear
[8]: /ja/monitors/types/outlier/?tab=dbscan
[9]: /ja/monitors/types/composite/
[10]: /ja/api/latest/monitors/
[11]: https://www.youtube.com/watch?v=Ell_kU4gEGI
[12]: https://learn.hashicorp.com/tutorials/terraform/datadog-provider
[13]: https://www.datadoghq.com/blog/tagging-best-practices-monitors/
[14]: /ja/monitors/templates/
[15]: /ja/monitors/manage/
[16]: /ja/monitors/
[17]: https://www.youtube.com/watch?v=Ma5pr-u9bjk
[18]: /ja/monitors/guide/why-did-my-monitor-settings-change-not-take-effect/
[19]: /ja/monitors/downtimes/
[20]: https://www.datadoghq.com/blog/mute-datadog-alerts-planned-downtime/
[21]: https://www.datadoghq.com/blog/managing-datadog-with-terraform/
[22]: /ja/api/latest/downtimes/
[23]: /ja/monitors/guide/prevent-alerts-from-monitors-that-were-in-downtime/
[24]: /ja/integrations/slack/?tab=slackapplication
[25]: /ja/integrations/pagerduty/
[27]: /ja/integrations/servicenow/
[28]: /ja/integrations/google_hangouts_chat/
[29]: /ja/integrations/microsoft_teams/
[30]: /ja/integrations/webhooks/
[31]: /ja/monitors/notify/
[32]: https://www.datadoghq.com/blog/send-alerts-sms-customizable-webhooks-twilio/
[33]: https://www.datadoghq.com/blog/monitoring-101-collecting-data/
[34]: /ja/dashboards/widgets/timeseries/
[35]: /ja/dashboards/widgets/free_text/
[36]: https://learn.datadoghq.com/courses/building-better-dashboards
[37]: /ja/notebooks/
[38]: https://www.datadoghq.com/blog/network-device-monitoring/
[39]: https://www.datadoghq.com/blog/template-variable-associated-values/
[40]: /ja/api/latest/dashboards/
[41]: https://www.hashicorp.com/resources/configure-observability-as-code-with-terraform-and-datadog
[42]: /ja/dashboards/sharing/
[43]: /ja/api/latest/embeddable-graphs/
[44]: /ja/dashboards/guide/embeddable-graphs-with-template-variables/
[45]: https://www.datadoghq.com/blog/establishing-service-level-objectives/
[46]: /ja/service_level_objectives/guide/slo-checklist
[47]: https://www.datadoghq.com/blog/define-and-manage-slos/
[48]: https://www.datadoghq.com/blog/slo-monitoring-tracking/
[49]: /ja/api/latest/service-level-objectives/
[50]: /ja/monitors/types/watchdog/
[51]: /ja/partners/billing-and-usage-reporting/
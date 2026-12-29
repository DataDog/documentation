---
aliases:
- /ja/cloud-siem/getting_started/
- /ja/security_monitoring/getting_started/
- /ja/security_platform/security_monitoring/
- /ja/security_platform/security_monitoring/getting_started
- /ja/security_platform/getting_started/
- /ja/security_platform/cloud_siem/getting_started/
- /ja/security/cloud_siem/getting_started/
- /ja/getting_started/cloud_siem
description: Datadog Cloud SIEM をセットアップして、リアルタイムの脅威検知を行う方法を学びます。ログの取り込みを設定し、検知ルールを有効にして、包括的な監視のためにセキュリティシグナルを調査します。
further_reading:
- link: https://learn.datadoghq.com/courses/intro-to-cloud-siem
  tag: ラーニングセンター
  text: Cloud SIEM 入門コース
- link: https://www.datadoghq.com/blog/automate-security-tasks-with-workflows-and-cloud-siem/
  tag: ブログ
  text: Datadog Workflows と Cloud SIEM を使用した一般的なセキュリティタスクの自動化と脅威への先回りした対応
- link: https://app.datadoghq.com/workflow/blueprints?selected_category=SECURITY
  tag: アプリ
  text: Workflows セキュリティブループリントによる対応の自動化
- link: /security/cloud_siem/guide/aws-config-guide-for-cloud-siem/
  tag: ドキュメント
  text: Cloud SIEM 向け AWS 設定ガイド
- link: /security/cloud_siem/guide/google-cloud-config-guide-for-cloud-siem/
  tag: ドキュメント
  text: Cloud SIEM 向け Google Cloud 設定ガイド
- link: /security/cloud_siem/guide/azure-config-guide-for-cloud-siem/
  tag: ドキュメント
  text: Cloud SIEM 向け Azure 設定ガイド
- link: /security/notifications/variables/
  tag: ドキュメント
  text: 通知をカスタマイズするための通知変数について詳しく学びます。
- link: https://dtdg.co/fe
  tag: 基盤の有効化
  text: インタラクティブなセッションに参加して、セキュリティと脅威検知を強化します。
- link: https://securitylabs.datadoghq.com/
  tag: Security Labs
  text: Datadog の Security Labs でセキュリティ関連のトピックを読めます。
- link: https://www.datadoghq.com/blog/content-packs/
  tag: ブログ
  text: Cloud SIEM Content Packs を使用して、セキュリティログを簡単に取り込み、監視します。
title: Cloud SIEM を使い始める
---
## 概要 {#overview}

[Datadog Cloud SIEM][1] は、アプリケーションやインフラストラクチャに対する脅威をリアルタイムで検知します。こうした脅威には、標的型攻撃、脅威インテリジェンスにリストされている IP(インターネットプロトコル) アドレスとシステムとの通信、安全でない構成などが含まれます。検知されるとシグナルが生成され、チームに通知を送信できます。

このガイドでは、Cloud SIEM を使い始めるためのベストプラクティスを説明します。

## フェーズ 1: セットアップ {#phase-1-setup}

1. [ログの取り込み][2]を設定して、ソースからログを収集します。[ログ管理のベストプラクティス][3]を確認します。

    [すぐに使えるインテグレーションパイプライン][4]を使用して、より多くの {{< translate key="integration_count" >}} インテグレーションからログを収集するか、[カスタムログパイプラインを作成][5]して以下を送信できます: 

    - [Cloud Audit logs][6]
    - [Identity Provider logs][7]
    - SaaS and Workspace logs
    - Third-party security integrations (for example, Amazon GuardDuty)

2. Enable [Cloud SIEM][8].
3. 重要なセキュリティログソース向けのすぐに使えるコンテンツを提供する [Content Packs][9] を選択し、設定します。
4. Cloud SIEM で分析する [追加のログソース][10] を選択し、設定します。
5. {{< ui >}}Activate{{< /ui >}}をクリックします。カスタム Cloud SIEM ログインデックス (`cloud-siem-xxxx`) が作成されます。
6. `cloud-siem-xxxx`インデックスが、セキュリティログに一致するフィルターを持つ他のどのログインデックスよりも上にあることを確認します。そうでない場合、または Cloud SIEM セットアップページに「The Cloud SIEM index is not in the first position」という警告が表示される場合は、[Cloud SIEM インデックスの順序を変更](#reorder-the-cloud-siem-index)します。

### Cloud SIEM インデックスの並べ替え {#reorder-the-cloud-siem-index}

Datadog は、取り込まれた各ログを、一致する [フィルター][27] を持つ最初のインデックスに送信します。`cloud-siem-xxxx`より上にあるインデックスにセキュリティログと一致するフィルターがある場合、そのインデックスが代わりにログを受信し、Cloud SIEM はそれらを分析しません。この場合、Content Packs は `Waiting for logs` ステータスのままになります。これは、セットアップページにインデックス位置に関する警告が表示されない場合でも発生する可能性があります。

Cloud SIEM がセキュリティログを確実に受信できるように、`cloud-siem-xxxx`を最初の位置、または少なくともセキュリティログソースと重複するフィルターを持つすべてのインデックスより上に移動します。

<div class="alert alert-info">セットアップページに警告が表示されない場合は、{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > <a href="https://app.datadoghq.com/logs/pipelines/indexes">{{< ui >}}Indexes{{< /ui >}}</a> の順に進み、インデックスの {{< ui >}}Move to{{< /ui >}} アイコンをクリックして、 <code>cloud-siem-xxxx</code> 手順 3 に進みます。</div>

1. {{< ui >}}Reorder index in Logs Configuration{{< /ui >}}をクリックします。

{{< img src="getting_started/cloud_siem/cloud-siem-setup-warning.png" alt="インデックス設定に注意が必要であることを示す黄色の警告ボックス" style="width:80%;">}}

2. モーダルのタイトルが「Move cloud-siem-xxxx to...」となっていること、およびインデックス列の `cloud-siem-xxxx` テキストが薄紫色であることを確認します。

{{< img src="getting_started/cloud_siem/move-index-modal.png" alt="cloud-siem-xxxx インデックスが最後に表示されている「Move cloud-siem-xxxx」モーダル" style="width:60%;">}}

3. インデックスの新しい配置を選択するには、`cloud-siem-xxxx` を配置したい位置にあるインデックスの上端の線をクリックします。たとえば、`cloud-siem-xxxx` インデックスを最初のインデックスにする場合は、現在の最初のインデックスの *上* にある線をクリックします。新しい位置が太い青色の線で強調表示されます。

{{< img src="getting_started/cloud_siem/move-index-highlight.png" alt="最初のインデックスの先頭に青い線が表示されている「Move cloud-siem-xxxx」モーダル" style="width:65%;">}}

4. 「Select the new placement of your index: Position 1」というテキストで、選択した位置を確認できます。{{< ui >}}Move{{< /ui >}}をクリックします。

5. 警告テキストを確認します。変更内容に問題がなければ、{{< ui >}}Reorder{{< /ui >}}をクリックします。

6. インデックスの順序を確認し、`cloud-siem-xxxx`インデックスが目的の位置にあることを確認します。インデックスを移動する場合は、{{< ui >}}Move to{{< /ui >}} アイコンをクリックし、手順 3 から 5 に従います。

7. [Cloud SIEM セットアップページ][11]に戻ります。

これで Cloud SIEM インデックスは最初の位置にあるはずです。セットアップページにインデックス位置に関する警告が引き続き表示される場合は、数分待ってからブラウザを更新します。

インデックスを最初の位置に移動したら、[Content Packs][11] と [その他のログソース][11] の設定とステータスを確認します。警告またはエラーが表示されている各インテグレーションをクリックし、指示に従って問題を解決します。

## フェーズ 2: シグナルの探索 {#phase-2-signal-exploration}

1. 環境内の脅威の検知をすぐに開始する [すぐに使える検知ルール][12] を確認します。検知ルールは、検知範囲を最大化するために、処理されたすべてのログに適用されます。詳細については、[検知ルール][13]のドキュメントを参照してください。

2. [セキュリティシグナル][14]を探索します。検知ルールで脅威が検知されると、セキュリティシグナルが生成されます。詳細については、[セキュリティシグナル][15]のドキュメントを参照してください。

    - シグナルが生成されたときに通知するように[通知ルールを設定][16]します。Slack、Jira、メール、Webhook、その他のインテグレーションを使用して通知できます。詳細については、[通知ルール][17]のドキュメントを参照してください。
    - Cloud SIEM ダッシュボードで [レポートをスケジュール][18] し、最も重要なセキュリティ脅威の概要を定期的に受け取ります。非推奨となった Weekly Security Digest を置き換えるには、[Weekly Security Digest からスケジュール済みレポートへの移行][28]を参照してください。

## フェーズ 3: 調査 {#phase-3-investigation}

1. より迅速な修復のために[Investigator][19]を探索します。詳細については、[Investigator][20]のドキュメントを参照してください。
2. 調査、レポート作成、監視には、[すぐに使えるダッシュボード][21]を使用するか、[独自のダッシュボードを作成][22]してください。

## フェーズ 4: カスタマイズ {#phase-4-customization}

1. ノイズを減らすために、[抑制ルール][23]を設定します。
2. [カスタム検知ルール][24]を作成します。[検知ルール作成のベストプラクティス][25]を確認します。

## Cloud SIEM の無効化 {#disable-cloud-siem}

Cloud SIEM を無効にするには、[サポート][26]にお問い合わせください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/cloud_siem/
[2]: https://app.datadoghq.com/security/configuration/siem/log-sources
[3]: /ja/logs/guide/best-practices-for-log-management/
[4]: /ja/integrations/
[5]: /ja/logs/log_configuration/pipelines/
[6]: https://www.datadoghq.com/blog/monitoring-cloudtrail-logs/
[7]: https://www.datadoghq.com/blog/how-to-monitor-authentication-logs/
[8]: https://app.datadoghq.com/security/siem/intro
[9]: https://app.datadoghq.com/security/siem/content-packs
[10]: https://app.datadoghq.com/security/configuration/siem/log-sources
[11]: https://app.datadoghq.com/security/configuration/siem/setup
[12]: /ja/security/default_rules/#cat-cloud-siem-log-detection
[13]: /ja/security/detection_rules/
[14]: https://app.datadoghq.com/security/siem/signals?query=%40workflow.rule.type%3A%28%22Log%20Detection%22%20OR%20%22Signal%20Correlation%22%29&column=time&order=desc&view=signal&viz=stream&start=1676321431953&end=1676407831953&paused=false
[15]: /ja/security/cloud_siem/triage_and_investigate/investigate_security_signals
[16]: https://app.datadoghq.com/security/configuration/notification-rules
[17]: /ja/security/notifications/rules/
[18]: /ja/dashboards/sharing/scheduled_reports/
[19]: https://app.datadoghq.com/security/siem/investigator/
[20]: /ja/security/cloud_siem/triage_and_investigate/investigator
[21]: https://app.datadoghq.com/dashboard/lists/preset/100
[22]: /ja/dashboards/#overview
[23]: /ja/security/suppressions/
[24]: /ja/security/cloud_siem/detect_and_monitor/custom_detection_rules/
[25]: https://www.datadoghq.com/blog/writing-datadog-security-detection-rules/
[26]: /ja/help/
[27]: /ja/logs/log_configuration/indexes/#indexes-filters
[28]: /ja/security/guide/weekly_digest_to_scheduled_reports/
---
aliases:
- /ja/security_platform/guide/aws-config-guide-for-cloud-siem
- /ja/security_platform/cloud_siem/guide/aws-config-guide-for-cloud-siem
further_reading:
- link: /security/default_rules/#cat-cloud-siem-log-detection
  tag: ドキュメント
  text: Cloud SIEM のデフォルト検出ルールの確認
- link: /security/cloud_siem/triage_and_investigate/investigate_security_signals
  tag: ドキュメント
  text: セキュリティシグナルエクスプローラーについて学ぶ
- link: /security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule
  tag: ドキュメント
  text: カスタム検出ルールを作成する
- link: /getting_started/integrations/aws/
  tag: ドキュメント
  text: AWS の概要
- link: /logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/
  tag: ドキュメント
  text: Datadog の Lambda 関数で AWS サービスのログを送信する
- link: /logs/explorer/
  tag: ドキュメント
  text: ログの探索方法
- link: https://learn.datadoghq.com/courses/cloud-siem-configure-aws
  tag: ラーニングセンター
  text: AWS 用の Cloud SIEM を構成する
title: Cloud SIEM のための AWS 構成ガイド
---
## 概要 {#overview}

Cloud SIEM は、標的型攻撃、脅威インテリジェンスに掲載された IP と自社システムとの通信、安全でない構成などの脅威を検出するために、Datadog で処理されたすべてのログに検出ルールを適用します。脅威は、トリアージのために [Security Signals エクスプローラー][1] に Security Signals として表示されます。

このガイドでは、AWS CloudTrail のログから脅威の検出を開始できるように、次の手順を説明します。

1. [Datadog の AWS インテグレーションをセットアップする](#set-up-aws-integration-using-cloudformation)
2. [Enable AWS CloudTrail logs](#enable-aws-cloudtrail-logging)
3. [AWS CloudTrail のログを Datadog に送信する](#send-aws-cloudtrail-logs-to-datadog)
4. [Cloud SIEM で Security Signals のトリアージを行う](#use-cloud-siem-to-triage-security-signals)

## CloudFormation を使った AWS インテグレーションの設定 {#set-up-aws-integration-using-cloudformation}

{{% cloud-siem-aws-setup-cloudformation %}}

## Enable AWS CloudTrail logging {#enable-aws-cloudtrail-logging}

{{% cloud-siem-aws-cloudtrail-enable %}}

## Send AWS CloudTrail logs to Datadog {#send-aws-cloudtrail-logs-to-datadog}

{{% cloud-siem-aws-cloudtrail-send-logs %}}

## Cloud SIEM で Security Signals のトリアージを行う {#use-cloud-siem-to-triage-security-signals}

Cloud SIEM は、設定したばかりの CloudTrail ログを含む、処理されたすべてのログに、すぐに使える検出ルールを適用します。Detection Rule によって脅威が検出されると、Security Signal が生成され、Security Signals エクスプローラーで表示できます。

- [Cloud SIEM Signals エクスプローラー][9] に移動して、脅威を表示し、トリアージします。詳細については、[Security Signals エクスプローラー][10] を参照してください。
- また、[AWS CloudTrail ダッシュボード][11]を使って、異常なアクティビティを調査することも可能です。
- ログに適用される[すぐに使える検出ルール][12]をご覧ください。
- [新しいルール][13]を作成し、特定のユースケースにマッチした脅威を検出することができます。

Cloud SIEM は処理されたすべてのログに検出ルールを適用するため、[Kubernetes 監査ログ][15]やその他のソースからのログを脅威検出のために収集する方法については、[アプリ内の手順][14]を参照してください。また、さまざまな [AWS サービス][16]を有効にして S3 バケットにログを記録し、脅威監視のために Datadog に送信することもできます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/signals?query=%40workflow.rule.type%3A%22Log%20Detection%22
[9]: https://app.datadoghq.com/security/siem/signals?query=%40workflow.rule.type%3A%28%22Log%20Detection%22%29%20&column=time&order=desc
[10]: /ja/security/cloud_siem/triage_and_investigate/investigate_security_signals
[11]: https://app.datadoghq.com/dash/integration/30459/aws-cloudtrail
[12]: https://docs.datadoghq.com/ja/security/default_rules/#cat-cloud-siem
[13]: https://docs.datadoghq.com/ja/security/detection_rules/
[14]: https://app.datadoghq.com/security/configuration?detect-threats=apache&secure-cloud-environment=amazon-web-services&secure-hosts-and-containers=kubernetes&selected-products=security_monitoring
[15]: https://docs.datadoghq.com/ja/integrations/kubernetes_audit_logs/
[16]: https://docs.datadoghq.com/ja/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/?tab=awsconsole#enable-logging-for-your-aws-service
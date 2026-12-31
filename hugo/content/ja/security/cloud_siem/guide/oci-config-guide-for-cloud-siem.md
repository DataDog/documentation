---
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
title: Cloud SIEM の OCI 構成ガイド
---
## 概要{#overview}

Cloud SIEM は、Datadog で処理されるすべてのログに検出ルールを適用し、標的型攻撃、脅威インテリジェンスにリストされている IP との通信、安全でないリソースの変更などの脅威を検出します。検出された脅威は、トリアージのために Security Signals として Security Signals Explorer に表示されます。

このガイドでは、OCI Audit ログを使用して脅威の検出を開始するための以下の手順を説明します。

1. [Datadog の OCI インテグレーションをセットアップする](#set-up-datadogs-oci-integration)  
2. [ログ収集の有効化](#enable-log-collection)
3. [Cloud SIEM で Security Signals のトリアージを行う](#use-cloud-siem-to-triage-security-signals)

## Datadog の OCI インテグレーションをセットアップする {#set-up-datadogs-oci-integration}

QuickStart（推奨）または Terraform メソッドを使用して、Datadog の [OCI インテグレーション][5]をセットアップしてください。

## ログ収集の有効化{#enable-log-collection}

Datadog OCI インテグレーションタイルでログ収集が有効になっていることを確認してください。

{{< img src="security/cloud_siem/guide/oci_config_guide/oci_logs_enabled.png" alt="ログ収集が有効になっている Datadog の OCI インテグレーションタイル" style="width:90%;" >}}

## Cloud SIEM で Security Signals のトリアージを行う {#use-cloud-siem-to-triage-security-signals}

Cloud SIEM は、OCI Audit ログを含む、処理されたすべてのログにすぐに使える検出ルールを適用します。検出ルールによって脅威が検出されると、Security Signal が生成され、Security Signals Explorer で表示できます。

- [Cloud SIEM Signals Explorer][1] に移動して、脅威を表示し、トリアージしてください。詳細については、[Security Signals の調査][2]を参照してください。 
- ログに適用される[すぐに使える検出ルール][3]をご覧ください。 
- 特定のユースケースに合致する脅威を検出するために、[ルールを作成][4]してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/siem/signals
[2]: /ja/security/cloud_siem/triage_and_investigate/investigate_security_signals/
[3]: /ja/security/default_rules/#cat-cloud-siem
[4]: /ja/security/detection_rules/#create-detection-rules
[5]: /ja/integrations/oracle-cloud-infrastructure/?tab=createvcnrecommended
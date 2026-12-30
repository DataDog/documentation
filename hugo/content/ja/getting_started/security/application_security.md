---
aliases:
- /ja/security/security_monitoring/getting_started/
- /ja/getting_started/application_security
description: Datadog App and API Protection をセットアップして、Web アプリケーションと API を保護します。本番環境向けに脅威検知、コードセキュリティ、脆弱性スキャンを有効にします。
further_reading:
- link: /security/application_security/terms
  tag: ドキュメント
  text: App and API Protection の用語と概念
- link: /security/application_security/how-it-works
  tag: ドキュメント
  text: App and API Protection の仕組み
- link: https://dtdg.co/fe
  tag: 基盤の有効化
  text: インタラクティブセッションに参加してセキュリティと脅威検知を強化
- link: https://securitylabs.datadoghq.com/
  tag: セキュリティラボ
  text: Datadog によるセキュリティ調査、レポート、ヒント、動画
- link: https://learn.datadoghq.com/courses/app-protection-block-attacks
  tag: ラーニングセンター
  text: Application & API Protection でアプリケーション攻撃をブロックする
site_support_id: application_security_override
title: App and API Protection の利用を開始する
---
## 概要 {#overview}

Datadog App and API Protection (AAP) は、本番環境の Web アプリケーションと API の保護を支援します。
- Datadog は脅威検知機能により、コードレベルの脆弱性を標的とする攻撃や攻撃者からリアルタイムで保護します。
- [Code Security][28] を使用すると、Datadog はリポジトリや実行中のサービス内のコードおよびライブラリの脆弱性を検出し、開発から本番環境までエンドツーエンドの可視性を提供します。

このガイドでは、チームが AAP を導入して運用を開始するためのベストプラクティスを説明します。

## セキュリティリスクのあるサービスを特定する {#identify-services-that-have-security-risk}

**攻撃に対して脆弱なサービスや攻撃にさらされているサービス**のうち、AAP の導入が有効なものを特定します。[{{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Security{{< /ui >}} ページ][1]で、有効にするサービスを表示および選択します。

{{< img src="getting_started/appsec/ASM_activation_service_selection_v2.png" alt="[AAP Services](AAP サービス) ページの表示。[Vulnerabilities](脆弱性) が表示され、[Suspicious requests](不審なリクエスト) 列でソートされています。" style="width:100%;" >}}

これらのセキュリティインサイトは、APM によって報告されたデータから検出されます。これらのインサイトは、セキュリティ対策の優先順位付けに役立ちます。AAP は、サービス上のすべてのセキュリティリスクを特定して優先順位を付け、修復を支援します。

**注**: 脆弱性や不審なリクエストが報告されない場合は、サービスで新しいバージョンの Datadog SDK を使用していることを確認してください。[Security Catalog][2] から、任意のサービスのサイドパネルを開き、その {{< ui >}}Tracing Configuration{{< /ui >}} を確認します。

{{< img src="getting_started/appsec/ASM_Tracing_Configuration.png" alt="[APM Catalog](APM カタログ) ページの [Tracer Configuration](トレーサー設定) タブ。サービスで使用されている Datadog Agent と Datadog SDK のバージョンが強調表示されています。" style="width:100%;" >}}


## AAP を有効にする {#enable-aap}

### アプリ内ガイダンスを使用して AAP を有効にする {#enable-aap-with-in-app-instructions}
- アプリ内で App and API Protection を有効にするには、[{{< ui >}}App and API Protection{{< /ui >}} > {{< ui >}}Setup{{< /ui >}}][29] に移動します。
- アプリ内で Code Security を有効にするには、[{{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Setup{{< /ui >}}][29] に移動します。


<!-- On the [AAP landing page,][18] follow the instructions to get started. This includes:
- Guided selection of services that would benefit from AAP.
- Configuring your Datadog SDKs with an environment variable.
- Restarting your services. </br>

1. [**Get Started with AAP**](AAP の利用を開始) をクリックします。
2. [**Get Started**](開始する) を選択して、オープンソースライブラリの脆弱性を検出し (Software Composition Analysis)、コードレベルの脆弱性を見つけて修正し (Runtime Code Analysis)、対象サービスを見つけて脅威検知を有効にします (App and API Protection)。
3. 指示に従って AAP の使用を開始します。

   {{< img src="getting_started/appsec/asm_sca_setup.png" alt="Software Composition Analysis のセットアップページ。" style="width:100%;" >}} -->


### リモート構成で AAP を有効にする {#enable-aap-with-remote-configuration}
#### 前提条件: {#prerequisites}
- ホストまたはコンテナに Datadog Agent バージョン 7.42.0 以降がインストールされていること。
- Datadog Tracer のバージョンが[Remote Configuration と互換性がある][17]こと。

#### リモート構成のセットアップ (まだ有効になっていない場合) {#setup-remote-configuration-if-not-enabled-already}
  Datadog UI で [Remote Configuration][17] を有効にする手順に従います。これには以下が含まれます。
  1. 組織の Remote Config 機能を有効にします。
  2. 既存の API キーに Remote Configuration 機能を追加するか、新しい API キーを作成します。
  3. Remote Configuration 機能を持つ API キーを使用するように Datadog Agent の構成を更新します。

  詳細については、[Setting up Remote Configuration][15] を参照してください。

### AAP をテストする {#test-aap}
有効にすると、AAP は直ちにアプリケーションの脆弱性を特定し、サービスを標的とする攻撃や攻撃者を検知します。

1. **脆弱性の検証**: [{{< ui >}}Vulnerabilities{{< /ui >}} タブ][14]に移動し、脆弱性のトリアージと修復を行います。
2. **攻撃の検証**: 攻撃パターンを送信して、テスト検知ルールをトリガーします。ターミナルから、次のスクリプトを実行します。

  {{< code-block lang="sh" >}}
  for ((i=1;i<=250;i++)); do
  # Target existing service's routes
  curl https://your-application-url/<EXISTING ROUTE> -A
  'dd-test-scanner-log';
  # Target non existing service's routes
  curl https://your-application-url/<NON-EXISTING ROUTE> -A
  'dd-test-scanner-log';
  done{{< /code-block >}}

3. [Security Signals Explorer][6] に移動して、数秒後に生成されるシグナルを確認します。

## AAP を無効にする {#disable-aap}

AAP または関連機能を無効にする方法については、以下を参照してください。

- [脅威管理と保護の無効化][24]
- [コードセキュリティ (SAST、SCA、または IAST) の無効化][27]

## レポートと通知 {#reports-and-notifications}

{{% sec-hipaa-limits %}}

1. [通知ルール][23]を設定して、Slack、Jira、メールなどでアラートを受け取ります。
2. App and API Protection のダッシュボードで[レポートのスケジュール設定][22]を行い、最も重要なセキュリティ脅威の概要を定期的に受け取ります。廃止された Weekly Security Digest からスケジュールレポートに移行するには、[Weekly Security Digest からスケジュールレポートへの移行][31]を参照してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/services?&lens=Security
[2]: https://app.datadoghq.com/services?hostGroup=%2A&lens=Security
[3]: /ja/security/application_security/threats/library_configuration/#configuring-a-client-ip-header
[4]: /ja/security/application_security/how-it-works/
[5]: /ja/security/application_security/how-it-works/add-user-info/
[6]: https://app.datadoghq.com/security/appsec/signals?query=%40workflow.rule.type%3A%22Application%20Security%22&column=time&order=desc&view=signal&viz=stream&start=1674824351640&end=1675429151640&paused=false
[7]: https://app.datadoghq.com/security/appsec
[8]: https://app.datadoghq.com/security/appsec/traces
[9]: /ja/security/application_security/threats/library_configuration/#exclude-specific-parameters-from-triggering-detections
[10]: https://app.datadoghq.com/security/appsec/reports-configuration
[11]: https://app.datadoghq.com/security/configuration/notification-rules
[12]: /ja/security/notifications/rules/
[13]: /ja/security/application_security/risk_management
[14]: https://app.datadoghq.com/security/appsec/vm?&group=vulnerability
[15]: /ja/tracing/guide/remote_config
[17]: https://app.datadoghq.com/organization-settings/remote-config
[18]: https://app.datadoghq.com/security/appsec/landing
[20]: /ja/getting_started/application_security/#setup-asm
[22]: /ja/dashboards/sharing/scheduled_reports/
[23]: https://app.datadoghq.com/security/configuration/notification-rules
[24]: /ja/security/application_security/troubleshooting/#disabling-threat-management-and-protection
[25]: /ja/security/application_security/troubleshooting/#disabling-software-composition-analysis
[26]: /ja/security/application_security/troubleshooting/#disabling-code-security
[27]: /ja/security/code_security/troubleshooting/
[28]: /ja/security/code_security
[29]: https://app.datadoghq.com/security/configuration/asm/setup
[30]: https://app.datadoghq.com/security/configuration/code-security/setup
[31]: /ja/security/guide/weekly_digest_to_scheduled_reports/
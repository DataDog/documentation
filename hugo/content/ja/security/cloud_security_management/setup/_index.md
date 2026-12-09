---
aliases:
- /ja/security_platform/cloud_workload_security/getting_started
- /ja/security/cloud_workload_security/getting_started
- /ja/security/cloud_workload_security/setup
- /ja/security/threats/setup
- /ja/security_platform/cspm/getting_started
- /ja/security/cspm/getting_started
- /ja/security/cspm/setup
- /ja/security/misconfigurations/setup
- /ja/security/vulnerabilities/setup
- /ja/security/infrastructure_vulnerabilities/setup/
- /ja/security/cloud_security_management/setup/csm_enterprise
- /ja/security/cloud_security_management/setup/csm_cloud_workload_security
- /ja/security/cloud_security_management/setup/csm_pro
further_reading:
- link: /security/cloud_security_management/setup/supported_deployment_types
  tag: ドキュメント
  text: サポートされているデプロイタイプ
- link: /security/guide/aws_fargate_config_guide
  tag: ドキュメント
  text: Datadog Security 向け AWS(Amazon Web Services) Fargate 設定ガイド
- link: /security/cloud_security_management/guide/agent_variables/
  tag: ガイド
  text: Cloud Security Agent の変数
title: Cloud Security のセットアップ
---
## 概要 {#overview}

Cloud Security を使い始めるには、以下を確認します。

- [Agentless Scanning を有効にする](#enable-agentless-scanning)
- [詳細なコンテキストを得るために Agent をデプロイする](#deploy-the-agent-for-deeper-context)
- [追加機能を有効にする](#enable-additional-features)
  - [CI/CD(継続的インテグレーションと継続的デリバリー) におけるコンテナイメージスキャン](#container-image-scanning-in-cicd)
  - [AWS CloudTrail Logs](#aws-cloudtrail-logs)
  - [クラウドインテグレーションを使用してデプロイする](#deploy-using-cloud-integrations)
- [Cloud Security を無効にする](#disable-cloud-security)
- [関連情報](#further-reading)

## Agentless Scanning を有効にする {#enable-agentless-scanning}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Agentless Scanning は、選択されたサイトでは利用できません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Cloud Security を使い始める最も簡単な方法は、[Agentless Scanning を有効にする][1]ことです。Agentless Scanning は、AWS、Azure、Google Cloud のインフラストラクチャ全体で最も広い範囲をカバーし、個々のリソースに何もインストールせずに、すべてのホスト、実行中のコンテナ、その他の対応するワークロードをスキャンします。

Agentless Scanning のスキャナーは、お客様自身のクラウドアカウントで実行する(セルフホスト)ことも、Datadog に実行を任せる(Datadog ホスト。AWS 向けはプレビュー段階)こともできます。オプションの比較については、[スキャナーの実行場所を選択する][10]を参照してください。Agentless Scanning の詳細については、[Cloud Security Agentless Scanning][2]を参照します。

## 詳細なコンテキストを得るために Agent をデプロイする {#deploy-the-agent-for-deeper-context}

Agentless Scanning はクラウドインフラストラクチャ全体をカバーしますが、重要なホストに Datadog Agent をデプロイすると、ランタイムでの脆弱性の優先順位付け、リアルタイムの更新、ホストベンチマークなど、より詳細なセキュリティコンテキストを得られます。以下の表は、エージェントベースのデプロイによって提供される改善点を示しています。詳細については、[Agent での Cloud Security のセットアップ][3]を参照します。

<table>
  <thead>
    <tr>
      <th>機能</th>
      <th>エージェントレス</th>
      <th>エージェントレス &#43; エージェントベースのデプロイ</th>
      <th>エージェントベースのデプロイ</th>
    </tr>
  </thead>
  <tr>
    <td><strong><a href="/security/cloud_security_management/identity_risks">Cloud Security Identity Risks</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td></td>
  </tr>
  <tr>
    <td><strong><a href="/security/cloud_security_management/misconfigurations">Cloud Security Misconfigurations</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;"><a href="/security/default_rules/?search=host+benchmarks">ホストベンチマーク</a></td>
    <td></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td><strong><a href="/security/cloud_security_management/vulnerabilities">Cloud Security Vulnerabilities</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;">脆弱性の優先順位付け</td>
    <td>{{< X >}}</td>
    <td>{{< X >}}<br />ランタイムコンテキストあり</td>
    <td>{{< X >}}<br />ランタイムコンテキストあり</td>
  </tr>
  <tr>
    <td style="padding-left: 20px;">脆弱性の更新頻度</td>
    <td>12 時間</td>
    <td>リアルタイム</td>
    <td>リアルタイム</td>
  </tr>
  <tr>
    <td><strong><a href="/security/security_inbox">Security Inbox</a></strong></td>
    <td>{{< X >}}</td>
    <td>{{< X >}}<br />より正確なインサイトあり</td>
    <td>{{< X >}}<br />より正確なインサイトあり</td>
  </tr>
</table>

## 追加機能を有効にする{#enable-additional-features}

### CI/CD でのコンテナイメージスキャン {#container-image-scanning-in-cicd}

CI/CD パイプラインで、本番環境へのイメージのデプロイ前にコンテナイメージの脆弱性をスキャンします。Datadog Security CLI(コマンドラインインターフェース) は CI ジョブ内で直接実行されるため、スキャンの実行タイミングと方法を制御できます。詳細については、[CI/CD でのコンテナイメージスキャン][9]を参照します。

### AWS CloudTrail Logs {#aws-cloudtrail-logs}

AWS CloudTrail Logs を使用して、[Cloud Security Identity Risks][6]の利点を最大限に活用します。クラウドのリソース使用状況をより深く把握し、プロビジョニングされた権限と実際に使用された権限の間に大きな乖離があるユーザーやロールを特定します。詳細については、[Cloud Security 向け AWS CloudTrail Logs の設定][4]を参照します。

### クラウドインテグレーションを使用したデプロイ {#deploy-using-cloud-integrations}

AWS、Azure、Google Cloud、OCI(Oracle Cloud Infrastructure) のリソーススキャンを有効にして、コンプライアンスに関するセキュリティのカバー範囲を監視し、IAM(ID とアクセス管理) ベースの攻撃からクラウドインフラストラクチャを保護します。詳細については、[クラウドインテグレーションを使用した Cloud Security のデプロイ][7]を参照します。

## Cloud Security を無効にする {#disable-cloud-security}

Cloud Security を無効にする方法については、以下を参照します。

- [Disable Cloud Security Vulnerabilities][8]

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/cloud_security_management/setup/agentless_scanning/enable
[2]: /ja/security/cloud_security_management/setup/agentless_scanning
[3]: /ja/security/cloud_security_management/setup/agent
[4]: /ja/security/cloud_security_management/setup/cloudtrail_logs
[6]: /ja/security/cloud_security_management/identity_risks
[7]: /ja/security/cloud_security_management/setup/cloud_integrations
[8]: /ja/security/cloud_security_management/troubleshooting/vulnerabilities/#disable-cloud-security-vulnerabilities
[9]: /ja/security/cloud_security_management/setup/ci_cd
[10]: /ja/security/cloud_security_management/setup/agentless_scanning#choose-where-scanners-run
---
aliases:
- /ja/security/cloud_security_management/misconfigurations/frameworks_and_benchmarks/kspm/
further_reading:
- link: security/default_rules
  tag: ドキュメント
  text: デフォルトの Cloud Security Misconfigurations クラウド構成検出ルールの詳細
- link: /security/cloud_security_management/misconfigurations/custom_rules
  tag: ドキュメント
  text: カスタムルールの作成
title: Kubernetes セキュリティポスチャ管理
---
Cloud Security の KSPM (Kubernetes セキュリティポスチャ管理) を利用すると、確立された業界のベストプラクティス ([CIS][1] によって定義されたものや会社の[カスタム検出ポリシー](#create-your-own-kubernetes-detection-rules)など) を基準に環境のベンチマークを測定することで、ご使用の Kubernetes デプロイメントのセキュリティ体制を問題が発生する前に強化することができます。

## KSPM のセットアップ {#setting-up-kspm}

KSPM を最大限に活用するには、Datadog Agent とクラウドインテグレーションの両方をインストールする必要があります。詳しい手順については、以下の記事を参照してください。

- [Agent での Cloud Security のデプロイ][12]
- [クラウドインテグレーションを使用した Cloud Security のデプロイ][13]

この設定により、Datadog は次のすべてのリソースタイプについて Kubernetes デプロイメントのリスクを検出できます。

| リソースタイプ                     | インストール方法    | フレームワーク        |
|-----------------------------------|-------------------|------------------|
| `aws_eks_cluster`                 | クラウドインテグレーション | `cis-eks`        |
| `aws_eks_worker_node`             | Agent             | `cis-eks`        |
| `azure_aks_cluster`               | クラウドインテグレーション | `cis-aks`        |
| `azure_aks_worker_node`           | Agent             | `cis-aks`        |
| `gcp_kubernetes_engine_cluster`   | クラウドインテグレーション | `cis-gke`        |
| `gcp_kubernetes_engine_node_pool` | クラウドインテグレーション | `cis-gke`        |
| `gcp_gke_worker_node`             | Agent             | `cis-gke`        |
| `kubernetes_master_node`          | Agent             | `cis-kubernetes` |
| `kubernetes_worker_node`          | Agent             | `cis-kubernetes` |

## Kubernetes デプロイメント全体のリスクを監視する {#monitor-risk-across-kubernetes-deployments}

KSPM を使用すると、Datadog は 50 以上のすぐに使える Kubernetes 検出ルールによって定義されたリスクについて環境をスキャンします。所定の期間内にルールで定義されたケースの 1 つ以上が一致した場合、[通知アラートが送信][6]され、[誤構成エクスプローラー][11]で検出結果が生成されます。

各検出結果には、リソースの完全な構成、リソースレベルのタグ、インフラストラクチャーの他のコンポーネントとのリソースの関係マップなど、問題の影響を特定するために必要なコンテキストが含まれています。問題とその影響を理解したら、Cloud Security 内から[チケットを作成][7]するか、[事前定義済みのワークフローを実行][8]して、問題の修復を開始できます。

**注**: [API を使用してプログラムで検出結果に対応][10]することもできます。

{{< img src="security/csm/kspm_finding_1.png" alt="[EKS Cluster should have public access limited] (EKS クラスターではパブリックアクセスが限定されている必要がある) ルールに関する、重大度が中の検出結果の詳細パネル" width="80%">}}

## 業界標準のフレームワークを基準に Kubernetes のセキュリティポスチャを評価する {#assess-your-kubernetes-security-posture-against-industry-standard-frameworks}

Cloud Security は、単一のメトリクスを使用してセキュリティおよびコンプライアンスのステータスを把握するのに役立つ[セキュリティポスチャスコア][2]を提供します。このスコアは、有効なすべての標準クラウドおよびインフラストラクチャー検出ルールを満たしている環境の割合を表します。このスコアは、組織全体、または特定のチーム、アカウント、環境 (Kubernetes デプロイメントを含む) について取得できます。

セキュリティポスチャスコアの仕組みの詳細については、「[セキュリティポスチャスコア][3]」を参照してください。

### Kubernetes デプロイメントのセキュリティポスチャスコアを表示する {#view-security-posture-score-for-kubernetes-deployments}

Kubernetes デプロイメントのセキュリティポスチャスコアを表示するには、[[**Security**] (セキュリティ) > [**Compliance**] (コンプライアンス)][9] ページに移動し、CIS Kubernetes フレームワークレポートを見つけます。

### Kubernetes フレームワークの詳細レポートを表示する {#view-detailed-reports-for-kubernetes-frameworks}

フレームワークをクリックすると、そのフレームワークの要件とルールを基準としたスコアの詳細情報を確認できる、詳細レポートが表示されます。フレームワークページでは、レポートのコピーを PDF でダウンロードすることや、CSV でエクスポートすることができます。

{{< img src="security/csm/kubernetes_posture_score_3.png" alt="総合ポスチャスコアが 64% であると示されている、CIS Kubernetes のコンプライアンスレポートページ" width="100%">}}

## 独自の Kubernetes 検出ルールを作成する {#create-your-own-kubernetes-detection-rules}

標準の検出ルールに加えて、独自の Kubernetes 検出ルールを作成することもできます。作成するには、既存のルールを複製するか、ゼロから新しいルールを作成します。ルールは、Python に似た柔軟な言語である [Rego ポリシー言語][4]で作成します。これは検出ルールの業界標準となっています。詳細については、「[Rego を使用してカスタムルールを作成する][5]」を参照してください。

検出ルールを作成したら、次はその重大度 ([`Critical`] (重大)、[`High`] (高)、[`Medium`] (中)、[`Low`] (低)、または [`Info`] (情報)) をカスタマイズし、[リアルタイム通知のアラートを設定][6]して、新しい検出結果が見つかったときに通知を受け取ることができます。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.cisecurity.org/cis-benchmarks
[2]: /ja/security/cloud_security_management#track-your-organizations-health
[3]: /ja/glossary/#security-posture-score
[4]: https://www.openpolicyagent.org/docs/latest/policy-language/
[5]: /ja/security/cloud_security_management/guide/writing_rego_rules/
[6]: /ja/security/notifications/rules/
[7]: /ja/security/ticketing_integrations
[8]: /ja/security/cloud_security_management/review_remediate/workflows
[9]: https://app.datadoghq.com/security/compliance/home
[10]: /ja/api/latest/security-monitoring/#search-security-findings
[11]: https://app.datadoghq.com/security/compliance
[12]: /ja/security/cloud_security_management/setup/agent/
[13]: /ja/security/cloud_security_management/setup/cloud_integrations/
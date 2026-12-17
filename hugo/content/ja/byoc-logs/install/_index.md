---
aliases:
- /ja/cloudprem/install/
description: さまざまなプラットフォームや環境で BYOC Logs をデプロイする方法を学びます。
title: BYOC Logs のインストール
---
## 概要 {#overview}

BYOC (Bring Your Own Cloud) Logs は、本番環境へのデプロイに **Kubernetes** を必要とします。Amazon EKS、Google GKE、Azure AKS でサポートされています。[Docker のインストール方法][2]も、ローカルでの評価とテストに限り利用できます。

<div class="alert alert-warning">
<strong>Docker は評価専用です。</strong>Docker のインストール方法は、BYOC Logs の機能をローカルで試すためのものです。本番ワークロードには、サポートされている Kubernetes プラットフォームにデプロイします。
</div>

## 前提条件 {#prerequisites}

環境を準備する前に、デプロイ方法を選択します。

| 方法 | プラットフォーム | Datadog への接続 | スコープ |
|---|---|---|---|
| [Datadog Operator][3] | AWS EKS | リバース接続 | Operator v1.33.0 以降を使用した新規デプロイ。既存の Observability Pipelines のエンジンと Workers を管理します。|
| [BYOC および Worker Helm チャート][4] | Amazon EKS、Google GKE、Azure AKS | リバース接続、またはプラットフォームガイドでサポートされている場合は Ingress | エンジンと Workers を個別にインストールおよび設定します。|
| [Docker][2] | ローカル環境 | リバース接続 | 評価のみ|

Operator は、オブジェクトストレージ、PostgreSQL、IAM ロール、または Observability Pipeline 定義をプロビジョニングしません。Operator は Amazon EKS のみをサポートしています。すべてのデプロイ方法に、以下のプラットフォーム要件が適用されます。

<div class="alert alert-info">
[Logs](ログ) メニューに BYOC Logs のエントリが表示されない場合は、Datadog のアカウントチームに連絡して、アカウントで BYOC Logs を有効にしてください。
</div>

### クラスター ID {#cluster-id}

BYOC Logs の Helm 値にある `config.cluster_id` を、クラスターを識別できる、意味のある安定した識別子に設定します。クラスター ID は、各 BYOC Logs インデックス名の一部を構成します。

```
byoc--<cluster_id>--<index_name>
```

これらのインデックス名は、[Log Explorer] の {{< ui >}}BYOC INDEXES{{< /ui >}} の下に表示され、モニターやダッシュボードのクエリで使用できます。

Helm 値でクラスター ID を設定します: 

```yaml
config:
  cluster_id: <CLUSTER_ID>
```

インストール後にクラスター ID を変更すると、BYOC Logs のインデックス名が変更され、取り込みや検索が中断される可能性があります。変更するには、[BYOC Logs クラスターの名前を変更する][5]の手順に従います。

### Kubernetes クラスターの要件 {#kubernetes-cluster-requirements}

| 要件            | 詳細                                                                                  |
|------------------------|------------------------------------------------------------------------------------------|
| **Kubernetes バージョン** | 1.25 以上                                                                           |
| **サポートされているプラットフォーム** | - AWS EKS<br>- Google GKE<br>- Azure AKS |
| **メタデータストレージ**   | PostgreSQL データベース                                                                      |
| **推奨される PostgreSQL オプション** | - AWS: RDS PostgreSQL<br>- GCP: Cloud SQL for PostgreSQL<br>- Azure: Azure Database for PostgreSQL<br>- セルフホスト: 永続ストレージを備えた PostgreSQL |

### オブジェクトストレージ {#object-storage}
BYOC Logs は、以下のオブジェクトストレージタイプをサポートしています。
- Amazon S3
- Google Cloud Storage (GCS)
- Azure Blob Storage

## Cloud-managed Kubernetes {#cloud-managed-kubernetes}

{{< whatsnext desc="環境に合ったインストールガイドを選択します: ">}}
  {{< nextlink href="/byoc-logs/install/datadog_operator/" >}}Datadog Operator を使用して AWS EKS にインストール{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/aws_eks" >}}AWS EKS にインストール{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/azure_aks" >}}Azure AKS にインストール{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/gcp_gke" >}}GCP GKE にインストール{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/docker" >}}テスト用に Docker を使用してローカルにインストール{{< /nextlink >}}
{{< /whatsnext >}}

[2]: /ja/byoc-logs/install/docker/
[3]: /ja/byoc-logs/install/datadog_operator/
[4]: /ja/byoc-logs/install/aws_eks/
[5]: /ja/byoc-logs/operate/rename_cluster/
---
description: コンテナ監視のセットアップと構成に関するガイド一覧
disable_toc: true
private: true
title: コンテナガイド
---
{{< whatsnext desc="一般的なコンテナガイド:" >}}
    {{< nextlink href="/containers/guide/kubernetes_daemonset" >}}DaemonSet を使用して Kubernetes に Datadog Agent を手動でインストールおよび構成する{{< /nextlink >}}
    {{< nextlink href="/containers/guide/build-container-agent" >}}Datadog Agent イメージのビルド{{< /nextlink >}}
    {{< nextlink href="/containers/guide/autodiscovery-management" >}}コンテナ検出の管理{{< /nextlink >}}
    {{< nextlink href="/containers/guide/operator-advanced" >}}Datadog Operator の高度なセットアップ{{< /nextlink >}}
    {{< nextlink href="/containers/guide/container-images-for-docker-environments" >}}Docker 環境向けのコンテナイメージ{{< /nextlink >}}
    {{< nextlink href="/containers/guide/compose-and-the-datadog-agent" >}}Compose と Datadog Agent{{< /nextlink >}}
    {{< nextlink href="/containers/guide/docker-deprecation" >}}Kubernetes における Docker の非推奨化{{< /nextlink >}}
    {{< nextlink href="/containers/guide/podman-support-with-docker-integration" >}}Podman コンテナランタイムでの Docker インテグレーションの使用{{< /nextlink >}}
    {{< nextlink href="/containers/guide/readonly-root-filesystem" >}}読み取り専用ルートファイルシステムでの Datadog Agent の実行{{< /nextlink >}}
    {{< nextlink href="/containers/guide/changing_container_registry" >}}コンテナレジストリの変更{{< /nextlink >}}
    {{< nextlink href="/containers/guide/sync_container_images" >}}Datadog のイメージをプライベートレジストリと同期する{{< /nextlink >}}
    {{< nextlink href="/containers/guide/how-to-import-datadog-resources-into-terraform/" >}}Datadog リソースを Terraform にインポートする方法{{< /nextlink >}}
    {{< nextlink href="/containers/guide/manage-datadogpodautoscaler-with-argocd/" >}}ArgoCD を使用した DatadogPodAutoscaler の管理{{< /nextlink >}}
    {{< nextlink href="/containers/guide/manage-datadogpodautoscaler-with-terraform/" >}}Terraform を使用した DatadogPodAutoscaler の管理{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-cluster-name-detection/" >}}Kubernetes クラスター名の検出{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-legacy/" >}}Kubernetes レガシー{{< /nextlink >}}
    {{< nextlink href="/containers/guide/kubernetes-windows-deployments/" >}}Windows ノードを持つ Kubernetes クラスターに Datadog Agent をインストールする{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Autodiscovery ガイド:" >}}
    {{< nextlink href="/containers/guide/autodiscovery-with-jmx" >}}JMX (Java Management Extensions) による Autodiscovery{{< /nextlink >}}
    {{< nextlink href="/containers/guide/ad_identifiers" >}}コンテナ識別子: Autodiscovery の設定ファイルテンプレートを特定のコンテナに適用する{{< /nextlink >}}
    {{< nextlink href="/containers/guide/template_variables" >}}Autodiscovery テンプレート変数: 設定項目に動的に値を入力する{{< /nextlink >}}
    {{< nextlink href="/containers/guide/auto_conf" >}}Autodiscovery の自動構成: 一般的なインテグレーション向けのデフォルトの基本構成{{< /nextlink >}}
    {{< nextlink href="/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd" >}}DatadogInstrumentation CRD (カスタムリソース定義) を使用して Autodiscovery を設定する{{< /nextlink >}}
    {{< nextlink href="/containers/guide/autodiscovery-examples" >}}Autodiscovery テンプレートの詳細な例{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="Cluster Agent ガイド:" >}}
    {{< nextlink href="/containers/guide/cluster_agent_autoscaling_metrics" >}}Cluster Agent でのカスタムメトリクスおよび外部メトリクスによるオートスケーリング{{< /nextlink >}}
    {{< nextlink href="/containers/guide/clustercheckrunners" >}}Cluster Check Runners{{< /nextlink >}}
    {{< nextlink href="/containers/guide/cluster_agent_disable_admission_controller" >}}Cluster Agent で Datadog Admission Controller を無効にする{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="オペレーターガイド:" >}}
    {{< nextlink href="/containers/guide/datadogoperator_migration" >}}Datadog Operator バージョン 1.0 への移行{{< /nextlink >}}
    {{< nextlink href="/containers/guide/operator-eks-addon" >}}Datadog Operator アドオンを使用して Amazon EKS (Elastic Kubernetes Service) に Datadog Agent をインストールする{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="AWS (Amazon Web Services) ガイド:" >}}
    {{< nextlink href="/containers/guide/aws-batch-ecs-fargate" >}}ECS (Elastic Container Service) Fargate と Datadog Agent を使用した AWS Batch{{< /nextlink >}}
{{< /whatsnext >}}
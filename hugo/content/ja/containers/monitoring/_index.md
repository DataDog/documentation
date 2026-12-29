---
description: Datadog のコンテナモニタリング UI 機能の概要
title: コンテナモニタリング
---
[Datadog Agent をインストール][1]した後、Datadog Container Monitoring を使用してコンテナリソースを可視化できます。Kubernetes 環境では、リソース使用率の追跡、ワークロードの自動スケーリング、問題の調査と修復も行えます。

## コンテナを探索する {#explore-containers}

{{< img src="infrastructure/livecontainers/live-containers-overview_2.png" alt="概要付きのライブコンテナ" width="80%" >}}

Datadog の [**[Containers Explorer]**][2] では、すべてのコンテナをリアルタイムで可視化できます。このページを設定するには、[Containers Explorer のドキュメント][3]を参照します。

## コンテナイメージを探索する {#explore-container-images}

{{< img src="security/vulnerabilities/container_images.png" alt="脆弱性の強調表示とコンテナ列のソート機能を示すコンテナイメージビュー" width="80%">}}

[**[Container Images Explorer]**][4] では、環境内で使用されているすべてのイメージに関するインサイトが得られ、[Cloud Security][5] の脆弱性を含むイメージのデプロイフットプリントを評価するのに役立ちます。このページを設定するには、[Container Images Explorer のドキュメント][6]を参照します。

## Kubernetes リソースを探索する {#explore-kubernetes-resources}

{{< img src="infrastructure/livecontainers/orch_ex.png" alt="Kubernetes Pod を表示する Orchestrator Explorer。" style="width:80%;">}}

[**[Kubernetes Explorer]**][7] を使用すると、Pod、クラスター、ワークロード、その他の Kubernetes リソースを監視できます。このページを設定するには、[Kubernetes Explorer のドキュメント][8]を参照します。

### Kubernetes リソース使用率 {#kubernetes-resource-utilization}

Kubernetes セクションの [**[Resource Utilization](リソース使用率)**][9] タブを選択すると、インフラストラクチャ全体でコンピューティングリソースがどのように使用されているかについてのインサイトが得られます。詳細については、[Kubernetes Resource Utilization のドキュメント][10]を参照します。

### Kubernetes オートスケーリング {#kubernetes-autoscaling}

Kubernetes セクションの [**[Autoscaling](オートスケーリング)**][11] タブを選択すると、スケーリングの推奨事項を表示し、オートスケーリングをデプロイできます。詳細については、[オートスケーリングのドキュメント][12]を参照します。

### Kubernetes の修復 {#kubernetes-remediation}

Kubernetes セクションの [**[Remediation](修復)**][13] タブを選択すると、[Bits Code][14] を使用してエラーを調査・修復できます。詳細については、[Bits Remediation のドキュメント][15]を参照します。

{{< callout url="https://www.datadoghq.com/product-preview/kubernetes-remediation/"
 btn_hidden="false" header="プレビューへの参加">}}
Bits Remediation による自動修正はプレビュー版です。登録するには、<strong>[Request Access](アクセスをリクエスト)</strong> をクリックし、フォームに記入します。
{{< /callout >}}

## Amazon Elastic Container Service (ECS) リソースを探索 {#explore-amazon-elastic-container-service-ecs-resources}

{{< img src="infrastructure/livecontainers/orch_ecs_ex.png" alt="ECS タスクを表示する ECS Explorer。" style="width:80%;">}}

[**[ECS Explorer]**][16] を使用すると、AWS アカウント全体のタスク、サービス、その他の Amazon ECS コンポーネントを監視できます。このページを設定するには、[ECS Explorer のドキュメント][17]を参照します。


[1]: https://app.datadoghq.com/fleet/install-agent/latest?platform=overview
[2]: https://app.datadoghq.com/containers
[3]: /ja/containers/monitoring/containers_explorer/
[4]: https://app.datadoghq.com/container-images
[5]: /ja/security/cloud_security_management
[6]: /ja/infrastructure/containers/container_images/
[7]: https://app.datadoghq.com/orchestration/explorer
[8]: /ja/containers/monitoring/kubernetes_explorer
[9]: https://app.datadoghq.com/orchestration/resource/pod
[10]: /ja/infrastructure/containers/kubernetes_resource_utilization
[11]: https://app.datadoghq.com/orchestration/scaling/summary
[12]: /ja/containers/monitoring/autoscaling
[13]: https://app.datadoghq.com/orchestration/remediation
[14]: /ja/bits_ai/bits_code
[15]: /ja/containers/bits_ai_kubernetes_remediation/
[16]: https://app.datadoghq.com/orchestration/explorer/ecsTask
[17]: /ja/infrastructure/containers/amazon_elastic_container_explorer
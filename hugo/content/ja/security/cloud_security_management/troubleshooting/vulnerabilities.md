---
aliases:
- /ja/security/vulnerabilities/troubleshooting/
further_reading:
- link: /containers/monitoring/container_images/#enable-sbom-collection
  tag: ドキュメント
  text: Cloud Security Vulnerabilities における SBOM 収集の有効化
- link: /security/cloud_security_management/setup/agent/
  tag: ドキュメント
  text: ホストの脆弱性の設定
- link: https://www.datadoghq.com/blog/datadog-container-image-view/
  tag: ブログ
  text: Datadog Container Monitoring の Container Images を使用してトラブルシューティングワークフローを強化する
title: Cloud Security Vulnerabilities のトラブルシューティング
---
## 概要 {#overview}

Cloud Security Vulnerabilities で問題が発生した場合は、次のトラブルシューティングガイドラインを使用します。さらにサポートが必要な場合は、[Datadog サポート][1]にお問い合わせください。

## エラーメッセージ {#error-messages}

### ディスク容量の要件 {#disk-space-requirements}

コンテナイメージをスキャンする前に、Datadog Agent はディスクに `DD_SBOM_CONTAINER_IMAGE_MIN_AVAILABLE_DISK` で設定された最小空き容量以上の容量があることを確認します。デフォルト値は、Agent 7.82 以降では 10 MB、それより前のバージョンでは 1 GB です。Agent が Docker やデフォルトモードの containerd などを使用してイメージをディスクにエクスポートしてスキャンする場合、ディスクにはイメージサイズの 120% 以上の空き容量も必要です。

発生するエラーは次のとおりです。

```sh
Error: failed to check current disk usage: not enough disk space to safely collect sbom, 5242880 available, 10485760 required
```

イメージのエクスポートの場合は、次のエラーが示されます。

```sh
not enough disk space to export the image, 524288000 available, 1258291200 required
```

回避策:

- 利用可能なディスク容量を `DD_SBOM_CONTAINER_IMAGE_MIN_AVAILABLE_DISK` の値以上まで増やします。イメージのエクスポートの場合は、最も大きいコンテナイメージのサイズの 120% 以上まで増やします。
- ディスクの空き容量が最小値未満でも、イメージの処理には十分な場合は、`DD_SBOM_CONTAINER_IMAGE_MIN_AVAILABLE_DISK` 環境変数を使用して最小値を小さくしてください。

### 非圧縮コンテナイメージレイヤー {#uncompressed-container-image-layers}

SBOM スキャンは、非圧縮コンテナイメージレイヤーでのみ機能します。特定の Kubernetes ディストリビューション (AWS EKS、minikube、kind など) では、コンテナランタイムが非圧縮レイヤーを破棄するように構成されるため、スキャンが失敗します。

発生するエラーは次のとおりです。

```sh
ERROR | (pkg/workloadmeta/collectors/internal/containerd/image_sbom_trivy.go:80 in func2) | Failed to generate SBOM for containerd image: unable to marshal report to sbom format, err: analyze error: failed to analyze layer:  : unable to get uncompressed layer
```

この問題の回避策は、次の構成オプションを設定することです。
- containerd の場合: containerd の構成ファイルで `discard_unpacked_layers=false` を設定します。
- Helm の場合: `values.yaml` ファイルで `datadog.sbom.containerImage.uncompressedLayersSupport: true` を設定します。
- Datadog Operator の場合: DatadogAgent CRD で `features.sbom.containerImage.uncompressedLayersSupport` を `true` に設定します。

### GKE イメージストリーミング {#gke-image-streaming}

Datadog は、Google Kubernetes Engine (GKE) でのイメージストリーミングをサポートしていません。GKE でそのオプションが有効になっている場合、Agent はコンテナ SBOM を生成できません。

発生するエラーは次のとおりです。

```sh
unable to mount containerd image, err: unable to scan image named: {image-name}, image is not unpacked
```

この問題の回避策は、GKE でイメージストリーミングを無効にすることです。詳細については、GKE ドキュメントの[イメージストリーミングを無効にする][5]セクションを参照してください。

## Cloud Security Vulnerabilities の無効化 {#disable-cloud-security-vulnerabilities}

Agent の `datadog-values.yaml` ファイルで、次の構成設定を `false` に設定します。

```
# datadog-values.yaml file
datadog:
  sbom:
    # Disables Cloud Security Vulnerabilities for container images
    containerImage:
      enabled: false

      # Uncomment the following line if you are using Google Kubernetes Engine (GKE) or Amazon Elastic Kubernetes (EKS)
      # uncompressedLayersSupport: true

    # Disables Cloud Security Vulnerabilities for hosts
    host:
      enabled: false

  # Disables container image collection
  # Datadog Helm chart 3.46.0 and later enables image collection by default
  containerImageCollection:
    enabled: false
```

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/help/
[5]: https://cloud.google.com/kubernetes-engine/docs/how-to/image-streaming#disable
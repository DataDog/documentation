---
aliases:
- /ja/security/cloud_security_management/setup/agent_variables
title: Cloud Security Agent 変数
---
Datadog Agent には、Cloud Security 用に有効化できる環境変数がいくつかあります。この記事では、各環境変数の目的について説明します。

<table>
    <tr>
        <th>変数</th>
        <th>説明</th>
    </tr>
    <tr>
        <td><code>DD_COMPLIANCE_CONFIG_ENABLED</code></td>
        <td>誤構成で使用される Security Agent のコンプライアンスモジュールを有効にします。</td>
    </tr>
    <tr>
        <td><code>DD_COMPLIANCE_CONFIG_HOST_BENCHMARKS_ENABLED</code></td>
        <td>誤構成ホストベンチマークを有効にします。デフォルトで有効です。Security Agent のコンプライアンスモジュールが必要です (<code>DD_COMPLIANCE_CONFIG_ENABLED</code>)。</td>
    </tr>
    <tr>
        <td><code>DD_RUNTIME_SECURITY_CONFIG_ENABLED</code></td>
        <td>Workload Protection を有効にします。System Probe と Security Agent の両方で有効にする必要があります。</td>
    </tr>
    <tr>
        <td><code>DD_SYSTEM_PROBE_ENABLED</code></td>
        <td>非推奨です。System Probe は <code>DD_RUNTIME_SECURITY_CONFIG_ENABLED</code> が設定されると自動的に起動するため、Workload Protection には不要です。単独で <code>DD_SYSTEM_PROBE_ENABLED</code> を設定すると、Cloud Network Monitoring (CNM) も有効になります。</td>
    </tr>
    <tr>
        <td><code>DD_RUNTIME_SECURITY_CONFIG_REMOTE<br>_CONFIGURATION_ENABLED</code></td>
        <td>デフォルト Agent ルールの自動更新およびカスタム Agent ルールの自動デプロイのために、Remote Configuration を有効にします。デフォルトで有効です。</td>
    </tr>
    <tr>
        <td><code>DD_SBOM_ENABLED</code></td>
        <td>ソフトウェア部品表 (SBOM) 収集サブシステムを有効にします。</td>
    </tr>
    <tr>
        <td><code>DD_SBOM_CONTAINER_IMAGE_ENABLED</code></td>
        <td>コンテナイメージでの SBOM 収集を有効にします。</td>
    </tr>
    <tr>
        <td><code>DD_SBOM_HOST_ENABLED</code></td>
        <td>ホストでの SBOM 収集を有効にします。</td>
    </tr>
    <tr>
        <td><code>DD_SBOM_CONTAINER_IMAGE_CONTAINER_EXCLUDE</code></td>
        <td>SBOM 収集から特定のコンテナを除外リストに追加できるようにします。</td>
    </tr>
    <tr>
        <td><code>DD_SBOM_CONTAINER_IMAGE_CONTAINER_INCLUDE</code></td>
        <td>SBOM 収集で特定のコンテナを許可リストに追加できるようにします。</td>
    </tr>
</table>
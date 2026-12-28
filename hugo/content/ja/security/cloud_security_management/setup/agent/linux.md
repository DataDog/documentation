---
aliases:
- /ja/security/cloud_security_management/setup/csm_cloud_workload_security/agent/linux
- /ja/security/cloud_security_management/setup/csm_pro/agent/linux/
- /ja/security/cloud_security_management/setup/csm_enterprise/agent/linux/
code_lang: linux
code_lang_weight: 80
title: Linux での Cloud Security の設定
type: multi-code-lang
---
次の手順に従って Misconfigurations と Cloud Security Vulnerabilities を有効にします。

{{< partial name="security-platform/CSW-billing-note.html" >}}


## 前提条件 {#prerequisites}

- Datadog Agent バージョン `7.46` 以降。

## インストール {#installation}

パッケージベースのデプロイメントでは、パッケージマネージャーで [Datadog パッケージをインストール][6] し、以下のファイルを更新します。

{{< code-block lang="bash" filename="/etc/datadog-agent/datadog.yaml" disable_copy="false" collapsible="true" >}}
compliance_config:
  ## @param enabled - boolean - optional - default: false
  ## Set to true to enable CIS benchmarks for Misconfigurations.
  #
  enabled: true
  host_benchmarks:
    enabled: true

# Vulnerabilities are evaluated and scanned against your containers and hosts every hour.
sbom:
  enabled: true
  # Set to true to enable container image vulnerability scanning
  container_image:
    enabled: true
    # Enables scanning of application libraries in addition to OS packages (Agent 7.70+)
    analyzers: ["os", "languages"]
  # Set to true to enable host vulnerability scanning
  host:
    enabled: true
    # Enables scanning of application libraries in addition to OS packages (Agent 7.70+)
    analyzers: ["os", "languages"]
  # Enables runtime package prioritization (Agent 7.79+)
  # See Runtime Package Prioritization section below.
  enrichment:
    usage:
      enabled: true
{{< /code-block >}}

**注**: `enrichment.usage.enabled: true` には Datadog Agent **7.79.0 以降**が必要です。要件については、[ランタイムパッケージの優先順位付け](#runtime-package-prioritization)セクションを参照してください。

`/etc/datadog-agent/security-agent.yaml` が存在しない場合は、Agent に付属のサンプルファイルから作成し、`dd-agent` グループに読み取り権限を付与します:

```shell
sudo cp /etc/datadog-agent/security-agent.yaml.example /etc/datadog-agent/security-agent.yaml
sudo chmod 640 /etc/datadog-agent/security-agent.yaml
sudo chgrp dd-agent /etc/datadog-agent/security-agent.yaml
```

次に、`security-agent.yaml` で Misconfigurations を有効にします:

{{< code-block lang="bash" filename="/etc/datadog-agent/security-agent.yaml" disable_copy="false" collapsible="true" >}}
compliance_config:
  ## @param enabled - boolean - optional - default: false
  ## Set to true to enable CIS benchmarks for Misconfigurations.
  #
  enabled: true
  host_benchmarks:
    enabled: true
{{< /code-block >}}

**注**: `languages` アナライザーには Datadog Agent **7.70 以降**が必要です。有効にすると、OS パッケージに加えて、npm、pip、Maven/Gradle、NuGet、Go モジュール、Cargo、Bundler などのパッケージマネージャーが管理するアプリケーションライブラリの脆弱性を検出します。`analyzers` フィールドを省略した場合、コンテナイメージでは OS パッケージのみがスキャンされます。全リストについては、[サポートされているアプリケーションライブラリのパッケージマネージャー](#supported-application-library-package-managers)を参照してください。

### サポートされているアプリケーションライブラリのパッケージマネージャー {#supported-application-library-package-managers}

{{% csm-language-package-managers %}}

## ランタイムパッケージの優先順位付け {#runtime-package-prioritization}

{{% csm-runtime-package-prioritization %}}

`datadog.yaml` ファイルの `sbom` セクションに `enrichment` ブロックを追加します:

{{< code-block lang="bash" filename="/etc/datadog-agent/datadog.yaml" disable_copy="false" collapsible="true" >}}
sbom:
  enabled: true
  container_image:
    enabled: true
  # Enables runtime package prioritization (Agent 7.79+)
  enrichment:
    usage:
      enabled: true
{{< /code-block >}}

変更を適用した後、Agent を再起動します。

セットアップを確認するには、[ランタイムシグナル][9] で脆弱性の検出結果をフィルタリングします。

**注**:

- 以下の [Agent インストールスクリプト][5] を使用して、Misconfigurations を自動的に有効にすることもできます:

  ```shell
  DD_COMPLIANCE_CONFIG_ENABLED=true DD_API_KEY=<DATADOG_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
  ```

- Agent インストールスクリプトは、ホストベンチマークや Cloud Security Vulnerabilities を有効にしません。スクリプトを使用する場合は、`datadog.yaml` ファイルを手動で更新し、Misconfigurations 用の `host_benchmarks` と、Cloud Security Vulnerabilities 用の `sbom` および `container_image` を有効にします。

[5]: /ja/getting_started/agent/#installation
[6]: /ja/agent/?tab=Linux
[9]: /ja/security/cloud_security_management/triage_and_prioritize/runtime_prioritization_engine/#filter-findings-by-runtime-signals
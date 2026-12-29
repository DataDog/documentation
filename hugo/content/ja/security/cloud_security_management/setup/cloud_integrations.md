---
aliases:
- /ja/security/cloud_security_management/setup/csm_enterprise/cloud_accounts
- /ja/security/cloud_security_management/setup/csm_pro/cloud_accounts
- /ja/security/cloud_security_management/setup/cloud_accounts
title: クラウドインテグレーションを使用した Cloud Security のデプロイ
---
クラウドインテグレーションは、[Misconfigurations][cloud-misconfigurations] と [Identity Risks][cloud-identity-risks] を収集するためのエージェントレスな方法です。Misconfigurations は AWS、Azure、Google Cloud、OCI をサポートしています。Identity Risks は AWS、Azure、Google Cloud をサポートしています。

クラウドインテグレーションは脆弱性スキャンを提供しません。AWS、Azure、Google Cloud の脆弱性カバレッジについては、[Agentless Scanning][agentless-vulnerabilities] を参照します。詳細については、[クラウドセキュリティのカバレッジとデータ収集方法][cloud-coverage] を参照します。

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Oracle Cloud Infrastructure (OCI) は、選択したサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Posture Management の有効化 {#enable-posture-management}

クラウドアカウントで Posture Management を有効にするには、まずインテグレーションをセットアップし、次に各 AWS、Azure、Google Cloud Platform、または Oracle Cloud Infrastructure アカウントで Cloud Security を有効にする必要があります。

{{< partial name="security-platform/CSW-billing-note.html" >}}

{{< tabs >}}
{{% tab "AWS" %}}

### Datadog AWS インテグレーションのセットアップ {#set-up-the-datadog-aws-integration}

まだセットアップしていない場合は、[Amazon Web Services インテグレーション][1] をセットアップします。また、AWS アカウントの Datadog IAM ロールに AWS 管理の SecurityAudit ポリシーをアタッチして、[リソース収集を有効にする][2] 必要があります。

### AWS アカウントでの Cloud Security の有効化 {#enable-cloud-security-for-your-aws-accounts}

1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][3] ページで、[{{< ui >}}Cloud Integrations{{< /ui >}}] をクリックします。
1. [{{< ui >}}AWS{{< /ui >}}] セクションを展開し、Cloud Security を有効にするアカウントをクリックします。そのアカウントの設定オプションが表示されたサイドパネルが開きます。
1. [{{< ui >}}Features{{< /ui >}}] で、有効にする各機能の横にある [{{< ui >}}Enable{{< /ui >}}] トグルをオンにします。
1. 必要に応じて、Cloud Security による特定のリソースの評価を停止するため、リソース評価フィルターを作成します。手順については、[フィルターを使用してリソースを評価対象から除外する][5] を参照します。

[1]: /ja/integrations/amazon_web_services/
[2]: /ja/integrations/amazon_web_services/?tab=roledelegation#cloud-security-management
[3]: https://app.datadoghq.com/security/configuration/csm/setup
[5]: /ja/security/cloud_security_management/guide/resource_evaluation_filters

{{% /tab %}}

{{% tab "Azure" %}}

### Datadog Azure インテグレーションのセットアップ {#set-up-the-datadog-azure-integration}

まだセットアップしていない場合は、[Microsoft Azure インテグレーション][1] をセットアップします。

**注**: [Identity Risks][5] を含む Azure コンプライアンスルールの全セットにアクセスするには、[Microsoft Graph API][2] に対して以下の権限を有効にする必要があります。

- `AuditLog.Read.All`
- `AdministrativeUnit.Read.All`
- `Application.Read.All`
- `Directory.Read.All`
- `Domain.Read.All`
- `Group.Read.All`
- `Policy.Read.All`
- `PrivilegedAssignmentSchedule.Read.AzureADGroup`
- `PrivilegedEligibilitySchedule.Read.AzureADGroup`
- `RoleManagement.Read.All`
- `User.Read.All`

### Azure アカウントでの Cloud Security の有効化 {#enable-cloud-security-for-your-azure-accounts}

1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][3] ページで、[{{< ui >}}Cloud Integrations{{< /ui >}}] をクリックします。
1. [{{< ui >}}Azure{{< /ui >}}] セクションを展開します。
2. アカウントで Posture Management を有効にするには、[{{< ui >}}Posture Management{{< /ui >}}] トグルをオンにします。
3. 必要に応じて、Cloud Security による特定のリソースの評価を停止するため、リソース評価フィルターを作成します。手順については、[フィルターを使用してリソースを評価対象から除外する][4] を参照します。

[1]: /ja/integrations/azure
[2]: /ja/integrations/guide/azure-graph-api-permissions/
[3]: https://app.datadoghq.com/security/configuration/csm/setup
[4]: /ja/security/cloud_security_management/guide/resource_evaluation_filters
[5]: /ja/security/cloud_security_management/identity_risks

{{% /tab %}}

{{% tab "Google Cloud" %}}

### Datadog Google Cloud Platform インテグレーションのセットアップ {#set-up-the-datadog-google-cloud-platform-integration}

Datadog Google Cloud Platform インテグレーションは、サービスアカウントを使用して Google Cloud と Datadog 間の API 接続を作成します。メトリクス収集を有効にするには、サービスアカウントを作成し、Datadog にサービスアカウントの認証情報を提供して、お客様に代わって API 呼び出しを開始できるようにします。詳しい手順については、[Google Cloud サービスアカウントの作成][12] を参照します。

**注**: 監視対象のプロジェクトでは、[Google Cloud の課金][4]、[Cloud Monitoring API][5]、[Compute Engine API][6]、[Cloud Asset API][7] をすべて有効にする必要があります。

#### Datadog {#datadog}

1. Datadog で、[{{< ui >}}Google Cloud Platform Integration{{< /ui >}}][9] ページに移動します。
2. [{{< ui >}}Configuration{{< /ui >}}] タブでサービスアカウントを見つけ、[{{< ui >}}Upload Private Key File{{< /ui >}}] を選択してプロジェクトを Datadog と統合します。
3. JSON ファイルをアップロードし、[{{< ui >}}Update Configuration{{< /ui >}}] をクリックします。
4. 複数のプロジェクトを監視するには、次のいずれかの方法を使用します: 
    - 上記の手順を繰り返して、複数のサービスアカウントを使用します。
    - ダウンロードした JSON ファイルの `project_id` を更新して、同じサービスアカウントを使用します。次に、手順 1-3 の説明に従って、ファイルを Datadog にアップロードします。

### Google Cloud アカウントでの Cloud Security の有効化 {#enable-cloud-security-for-your-google-cloud-accounts}

1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][2] ページで、[{{< ui >}}Cloud Integrations{{< /ui >}}] をクリックします。
1. [{{< ui >}}GCP{{< /ui >}}] セクションを展開します。
2. アカウントで Posture Management を有効にするには、[{{< ui >}}Posture Management{{< /ui >}}] トグルをオンにします。
3. 必要に応じて、Cloud Security による特定のリソースの評価を停止するため、リソース評価フィルターを作成します。手順については、[フィルターを使用してリソースを評価対象から除外する][11] を参照します。

[2]: https://app.datadoghq.com/security/configuration/csm/setup
[4]: https://support.google.com/cloud/answer/6293499?hl=en
[5]: https://console.cloud.google.com/apis/library/monitoring.googleapis.com
[6]: https://console.cloud.google.com/apis/library/compute.googleapis.com
[7]: https://console.cloud.google.com/apis/api/cloudasset.googleapis.com/overview
[9]: https://app.datadoghq.com/integrations/google-cloud-platform
[11]: /ja/security/cloud_security_management/guide/resource_evaluation_filters
[12]: /ja/integrations/google_cloud_platform/#1-create-your-google-cloud-service-account

{{% /tab %}}

{{% tab "Oracle Cloud" %}}
### Datadog Oracle Cloud Infrastructure インテグレーションのセットアップ {#set-up-the-datadog-oracle-cloud-infrastructure-integration}
まだセットアップしていない場合は、[Oracle Cloud Infrastructure インテグレーション][1] をセットアップします。

### OCI テナンシーでの Cloud Security の有効化 {#enable-cloud-security-for-your-oci-tenancy}
1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][2] ページで、[{{< ui >}}Cloud Integrations{{< /ui >}}] をクリックします。
1. [{{< ui >}}OCI{{< /ui >}}] セクションを展開します。
1. テナンシーで Posture Management を有効にするには、[{{< ui >}}Posture Management{{< /ui >}}] トグルをオンにします。
1. 必要に応じて、Cloud Security による特定のリソースの評価を停止するため、リソース評価フィルターを作成します。手順については、[フィルターを使用してリソースを評価対象から除外する][3] を参照します。
1. [{{< ui >}}Done{{< /ui >}}] をクリックします。

[1]: /ja/integrations/oracle-cloud-infrastructure/
[2]: https://app.datadoghq.com/security/configuration/csm/setup
[3]: /ja/security/cloud_security_management/guide/resource_evaluation_filters

{{% /tab %}}

{{< /tabs >}}

## Posture Management の無効化 {#disable-posture-management}

<div class="alert alert-info">Posture Management が無効になっている場合でも、過去 15 か月間の検出結果の履歴にアクセスできます。</div>

{{< tabs >}}
{{% tab "AWS" %}}

1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][1] ページで、[{{< ui >}}Cloud Integrations{{< /ui >}}] > [{{< ui >}}AWS{{< /ui >}}] の順にクリックします。
1. 必要に応じて、フィルターを使用して Posture Management を停止するアカウントを検索します。アカウントをクリックして、設定が含まれるサイドパネルを開きます。
1. [{{< ui >}}Features{{< /ui >}}] タブで、[{{< ui >}}Posture Management{{< /ui >}}] の横にある [{{< ui >}}Enable{{< /ui >}}] トグルをオフにします。

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Azure" %}}

1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][1] ページで、[{{< ui >}}Cloud Integrations{{< /ui >}}] > [{{< ui >}}Azure{{< /ui >}}] の順にクリックします。
1. アカウントで Posture Management を停止するには、[{{< ui >}}Posture Management{{< /ui >}}] トグルをオフにします。

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Google Cloud" %}}

1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][1] ページで、[{{< ui >}}Cloud Integrations{{< /ui >}}] > [{{< ui >}}GCP{{< /ui >}}] の順にクリックします。
1. アカウントで Posture Management を停止するには、[{{< ui >}}Posture Management{{< /ui >}}] トグルをオフにします。

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Oracle Cloud" %}}
1. [{{< ui >}}Cloud Security Setup{{< /ui >}}][1] ページで、[{{< ui >}}Cloud Integrations{{< /ui >}}] > [{{< ui >}}OCI{{< /ui >}}] の順にクリックします。
1. テナンシーで Posture Management を停止するには、[{{< ui >}}Posture Management{{< /ui >}}] トグルをオフにします。

[1]: https://app.datadoghq.com/security/configuration/csm/setup
{{% /tab %}}
{{< /tabs >}}

[cloud-misconfigurations]: /security/cloud_security_management/misconfigurations/
[cloud-identity-risks]: /security/cloud_security_management/identity_risks/
[agentless-vulnerabilities]: /security/cloud_security_management/setup/agentless_scanning/
[cloud-coverage]: /security/cloud_security_management/setup/coverage_data_collection_methods/
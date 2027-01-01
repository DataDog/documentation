---
description: Worker がシークレットマネージャーからシークレットを取得するように設定する方法を学びます。
disable_toc: false
further_reading:
- link: /observability_pipelines/configuration/set_up_pipelines/
  tag: ドキュメント
  text: パイプラインの設定
- link: /observability_pipelines/configuration/install_the_worker
  tag: ドキュメント
  text: Workerのインストール
title: シークレット管理
---
## 概要 {#overview}

Observability Pipelines Worker は、以下のシークレット管理ソリューションと統合することで、シークレットを安全に管理するのに役立ちます。

- AWS Secrets Manager
- AWS Systems Manager
- Azure Key Vault
- HashiCorp Vault
- JSON ファイル
- YAML ファイル

**注記**: 
- Kubernetes Secrets を使用する場合は、[Configure all key-value pairs in a Secret as container environment variables][6] の手順に従い、Observability Pipelines Worker の環境変数としてシークレットを設定します。
- パイプラインを設定して Worker をインストールする際、シークレット識別子を入力してから環境変数を使用することを選択すると、環境変数名は入力した識別子の先頭に `DD_OP` を付けたものになります。例えば、パスワード識別子として `PASSWORD_1` を入力した場合、そのパスワードの環境変数は `DD_OP_PASSWORD_1` になります。

## シークレットを取得するための Worker の設定 {#configure-the-worker-to-retrieve-secrets}

{{% collapse-content title="AWS Secrets Manager" level="h3" expanded=false id="aws-secrets-manager" %}}

#### AWS インスタンスプロファイルの設定 {#set-up-an-aws-instance-profile}

Datadog では、AWS がすべての環境変数とセッションプロファイルを処理するため、シークレットの取得には [インスタンスプロファイル方式][1] を使用することを推奨しています。設定手順については、公式の [AWS Secrets Manager ドキュメント][2] を参照してください。

#### AWS Secrets Manager を使用するための Worker の設定 {#configure-the-worker-to-use-aws-secrets-manager}

{{< tabs >}}
{{% tab "Docker または Linux" %}}
[Worker をインストール][1]した後、AWS Secrets Manager を使用してシークレットを解決するように Worker の [ブートストラップファイル][2] を設定します。

```yaml
secret:
  backend_type: aws
  backend_config:
    aws_session:
      aws_region: <region_name>
```

[1]: /ja/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}
[Worker をインストール][1]する前に、Helm チャートの `values.yaml` ファイルの [`datadog.bootstrap.config`][2] セクションにブートストラップ設定を追加します。

```yaml
bootstrap:
  config:
    secret:
      backend_type: aws
      backend_config:
        aws_session:
          aws_region: <region_name>
```

[1]: /ja/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=kubernetes&secrets_source=secrets_management
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

#### すべての `aws_session` オプション {#all-aws-session-options}

以下の `aws_session` フィールドでは、Worker が AWS に対してどのように認証するかを設定します。すべてのフィールドは省略可能です。どのフィールドも設定されていない場合、Worker は [デフォルトの認証情報チェーン][7] (インスタンスプロファイル、環境変数、共有設定ファイルなど)を使用します。

{{% secrets-management/aws-session-options %}}

ほとんどの場合、`aws_region` にはシークレットをホストするリージョンを設定します。

#### `force_string`オプション {#force-string-option}

`backend_config` のトップレベルで `force_string: true` を設定すると、JSON として解析せずに生のシークレット文字列が返されます。シークレットが JSON オブジェクトではなくプレーンテキストとして保存されている場合は、このオプションを使用します。

```yaml
secret:
  backend_type: aws
  backend_config:
    force_string: true
    aws_session:
      aws_region: <region_name>
```

{{% /collapse-content %}}
{{% collapse-content title="AWS Systems Manager" level="h3" expanded=false id="aws-systems-manager" %}}

#### AWS インスタンスプロファイルの設定 {#set-up-an-aws-instance-profile-1}

Datadog では、AWS がすべての環境変数とセッションプロファイルを処理するため、シークレットの取得には [インスタンスプロファイル方式][1] を使用することを推奨しています。設定手順については、公式の [AWS Systems Manager Parameter Store][4] ドキュメントを参照してください。

#### AWS Systems Manager を使用するための Worker の設定 {#configure-the-worker-to-use-aws-systems-manager}

{{< tabs >}}
{{% tab "Docker または Linux" %}}
[Worker をインストール][1]した後、AWS Systems Manager を使用してシークレットを解決するように Worker の [ブートストラップファイル][2] を設定します。

```yaml
secret:
  backend_type: aws_parameter_store
  backend_config:
    aws_session:
      aws_region: <region_name>
```

[1]: /ja/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}
[Worker をインストール][1]する前に、Helm チャートの `values.yaml` ファイルの [`datadog.bootstrap.config`][2] セクションにブートストラップ設定を追加します。

```yaml
bootstrap:
  config:
    secret:
      backend_type: aws_parameter_store
      backend_config:
        aws_session:
          aws_region: <region_name>
```

[1]: /ja/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=kubernetes&secrets_source=secrets_management
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

#### すべての `aws_session` オプション {#all-aws-session-options-1}

以下の `aws_session` フィールドでは、Worker の AWS への認証方法を設定します。すべてのフィールドは省略可能です。どのフィールドも設定されていない場合、Worker は [デフォルトの認証情報チェーン][7] (インスタンスプロファイル、環境変数、共有設定ファイルなど)を使用します。

{{% secrets-management/aws-session-options %}}

ほとんどの場合、`aws_region` にはシークレットをホストするリージョンを設定します。

{{% /collapse-content %}}
{{% collapse-content title="Azure Key Vault" level="h3" expanded=false id="azure-key-vault" %}}

#### Azure 認証の設定 {#set-up-azure-authentication}

Datadog では、Azure への認証にマネージド ID を使用することを推奨しています。これにより、クラウドリソースを AMI アカウントに関連付けることができ、Worker の設定ファイルに機密情報を記述する必要がなくなります。

#### マネージド ID の作成 {#create-a-managed-identity}

Key Vault にアクセスするには、マネージド ID を作成し、VM に割り当てます。次に、マネージド ID がシークレットにアクセスできるように、Key Vault で適切なロール割り当てを設定します。

#### Azure Key Vault を使用するための Worker の設定 {#configure-the-worker-to-use-azure-key-vault}

{{< tabs >}}
{{% tab "Docker または Linux" %}}
[Worker をインストール][1]した後、Azure Key Vault を使用してシークレットを解決するように Worker の [ブートストラップファイル][2] を設定します。

```yaml
secret:
  backend_type: azure
  backend_config:
    keyvaulturl: <key_vault_url>
    azure_session:
      azure_client_id: <client_id>  # Client ID of a user-assigned Managed Identity. Omit for a system-assigned Managed Identity.
```

[1]: /ja/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}
[Worker をインストール][1]する前に、Helm チャートの `values.yaml` ファイルの [`datadog.bootstrap.config`][2] セクションにブートストラップ設定を追加します。

```yaml
bootstrap:
  config:
    secret:
      backend_type: azure
      backend_config:
        keyvaulturl: <key_vault_url>
        azure_session:
          azure_client_id: <client_id>  # Client ID of a user-assigned Managed Identity. Omit for a system-assigned Managed Identity.
```

[1]: /ja/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=kubernetes&secrets_source=secrets_management
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

#### すべての `azure_session` オプション {#all-azure-session-options}

以下の `azure_session` フィールドでは、Worker の Azure への認証方法を制御します。すべてのフィールドは省略可能です。どのフィールドも設定されていない場合、Worker は [Default Azure Credential][8] (環境変数、Workload Identity、システム割り当てマネージド ID、Azure CLI など)にフォールバックします。

{{% secrets-management/azure-session-options product="worker" %}}

{{% /collapse-content %}}
{{% collapse-content title="HashiCorp Vault" level="h3" expanded=false id="hashicorp-vault" %}}

#### HashiCorp Vault の設定 {#set-up-hashicorp-vault}

1. HashiCorp Vault を実行します。詳細については、公式の [HashiCorp Vault ドキュメント][5] を参照してください。
2. Vault からシークレットを取得する権限を付与するポリシーを作成します。`*.hcl` ファイルを作成し、Secrets Engine バージョン 1 を使用している場合は、以下の権限を含めます: 

    ```
    path "<your mount path>/<additional subpath>" {
      capabilities = ["read"]
    }
    ```

   Secrets Engine バージョン 2 を使用している場合は、以下の権限が必要です: 

    ```
    path "<your_mount_path>/data/<additional_subpath>" {
      capabilities = ["read"]
    }

    /*
    Datadog needs access to mount information to check the Secrets Engine version
    number. If access isn't granted, version 1 is assumed.
    */
    path "sys/mounts" {
      capabilities = ["read"]
    }
    ```

3. `vault policy write <policy_name> <path_to_*.hcl_file>` を実行します。
4. Vault への認証方法を選択します。AWS インスタンスプロファイル方式を使用する場合は、`vault auth enable aws` を実行します。

#### AWS に接続されたマシン用の AWS インスタンスプロファイルの設定 {#set-up-an-aws-instance-profile-for-an-aws-connected-machine}

Datadog では、AWS に接続されたマシンで HashiCorp Vault を実行している場合、[インスタンスプロファイル方式][1] を使用して認証することを推奨しています。

#### HashiCorp Vault を使用するための Worker の設定 {#configure-the-worker-to-use-hashicorp-vault}

{{< tabs >}}
{{% tab "Docker または Linux" %}}
[Worker をインストール][1]した後、HashiCorp Vault でシークレットを解決するように Worker の [ブートストラップファイル][2] を設定します: 

```yaml
secret:
  backend_type: vault
  backend_config:
    vault_address: http://myvaultaddress.net
    vault_tls_config:
      # ... TLS settings if applicable
    vault_session:
      vault_auth_type: aws
      # ... additional session settings
```

[1]: /ja/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}
[Worker をインストール][1]する前に、Helm チャートの `values.yaml` ファイルの [`datadog.bootstrap.config`][2] セクションにブートストラップ設定を追加します: 

```yaml
bootstrap:
  config:
    secret:
      backend_type: vault
      backend_config:
        vault_address: http://myvaultaddress.net
        vault_tls_config:
          # ... TLS settings if applicable
        vault_session:
          vault_auth_type: aws
          # ... additional session settings
```

[1]: /ja/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=kubernetes&secrets_source=secrets_management
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

#### すべての `vault_session` オプション {#all-vault-session-options}

以下の `vault_session` フィールドでは、Worker の Vault への認証方法を制御します。

{{% secrets-management/vault-session-options %}}

#### Vaultのその他の `backend_config` オプション {#other-backend-config-options-for-vault}

以下のトップレベルの `backend_config` フィールドも適用されます: 

{{% secrets-management/vault-secret-backend-config-options %}}

#### TLS 設定 (`vault_tls_config`) {#tls-configuration-vault-tls-config}

相互 TLS またはカスタム CA を有効にするには、`vault_tls_config` ブロックを追加します: 

```yaml
secret:
  backend_type: vault
  backend_config:
    vault_address: https://myvaultaddress.net
    vault_tls_config:
      ca_cert: /path/to/ca.pem
      client_cert: /path/to/client.pem
      client_key: /path/to/client-key.pem
      insecure: false
```

{{% secrets-management/vault-tls-config %}}

{{% /collapse-content %}}
{{% collapse-content title="JSON ファイル" level="h3" expanded=false id="json-file" %}}

#### 必要なファイル権限 {#file-permissions-required}

ファイルバックエンドでは、設定された JSON ファイルに対して **読み取り**権限のみが必要です。これらの権限は、ローカルの Worker ユーザーに付与する必要があります。

#### JSON ファイルのシークレットバックエンドを使用するための Worker の設定 {#configure-the-worker-to-use-a-json-file-secret-backend}

{{< tabs >}}
{{% tab "Docker または Linux" %}}
[Worker をインストール][1]した後、JSON ファイルでシークレットを解決するように Worker の [ブートストラップファイル][2] を設定します: 

```yaml
secret:
  backend_type: json
  backend_config:
    file_path: /path/to/json/file.json
```

#### JSON シークレットファイルの作成 {#create-a-json-secrets-file}

識別子とそのシークレット値を保存するファイル `/path/to/json/file.json` を作成します: 

```json
{
  "us1_api": "<api_key>",
  "secret_identifier1": "<secret1>"
}
```

[1]: /ja/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/


{{% /tab %}}
{{% tab "Kubernetes" %}}
`secretFileContents` を設定するためにファイルを渡すことはできませんが、Helm チャートの `values.yaml` ファイルにある [`datadog.bootstrap.secretFileContents`][1] セクションにシークレットと識別子のマッピングを追加できます: 

```yaml
bootstrap:
  secretFileContents:
    us1_api: "<api_key>"
    secret_identifier1: "<secret1>"
```

[1]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}
{{% collapse-content title="YAML ファイル" level="h3" expanded=false id="yaml-file" %}}

#### 必要なファイル権限 {#file-permissions-required-1}

ファイルバックエンドでは、設定された YAML ファイルに対して **読み取り**権限のみが必要です。これらの権限は、ローカルの Worker ユーザーに付与する必要があります。

#### Worker が YAML ファイルのシークレットバックエンドを使用するように設定する{#configure-the-worker-to-use-a-yaml-file-secret-backend}

{{< tabs >}}
{{% tab "Docker または Linux" %}}
[Worker をインストール][1]した後、YAML ファイルでシークレットを解決するように Worker の[ブートストラップファイル][2]を設定します: 

```
secret:
  backend_type: yaml
  backend_config:
    file_path: /path/to/yaml/file.yaml
```

#### YAML シークレットファイルを作成する{#create-a-yaml-secrets-file}

識別子とそのシークレット値を保存するファイル `/path/to/yaml/file.yaml` を作成します: 

```
# /path/to/yaml/file.yaml

us1_api: "<api_key>"
secret_identifier1: "<secret1>"
```

[1]: /ja/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}

`secretFileContents`を設定するためにファイルを渡すことはできませんが、Helm チャートの `values.yaml` ファイルにある[`datadog.bootstrap.secretFileContents`][1]セクションにシークレットと識別子のマッピングを追加できます: 

```yaml
bootstrap:
  secretFileContents:
    us1_api: "<api_key>"
    secret_identifier1: "<secret1>"
```

[1]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

## 実行時にシークレットを更新する{#refresh-secrets-at-runtime}

Observability Pipelines Worker は、起動時および設定がリロードされたときにシークレットを解決します。Worker を再起動せずにローテーションされたシークレット値を取得するには、`SIGHUP`シグナルを送信します。

**注**: ローテーションされたシークレットの値が無効な場合、リロードは失敗します。Datadog では、Worker またはノードを一度に 1 台ずつリロードし、次に進む前に Worker の健全性を確認することを推奨しています。

{{< tabs >}}
{{% tab "Docker または Linux" %}}
Worker プロセスに `SIGHUP` を送信します: 

```shell
kill -HUP <worker_pid>
```

{{% /tab %}}
{{% tab "Kubernetes" %}}
各ポッド内の Worker プロセスに `SIGHUP` を送信します: 

```shell
kubectl exec <pod_name> -- kill -HUP 1
```

{{% /tab %}}
{{< /tabs >}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_switch-role-ec2_instance-profiles.html
[2]: https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html
[3]: /ja/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[4]: https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html
[5]: https://developer.hashicorp.com/
[6]: https://kubernetes.io/docs/tasks/inject-data-application/distribute-credentials-secure/#configure-all-key-value-pairs-in-a-secret-as-container-environment-variables
[7]: https://docs.aws.amazon.com/sdkref/latest/guide/standardized-credentials.html
[8]: https://learn.microsoft.com/en-us/azure/developer/go/sdk/authentication/authentication-overview
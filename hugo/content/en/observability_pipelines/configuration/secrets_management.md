---
title: Secrets Management
description: Learn how to set up the Worker to retrieve secrets from your secrets manager.
disable_toc: false
further_reading:
- link: /observability_pipelines/configuration/set_up_pipelines/
  tag: "Documentation"
  text: "Set up pipelines"
- link: /observability_pipelines/configuration/install_the_worker
  tag: "Documentation"
  text: "Install the Worker"
---

## Overview

The Observability Pipelines Worker helps you securely manage your secrets by integrating with the following secrets management solution:

- AWS Secrets Manager
- AWS Systems Manager
- Azure Key Vault
- HashiCorp Vault
- JSON File
- YAML File

**Notes**:
- If you want to use Kubernetes Secrets, follow the instructions in [Configure all key-value pairs in a Secret as container environment variables][6] and set up the secret as an environment variable for the Observability Pipelines Worker.
- When you set up a pipeline and install the Worker, if you enter secret identifiers and then choose to use environment variables, the environment variable is the identifier entered and prepended with `DD_OP`. For example, if you entered `PASSWORD_1` for a password identifier, the environment variable for that password is `DD_OP_PASSWORD_1`.

## Configure the Worker to retrieve secrets

{{% collapse-content title="AWS Secrets Manager" level="h3" expanded=false id="aws-secrets-manager" %}}

#### Set up an AWS instance profile

Datadog recommends using the [instance profile method][1] of retrieving secrets because AWS handles all environment variables and session profiles for you. See the official [AWS Secrets Manager documentation][2] for setup instructions.

#### Configure the Worker to use AWS Secrets Manager

{{< tabs >}}
{{% tab "Docker or Linux" %}}
After you [install the Worker][1], configure the Worker's [bootstrap file][2] to resolve secrets using AWS Secrets Manager:

```yaml
secret:
  backend_type: aws
  backend_config:
    aws_session:
      aws_region: <region_name>
```

[1]: /observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}
Before you [install the Worker][1], add the bootstrap configuration to the [`datadog.bootstrap.config`][2] section of the Helm chart `values.yaml` file:

```yaml
bootstrap:
  config:
    secret:
      backend_type: aws
      backend_config:
        aws_session:
          aws_region: <region_name>
```

[1]: /observability_pipelines/configuration/install_the_worker/?interface=ui&platform=kubernetes&secrets_source=secrets_management
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

#### All `aws_session` options

The following `aws_session` fields configure how the Worker authenticates to AWS. All fields are optional. When none are set, the Worker uses the [default credential chain][7] (instance profile, environment variables, shared config file, and so on).

{{% secrets-management/aws-session-options %}}

In most cases, set `aws_region` to the region that hosts the secret.

#### `force_string` option

Set `force_string: true` at the top level of `backend_config` to return the raw secret string instead of parsing it as JSON. Use this option when a secret is stored as plain text rather than as a JSON object.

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

#### Set up an AWS instance profile

Datadog recommends using the [instance profile method][1] of retrieving secrets because AWS handles all environment variables and session profiles for you. See the official [AWS Systems Manager Parameter Store][4] documentation for setup instructions.

#### Configure the Worker to use AWS Systems Manager

{{< tabs >}}
{{% tab "Docker or Linux" %}}
After you [install the Worker][1], configure the Worker's [bootstrap file][2] to resolve secrets using AWS Systems Manager:

```yaml
secret:
  backend_type: aws_parameter_store
  backend_config:
    aws_session:
      aws_region: <region_name>
```

[1]: /observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}
Before you [install the Worker][1], add the bootstrap configuration to the [`datadog.bootstrap.config`][2] section of the Helm chart `values.yaml` file:

```yaml
bootstrap:
  config:
    secret:
      backend_type: aws_parameter_store
      backend_config:
        aws_session:
          aws_region: <region_name>
```

[1]: /observability_pipelines/configuration/install_the_worker/?interface=ui&platform=kubernetes&secrets_source=secrets_management
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

#### All `aws_session` options

The following `aws_session` fields configure how the Worker authenticates to AWS. All fields are optional. When none are set, the Worker uses the [default credential chain][7] (instance profile, environment variables, shared config file, and so on).

{{% secrets-management/aws-session-options %}}

In most cases, set `aws_region` to the region that hosts the secret.

{{% /collapse-content %}}
{{% collapse-content title="Azure Key Vault" level="h3" expanded=false id="azure-key-vault" %}}

#### Set up Azure authentication

Datadog recommends using Managed Identities to authenticate with Azure. This allows you to associate cloud resources with AMI accounts and removes the need to put sensitive information in your Worker configuration file.

#### Create a managed identity

To access your Key Vault, create a Managed Identity and assign it to your VM. Then, configure the appropriate role assignment on the Key Vault to allow the managed identity to access the secrets.

#### Configure the Worker to use Azure Key Vault

{{< tabs >}}
{{% tab "Docker or Linux" %}}
After you [install the Worker][1], configure the Worker's [bootstrap file][2] to resolve secrets using Azure Key Vault:

```yaml
secret:
  backend_type: azure
  backend_config:
    keyvaulturl: <key_vault_url>
    azure_session:
      azure_client_id: <client_id>  # Client ID of a user-assigned Managed Identity. Omit for a system-assigned Managed Identity.
```

[1]: /observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}
Before you [install the Worker][1], add the bootstrap configuration to the [`datadog.bootstrap.config`][2] section of the Helm chart `values.yaml` file:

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

[1]: /observability_pipelines/configuration/install_the_worker/?interface=ui&platform=kubernetes&secrets_source=secrets_management
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

#### All `azure_session` options

The following `azure_session` fields control how the Worker authenticates to Azure. All fields are optional. When none are set, the Worker falls back to [Default Azure Credential][8] (environment variables, Workload Identity, system-assigned Managed Identity, Azure CLI, and so on).

{{% secrets-management/azure-session-options product="worker" %}}

{{% /collapse-content %}}
{{% collapse-content title="HashiCorp Vault" level="h3" expanded=false id="hashicorp-vault" %}}

#### Set up HashiCorp Vault

1. Run your HashiCorp Vault. See the official [HashiCorp Vault documentation][5] for more information.
2. Write a policy that gives the permission to pull secrets from your vault. Create a `*.hcl` file, and include the following permission if you are using Secrets Engine Version 1:

    ```
    path "<your mount path>/<additional subpath>" {
      capabilities = ["read"]
    }
    ```

   If you are using Secrets Engine Version 2, the following permissions are needed:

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

3. Run `vault policy write <policy_name> <path_to_*.hcl_file>`.
4. Choose the method of authenticating to your vault. If using the AWS instance profile method, run `vault auth enable aws`.

#### Set up an AWS instance profile for an AWS-connected machine

Datadog recommends that you authenticate using the [instance profile method][1] if you are running your HashiCorp Vault from an AWS-connected machine.

#### Configure the Worker to use HashiCorp Vault

{{< tabs >}}
{{% tab "Docker or Linux" %}}
After you [install the Worker][1], configure the Worker's [bootstrap file][2] to resolve secrets with HashiCorp Vault:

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

[1]: /observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}
Before you [install the Worker][1], add the bootstrap configuration to the [`datadog.bootstrap.config`][2] section of the Helm chart `values.yaml` file:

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

[1]: /observability_pipelines/configuration/install_the_worker/?interface=ui&platform=kubernetes&secrets_source=secrets_management
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

#### All `vault_session` options

The following `vault_session` fields control how the Worker authenticates to Vault.

{{% secrets-management/vault-session-options %}}

#### Other `backend_config` options for Vault

The following top-level `backend_config` fields also apply:

{{% secrets-management/vault-secret-backend-config-options %}}

#### TLS configuration (`vault_tls_config`)

To enable mutual TLS or a custom CA, add a `vault_tls_config` block:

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
{{% collapse-content title="JSON File" level="h3" expanded=false id="json-file" %}}

#### File permissions required

The file backend only requires **read** permissions for the configured JSON files. These permissions must be granted to the local Worker user.

#### Configure the Worker to use a JSON file secret backend

{{< tabs >}}
{{% tab "Docker or Linux" %}}
After you [install the Worker][1], configure the Worker's [bootstrap file][2] to resolve secrets with a JSON file:

```yaml
secret:
  backend_type: json
  backend_config:
    file_path: /path/to/json/file.json
```

#### Create a JSON secrets file

Create the file `/path/to/json/file.json` to store the identifiers and their secret values:

```json
{
  "us1_api": "<api_key>",
  "secret_identifier1": "<secret1>"
}
```

[1]: /observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/


{{% /tab %}}
{{% tab "Kubernetes" %}}
You can't pass in a file to configure `secretFileContents`, but you can add your secrets and identifier mapping to the [`datadog.bootstrap.secretFileContents`][1] section of the Helm chart `values.yaml` file:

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
{{% collapse-content title="YAML File" level="h3" expanded=false id="yaml-file" %}}

#### File permissions required

The file backend only requires **read** permissions for the configured YAML files. These permissions must be granted to the local Worker user.

#### Configure the Worker to use a YAML file secret backend

{{< tabs >}}
{{% tab "Docker or Linux" %}}
After you [install the Worker][1], configure the Worker's [bootstrap file][2] to resolve secrets with a YAML file:

```
secret:
  backend_type: yaml
  backend_config:
    file_path: /path/to/yaml/file.yaml
```

#### Create a YAML secrets file

Create the file `/path/to/yaml/file.yaml` to store the identifiers and their secret values:

```
# /path/to/yaml/file.yaml

us1_api: "<api_key>"
secret_identifier1: "<secret1>"
```

[1]: /observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}

You can't pass in a file to configure `secretFileContents`, but you can add your secrets and identifier mapping to the [`datadog.bootstrap.secretFileContents`][1] section of the Helm chart `values.yaml` file:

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

## Refresh secrets at runtime

The Observability Pipelines Worker resolves secrets on startup and when its configuration is reloaded. To pick up rotated secret values without restarting the Worker, send a `SIGHUP` signal.

**Note**: If a rotated secret has an invalid value, the reload fails. Datadog recommends rolling the reload one Worker or node at a time and verifying Worker health before continuing.

{{< tabs >}}
{{% tab "Docker or Linux" %}}
Send `SIGHUP` to the Worker process:

```shell
kill -HUP <worker_pid>
```

{{% /tab %}}
{{% tab "Kubernetes" %}}
Send `SIGHUP` to the Worker process inside each pod:

```shell
kubectl exec <pod_name> -- kill -HUP 1
```

{{% /tab %}}
{{< /tabs >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_switch-role-ec2_instance-profiles.html
[2]: https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html
[3]: /observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[4]: https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html
[5]: https://developer.hashicorp.com/
[6]: https://kubernetes.io/docs/tasks/inject-data-application/distribute-credentials-secure/#configure-all-key-value-pairs-in-a-secret-as-container-environment-variables
[7]: https://docs.aws.amazon.com/sdkref/latest/guide/standardized-credentials.html
[8]: https://learn.microsoft.com/en-us/azure/developer/go/sdk/authentication/authentication-overview

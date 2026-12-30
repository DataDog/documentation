---
description: Aprenda a configurar el Worker para recuperar secretos de su administrador
  de secretos.
disable_toc: false
further_reading:
- link: /observability_pipelines/configuration/set_up_pipelines/"
  tag: Documentación
  text: Configure Pipelines
- link: /observability_pipelines/configuration/install_the_worker"
  tag: Documentación
  text: Instale el Worker
title: Gestión de secretos
---
## Descripción general {#overview}

El Observability Pipelines Worker le ayuda a administrar sus secretos de forma segura mediante la integración con la siguiente solución de administración de secretos:

- AWS Secrets Manager
- AWS Systems Manager
- Azure Key Vault
- HashiCorp Vault
- Archivo JSON
- Archivo YAML

**Notas**:
- Si desea usar Kubernetes Secrets, siga las instrucciones en [Configure all key-value pairs in a Secret as container environment variables][6] y configure el secreto como una variable de entorno para el Observability Pipelines Worker.
- Cuando configura una canalización e instala el Worker, si ingresa identificadores de secretos y luego elige usar variables de entorno, la variable de entorno es el identificador ingresado con `DD_OP` antepuesto. Por ejemplo, si ingresó `PASSWORD_1` para un identificador de contraseña, la variable de entorno para esa contraseña es `DD_OP_PASSWORD_1`.

## Configure el Worker para recuperar secretos {#configure-the-worker-to-retrieve-secrets}

{{% collapse-content title="AWS Secrets Manager" level="h3" expanded=false id="aws-secrets-manager" %}}

#### Configure un perfil de instancia de AWS {#set-up-an-aws-instance-profile}

Datadog recomienda usar el [método de perfil de instancia][1] para recuperar secretos, ya que AWS gestiona todas las variables de entorno y perfiles de sesión por usted. Consulte la [documentación oficial de AWS Secrets Manager][2] para obtener instrucciones de configuración.

#### Configure el Worker para usar AWS Secrets Manager {#configure-the-worker-to-use-aws-secrets-manager}

{{< tabs >}}
{{% tab "Docker o Linux" %}}
Después de [instalar el Worker][1], configure el [archivo de arranque][2] del Worker para resolver secretos mediante AWS Secrets Manager:

```yaml
backend_type: aws
backend_config:
  aws_session:
    aws_region: <region_name>
```

[1]: /es/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /es/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}
Antes de [instalar el Worker][1], agregue la configuración de arranque a la sección [`datadog.bootstrap.config`][2] del archivo `values.yaml` del Helm chart:

```yaml
bootstrap:
  config:
    secret:
      backend_type: aws
      backend_config:
        aws_session:
          aws_region: <region_name>
```

[1]: /es/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=kubernetes&secrets_source=secrets_management
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

Están disponibles los siguientes ajustes de `aws_session`:

| Configuración | Descripción |
| ----- | ----- |
| aws_region | Región de AWS |
| aws_profile | Perfil de sesión de AWS |
| aws_role_arn | ARN de sts:AssumeRole de AWS |
| aws_external_id | ExternalId de sts:AssumeRole de AWS |
| aws_access_key_id | ID de clave de acceso del usuario de IAM de AWS |
| aws_secret_access_key | Secreto de la clave de acceso del usuario de IAM de AWS |

En la mayoría de los casos, debe especificar `aws_region` para que corresponda a la región que aloja el secreto de Secrets Manager.

Al manejar cadenas individuales, el ajuste de configuración del backend `force_string: true` fuerza el secreto como un valor de cadena.

{{% /collapse-content %}}
{{% collapse-content title="AWS Systems Manager" level="h3" expanded=false id="aws-systems-manager" %}}

#### Configure un perfil de instancia de AWS {#set-up-an-aws-instance-profile-1}

Datadog recomienda usar el [método de perfil de instancia][1] para recuperar secretos, ya que AWS gestiona todas las variables de entorno y perfiles de sesión por usted. Consulte la documentación oficial de [AWS Systems Manager Parameter Store][4] para obtener instrucciones de configuración.

#### Configure el Worker para usar AWS Systems Manager {#configure-the-worker-to-use-aws-systems-manager}

{{< tabs >}}
{{% tab "Docker o Linux" %}}
Después de [instalar el Worker][1], configure el [archivo de arranque][2] del Worker para resolver secretos mediante AWS Systems Manager:

```yaml
secret:
  backend_type: aws_parameter_store
  backend_config:
    aws_session:
      aws_region: <region_name>
```

[1]: /es/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /es/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}
Antes de [instalar el Worker][1], agregue la configuración de arranque a la sección [`datadog.bootstrap.config`][2] del archivo `values.yaml` del Helm chart:

```yaml
bootstrap:
  config:
    secret:
      backend_type: aws_parameter_store
      backend_config:
        aws_session:
          aws_region: <region_name>
```

[1]: /es/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=kubernetes&secrets_source=secrets_management
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}
{{% collapse-content title="Azure Key Vault" level="h3" expanded=false id="azure-key-vault" %}}

#### Configure la autenticación de Azure {#set-up-azure-authentication}

Datadog recomienda usar identidades administradas para autenticarse con Azure. Esto le permite asociar recursos en la nube con cuentas AMI y elimina la necesidad de colocar información confidencial en su archivo de configuración del Worker.

#### Cree una identidad administrada {#create-a-managed-identity}

Para acceder a su Key Vault, cree una Identidad administrada y asígnela a su VM. Luego, configure la asignación de roles adecuada en el Key Vault para permitir que la identidad administrada acceda a los secretos.

#### Configure el Worker para usar Azure Key Vault {#configure-the-worker-to-use-azure-key-vault}

{{< tabs >}}
{{% tab "Docker o Linux" %}}
Después de [instalar el Worker][1], configure el [archivo de arranque][2] del Worker para resolver secretos usando Azure Key Vault:

```yaml
backend_type: azure
backend_config:
  keyvaulturl: <key_vault_url>
```

[1]: /es/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /es/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}
Antes de [instalar el Worker][1], agregue la configuración de arranque a la sección [`datadog.bootstrap.config`][2] del archivo `values.yaml` del Helm chart:

```yaml
bootstrap:
  config:
    secret:
      backend_type: azure
      backend_config:
        keyvaulturl: <key_vault_url>
```

[1]: /es/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=kubernetes&secrets_source=secrets_management
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}
{{% collapse-content title="HashiCorp Vault" level="h3" expanded=false id="hashicorp-vault" %}}

#### Configure HashiCorp Vault {#set-up-hashicorp-vault}

1. Ejecute su HashiCorp Vault. Consulte la [documentación oficial de HashiCorp Vault][5] para obtener más información.
2. Escriba una política que otorgue el permiso para extraer secretos de su bóveda. Cree un archivo `*.hcl` e incluya el siguiente permiso si utiliza la versión 1 del motor de secretos:

    ```
    path "<your mount path>/<additional subpath>" {
      capabilities = ["read"]
    }
    ```

   Si utiliza la versión 2 del motor de secretos, se necesitan los siguientes permisos:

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

3. Ejecute `vault policy write <policy_name> <path_to_*.hcl_file>`.
4. Elija el método de autenticación para su bóveda. Si utiliza el método de perfil de instancia de AWS, ejecute `vault auth enable aws`.

#### Configure un perfil de instancia de AWS para una máquina conectada a AWS {#set-up-an-aws-instance-profile-for-an-aws-connected-machine}

Datadog recomienda que se autentique utilizando el [método de perfil de instancia][1] si está ejecutando su HashiCorp Vault desde una máquina conectada a AWS.

#### Configure el Worker para usar HashiCorp Vault {#configure-the-worker-to-use-hashicorp-vault}

{{< tabs >}}
{{% tab "Docker o Linux" %}}
Después de [instalar el Worker][1], configure el [archivo de arranque][2] del Worker para resolver secretos con HashiCorp Vault:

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

[1]: /es/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /es/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}
Antes de [instalar el Worker][1], agregue la configuración de arranque a la sección [`datadog.bootstrap.config`][2] del archivo `values.yaml` del Helm chart:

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

[1]: /es/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=kubernetes&secrets_source=secrets_management
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/observability-pipelines-worker/values.yaml#L46

{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}
{{% collapse-content title="Archivo JSON" level="h3" expanded=false id="json-file" %}}

#### Permisos de archivo requeridos {#file-permissions-required}

El backend de archivos solo requiere permisos de **lectura** para los archivos JSON configurados. Estos permisos deben otorgarse al usuario local del Worker.

#### Configure el Worker para usar un backend de secretos de archivo JSON {#configure-the-worker-to-use-a-json-file-secret-backend}

{{< tabs >}}
{{% tab "Docker o Linux" %}}
Después de [instalar el Worker][1], configure el [archivo de arranque][2] del Worker para resolver secretos con un archivo JSON:

```yaml
secret:
  backend_type: json
  backend_config:
    file_path: /path/to/json/file.json
```

#### Cree un archivo de secretos JSON {#create-a-json-secrets-file}

Cree el archivo `/path/to/json/file.json` para almacenar los identificadores y sus valores secretos:

```json
{
  "us1_api": "<api_key>",
  "secret_identifier1": "<secret1>"
}
```

[1]: /es/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /es/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/


{{% /tab %}}
{{% tab "Kubernetes" %}}
No puede pasar un archivo para configurar `secretFileContents`, pero puede agregar sus secretos y el mapeo de identificadores a la sección [`datadog.bootstrap.secretFileContents`][1] del archivo `values.yaml` del Helm chart:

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
{{% collapse-content title="Archivo YAML" level="h3" expanded=false id="yaml-file" %}}

#### Permisos de archivo requeridos {#file-permissions-required-1}

El backend de archivos solo requiere permisos de **lectura** para los archivos YAML configurados. Estos permisos deben otorgarse al usuario local del Worker.

#### Configure el Worker para usar un backend de secretos de archivo YAML {#configure-the-worker-to-use-a-yaml-file-secret-backend}

{{< tabs >}}
{{% tab "Docker o Linux" %}}
Después de [instalar el Worker][1], configure el [archivo de arranque][2] del Worker para resolver secretos con un archivo YAML:

```
secret:
  backend_type: yaml
  backend_config:
    file_path: /path/to/yaml/file.yaml
```

#### Cree un archivo de secretos YAML {#create-a-yaml-secrets-file}

Cree el archivo `/path/to/yaml/file.yaml` para almacenar los identificadores y sus valores secretos:

```
# /path/to/yaml/file.yaml

us1_api: "<api_key>"
secret_identifier1: "<secret1>"
```

[1]: /es/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[2]: /es/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/

{{% /tab %}}
{{% tab "Kubernetes" %}}

No puede pasar un archivo para configurar `secretFileContents`, pero puede agregar sus secretos y el mapeo de identificadores a la sección [`datadog.bootstrap.secretFileContents`][1] del archivo `values.yaml` del Helm chart:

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

## Actualizar secretos en tiempo de ejecución {#refresh-secrets-at-runtime}

El Observability Pipelines Worker resuelve los secretos al iniciarse y cuando se recarga su configuración. Para obtener los valores de secretos rotados sin reiniciar el Worker, envíe una señal `SIGHUP`.

**Nota**: Si un secreto rotado tiene un valor no válido, la recarga falla. Datadog recomienda realizar la recarga de un Worker o nodo a la vez y verificar el estado del Worker antes de continuar.

{{< tabs >}}
{{% tab "Docker o Linux" %}}
Envíe `SIGHUP` al proceso del Worker:

```shell
kill -HUP <worker_pid>
```

{{% /tab %}}
{{% tab "Kubernetes" %}}
Envíe `SIGHUP` al proceso del Worker dentro de cada pod:

```shell
kubectl exec <pod_name> -- kill -HUP 1
```

{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_use_switch-role-ec2_instance-profiles.html
[2]: https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html
[3]: /es/observability_pipelines/configuration/install_the_worker/?interface=ui&platform=docker&secrets_source=secrets_management
[4]: https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html
[5]: https://developer.hashicorp.com/
[6]: https://kubernetes.io/docs/tasks/inject-data-application/distribute-credentials-secure/#configure-all-key-value-pairs-in-a-secret-as-container-environment-variables
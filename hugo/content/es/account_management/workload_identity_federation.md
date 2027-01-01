---
algolia:
  tags:
  - workload identity federation
  - cloud authentication
  - aws authentication
  - terraform provider
  - agent authentication
  - github actions
  - hcp terraform
  - terraform cloud
  - dynamic provider credentials
  - custom oidc
  - delegated auth
aliases:
- /es/account_management/cloud_authentication/
- /es/account_management/cloud_provider_authentication/
description: Autentíquese en Datadog desde el Agent, GitHub Actions, HCP Terraform,
  el proveedor de Terraform y sus propios programas sin claves de API o de aplicación
  estáticas.
further_reading:
- link: /getting_started/integrations/terraform/
  tag: Documentación
  text: Administrar Datadog con Terraform
- link: /agent/configuration/
  tag: Documentación
  text: Configuración del Agent
- link: /account_management/api-app-keys/
  tag: Documentación
  text: Claves de API y de aplicación
- link: /integrations/amazon_web_services/
  tag: Documentación
  text: Integración de AWS
title: Federación de identidad de carga de trabajo
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Workload Identity Federation no está disponible para el <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Descripción general {#overview}

Workload Identity Federation permite que sistemas externos se autentiquen en Datadog con una identidad que ya poseen, en lugar de usar claves de API y de aplicación estáticas. Por ejemplo, el Datadog Agent puede usar su rol de AWS y un flujo de trabajo de GitHub Actions puede usar su token OIDC de GitHub.

Las claves estáticas deben crearse, almacenarse, rotarse y revocarse, y pueden filtrarse. Con Workload Identity Federation, no hay ningún secreto de Datadog de larga duración que administrar: cada carga de trabajo prueba su identidad y recibe una credencial de corta duración.

## Cómo funciona {#how-it-works}

Cada proveedor de identidad sigue el mismo patrón:

1. **La carga de trabajo obtiene una prueba de su identidad** de la plataforma en la que se ejecuta. Dependiendo del proveedor, esto es una solicitud de AWS firmada o un token OIDC firmado.
2. **La carga de trabajo envía la prueba a Datadog.** Datadog verifica la prueba con el proveedor de identidad y la compara con las asignaciones configuradas en su organización.
3. **Datadog devuelve una credencial de Datadog** si una asignación coincide. El tipo de credencial depende del tipo de asignación.

| Tipo de asignación | Lo que recibe la carga de trabajo | Úselo para |
|---|---|---|
| **Asignación de identidad** | Un token de acceso de corta duración que actúa como un usuario o cuenta de servicio específico de Datadog | Llamar a los endpoints de Datadog API, por ejemplo con el Datadog Terraform provider |
| **Asignación de ingesta** | Una clave de API de Datadog que Datadog administra y rota automáticamente | Enviar telemetría como registros, métricas y trazas, por ejemplo con el Datadog Agent |

<div class="alert alert-info">Asigne las cargas de trabajo a una cuenta de servicio de Datadog siempre que sea posible, para que la autenticación no esté vinculada a una persona específica. Asigne a un usuario solo cuando una persona actúe a través de la carga de trabajo.</div>

## Proveedores de identidad admitidos {#supported-identity-providers}

Workload Identity Federation solo está disponible en sitios comerciales de Datadog.

| Proveedor de identidad | Asignaciones de identidad | Asignaciones de ingesta | Clientes que intercambian credenciales por usted | Estado |
|---|---|---|---|---|
| [AWS](#aws) | Sí | Sí | Datadog Terraform provider, clientes de API de Datadog para Go y Python, Datadog Agent | Disponible |
| [GitHub Actions](#github-actions) | Sí | Sí | Datadog Workload Identity Federation GitHub Action | Preview |
| [HCP Terraform](#hcp-terraform) | Sí | No | Datadog Terraform provider | Preview |
| [Proveedores OIDC personalizados](#custom-oidc-providers) | Sí | Sí | Llame directamente a los endpoints de intercambio de tokens | Preview |

Microsoft Entra ID también puede utilizar Workload Identity Federation para aprovisionar usuarios en Datadog a través de SCIM, sin necesidad de un token almacenado. Entra ID se autentica con un token de su tenant, y Datadog emite un token de corta duración que solo puede utilizarse para SCIM. Este flujo no utiliza asignaciones de identidad ni de ingesta. Consulte [Configure SCIM con Microsoft Entra ID][14].

## Antes de comenzar {#before-you-begin}

- **Permisos**: Necesita el permiso `workload_identity_federation_write` para crear y eliminar asignaciones, y el permiso `workload_identity_federation_read` para verlas.
- **UUID de la organización**: Cada configuración en esta página utiliza el UUID de su organización de Datadog. Encuéntrelo en la parte superior de la página [**Organization Settings** > **Workload Identity Federation**][6].
- **Dónde gestionar las asignaciones**: Cree asignaciones en la página [**Organization Settings** > **Workload Identity Federation**][6], o con la API. Para ver los esquemas completos de solicitud y respuesta, consulte la [referencia de la API de Workload Identity Federation][8].

<a id="set-up-workload-identity-federation-for-aws"></a>

## AWS {#aws}

Las cargas de trabajo que se ejecutan con credenciales de AWS pueden autenticarse con Datadog utilizando su identidad de AWS. Los ejemplos incluyen un rol de instancia EC2, un rol de tarea ECS o un rol de pod EKS. AWS admite tanto asignaciones de identidad como asignaciones de ingesta.

<a id="how-it-works-aws-authentication-process"></a>

### Cómo funciona la verificación de AWS {#how-aws-verification-works}

El cliente demuestra su identidad de AWS sin enviar credenciales de AWS a Datadog:

1. El cliente firma una solicitud de [AWS Security Token Service (STS)][1] `GetCallerIdentity` con sus credenciales de AWS actuales.
2. Datadog envía la solicitud firmada a AWS STS, que devuelve el ARN, el ID de usuario y el ID de cuenta del solicitante.
3. Datadog compara el ARN del solicitante con sus asignaciones de AWS y devuelve un token de acceso o una clave de API administrada.

### Requisitos de AWS {#aws-requirements}

- Ha configurado la [integración de Datadog-AWS][4] y ha agregado la cuenta de AWS en la que se ejecuta la carga de trabajo. Consulte la [documentación de integración de AWS][3]. Si la cuenta no está integrada, Datadog no puede verificar al solicitante y la asignación falla.
- La carga de trabajo se ejecuta con credenciales de AWS. Para crear un rol de IAM, consulte la [documentación de creación de roles de IAM de AWS][5].

### Patrones de ARN de AWS {#aws-arn-patterns}

Las asignaciones de AWS buscan coincidencias con el **ARN de rol asumido** de la carga de trabajo, no con su ARN de rol de IAM:

- **ARN de rol de IAM** (que se muestra en la consola de AWS): `arn:aws:iam::123456789012:role/my-role`
- **ARN de rol asumido** (requerido por Datadog): `arn:aws:sts::123456789012:assumed-role/my-role/session-name`

Para encontrar el ARN de rol asumido para su carga de trabajo, ejecute `aws sts get-caller-identity` desde el entorno de la carga de trabajo y utilice el campo `Arn` de la respuesta.

El nombre de la sesión al final de un ARN de rol asumido a menudo cambia de una ejecución a otra, por lo que la mayoría de los patrones terminan con un Wildcard. Reglas de Wildcard:
- Los patrones Wildcard (`*`) solo se permiten en la última parte del ARN del recurso.
- Debe especificar un recurso concreto antes del Wildcard.
- Los Wildcard no pueden colocarse en medio del ARN.

Por ejemplo, `arn:aws:sts::123456789012:assumed-role/DatadogTerraformerRole/*` coincide con estos ARN:
- `arn:aws:sts::123456789012:assumed-role/DatadogTerraformerRole/run-abcdefghijk`
- `arn:aws:sts::123456789012:assumed-role/DatadogTerraformerRole/session-xyz789`

### Crear una asignación de identidad de AWS {#create-an-aws-identity-mapping}

Una asignación de identidad de AWS permite que las cargas de trabajo con un ARN coincidente llamen a la Datadog API como un usuario o cuenta de servicio de Datadog.

#### Uso de la UI {#using-the-ui}

{{< img src="account_management/workload_identity_federation/identity-mappings-list.png" alt="Pestaña Asignaciones de identidad en la página Federación de identidad de carga de trabajo, que muestra el campo UUID de la organización y una lista de patrones ARN de AWS asignados a usuarios y cuentas de servicio de Datadog" style="width:100%;" >}}

1. Navegue a [**Organization Settings** > **Workload Identity Federation**][6] y haga clic en la pestaña **Identity Mappings**.
2. Haga clic en {{< ui >}}\+ New Mapping{{< /ui >}}.
3. Seleccione **AWS** como **Identity Provider**.
4. Ingrese un patrón de ARN de rol asumido en **Source Pattern (ARN)**. Consulte la sección [Patrones de ARN de AWS](#aws-arn-patterns).
5. Seleccione **Target Identity**: el usuario o la cuenta de servicio de Datadog con la que se autentica la carga de trabajo.
6. Haga clic en {{< ui >}}Create Mapping{{< /ui >}}.

{{< img src="account_management/workload_identity_federation/identity-mapping-create.png" alt="Cuadro de diálogo Create Identity Mapping con AWS seleccionado como Identity Provider y campos para Source Pattern (ARN) y Target Identity." style="width:70%;" >}}

#### Uso de la API {#using-the-api}

Cree asignaciones con el punto de conexión `/api/v2/cloud_auth/aws/persona_mapping`. Requiere un `arn_pattern` y el `account_identifier` del usuario o la cuenta de servicio de Datadog de destino:
- Para un **usuario**, use el correo electrónico que se muestra en el perfil de Datadog del usuario.
- Para una **cuenta de servicio**, use su dirección de correo electrónico o su UUID. Para encontrar el UUID, vaya a {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Service accounts{{< /ui >}}, haga clic en la cuenta de servicio y copie el `service_account_id` de la URL.

**Ejemplo**: una llamada a la API que asigna un rol de AWS a una cuenta de servicio de Datadog, `terraform-service-account@myorg.com`.

```bash
# Example: map an AWS role to a Datadog service account
curl -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/cloud_auth/aws/persona_mapping" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
-d '{
  "data": {
    "type": "aws_cloud_auth_config",
    "attributes": {
      "account_identifier": "terraform-service-account@myorg.com",
      "arn_pattern": "arn:aws:sts::123456789012:assumed-role/terraform-runner/*"
    }
  }
}'
```

Para listar los identity mappings existentes:

```bash
curl -X GET "{{< region-param key=dd_api code="true" >}}/api/v2/cloud_auth/aws/persona_mapping" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}"
```

### Use credenciales de AWS con el proveedor de Terraform o clientes de API {#use-aws-credentials-with-the-terraform-provider-or-api-clients}

La versión 3.70 o posterior del proveedor de Terraform de Datadog puede autenticarse con un identity mapping de AWS. Estos clientes de API también admiten identity mappings de AWS:
- Datadog Go API client (`datadog-api-client-go`) versión 2.44.0 o posterior
- Datadog Python API client (`datadog-api-client-python`) versión 2.48.0 o posterior

Para dejar de usar claves estáticas en el proveedor de Terraform, reemplace las claves en su bloque de proveedor:

```hcl
# Old configuration
provider "datadog" {
  api_key = var.datadog_api_key
  app_key = var.datadog_app_key
}
```

Reemplácelas con el UUID de su organización y el tipo de proveedor de AWS:

```hcl
# New configuration using AWS authentication
provider "datadog" {
  org_uuid             = var.datadog_org_uuid
  cloud_provider_type  = "aws"
}
```

El proveedor utiliza las credenciales de AWS disponibles en su entorno, como variables de entorno, un archivo de credenciales de AWS o un rol de instancia. Para pasar credenciales de AWS explícitamente en su lugar:

```hcl
provider "datadog" {
  org_uuid              = var.datadog_org_uuid
  cloud_provider_type   = "aws"
  aws_access_key_id     = var.aws_access_key_id
  aws_secret_access_key = var.aws_secret_access_key
  aws_session_token     = var.aws_session_token  # If using temporary credentials
}
```

Datadog Python API client también puede autenticarse con un identity mapping de AWS en lugar de claves de API y de aplicación. Antes de ejecutar el siguiente ejemplo, establezca estas variables de entorno:

- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` y `AWS_SESSION_TOKEN`. El cliente de Python lee las credenciales de AWS solo de estas variables.
- `DD_ORG_UUID`: el UUID de su organización
- `DD_SITE`: su sitio de Datadog ({{< region-param key="dd_site" code="true" >}})

```python
import os
from datadog_api_client import ApiClient, Configuration
from datadog_api_client.aws import AWSAuth
from datadog_api_client.v2.api.teams_api import TeamsApi

configuration = Configuration()
configuration.delegated_auth_provider = AWSAuth()
configuration.delegated_auth_org_uuid = os.environ["DD_ORG_UUID"]

with ApiClient(configuration) as api_client:
    print(TeamsApi(api_client).list_teams())
```


Para Datadog Go API client, consulte el [ejemplo de autenticación de AWS][13].

### Crear un intake mapping de AWS {#create-an-aws-intake-mapping}

Un intake mapping de AWS permite que los Agents de Datadog con un ARN coincidente envíen telemetría. A diferencia de un identity mapping, un intake mapping solo requiere un patrón de ARN porque el Agent envía datos en lugar de actuar como un usuario de Datadog. Datadog aprovisiona, configura y rota la clave de API subyacente por usted.

#### Uso de la UI {#using-the-ui-1}

{{< img src="account_management/workload_identity_federation/intake-mappings-list.png" alt="Pestaña Mapeos de ingesta en la página Federación de identidad de carga de trabajo, que muestra el campo UUID de la organización y una lista de patrones de ARN de AWS autorizados para la autenticación del Agent" style="width:100%;" >}}

1. Vaya a [**Organization Settings** > **Workload Identity Federation**][6] y haga clic en la pestaña **Intake Mappings**.
2. Haga clic en {{< ui >}}\+ New Mapping{{< /ui >}}.
3. Seleccione **AWS** como **Identity Provider**.
4. Ingrese un patrón de ARN de rol asumido en **Source Pattern (ARN)**, por ejemplo `arn:aws:sts::123456789012:assumed-role/DatadogAgentRole/*`. Consulte la sección [Patrones de ARN de AWS](#aws-arn-patterns).
5. Haga clic en {{< ui >}}Create Mapping{{< /ui >}}.

{{< img src="account_management/workload_identity_federation/intake-mapping-create.png" alt="Cuadro de diálogo Create Intake Mapping con AWS seleccionado como Identity Provider, un campo Source Pattern (ARN) y la sección Additional settings contraída." style="width:70%;" >}}

#### Uso de la API {#using-the-api-1}

Cree intake mappings con el punto de conexión `/api/v2/cloud_auth/aws/intake_mapping`.

**Ejemplo**: una llamada a la API que autoriza a los Agents que se ejecutan con el rol de IAM `DatadogAgentRole`.

```bash
curl -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/cloud_auth/aws/intake_mapping" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
-d '{
  "data": {
    "type": "aws_cloud_auth_intake_mapping",
    "attributes": {
      "arn_pattern": "arn:aws:sts::123456789012:assumed-role/DatadogAgentRole/*"
    }
  }
}'
```

Para listar los intake mappings existentes:

```bash
curl -X GET "{{< region-param key=dd_api code="true" >}}/api/v2/cloud_auth/aws/intake_mapping" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}"
```

Para eliminar un intake mapping:

```bash
curl -X DELETE "{{< region-param key=dd_api code="true" >}}/api/v2/cloud_auth/aws/intake_mapping/<MAPPING_UUID>" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}"
```

<a id="set-up-workload-identity-federation-for-the-datadog-agent"></a>

### Configure el Datadog Agent {#configure-the-datadog-agent}

El Agent intercambia su identidad de AWS por una clave de API administrada que Datadog rota automáticamente. El Agent solo admite credenciales de AWS.

#### Versiones de Agent compatibles y credenciales de AWS {#supported-agent-versions-and-aws-credentials}

La compatibilidad depende de la versión del Agent, el tipo de Agent y cómo obtiene el Agent las credenciales de AWS.

| Cómo obtiene el Agent las credenciales de AWS | Agent 7.78-7.81 | Agent 7.82 | Agent 7.83+ |
|---|---|---|---|
| Variables de entorno (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`) | Todos los Agent | Todos los Agent | Todos los Agent |
| Rol del servicio de metadatos de instancia (IMDS) de EC2 | Solo Core Agents | Solo Core Agents | Todos los Agent |
| EKS IRSA (`AWS_ROLE_ARN`, `AWS_WEB_IDENTITY_TOKEN_FILE`) | No compatible | Solo Core Agents | Todos los Agent |
| ECS task role or EKS Pod Identity (`AWS_CONTAINER_CREDENTIALS_*`) | No compatible | Solo Core Agents | Todos los Agent |

**Core Agents**: El Agent, Cluster Agent, Process Agent, Security Agent, System Probe y the installer.

**Todos los Agent**: Core Agents más el Trace Agent, DogStatsD independiente, Private Action Runner, IoT Agent y Heroku Agent.

El OpenTelemetry Collector (`otel-agent`) no admite la federación de identidades de carga de trabajo.

<div class="alert alert-info">Para un tipo de Agent, proveedor de identidad o método de suministro de credenciales no compatible, <a href="/help/">abra un feature request con Datadog Support</a>.</div>

#### Configuración global {#global-configuration}

Después de [crear un intake mapping de AWS](#create-an-aws-intake-mapping), agregue la sección `delegated_auth` a su archivo `datadog.yaml` para habilitar Workload Identity Federation para todos los datos del Agent:

```yaml
delegated_auth:
  org_uuid: <YOUR_ORG_UUID>
```

El Agent detecta cuando se ejecuta en un entorno de AWS y utiliza las credenciales de AWS disponibles.

#### Opciones específicas del proveedor {#provider-specific-options}

Para configurar AWS como proveedor explícitamente y establecer opciones específicas del proveedor, utilice las subsecciones `provider` y `aws`:

```yaml
delegated_auth:
  org_uuid: <YOUR_ORG_UUID>
  provider: aws  # Optional: auto-detects if omitted
  aws:
    region: <AWS_REGION>  # Optional: auto-detects from IMDS if omitted or uses global STS
```

Reemplace `<AWS_REGION>` con la región de AWS que se usará para la autenticación STS (por ejemplo, `us-east-1`).

#### Configuración por producto {#per-product-configuration}

Puede habilitar la autenticación delegada para productos específicos de Agent de forma independiente. Use esto para enviar diferentes tipos de datos a diferentes organizaciones de Datadog o para usar Workload Identity Federation solo para algunos productos.

Para habilitar la autenticación delegada solo para registros:

```yaml
logs_config:
  delegated_auth:
    org_uuid: <YOUR_ORG_UUID>
```

Para usar diferentes organizaciones para diferentes productos:

```yaml
delegated_auth:
  org_uuid: <YOUR_GLOBAL_ORG_UUID>
  provider: aws
  aws:
    region: <AWS_REGION>

logs_config:
  delegated_auth:
    org_uuid: <YOUR_LOGS_ORG_UUID>
```

<div class="alert alert-info">Configuración específica del proveedor (como <code>provider</code> y <code>aws</code>) solo se configuran en la sección global <code>delegated_auth</code> Sección. Las secciones por producto solo admiten <code>org_uuid</code>.</div>

#### Comportamiento de respaldo {#fallback-behavior}

Si la autenticación delegada falla por cualquier motivo, el Agent recurre a la clave de API configurada en su archivo `datadog.yaml`. Este fallback limita el riesgo para su configuración existente durante el onboarding y protege contra interrupciones del servicio de autenticación.

Para mantener este fallback, deje su `api_key` existente junto a la nueva configuración `delegated_auth`:

```yaml
api_key: <YOUR_API_KEY>

delegated_auth:
  org_uuid: <YOUR_ORG_UUID>
```

<a id="set-up-workload-identity-federation-for-github-actions"></a>

## GitHub Actions {#github-actions}

<div class="alert alert-info">Workload Identity Federation para GitHub Actions está en Preview.</div>

Un flujo de trabajo de GitHub Actions puede intercambiar su token OIDC de GitHub por una credencial de Datadog de corta duración. No necesita almacenar claves de Datadog como secretos de GitHub. GitHub Actions admite tanto identity mappings como intake mappings.

Workload Identity Federation acepta tokens OIDC de GitHub Actions en `github.com`. GitHub Enterprise Server y GitHub Enterprise Cloud con residencia de datos no son compatibles.

### Requisitos de GitHub Actions {#github-actions-requirements}

- Su flujo de trabajo otorga el permiso `id-token: write` para que GitHub pueda emitir su token OIDC.

### Crear una asignación de GitHub Actions {#create-a-github-actions-mapping}

Los mappings de GitHub Actions coinciden con los claims del token OIDC del flujo de trabajo. Consulte la sección [Cómo hacer coincidir los claims de GitHub de forma segura](#match-github-claims-safely).

#### Uso de la UI {#using-the-ui-2}

1. Navegue a [**Organization Settings** > **Workload Identity Federation**][6] y haga clic en la pestaña **Identity Mappings** (para acceso a la API) o en la pestaña **Intake Mappings** (para telemetría).
2. Haga clic en {{< ui >}}\+ New Mapping{{< /ui >}}.
3. Seleccione **GitHub** como **Identity Provider**.
4. En **Claim Matchers**, ingrese el patrón `sub` y luego haga clic en {{< ui >}}Add claim{{< /ui >}} por cada claim adicional con el que deba coincidir el token.
5. Para una asignación de identidad, seleccione la **Target Identity**: el usuario o la cuenta de servicio de Datadog con la que se autentica el flujo de trabajo.
6. Haga clic en {{< ui >}}Create Mapping{{< /ui >}}.

#### Uso de la API {#using-the-api-2}

Cree asignaciones con los puntos de conexión `/api/v2/wif/github/persona_mapping` (identidad) y `/api/v2/wif/github/intake_mapping` (ingesta). Ambos puntos de conexión aceptan un objeto `claim_matchers`. Las asignaciones de identidad también toman el `account_identifier` del usuario o la cuenta de servicio de Datadog de destino.

**Ejemplo**: una llamada a la API que asigna flujos de trabajo de un repositorio de GitHub a una cuenta de servicio de Datadog, `terraform-service-account@myorg.com`.

```bash
# Example: map a GitHub repository to a Datadog service account
curl -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/wif/github/persona_mapping" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
-d '{
  "data": {
    "type": "github_oidc_auth_config",
    "attributes": {
      "account_identifier": "terraform-service-account@myorg.com",
      "claim_matchers": {
        "sub": "repo:my-org/.*",
        "repository": "my-org/my-repo",
        "repository_owner_id": "123456789"
      }
    }
  }
}'
```

### Haga coincidir los claims de GitHub de forma segura {#match-github-claims-safely}

Los comparadores de claims son expresiones regulares que se comparan con el valor completo de cada claim del token OIDC del flujo de trabajo.

**Claim obligatorio**: Cada asignación debe incluir un comparador `sub` que fije un propietario de GitHub, como `repo:my-org/.*`. Esto limita la asignación a una sola organización o usuario de GitHub.

**Claims recomendados**: Fije `repository_owner_id` o `repository_id` exactamente (estos claims solo aceptan dígitos literales) y limite aún más la asignación con `repository` más `ref` o `environment`. Otros claims admitidos son `repository_owner`, `workflow`, `workflow_ref`, `job_workflow_ref`, `event_name`, `actor`, `actor_id`, `enterprise`, `enterprise_id`, `ref_type`, `repository_visibility` y `runner_environment`. `actor_id` y `enterprise_id` también aceptan solo dígitos literales. `ref_type`, `repository_visibility` y `runner_environment` aceptan solo los valores enumerados en [la referencia de claims del token OIDC de GitHub][9], separados por `|` para permitir más de uno.

<div class="alert alert-warning">Los comodines pueden coincidir en exceso. Un <code>ref</code> patrón como <code>refs/heads/main.*</code> también coincide <code>refs/heads/main-test</code>, una rama que puede crear cualquier persona con permiso para hacer push. Busque coincidencias con valores exactos cuando sea posible, como <code>refs/heads/main</code>.</div>

### Utilice la acción de GitHub en un flujo de trabajo {#use-the-github-action-in-a-workflow}

La [Datadog Workload Identity Federation GitHub Action][7] oficial intercambia el token OIDC del flujo de trabajo por una credencial de Datadog. Fije una etiqueta publicada como `@v1`.

La acción tiene dos puntos de entrada, uno por tipo de asignación:

| Tipo de asignación | Ruta de la acción | Salida |
|---|---|---|
| Asignación de identidad | `DataDog/datadog-workload-identity-federation-github-action/identity@v1` | `access_token` |
| Asignación de ingesta | `DataDog/datadog-workload-identity-federation-github-action/intake@v1` | `api_key` |

Ambos puntos de entrada aceptan las mismas entradas: `org_uuid` (obligatorio) y `site` (cuyo valor predeterminado es `datadoghq.com`). La acción solicita el token OIDC de GitHub para la audiencia `datadog/<org_uuid>`, así que establezca `org_uuid` en la organización donde creó la asignación.

**Ejemplo**: Un flujo de trabajo que utiliza una asignación de identidad para hacer llamadas a la Datadog API.

```yaml
name: Call the Datadog API

on:
  workflow_dispatch:

permissions: {}

jobs:
  call-api:
    runs-on: ubuntu-latest
    permissions:
      id-token: write  # Needed to federate the OIDC token.
    steps:
      - name: Get Datadog access token
        id: wif
        uses: DataDog/datadog-workload-identity-federation-github-action/identity@v1
        with:
          org_uuid: <YOUR_ORG_UUID>
          site: {{< region-param key="dd_site" code="true" >}}

      - name: Fetch the current user profile
        env:
          DD_ACCESS_TOKEN: ${{ steps.wif.outputs.access_token }}
          DD_SITE: {{< region-param key="dd_site" code="true" >}}
        run: |
          set -euo pipefail
          curl -fsS \
            -H "Accept: application/json" \
            -H "Authorization: Bearer ${DD_ACCESS_TOKEN}" \
            "https://api.${DD_SITE}/api/v2/current_user"
```

El ejemplo llama a `/api/v2/current_user` porque es de solo lectura y muestra a qué identidad de Datadog se asigna el token. Utilice el token de acceso para llamar a otros puntos de conexión de la Datadog API de la misma manera.

Para una asignación de ingesta, utilice el punto de entrada `intake`. Devuelve un `api_key` para enviar telemetría.

### Ejecute el proveedor de Terraform de Datadog desde GitHub Actions {#run-the-datadog-terraform-provider-from-github-actions}

El proveedor de Terraform de Datadog (versión 4.11.0 o posterior) acepta el `access_token` de la acción de identidad como token al portador. Establezca la variable de entorno `DD_BEARER_TOKEN` en el paso que ejecuta Terraform:

```yaml
      - name: Terraform apply
        env:
          DD_BEARER_TOKEN: ${{ steps.wif.outputs.access_token }}
        run: terraform apply -auto-approve
```

Deje `api_key`, `app_key` y `cloud_provider_type` sin configurar en el bloque del proveedor para que el proveedor utilice el token al portador. Para sitios distintos a US1, establezca también `api_url` del proveedor:

```hcl
provider "datadog" {
  # api_key, app_key, and cloud_provider_type are not set, so the provider uses DD_BEARER_TOKEN.
  api_url = "{{< region-param key=dd_api code="true" >}}/"
}
```

## HCP Terraform {#hcp-terraform}

<div class="alert alert-info">Workload Identity Federation para HCP Terraform está en Preview.</div>

Una ejecución de [HCP Terraform][10] (anteriormente Terraform Cloud) puede intercambiar su token de identidad de carga de trabajo por una credencial de Datadog de corta duración mediante [dynamic provider credentials][11] de HCP Terraform. No necesita almacenar las claves de Datadog como variables de espacio de trabajo. HCP Terraform solo admite asignaciones de identidad, no asignaciones de ingesta.

Workload Identity Federation acepta tokens de HCP Terraform de los emisores `app.terraform.io` y `app.eu.terraform.io`. Terraform Enterprise autohospedado no es compatible. Las ejecuciones que se realizan localmente, como las ejecuciones en espacios de trabajo que utilizan el modo de ejecución local, no reciben un token de identidad de carga de trabajo.

### Requisitos de HCP Terraform {#hcp-terraform-requirements}

- Versión 4.26.0 o posterior del proveedor de Terraform de Datadog.
- Si su espacio de trabajo utiliza agentes de HCP Terraform autohospedados, estos deben ser de la versión 1.12.0 o posterior.

### Cree una asignación de HCP Terraform {#create-an-hcp-terraform-mapping}

Las asignaciones de HCP Terraform se comparan con el claim `sub` del token de identidad de carga de trabajo de la ejecución. El claim tiene el formato `organization:<ORG>:project:<PROJECT>:workspace:<WORKSPACE>:run_phase:<PHASE>`, donde `<PHASE>` es `plan` o `apply`.

#### Uso de la UI {#using-the-ui-3}

1. Vaya a [**Organization Settings** > **Workload Identity Federation**][6] y haga clic en la pestaña **Identity Mappings**.
2. Haga clic en {{< ui >}}\+ New Mapping{{< /ui >}}.
3. Seleccione **HCP Terraform** como **Identity Provider**.
4. Elija la región de HCP Terraform que coincida con la URL de su organización de HCP Terraform: **Global (app.terraform.io)** o **Europe (app.eu.terraform.io)**.
5. Ingrese su **HCP Terraform organization** y elija el proyecto, el espacio de trabajo y la fase de ejecución correspondientes. Puede incluir todos los proyectos, todos los espacios de trabajo o tanto las ejecuciones de planificación como las de aplicación.
6. Elija la **Target Identity**: un usuario o cuenta de servicio existente, o una nueva cuenta de servicio.
7. Haga clic en {{< ui >}}Create Mapping{{< /ui >}}.

Después de crear la asignación, el cuadro de diálogo muestra el valor de audiencia que se debe establecer en HCP Terraform.

#### Uso de la API {#using-the-api-3}

Cree asignaciones con el punto de conexión `/api/v2/wif/terraform/persona_mapping`. Toma el `issuer_url` de su región de HCP Terraform (`https://app.terraform.io` o `https://app.eu.terraform.io`), un `sub_pattern` y el `account_identifier` del usuario o cuenta de servicio de Datadog de destino.

**Ejemplo**: una llamada a la API que asigna ejecuciones de `plan` y `apply` desde un espacio de trabajo de HCP Terraform a una cuenta de servicio de Datadog, `terraform-service-account@myorg.com`.

```bash
# Example: map an HCP Terraform workspace to a Datadog service account
curl -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/wif/terraform/persona_mapping" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
-d '{
  "data": {
    "type": "terraform_cloud_auth_config",
    "attributes": {
      "issuer_url": "https://app.terraform.io",
      "sub_pattern": "organization:my-org:project:my-project:workspace:datadog-prod:run_phase:*",
      "account_identifier": "terraform-service-account@myorg.com"
    }
  }
}'
```

La respuesta incluye un atributo `audience` con el valor `datadog/<YOUR_ORG_UUID>`. Utilice este valor en el siguiente paso.

**Reglas de los patrones Sub**:
- Utilice `*` para que coincida con cualquier valor de un segmento completo, por ejemplo `workspace:*`. Un `*` dentro de un segmento, como `workspace:prod-*`, se compara literalmente.
- El segmento de organización no puede ser `*`.
- Dentro de una región de HCP Terraform, se rechaza un patrón si duplica una asignación existente. También se rechaza si puede coincidir con el mismo token que una asignación a una identidad de Datadog diferente.

### Establezca la variable de audiencia en HCP Terraform {#set-the-audience-variable-in-hcp-terraform}

En HCP Terraform, agregue una variable de entorno al espacio de trabajo o a un conjunto de variables aplicado a este:

| Key | Value | Category |
|---|---|---|
| `TFC_WORKLOAD_IDENTITY_AUDIENCE_DATADOG` | `datadog/<YOUR_ORG_UUID>` | Environment variable |

HCP Terraform luego inyecta un token de identidad de carga de trabajo para esa audiencia en cada ejecución como `TFC_WORKLOAD_IDENTITY_TOKEN_DATADOG`. No establezca esa variable usted mismo.

### Configure el proveedor de Terraform de Datadog para HCP Terraform {#configure-the-datadog-terraform-provider-for-hcp-terraform}

El proveedor detecta el token de identidad de carga de trabajo de HCP Terraform y lo intercambia por una credencial de Datadog. Deje `api_key`, `app_key`, `bearer_token` y `cloud_provider_type` sin establecer en el bloque del proveedor, incluso a través de variables de Terraform. Las credenciales establecidas en el bloque del proveedor tienen prioridad sobre el token de identidad de carga de trabajo.

```hcl
provider "datadog" {
  # Set api_url to your Datadog site. The HCP Terraform region does not select it.
  api_url = "{{< region-param key=dd_api code="true" >}}/"
}
```

Para probar la asignación, inicie una ejecución de solo plan en el espacio de trabajo. Si la ejecución no logra autenticarse, verifique que el claim `sub` de la ejecución coincida con el patrón sub y la fase de ejecución de la asignación. También verifique que la variable de audiencia coincida con el valor de la asignación.

Para otras opciones, incluyendo tokens sin etiquetas y etiquetas de token personalizadas, consulte la [guía de credenciales de proveedor dinámico][12] del proveedor.

## Proveedores OIDC personalizados {#custom-oidc-providers}

<div class="alert alert-info">La federación de identidad de carga de trabajo para proveedores OIDC personalizados está en Preview.</div>

Cualquier carga de trabajo que pueda obtener un token OIDC firmado de un proveedor de identidad que usted controle puede intercambiar ese token por una credencial de Datadog de corta duración. Los ejemplos incluyen un sistema de CI, un clúster de Kubernetes o un proveedor de identidad corporativo. Los proveedores OIDC personalizados admiten tanto asignaciones de identidad como asignaciones de ingesta.

Utilice un proveedor OIDC personalizado cuando el proveedor de identidad de su carga de trabajo no sea AWS, GitHub Actions o HCP Terraform. Esos proveedores tienen configuraciones dedicadas en esta página y sus emisores son rechazados como proveedores OIDC personalizados.

### Requisitos para proveedores OIDC personalizados {#custom-oidc-requirements}

- Su proveedor de identidad publica sus claves de firma a través de HTTPS, mediante un documento de descubrimiento de OIDC o una URL de JSON Web Key Set (JWKS).
- Los tokens de la carga de trabajo incluyen el UUID de su organización de Datadog, ya sea en un claim `dd_org_uuid` o como una audiencia con el formato `datadog/<YOUR_ORG_UUID>`.

### Registre el proveedor de OIDC en Datadog {#register-the-oidc-provider-in-datadog}

Un proveedor le indica a Datadog cómo validar los tokens de su proveedor de identidad. El claim `iss` del token debe coincidir exactamente con la URL del emisor del proveedor. No puede cambiar la URL del emisor o el tipo de detección de claves de un proveedor después de crearlo. Para cambiarlos, elimine el proveedor y cree uno nuevo. Un proveedor no puede eliminarse mientras una asignación haga referencia a él.

#### Uso de la UI {#using-the-ui-4}

1. Vaya a [**Organization Settings** > **Workload Identity Federation**][6] y haga clic en la pestaña **OIDC Providers**.
2. Haga clic en {{< ui >}}Add Provider{{< /ui >}}.
3. Ingrese un **Name** y la **Issuer URL**.
4. En **Key discovery**, seleccione **OIDC discovery** para leer las claves de firma del documento de descubrimiento del emisor, o seleccione **Direct JWKS URL** e ingrese la **JWKS URL**.
5. En **Org routing**, elija si los tokens identifican a su organización de Datadog mediante un claim `dd_org_uuid` o una audiencia `datadog/<YOUR_ORG_UUID>`.
6. Ingrese una o más **Audiences** que los tokens deben incluir.
7. Opcionalmente, agregue **Required claims** con los que debe coincidir cada token de este proveedor.
8. Haga clic en {{< ui >}}Create Provider{{< /ui >}}.

#### Uso de la API {#using-the-api-4}

Cree proveedores con el punto de conexión `/api/v2/wif/oidc/provider`.

```bash
# Example: register an OIDC provider that uses OIDC discovery
curl -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/wif/oidc/provider" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
-d '{
  "data": {
    "type": "custom_oidc_provider_config",
    "attributes": {
      "provider_name": "ci-idp",
      "issuer_url": "https://idp.example.com",
      "discovery_type": "oidc_discovery",
      "audiences": ["datadog/<YOUR_ORG_UUID>"],
      "org_uuid_source": "aud"
    }
  }
}'
```

Atributos del proveedor:

- `provider_name` (obligatorio): Un nombre para el proveedor, único en su organización.
- `issuer_url` (obligatorio): La URL del emisor HTTPS, única en su organización. Debe usar un nombre de servidor DNS y no puede contener credenciales ni una cadena de consulta.
- `discovery_type` (obligatorio): `oidc_discovery` o `direct_jwks`.
- `jwks_url`: Obligatorio cuando `discovery_type` es `direct_jwks`.
- `audiences` (obligatorio): Al menos una audiencia que los tokens deben incluir.
- `org_uuid_source`: `dd_org_uuid` (predeterminado) lee el UUID de la organización del claim `dd_org_uuid`. `aud` también acepta una audiencia `datadog/<YOUR_ORG_UUID>`, la cual debe estar listada en `audiences`.
- `required_claims`: Comparadores de claims que debe superar cada token de este proveedor, además de los comparadores de su asignación. Utiliza el mismo formato que los [comparadores de claims de las asignaciones](#match-custom-oidc-claims-safely).

<div class="alert alert-warning">Si su emisor es compartido por muchos inquilinos, como <code>accounts.google.com</code> o <code>gitlab.com</code>, fije su inquilino. Un inquilino es una organización o cuenta separada que utiliza el mismo emisor, como otro grupo de GitLab. Agregue una <code>required_claims</code> entrada con <code>exact</code> modo para un claim que identifique a su inquilino. Sin esto, los tokens de otros inquilinos del mismo emisor podrían coincidir con sus asignaciones.</div>

### Cree una asignación OIDC personalizada {#create-a-custom-oidc-mapping}

Las asignaciones OIDC personalizadas hacen referencia a un proveedor registrado y comprueban los claims del token de la carga de trabajo. Consulte [Cómo comprobar de forma segura los claims OIDC personalizados](#match-custom-oidc-claims-safely).

#### Uso de la UI {#using-the-ui-5}

1. Vaya a [**Organization Settings** > **Workload Identity Federation**][6] y haga clic en la pestaña **Identity Mappings** (para acceder a la API) o en la pestaña **Intake Mappings** (para telemetría).
2. Haga clic en {{< ui >}}\+ New Mapping{{< /ui >}}.
3. Seleccione **Custom OIDC** como **Identity Provider** y luego seleccione el **OIDC Provider** que registró. Si la lista está vacía, [registre un proveedor](#register-the-oidc-provider-in-datadog) primero.
4. En **Claim Matchers**, agregue cada claim con el que deba coincidir el token de la carga de trabajo.
5. Para una asignación de identidad, seleccione el usuario o la cuenta de servicio de Datadog con la que se autentica la carga de trabajo.
6. Haga clic en {{< ui >}}Create Mapping{{< /ui >}}.

#### Uso de la API {#using-the-api-5}

Cree asignaciones con los puntos de conexión `/api/v2/wif/oidc/persona_mapping` (identidad) y `/api/v2/wif/oidc/intake_mapping` (ingesta). Ambos toman el `provider_id` de un proveedor registrado y una lista de `claim_matchers`. Las asignaciones de identidad también toman el `account_uuid` del usuario o la cuenta de servicio de Datadog de destino.

**Ejemplo**: Una llamada a la API que asigna los tokens de una canalización de CI a una cuenta de servicio de Datadog.

```bash
# Example: map tokens for one CI project to a Datadog service account
curl -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/wif/oidc/persona_mapping" \
-H "Content-Type: application/json" \
-H "DD-API-KEY: ${DD_API_KEY}" \
-H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
-d '{
  "data": {
    "type": "custom_oidc_identity_mapping",
    "attributes": {
      "provider_id": "<PROVIDER_ID>",
      "account_uuid": "<SERVICE_ACCOUNT_UUID>",
      "claim_matchers": [
        { "claim": "sub", "mode": "glob", "values": ["project:my-team/deploy:*"] },
        { "claim": "environment", "mode": "exact", "values": ["production"] }
      ]
    }
  }
}'
```

### Compruebe de forma segura los claims OIDC personalizados {#match-custom-oidc-claims-safely}

Cada comparador de claims tiene un nombre `claim`, un `mode` y una lista de `values`. Un token debe pasar cada comparador en una asignación. Un comparador pasa cuando el claim es igual a cualquiera de sus valores.

- **`exact`** (predeterminado): igualdad de cadenas que distingue entre mayúsculas y minúsculas.
- **`glob`**: coincide con el valor completo del claim. `*` coincide con cualquier serie de caracteres, incluido `/`. `?` coincide con un carácter. No se admite el escaping.

Cada mapping debe incluir al menos un matcher `exact` o un matcher `glob` con al menos tres caracteres literales antes del primer wildcard en cada valor. No puede realizar coincidencias en `iss`, `aud`, `exp`, `iat`, `nbf`, `jti` o `dd_org_uuid`. Datadog valida esas claims por separado.

<div class="alert alert-warning">Los glob patterns pueden coincidir con demasiados valores, porque <code>*</code> también coincide <code>/</code>. Un patrón como <code>project:my-team*</code> también coincide <code>project:my-team-other/...</code>. Haga coincidir valores exactos siempre que pueda y fije las claims que identifican su workload de la manera más precisa.</div>

### Intercambie el token del workload por una credential de Datadog {#exchange-the-workloads-token-for-a-datadog-credential}

Para intercambiar un token, llame al punto de conexión de intercambio y envíe el token OIDC en el encabezado `Authorization`. Agregue el prefijo `oidc-` al token, como en los ejemplos a continuación.

**Identity mapping**: solicite un access token de Datadog y luego úselo como bearer token.

```bash
DD_ACCESS_TOKEN=$(curl -fsS -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/delegated-token" \
  -H "Authorization: Delegated oidc-${OIDC_TOKEN}" \
  | jq -r '.data.attributes.access_token')

curl -fsS "{{< region-param key=dd_api code="true" >}}/api/v2/current_user" \
  -H "Authorization: Bearer ${DD_ACCESS_TOKEN}"
```

El access token tiene una duración breve. El atributo `expires` de la respuesta indica cuándo vence el access token. Solicite un nuevo token cuando este expire.

**Intake mapping**: solicite una clave de API de Datadog para enviar telemetría.

```bash
DD_API_KEY=$(curl -fsS -X POST "{{< region-param key=dd_api code="true" >}}/api/v2/intake-key" \
  -H "Authorization: Delegated oidc-${OIDC_TOKEN}" \
  | jq -r '.data.attributes.api_key')
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/STS/latest/APIReference/welcome.html
[3]: /es/integrations/amazon-web-services/
[4]: https://app.datadoghq.com/integrations/amazon-web-services
[5]: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create.html
[6]: https://app.datadoghq.com/organization-settings/workload-identity-federation
[7]: https://github.com/DataDog/datadog-workload-identity-federation-github-action
[8]: /es/api/latest/cloud-authentication/
[9]: https://docs.github.com/en/actions/reference/security/oidc#oidc-token-claims
[10]: https://developer.hashicorp.com/terraform/cloud-docs
[11]: https://developer.hashicorp.com/terraform/cloud-docs/dynamic-provider-credentials
[12]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/guides/dynamic_provider_credentials
[13]: https://github.com/DataDog/datadog-api-client-go/blob/master/examples/datadog/aws.go
[14]: /es/account_management/scim/entra/
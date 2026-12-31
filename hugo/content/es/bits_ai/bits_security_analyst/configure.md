---
description: Configure Bits Security Analyst, elija qué reglas investiga, conecte
  fuentes y servicios de terceros para acciones de mitigación y configure la comunicación
  con los usuarios.
title: Configurar Bits Security Analyst
---
Utilice la configuración de esta página para:

- Habilitar Bits Security Analyst y elegir qué señales investiga.
- Conectar fuentes de terceros para que Bits pueda consultar datos que no están en Datadog.
- Conectar los servicios que Bits necesita para ejecutar acciones de mitigación.
- Configurar la comunicación con los usuarios.

## Requisitos previos {#prerequisites}

- Su organización debe utilizar una versión no heredada de Cloud SIEM. Si necesita asistencia, comuníquese con [soporte de Datadog][2].
- Para configurar Bits Security Analyst, necesita el [permiso][10] **Bits Security Analyst Config Write**.

## Habilitar Bits Security Analyst {#enable-bits-security-analyst}

Cuando habilita Bits Security Analyst, Datadog verifica cuáles de sus reglas, incluidas las reglas personalizadas, son [elegibles](#rule-eligibility) para la investigación. De forma predeterminada, Bits investiga de manera autónoma las señales de gravedad media o superior de todas las reglas elegibles.

1. En Datadog, vaya a **Security** > **Settings** > **Bits Security Analyst** > [**Analyst Configuration**][1].
1. Active el interruptor **Enable Bits Security Analyst**. Aparecerán configuraciones adicionales.
1. (Opcional) Cambie qué reglas y gravedades investiga Bits. De forma predeterminada, Bits investiga señales de gravedad media o superior. Hay dos formas de cambiar esto:
   - Haga clic en **Rule Settings** para configurar las investigaciones de reglas individuales. Puede cambiar la gravedad mínima para que las señales sean investigadas y habilitar o deshabilitar reglas individuales para la investigación.
   - Haga clic en **Query Filter** para escribir un filtro de consulta de señales, de modo que Bits solo investigue las señales que coincidan con su filtro.
1. Si alguna de sus fuentes de registro necesita credenciales, [conecte fuentes de terceros](#connect-third-party-sources).

## Elegibilidad de reglas {#rule-eligibility}

Todas las reglas de detección para [fuentes admitidas](#supported-sources) son elegibles para Bits Security Analyst de forma predeterminada. Esto incluye tanto las reglas preconfiguradas como sus reglas personalizadas, y se aplica a las nuevas reglas que cree más adelante. Una regla elegible es aquella que puede activar para las investigaciones de Bits en **Rule Settings**.

Una regla es elegible cuando:

- Está habilitada en Cloud SIEM y no está obsoleta.
- Su fuente es una de las [fuentes admitidas](#supported-sources).

Las reglas sobre fuentes que no están en la lista de fuentes admitidas no son elegibles. En casos excepcionales, una regla para una fuente admitida también puede no ser elegible, por ejemplo, porque la investigación requiere telemetría adicional que no es de SIEM. Para ver las reglas no elegibles, vaya a [**Analyst Configuration**][1] y, a continuación, active **Show currently ineligible rules**.

Si tiene alguna pregunta sobre una regla que no es elegible, comuníquese con el [soporte de Datadog][2].

{{% collapse-content title="Fuentes admitidas" level="h3" expanded=false id="supported-sources" %}}

Bits Security Analyst cuenta con capacidades de investigación dedicadas para las siguientes fuentes de registros de seguridad:

- 1Password
- Abnormal Security
- Airtable (Crest Data Systems)
- Amazon ELB
- Amazon FSx
- Amazon GuardDuty, cuyos [tipos de hallazgos][3] admitidos abarcan:
  - Credenciales de IAM anómalas y comprometidas
  - Exfiltración y uso indebido de credenciales de EC2 y recursos
  - Cambios en el registro de Bedrock, invocación anómala de modelos, recopilación de costos e inyección directa de prompts
  - Secuencias de ataque a clústeres de EKS y ECS comprometidos
  - Acceso a credenciales de Kubernetes, comportamiento anómalo, ejecución, escalada de privilegios, persistencia, cambios de políticas y llamadores malintencionados
  - Comportamiento anómalo de S3, exposición de datos, llamadores malintencionados y actividad de pruebas de penetración
  - Evasión de defensa de CloudTrail o S3
  - Secuencias de ataque que correlacionan el compromiso de credenciales IAM y datos de S3
- Apache
- Asana
- Atlassian Event Logs
- Auth0
- AWS CloudTrail
- Azure
- Check Point Harmony Email & Collaboration
- Cisco Duo
- Cisco Umbrella DNS
- Claude Compliance Logs
- Cloudflare
- Confluence Audit Records
- CrowdStrike
- Datadog Audit Trail
- Datadog Code Security
- Datadog Supply Chain Firewall
- Delinea Privilege Manager
- DNSFilter
- Correo electrónico de phishing
- Fastly
- Forcepoint Secure Web Gateway
- Forcepoint Security Service Edge
- GCP
- GitHub
- GitLab
- Google Workspace
- GuardDog
- HashiCorp Vault
- iboss
- IIS
- Jira Audit Records
- JumpCloud
- Keeper
- Keycloak
- Kubernetes
- LastPass
- Linux Audit Logs
- Microsoft 365
- Microsoft Defender for Endpoint
- Microsoft Entra ID
- MySQL
- Netskope
- NGINX
- NGINX Ingress Controller
- Okta
- OneLogin
- Oracle Cloud Infrastructure
- Oracle Fusion
- OSSEC Security
- Palo Alto Networks Firewall
- PingFederate
- PingOne
- PostgreSQL
- Salesforce
- SentinelOne
- Slack
- Snowflake
- Suricata
- Symantec VIP
- Tailscale
- Trellix Endpoint Security
- Twilio
- Twistlock
- Windows
- Workday
- Zeek
- Zendesk
- Zoom
- Zscaler

{{% /collapse-content %}}

## Conectar fuentes de terceros {#connect-third-party-sources}

Algunas fuentes necesitan credenciales para que Bits pueda consultar datos que no están en Datadog durante las investigaciones o ejecutar acciones de mitigación. Usted administra todas estas fuentes en la página **Integrations**: vaya a **Security** > **Settings** > **Bits Security Analyst** > **[Integrations][5]**.

La página tiene dos partes:

- **Available integrations**: Integraciones creadas para Bits Security Analyst, como Microsoft Defender for Endpoint. Haga clic en **Connect** en un mosaico para configurarlo.
- **Integration Connections**: Fuentes que utilizan credenciales almacenadas en Actions Catalog. Cada fuente está etiquetada con el propósito para el que se utilizan sus credenciales:
  - **Required for Investigations**: Bits necesita estas credenciales para investigar señales de esta fuente.
  - **Optional for Investigations**: Bits puede investigar sin estas credenciales, pero las utiliza para enriquecer las investigaciones.
  - **Mitigation Actions**: Bits utiliza estas credenciales para [ejecutar acciones de mitigación](#connect-services-for-mitigation-actions).

  Haga clic en una etiqueta en la parte superior de la lista para filtrar por ella.

### Agregar credenciales para una fuente {#add-credentials-for-a-source}

1. En la página **Integrations**, bajo **Integration Connections**, busque su fuente.
1. Haga clic en **Add credentials**, o en **Edit credentials** si la fuente ya tiene una conexión.
1. En la ventana **Select or Add Connection**, seleccione una [conexión existente][4] de Actions Catalog, o agregue una nueva. Datadog almacena y restringe de forma segura todas las credenciales mediante el Catálogo de acciones.

Algunas fuentes necesitan configuración adicional para crear la conexión. Siga las instrucciones para su fuente.

{{% collapse-content title="CrowdStrike" level="h4" expanded=false id="crowdstrike" %}}

1. En CrowdStrike, vaya a **Support and resources**, luego haga clic en **API clients and keys**.
1. Haga clic en **Create API client**.
1. Seleccione los ámbitos de acceso para el cliente de API:
   - Establezca todos los ámbitos de acceso en **Read Only**, excepto **NGSIEM**.
   - Establezca el contexto de **NGSIEM** en **Read and Write**. La consulta de NGSIEM requiere solicitudes POST, que CrowdStrike clasifica como una acción de escritura.
1. Después de crear el cliente de API, guarde de forma segura el **Client ID**, el **Secret** y la **Base URL**. El secreto solo se muestra una vez, y la URL base debe coincidir con su región de CrowdStrike.
1. En Datadog, en la ventana **Select or Add Connection**, en el menú desplegable, seleccione **New Connection**, luego haga clic en el mosaico **HTTP**.
1. Agregue la siguiente información:
   - En el campo **Base URL**, ingrese su URL de administración de CrowdStrike.
   - Para **Authentication Type**, seleccione **2 Step Auth**.
1. En **Query your access token**:
   - Para **Secret Type**, seleccione **Token Auth** y luego agregue dos tokens:

     | Nombre del token | Valor del token                |
     | ---------- | -------------------------- |
     | `secret`   | Su secreto de CrowdStrike    |
     | `clientid` | Su ID de cliente de CrowdStrike |

   - En el campo **Request URL**, ingrese `{your_base_url}/oauth2/token` (por ejemplo, `https://api.crowdstrike.com/oauth2/token`).
   - En el campo **Body**, agregue su `client_id` y `client_secret`. El tipo de contenido debe ser `application/x-www-form-urlencoded`.
1. En **Get Access Token from Response**:
   - Establezca **Variable Path to Access Token** en `body.access_token`.
   - Establezca **Refresh Interval** en `1700`.
   - En **Request Headers**, agregue los siguientes dos encabezados:

     | Nombre            | Valor                    |
     | --------------- | ------------------------ |
     | `Authorization` | `Bearer {{accessToken}}` |
     | `Accept`        | `application/json`       |

1. Haga clic en **Next, Confirm Access** para verificar su conexión.

{{% /collapse-content %}}

{{% collapse-content title="SentinelOne" level="h4" expanded=false id="sentinelone" %}}

1. En SentinelOne, asegúrese de tener permiso para crear un token de API. Cree un usuario de servicio de API de SentinelOne y, luego, asígnele el rol **Viewer**.
1. En Datadog, en la ventana **Select or Add Connection**, seleccione **New Connection** en el menú desplegable y, luego, haga clic en el mosaico **HTTP**.
1. Agregue la siguiente información:
   - En el campo **Description**, Datadog recomienda agregar la fecha de vencimiento de su token para que pueda encontrarla más tarde.
   - En el campo **Base URL**, ingrese la URL de su consola de administración de SentinelOne.
   - En **Token Auth**, ingrese un nombre para su token en el campo **Token Name** y su token de API en el campo **Token Value**.
1. En la pestaña **Headers**, en **Request Headers**, haga clic en **Add a Header**. Agregue los siguientes dos encabezados:

   | Nombre            | Valor                     |
   | --------------- | ------------------------- |
   | `Authorization` | `Bearer {{ <TOKEN_NAME> }}` |
   | `Content-Type`  | `application/json`        |

   Reemplace `<TOKEN_NAME>` con el nombre del token que ingresó en el campo **Token Name**, y mantenga el espacio después de `Bearer`. Por ejemplo, si el nombre de su token es `s1_token`, el valor es `Bearer {{ s1_token }}`.
1. Haga clic en **Next, Confirm Access** para verificar su conexión.

{{% /collapse-content %}}

{{% collapse-content title="Microsoft Defender for Endpoint" level="h4" expanded=false id="microsoft-defender-for-endpoint" %}}

1. En el [Microsoft Entra admin center][12], vaya a **Entra ID** > **App registrations**, luego seleccione **New registration**.
1. En **API permissions**, agregue la API **Microsoft Graph** y otorgue los siguientes permisos de _application_:
   - `ThreatHunting.Read.All`
   - `SecurityAlert.Read.All`
   - `SecurityIncident.Read.All`
   - `DeviceManagementManagedDevices.Read.All`
   - `Device.Read.All`
   - `User.Read.All`
1. Otorgue consentimiento de administrador para los permisos.
1. En **Certificates & secrets**, cree un secreto de cliente y guarde su valor de forma segura. El valor solo se muestra una vez.
1. En la página **Overview** del registro de la aplicación, copie el **Directory (tenant) ID** y el **Application (client) ID**.
1. En Datadog, en la página **Integrations** de Bits Security Analyst, haga clic en **Connect** en el mosaico **Microsoft Defender for Endpoint** y, luego, vaya a la pestaña **Configure**.
1. Agregue la siguiente información:
   - En el campo **Account name**, ingrese un nombre para identificar esta cuenta en Datadog.
   - En el campo **Microsoft Entra tenant ID**, ingrese su Directory (tenant) ID.
   - En el campo **Application (client) ID**, ingrese su Application (client) ID.
   - En el campo **Client secret**, ingrese su secreto de cliente.
   - (Opcional) En el campo **Description of the account scope**, describa lo que abarca la cuenta, como un inquilino o una unidad de negocio.
1. Haga clic en **Create Account**.

{{% /collapse-content %}}

## Conecte servicios para acciones de mitigación {#connect-services-for-mitigation-actions}

Para [ejecutar acciones de mitigación][6] desde una investigación, Bits necesita una conexión al servicio donde se ejecuta la acción. Bits utiliza [Action Connections][4] en Actions Catalog, por lo que Workflow Automation puede reutilizar la misma conexión.

1. En la página **Integrations**, en **Integration Connections**, haga clic en la etiqueta **Mitigation Actions** para mostrar las fuentes que admiten acciones de mitigación, como AWS, Azure, Cloudflare y CrowdStrike.
1. Haga clic en **Add credentials**, o en **Edit credentials** si la fuente ya tiene una conexión.
1. En la ventana **Select or Add Connection**, seleccione una conexión existente o cree una. Las credenciales de la conexión deben tener permiso para realizar las acciones que desea que Bits ejecute. Por ejemplo, para permitir que Bits suspenda a un usuario, la conexión necesita permiso para cambiar el estado del usuario.

## Configurar la comunicación con el usuario {#configure-user-outreach}

[La comunicación con el usuario][7] permite que Bits pregunte a la persona detrás de una investigación sospechosa, a través de Slack, si la actividad fue suya. Usted elige si cada comunicación necesita la aprobación de un analista, o si Bits puede enviarla por su cuenta para las detecciones en las que usted confía.

### Requisitos previos {#user-outreach-prerequisites}

La comunicación con el usuario solo es compatible con Slack. Antes de configurarla, instale la [aplicación de Slack de Datadog][8] en su espacio de trabajo de Slack.

### Configurar la comunicación con el usuario {#set-up-user-outreach}

1. En Datadog, vaya a **Security** > **Settings** > **Bits Security Analyst** > **User Outreach**.
1. En **Outreach Mode**, seleccione un modo:
   - **Off**: Bits no envía ninguna comunicación, incluida la iniciada por un analista.
   - **Manual**: Los analistas revisan y aprueban cada comunicación antes de que se envíe. Nada se envía sin un clic.
   - **Automated**: Bits envía automáticamente comunicaciones para cada regla que investiga, excepto las reglas que usted desactive.
1. En **Allowed Email Domains**, ingrese un dominio, como `example.com`, y haga clic en **Add Domain**. Repita para cada dominio. Bits solo envía comunicaciones a personas cuya dirección de correo electrónico esté en uno de estos dominios. Se requiere al menos un dominio para el modo **Automated**.
1. (Solo en modo Automated) En **Automated Rules**, elija para qué reglas Bits envía comunicaciones automáticamente. De forma predeterminada, todas las reglas de Cloud SIEM y Workload Protection que investiga Bits están activadas. Para cambiar esto:
   - Expanda una fuente para activar o desactivar reglas individuales. Utilice el filtro **Rule Severity** o el campo de búsqueda para encontrar una regla o fuente.
   - Haga clic en **Bulk Toggle Rules** para activar o desactivar varias reglas a la vez.

   Los analistas aún pueden iniciar comunicaciones manualmente para cualquier regla, incluidas las reglas que desactive aquí.

## Deshabilitar Bits Security Analyst {#disable-bits-security-analyst}

<div class="alert alert-warning">Deshabilitar Bits Security Analyst restablece permanentemente todos los ajustes de configuración.</div>

1. En Datadog, vaya a **Security** > **Settings** > **Bits Security Analyst** > [**Analyst Configuration**][1].
1. Desplácese hasta la parte inferior de la página. En **Disable Bits Security Analyst**, desactive el interruptor **Enabled**.

[1]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/analyst-configuration
[2]: /es/help
[3]: https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_finding-types-active.html
[4]: /es/actions/connections
[5]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/integrations
[6]: /es/bits_ai/bits_security_analyst/respond#run-mitigation-actions
[7]: /es/bits_ai/bits_security_analyst/investigate_signals#user-outreach
[8]: /es/integrations/slack/?tab=datadogforslack
[10]: /es/account_management/rbac/permissions#cloud-security-platform
[12]: https://entra.microsoft.com
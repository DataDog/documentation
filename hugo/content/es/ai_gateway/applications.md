---
description: Conecte Claude Code y Codex a Datadog AI Gateway con Trajectory, configure
  otros clientes y SDK de Python, atribuya solicitudes a aplicaciones y equipos, y
  verifique el tráfico.
further_reading:
- link: /ai_gateway/
  tag: Documentación
  text: AI Gateway
- link: /integrations/trajectory/
  tag: Documentación
  text: Trajectory
title: Conecte aplicaciones a AI Gateway
---
{{< callout url="#" btn_hidden="true" header="Preview" >}}
AI Gateway está en versión preliminar.
{{< /callout >}}

Conecte agentes de codificación y sus propias aplicaciones a AI Gateway. Para Claude Code y Codex, utilice [Trajectory](#connect-claude-code-and-codex-with-trajectory): configura el agente e inicia sesión en Datadog por usted, sin tokens de acceso que administrar. Para otros clientes y para aplicaciones creadas con un SDK, consulte [Configurar clientes manualmente](#configure-clients-manually) y [Conectar aplicaciones con SDK](#connect-applications-with-sdks).

Antes de comenzar, complete [Introducción][applications-1] o solicite a su administrador acceso a un modelo configurado o una regla de enrutamiento. Revise la [configuración de captura de datos][applications-6] antes de enviar contenido confidencial.

## Conecte Claude Code y Codex con Trajectory {#connect-claude-code-and-codex-with-trajectory}

[Trajectory][applications-26], la CLI de código abierto de Datadog para agentes de codificación, es la forma recomendada de conectar Claude Code y Codex a AI Gateway. Configura cada agente para usar AI Gateway, enumera sus modelos de AI Gateway en el selector `/model` del agente e inicia sesión en Datadog por usted en el navegador.

### Antes de comenzar {#before-you-start}

- Instale los agentes de codificación que desea conectar: Claude Code 2.1.83 o posterior, o Codex 0.128.0 o posterior. Trajectory solo configura los agentes que encuentra en su computadora.
- Utilice macOS, Linux o Windows Subsystem for Linux (WSL). Windows nativo no es compatible.
- Su sitio de Datadog debe ser US1, US3, US5, EU, AP1, AP2 o UK1.

### Configure Trajectory para AI Gateway {#set-up-trajectory-for-ai-gateway}

1. Ejecute el instalador. Instala o actualiza Trajectory, instala Pup (la CLI de Datadog que Trajectory usa para iniciar sesión por usted) si falta, y activa AI Gateway para los agentes de codificación que elija en su asistente de configuración. El instalador solicita su sitio de Datadog y una clave de API. La clave de API es opcional: sin ella, Trajectory mantiene sus datos de sesión en su computadora. El enrutamiento de AI Gateway funciona de cualquier manera.

   ```shell
   dir="$(mktemp -d)" &&
   curl -fsSL https://raw.githubusercontent.com/datadog-labs/trajectory/main/install.sh -o "$dir/install.sh" &&
   bash "$dir/install.sh" --plugin ai-gateway &&
   export PATH="$HOME/.trajectory/bin:$PATH"
   ```

2. Compruebe que AI Gateway esté listo:

   ```shell
   trajectory plugins ai-gateway status
   ```

3. Inicie el agente a través de Trajectory con `trajectory claude` o `trajectory codex`. El selector `/model` del agente enumera los modelos y las reglas de enrutamiento que puede usar a través de AI Gateway. Para enviar solicitudes en nombre de un equipo al que pertenece, consulte [Seleccionar un equipo](#select-a-team).
4. Opcional: ejecute `trajectory gateway-ui` para abrir el panel de AI Gateway con sus modelos, reglas de enrutamiento y presupuestos.

Para listar solo los modelos de algunas cuentas de proveedor en el selector `/model`, pase sus slugs de proveedor cuando inicie el agente, por ejemplo `trajectory claude --provider-slugs <PROVIDER_SLUG>,<PROVIDER_SLUG>` o `trajectory codex --provider-slugs <PROVIDER_SLUG>`. Las reglas de enrutamiento permanecen en el selector. Cada sesión de Claude Code puede usar un filtro diferente. Las sesiones de Codex comparten una lista de modelos, por lo que el filtro proviene de la sesión de Codex que la inicia, y las sesiones de Codex posteriores ignoran su indicador mientras esa lista esté en uso. El filtro solo cambia lo que muestra el selector: [las políticas de acceso a modelos][applications-25] siguen determinando qué modelos puede utilizar.

AI Gateway inicia sesión por usted en el sitio que indique con `--site`; si no indica ninguno, en el sitio de su sesión existente de Pup; y, si tampoco hay una sesión, en US1. No utiliza el sitio que elija en el asistente del instalador. Si AI Gateway inició su sesión en el sitio incorrecto, ejecute `trajectory plugins ai-gateway login --site <SITE>`, por ejemplo `--site us3.datadoghq.com`.

Si instala otro agente más tarde, ejecute `trajectory plugins ai-gateway setup --clients <CLIENT>`. Para dejar de enrutar un agente a través de AI Gateway, ejecute `trajectory plugins ai-gateway disable --clients <CLIENT>`.

Una solicitud que falla a través de AI Gateway no se reintenta con las credenciales de proveedor propias del agente.

### Implemente Trajectory en su organización {#roll-out-trajectory-to-your-organization}

Para conectar un equipo o una organización completa, implemente Trajectory en las computadoras de los desarrolladores con su producto MDM, como Jamf Pro o Microsoft Intune, en lugar de pedirle a cada desarrollador que lo instale. Consulte [Implementar Trajectory con MDM][applications-27]. En macOS, la implementación también puede instalar envoltorios de inicio, de modo que los comandos `claude` y `codex` habituales se inicien a través de Trajectory. Para limitar qué cuentas de proveedor aparecen en los selectores de `/model` de los agentes de codificación admitidos para todos, establezca `provider_slugs` para el módulo `frontier-ai-gateway` en el perfil de implementación. Esta lista reemplaza cualquier `--provider-slugs` que un desarrollador proporcione.

## Configure los clientes manualmente {#configure-clients-manually}

Configure un cliente usted mismo cuando Trajectory no lo admita, cuando no pueda instalar Trajectory o cuando necesite configuraciones que este no gestione. Cada cliente necesita una credencial de Datadog, la URL base de su sitio de Datadog y cualquier encabezado de solicitud que utilice. [Enviar solicitudes](/ai_gateway/requests/) describe cada uno de ellos: [Autenticar solicitudes](/ai_gateway/requests/#authenticate-requests), [URL base](/ai_gateway/requests/#base-url) y [Encabezados de solicitud](/ai_gateway/requests/#request-headers).

Solicite un modelo con `<PROVIDER_SLUG>/<MODEL_ID>` para un modelo de proveedor específico, o `router/<RULE_SLUG>` para una regla de enrutamiento. El destino debe admitir el formato de solicitud del cliente, ya sea de forma nativa o mediante traducción de API. [Traducción](/ai_gateway/requests/#api-translation) admite un subconjunto de cada API; las funciones de cliente disponibles dependen del destino.

### Configure su shell {#set-up-your-shell}

Los siguientes ejemplos de shell utilizan Bash o Zsh. Cargue su token de Datadog desde su administrador de secretos en `DD_AI_GATEWAY_TOKEN`, luego establezca el identificador del modelo:

```shell
export DD_AI_GATEWAY_MODEL="<PROVIDER_SLUG>/<MODEL_ID>"
```

<!-- vale Datadog.headings = NO -->
### Claude Code {#claude-code}
<!-- vale Datadog.headings = YES -->

Trajectory configura todo esto por usted. Configure Claude Code manualmente solo cuando no pueda usar [Trajectory](#connect-claude-code-and-codex-with-trajectory).

Para conectar Claude Code en cada sesión, agregue la configuración de AI Gateway al bloque `env` de su archivo de configuración de usuario, `~/.claude/settings.json`. Cree el archivo si es necesario y mantenga las otras claves en un bloque `env` existente:

```json
{
  "env": {
    "ANTHROPIC_BASE_URL": "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai",
    "ANTHROPIC_AUTH_TOKEN": "<DATADOG_ACCESS_TOKEN>",
    "ANTHROPIC_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_DEFAULT_SONNET_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_DEFAULT_OPUS_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_DEFAULT_FABLE_MODEL": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_CUSTOM_MODEL_OPTION": "<PROVIDER_SLUG>/<MODEL_ID>",
    "ANTHROPIC_CUSTOM_HEADERS": "x-dd-tag-ml_app: claude-code"
  }
}
```

Establezca cada variable de modelo en un modelo o regla de enrutamiento de AI Gateway aprobado. Claude Code usa los alias Sonnet, Opus, Haiku y Fable para subagentes y tareas en segundo plano, por lo que una solicitud a través de un alias no asignado llega a AI Gateway sin un prefijo de proveedor y falla con `model_not_found`. `ANTHROPIC_CUSTOM_MODEL_OPTION` agrega el modelo al selector `/model`. Este archivo contiene su token, así que manténgalo fuera de la configuración de proyectos compartidos y del control de versiones. Asegúrese de que `ANTHROPIC_API_KEY` no esté configurado en su shell, porque Claude Code puede usarlo en lugar del token de AI Gateway.

Para probar AI Gateway en una terminal en su lugar, exporte la configuración e inicie Claude Code:

```shell
unset ANTHROPIC_API_KEY
unset CLAUDE_CODE_USE_BEDROCK CLAUDE_CODE_USE_VERTEX CLAUDE_CODE_USE_FOUNDRY CLAUDE_CODE_USE_ANTHROPIC_AWS
export ANTHROPIC_BASE_URL="https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai"
export ANTHROPIC_AUTH_TOKEN="$DD_AI_GATEWAY_TOKEN"
export ANTHROPIC_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_CUSTOM_MODEL_OPTION="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_DEFAULT_SONNET_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_DEFAULT_OPUS_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_DEFAULT_HAIKU_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_DEFAULT_FABLE_MODEL="$DD_AI_GATEWAY_MODEL"
export ANTHROPIC_CUSTOM_HEADERS="x-dd-tag-ml_app: claude-code"
claude
```

Este ejemplo asigna los alias de modelo a un destino aprobado para la prueba de conexión. Para usar modelos diferentes para esos alias, establezca cada variable en un modelo o regla de enrutamiento de AI Gateway aprobado. Consulte [Configuración de modelos de Claude Code][applications-19].

El ejemplo borra la clave de API y los selectores de proveedor de nube en esta terminal para usar el punto de conexión Messages con las credenciales de AI Gateway. Ejecute `/status` y confirme la URL base de AI Gateway y la fuente de credenciales `ANTHROPIC_AUTH_TOKEN`. La configuración administrada puede anular la configuración local. Para otras interfaces de cliente y la configuración persistente, consulte [Configuración de gateway de Claude Code][applications-16]. Mantenga los tokens fuera de la configuración compartida del proyecto.

Para dejar de usar AI Gateway, elimine la configuración de `~/.claude/settings.json`.

<!-- vale Datadog.headings = NO -->
### Codex {#codex}
<!-- vale Datadog.headings = YES -->

Trajectory configura todo esto por usted, incluido el catálogo de modelos que Codex necesita para los modelos de AI Gateway. Configure Codex manualmente solo cuando no pueda usar [Trajectory](#connect-claude-code-and-codex-with-trajectory).

En la siguiente configuración, reemplace el marcador de posición del modelo con el identificador que seleccionó anteriormente. Mantenga la configuración de nivel superior antes de la primera tabla TOML y actualice las claves existentes en lugar de agregar definiciones duplicadas. Combine la configuración en `~/.codex/config.toml`:

```toml
model = "<PROVIDER_SLUG>/<MODEL_ID>"
model_provider = "datadog"

[model_providers.datadog]
name = "Datadog AI Gateway"
base_url = "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1"
wire_api = "responses"
env_key = "DD_AI_GATEWAY_TOKEN"
requires_openai_auth = false
supports_websockets = false
http_headers = { "x-dd-tag-ml_app" = "codex" }
```

Inicie `codex` desde la terminal donde `DD_AI_GATEWAY_TOKEN` esté disponible. La configuración `env_key` envía ese token como `Authorization: Bearer`. AI Gateway admite Responses a través de HTTP y eventos enviados por el servidor (SSE), así que mantenga `supports_websockets = false`.

Los ID de modelo de AI Gateway y los identificadores `router/<RULE_SLUG>` podrían no coincidir con el catálogo de modelos de Codex. Para un identificador que Codex no reconozca, proporcione una entrada de catálogo coincidente con instrucciones de modelo, límites de contexto y capacidades de herramientas. Esto evita configuraciones de modelo genéricas. Si su administrador proporciona un catálogo local, agregue su ruta absoluta antes de la primera tabla TOML:

```toml
model_catalog_json = "<ABSOLUTE_PATH_TO_CODEX_MODEL_CATALOG>"
```

El `slug` de la entrada del catálogo debe coincidir con `model`. Una respuesta de listado de modelos de AI Gateway no es un catálogo de modelos de Codex. Consulte [Configuración del catálogo de modelos de Codex][applications-20].

De forma predeterminada, Codex agrega una herramienta `web_search` alojada a cada solicitud de Responses. Los proveedores de OpenAI ejecutan la búsqueda y la traducción de API la pasa a los proveedores de Anthropic como búsqueda web de Anthropic. Para otros proveedores, AI Gateway descarta la herramienta y devuelve una advertencia `web_search_omitted`, y el modelo responde sin buscar. Consulte [Traducción de API](/ai_gateway/requests/#api-translation). Para eliminar la herramienta de las herramientas del modelo por completo, agregue `web_search = "disabled"` antes de la primera tabla TOML.

Para modelos de OpenAI, Codex puede enviar sus búsquedas al punto de conexión de búsqueda independiente de AI Gateway. Agregue `supports_standalone_web_search = true` al proveedor y configure `standalone_web_search = true` bajo `[features]`. Actívelo solo cuando utilice modelos de OpenAI: Codex deja de enviar la herramienta `web_search` y AI Gateway no envía búsquedas independientes a otros proveedores. Codex marca las búsquedas independientes como en desarrollo.

Para utilizar AI Gateway solo cuando lo solicite, coloque el proveedor en un perfil en lugar del `model_provider` de nivel superior e inicie Codex con `codex --profile <PROFILE>`. Consulte [Perfiles de configuración de Codex][applications-28]. Para conocer las variables de entorno de escritorio y las opciones de configuración, consulte [Configuración del gateway de Codex][applications-17].

### Otros agentes de codificación {#other-coding-agents}

Cualquier agente de codificación que le permita establecer una URL base y encabezados de solicitud puede conectarse a AI Gateway. Utilice la [URL base](/ai_gateway/requests/#base-url) para el formato de API que utiliza el agente, envíe su credencial de Datadog como token de portador y agregue los [encabezados de solicitud](/ai_gateway/requests/#request-headers) que necesite. Verifique qué encabezado de sesión envía el agente en [Señales de sesión](/ai_gateway/routing/#session-signals). Si no envía ninguno, configure `x-session-id` con un valor que sea único para cada conversación.

## Conecte aplicaciones con SDK {#connect-applications-with-sdks}

Utilice un SDK para llamar a AI Gateway desde sus propias aplicaciones. Para cargas de trabajo de servicio, utilice un token de acceso de servicio o [Workload Identity Federation](#authenticate-aws-workloads-with-workload-identity-federation) en AWS.

<!-- vale Datadog.headings = NO -->
### SDK de Python para OpenAI {#openai-python-sdk}
<!-- vale Datadog.headings = YES -->

Configure la URL base del SDK de Python para OpenAI en AI Gateway y utilice su token de Datadog como clave de API. Este ejemplo utiliza la API de Responses.

Instale el SDK:

```shell
python -m pip install openai
```

Guarde lo siguiente como `gateway_example.py`:

```python
import os

from openai import OpenAI

client = OpenAI(
    api_key=os.environ["DD_AI_GATEWAY_TOKEN"],
    base_url="https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1",
    default_headers={"x-dd-tag-ml_app": "my-application"},
)

response = client.responses.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    input="Reply with exactly: Gateway connected.",
)
print(response.output_text)
```

Ejecute `python gateway_example.py` desde la terminal donde configuró el token y el modelo. Consulte la [referencia del SDK de Python de OpenAI][applications-18] para ver las opciones del SDK. Solo están disponibles las operaciones de inferencia compatibles con AI Gateway y el destino seleccionado.

Para transmitir la respuesta a través de HTTP con eventos enviados por el servidor (SSE), reemplace la solicitud y la instrucción de impresión por:

```python
stream = client.responses.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    input="Reply with exactly: Gateway connected.",
    stream=True,
)
for event in stream:
    if event.type == "response.output_text.delta":
        print(event.delta, end="", flush=True)
    elif event.type in {"error", "response.failed", "response.incomplete"}:
        raise RuntimeError(event)
print()
```

Maneje los fallos de transmisión, así como los errores HTTP. Recibir una respuesta HTTP `200` no garantiza que la transmisión se haya completado correctamente.

<!-- vale Datadog.headings = NO -->
### SDK de Python de Anthropic {#anthropic-python-sdk}
<!-- vale Datadog.headings = YES -->

Instale el SDK:

```shell
python -m pip install anthropic
```

Establezca `auth_token` para enviar su token de Datadog como un token de acceso de tipo bearer. Use `/ai` como la URL base porque el SDK agrega `/v1/messages`. Guarde lo siguiente como `anthropic_example.py`:

```python
import os

from anthropic import Anthropic

client = Anthropic(
    auth_token=os.environ["DD_AI_GATEWAY_TOKEN"],
    base_url="https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai",
    default_headers={"x-dd-tag-ml_app": "my-application"},
)

message = client.messages.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    max_tokens=128,
    messages=[{"role": "user", "content": "Reply with exactly: Gateway connected."}],
)
for block in message.content:
    if block.type == "text":
        print(block.text)
```

Ejecute `python anthropic_example.py` desde la terminal donde configuró el token y el modelo. Solo están disponibles las operaciones de inferencia compatibles con AI Gateway y el modelo seleccionado. Consulte la [documentación del SDK de Python de Anthropic][applications-21] para ver las opciones del cliente.

<!-- vale Datadog.headings = NO -->
## Autentique las cargas de trabajo de AWS con Workload Identity Federation {#authenticate-aws-workloads-with-workload-identity-federation}
<!-- vale Datadog.headings = YES -->

Con [Workload Identity Federation][applications-22] (WIF), una aplicación que se ejecuta en AWS intercambia su rol de AWS por un token de Datadog de corta duración. Envía ese token a AI Gateway como `Authorization: Bearer <WIF_TOKEN>`. Usted no crea, almacena ni rota una credencial de Datadog para la aplicación.

### Asigne el rol de AWS a una cuenta de servicio {#map-the-aws-role-to-a-service-account}

1. Conecte la cuenta de AWS de la aplicación a Datadog con la [integración de AWS][applications-23].
2. [Cree una cuenta de servicio][applications-24] para la aplicación y asígnele un rol que permita `ai_gateway_usage`. Una cuenta de servicio para cada aplicación le permite atribuir el uso a cada una y otorgar a cada una su propio [acceso al modelo][applications-25] y [presupuestos][applications-4].
3. Desde el entorno de la aplicación, busque su ARN de rol asumido:

   ```shell
   aws sts get-caller-identity --query Arn --output text
   ```

   El ARN tiene la forma `arn:aws:sts::<ACCOUNT_ID>:assumed-role/<ROLE_NAME>/<SESSION_NAME>`. Use este ARN de rol asumido, no el ARN de rol de IAM (`arn:aws:iam::<ACCOUNT_ID>:role/<ROLE_NAME>`).
4. Vaya a **Organization Settings > Workload Identity Federation > Identity Mappings** y haga clic en **New Mapping**. Seleccione **AWS**, ingrese `arn:aws:sts::<ACCOUNT_ID>:assumed-role/<ROLE_NAME>/*` como el patrón de fuente y seleccione la cuenta de servicio como la identidad de destino. El `*` coincide con cualquier nombre de sesión, que Amazon ECS y Amazon EKS generan.
5. Copie el UUID de su organización desde la página **Workload Identity Federation**.

La creación de asignaciones requiere el permiso `workload_identity_federation_write`. Para la configuración completa, consulte [Workload Identity Federation][applications-22].

### Obtenga un token en su aplicación {#get-a-token-in-your-application}

Los clientes de Datadog API para Python y Go realizan el intercambio de tokens. El rol de AWS de la aplicación no necesita permisos adicionales de AWS. Cada ejemplo reutiliza el token hasta poco antes de que expire y luego solicita uno nuevo.

{{< tabs >}}
{{% tab "Python" %}}

Instale los paquetes:

```shell
python -m pip install datadog-api-client boto3 openai anthropic
```

Guarde lo siguiente como `datadog_wif.py`. El cliente de Datadog API lee las credenciales de AWS solo desde variables de entorno. `BotoAWSAuth` le pasa las credenciales que boto3 encuentra en su lugar, incluidos los perfiles de instancia de EC2, los roles de tarea de Amazon ECS y los roles de cuenta de servicio de Amazon EKS:

```python
import threading
from datetime import datetime, timedelta

import boto3
from datadog_api_client import Configuration
from datadog_api_client.aws import PROVIDER_AWS, AWSAuth, AWSCredentials
from datadog_api_client.delegated_auth import DelegatedTokenConfig


class BotoAWSAuth(AWSAuth):
    """Signs the token exchange with the AWS credentials that boto3 finds."""

    def __init__(self, session=None, aws_region=None):
        super().__init__(aws_region=aws_region)
        self._session = session or boto3.Session()

    def get_credentials(self) -> AWSCredentials:
        creds = self._session.get_credentials().get_frozen_credentials()
        return AWSCredentials(creds.access_key, creds.secret_key, creds.token)


class DatadogToken:
    """Holds a short-lived Datadog token and refreshes it before it expires."""

    def __init__(self, org_uuid: str, site: str, refresh_margin=timedelta(minutes=2)):
        self._api_config = Configuration(host=f"https://api.{site}")
        self._auth = BotoAWSAuth()
        self._config = DelegatedTokenConfig(org_uuid, PROVIDER_AWS, self._auth)
        self._margin = refresh_margin
        self._creds = None
        self._lock = threading.Lock()

    def get(self) -> str:
        with self._lock:
            if self._creds is None or datetime.now() >= self._creds.expiration - self._margin:
                self._creds = self._auth.authenticate(self._config, self._api_config)
            return self._creds.delegated_token
```

Pase un token actual en cada solicitud con `with_options`. Con el SDK de Python de OpenAI:

```python
import os

from openai import OpenAI

from datadog_wif import DatadogToken

site = os.environ["DD_SITE"]
token = DatadogToken(org_uuid=os.environ["DD_ORG_UUID"], site=site)

client = OpenAI(
    api_key="unused",  # replaced with a Datadog token on each request
    base_url=f"https://ai-gateway.{site}/ai/v1",
)

response = client.with_options(api_key=token.get()).responses.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    input="Reply with exactly: Gateway connected.",
)
print(response.output_text)
```

Con el SDK de Python de Anthropic:

```python
import os

from anthropic import Anthropic

from datadog_wif import DatadogToken

site = os.environ["DD_SITE"]
token = DatadogToken(org_uuid=os.environ["DD_ORG_UUID"], site=site)

client = Anthropic(
    auth_token="unused",  # replaced with a Datadog token on each request
    base_url=f"https://ai-gateway.{site}/ai",
)

message = client.with_options(auth_token=token.get()).messages.create(
    model=os.environ["DD_AI_GATEWAY_MODEL"],
    max_tokens=128,
    messages=[{"role": "user", "content": "Reply with exactly: Gateway connected."}],
)
for block in message.content:
    if block.type == "text":
        print(block.text)
```

{{% /tab %}}
{{% tab "Go" %}}

Agregue los módulos:

```shell
go get github.com/DataDog/datadog-api-client-go/v2 github.com/aws/aws-sdk-go-v2/config
```

El cliente de Datadog API lee las credenciales de AWS desde el contexto de la solicitud. `DatadogToken` le pasa las credenciales que encuentra el SDK de AWS, incluidos los perfiles de instancia de EC2, los roles de tarea de Amazon ECS y los roles de cuenta de servicio de Amazon EKS:

```go
package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"sync"
	"time"

	datadog "github.com/DataDog/datadog-api-client-go/v2/api/datadog"
	"github.com/aws/aws-sdk-go-v2/config"
)

// DatadogToken holds a short-lived Datadog token and refreshes it before it expires.
type DatadogToken struct {
	Site    string
	OrgUUID string

	mu      sync.Mutex
	token   string
	expires time.Time
}

func (t *DatadogToken) Get(ctx context.Context) (string, error) {
	t.mu.Lock()
	defer t.mu.Unlock()
	if t.token != "" && time.Until(t.expires) > 2*time.Minute {
		return t.token, nil
	}
	awsCfg, err := config.LoadDefaultConfig(ctx)
	if err != nil {
		return "", err
	}
	creds, err := awsCfg.Credentials.Retrieve(ctx)
	if err != nil {
		return "", err
	}
	ctx = context.WithValue(ctx, datadog.ContextServerVariables, map[string]string{"site": t.Site})
	ctx = context.WithValue(ctx, datadog.ContextAWSVariables, map[string]string{
		datadog.AWSAccessKeyIdName:     creds.AccessKeyID,
		datadog.AWSSecretAccessKeyName: creds.SecretAccessKey,
		datadog.AWSSessionTokenName:    creds.SessionToken,
	})
	cfg := &datadog.DelegatedTokenConfig{
		OrgUUID:      t.OrgUUID,
		Provider:     datadog.ProviderAWS,
		ProviderAuth: &datadog.AWSAuth{},
	}
	res, err := cfg.ProviderAuth.Authenticate(ctx, cfg)
	if err != nil {
		return "", err
	}
	t.token, t.expires = res.DelegatedToken, res.Expiration
	return t.token, nil
}

func main() {
	ctx := context.Background()
	site := os.Getenv("DD_SITE")
	token := &DatadogToken{Site: site, OrgUUID: os.Getenv("DD_ORG_UUID")}

	bearer, err := token.Get(ctx)
	if err != nil {
		fmt.Fprintln(os.Stderr, "get Datadog token:", err)
		os.Exit(1)
	}

	body, _ := json.Marshal(map[string]any{
		"model": os.Getenv("DD_AI_GATEWAY_MODEL"),
		"input": "Reply with exactly: Gateway connected.",
	})
	req, _ := http.NewRequestWithContext(ctx, http.MethodPost,
		"https://ai-gateway."+site+"/ai/v1/responses", bytes.NewReader(body))
	req.Header.Set("Authorization", "Bearer "+bearer)
	req.Header.Set("Content-Type", "application/json")

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		fmt.Fprintln(os.Stderr, "call AI Gateway:", err)
		os.Exit(1)
	}
	defer resp.Body.Close()
	out, _ := io.ReadAll(resp.Body)
	fmt.Println(resp.Status, string(out))
}
```

{{% /tab %}}
{{< /tabs >}}

Establezca `DD_SITE` en su sitio de Datadog ({{< region-param key="dd_site" code="true" >}}), `DD_ORG_UUID` en el UUID de su organización y `DD_AI_GATEWAY_MODEL` en el identificador del modelo. Luego, ejecute el ejemplo en un entorno que tenga el rol de AWS.

Si el intercambio de tokens devuelve `401`, ninguna asignación coincide con el rol de la aplicación. Verifique que el patrón de fuente utilice el ARN del rol asumido y que la cuenta de AWS esté conectada a través de la integración de AWS. Si AI Gateway devuelve `403`, verifique que la cuenta de servicio permita `ai_gateway_usage` y tenga acceso al modelo.

## Atribuya las solicitudes a una aplicación {#attribute-requests-to-an-application}

De forma predeterminada, las trazas de AI Gateway aparecen en la aplicación `datadog-ai-gateway`. Para cambiar el nombre de la aplicación, envíe el encabezado de solicitud `x-dd-tag-ml_app: <VALUE>`. Utilice letras minúsculas, dígitos, guiones y guiones bajos en el valor, ya que Agent Observability almacena el nombre en minúsculas y reemplaza los espacios y la mayoría de los símbolos con guiones bajos.

Una aplicación que propaga su contexto de traza de Agent Observability a AI Gateway es una excepción al comportamiento predeterminado: sin el encabezado, el tramo de AI Gateway utiliza el nombre de esa aplicación.

El nombre de la aplicación también puede definir quién puede leer los prompts y las respuestas capturados. Consulte [Restringir quién puede ver el contenido capturado](/ai_gateway/security/#restrict-who-can-view-captured-content).

[Verifique la solicitud](/ai_gateway/getting_started/#verify-the-request) en Agent Observability. El contenido registrado depende de la configuración efectiva de [captura de datos](/ai_gateway/security/#configure-data-capture).

## Seleccione un equipo {#select-a-team}

Para atribuir solicitudes a un equipo al que pertenece, agregue `x-ai-gateway-team: <TEAM_SLUG>` a los encabezados de solicitud del cliente:

- **Trajectory:** Agregue `--gateway-team <TEAM_SLUG>` al iniciar el agente, por ejemplo `trajectory claude --gateway-team <TEAM_SLUG>`. Trajectory también mantiene un equipo y las etiquetas `x-dd-tag-*` que usted establece en la configuración de encabezado propia del agente.
- **Claude Code:** Establezca ambos encabezados en líneas separadas: `export ANTHROPIC_CUSTOM_HEADERS=$'x-dd-tag-ml_app: claude-code\nx-ai-gateway-team: <TEAM_SLUG>'`.
- **Codex:** Agregue `"x-ai-gateway-team" = "<TEAM_SLUG>"` al mapa `http_headers` del proveedor.
- **SDK:** Agregue `"x-ai-gateway-team": "<TEAM_SLUG>"` a `default_headers`.

La selección de equipo afecta qué [presupuestos][applications-4], [límites de tasa][applications-5] y [configuraciones de captura de datos][applications-6] se aplican. No otorga acceso al modelo.

Si no selecciona un equipo, una solicitud coincide con los presupuestos y límites de tasa de cada equipo al que usted pertenece directamente, y su costo total se contabiliza para cada uno de ellos.

## Verifique su aplicación {#verify-your-application}

1. En Claude Code o Codex, iniciados directamente o a través de Trajectory, envíe `Reply with exactly: Gateway connected.` Los ejemplos del SDK envían el mismo prompt. Busque `Gateway connected.` en una respuesta exitosa.
2. Abra [trazas de Agent Observability][applications-traces] y seleccione el rango de tiempo que contiene la solicitud.
3. Filtre por el nombre de la aplicación. Los ejemplos establecen la aplicación en `claude-code`, `codex` o `my-application`.
4. Confirme quién realizó la solicitud, qué modelo la atendió y cuál fue el proveedor. Para una regla de enrutamiento, confirme el destino que atendió la solicitud.

## Solucione problemas de conexiones de cliente {#troubleshoot-client-connections}

| Síntoma | Qué verificar |
|---|---|
| Trajectory no enruta un agente a través de AI Gateway | Ejecute `trajectory plugins ai-gateway status`. Verifique que se haya seleccionado el agente durante la configuración y que lo haya iniciado con `trajectory claude` o `trajectory codex`. |
| Trajectory informa que no ha iniciado sesión | Ejecute `trajectory plugins ai-gateway login`. |
| La configuración o el inicio de Trajectory fallan por otro motivo | Ejecute `trajectory plugins ai-gateway doctor` y siga sus hallazgos. |
| Una solicitud devuelve HTTP `401` o `403` | Verifique el sitio de Datadog, el token, el permiso `ai_gateway_usage` y el acceso al modelo. Para Claude Code, utilice `ANTHROPIC_AUTH_TOKEN` para que el token de Datadog se envíe como bearer token. |
| Modelo desconocido o no hay un destino elegible | Utilice el identificador completo `<PROVIDER_SLUG>/<MODEL_ID>` o `router/<RULE_SLUG>`. Verifique el formato de solicitud del destino y el acceso del emisor. Para Claude Code, verifique las variables de alias del modelo, así como el modelo principal. |
| Ruta de solicitud incorrecta | Utilice `/ai` para Claude Code y el SDK de Anthropic, y `/ai/v1` para Codex y el SDK de OpenAI. No añada la ruta de solicitud a la URL base. |
| Codex devuelve `websocket_not_supported` | Establezca `supports_websockets = false` en el proveedor seleccionado. |
| Codex utiliza configuraciones de modelo genéricas | Verifique que el catálogo de modelos sea compatible con su versión de Codex y que su `slug` coincida con el identificador de modelo de AI Gateway. Reinicie Codex después de cambiar el catálogo. |
| Claude Code informa de un conflicto de autenticación | Ejecute `/logout` para borrar el inicio de sesión de la cuenta de Claude guardado, luego reinicie con las variables de entorno de AI Gateway. |
| El cliente no utiliza la AI Gateway configurada | Verifique la configuración activa del cliente y su fuente de credenciales. Las exportaciones del shell se aplican a los procesos iniciados desde ese shell; una aplicación de escritorio puede requerir una configuración de entorno independiente. |

Consulte [solución de problemas de AI Gateway][applications-7] para ver los códigos de error de AI Gateway.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[applications-1]: /ai_gateway/getting_started/
[applications-traces]: https://app.datadoghq.com/llm/traces
[applications-4]: /ai_gateway/spend_controls/#set-budgets
[applications-5]: /ai_gateway/spend_controls/#set-rate-limits
[applications-6]: /ai_gateway/security/#configure-data-capture
[applications-7]: /ai_gateway/troubleshooting/
[applications-16]: https://code.claude.com/docs/en/llm-gateway-connect
[applications-17]: https://learn.chatgpt.com/docs/enterprise/connect-to-a-gateway
[applications-18]: https://developers.openai.com/api/reference/python
[applications-19]: https://code.claude.com/docs/en/model-config
[applications-20]: https://learn.chatgpt.com/docs/enterprise/roll-out-a-gateway
[applications-21]: https://platform.claude.com/docs/en/cli-sdks-libraries/overview
[applications-22]: /account_management/workload_identity_federation/
[applications-23]: /integrations/amazon_web_services/
[applications-24]: /account_management/org_settings/service_accounts/
[applications-25]: /ai_gateway/access_control/
[applications-26]: /integrations/trajectory/
[applications-27]: /integrations/trajectory/#step-2-roll-out-trajectory-with-mdm
[applications-28]: https://developers.openai.com/codex/config-advanced#profiles
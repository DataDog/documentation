---
aliases:
- /es/agent/amazon_ecs/apm
description: Configure la recopilación de trazas de APM para aplicaciones en contenedores
  que se ejecutan en Amazon ECS
further_reading:
- link: /agent/amazon_ecs/logs/
  tag: Documentación
  text: Recopile los registros de su aplicación
- link: /agent/amazon_ecs/tags/
  tag: Documentación
  text: Asignar etiquetas a todos los datos emitidos por un contenedor
title: Tracing de aplicaciones ECS
---
## Descripción general {#overview}

Para recopilar trazas de sus contenedores ECS, actualice las definiciones de tarea tanto para su Agent como para su contenedor de aplicación, como se describe a continuación. Puede modificar el [archivo de definición de tarea][3] utilizado anteriormente y [registrar su definición de tarea actualizada][4], o puede editar la definición de tarea directamente desde la interfaz de usuario web de Amazon.

Una vez habilitado, el contenedor del Datadog Agent recopila las trazas emitidas por los otros contenedores de aplicaciones que se ejecutan en el mismo servidor.

Existen dos opciones para la conectividad de APM: Unix Domain Socket (UDS) y el método TCP/IP para obtener la dirección IP del servidor desde el servicio de metadatos de instancia (IMDS) de AWS. Datadog recomienda usar la opción UDS, ya que es la más eficiente en cuanto a recursos, no requiere acceso a IMDS ni modificar sus parámetros de inicio, y tiene la misma configuración por lenguaje.

La estrategia TCP/IP debe utilizarse:
- En entornos basados en Windows, ya que UDS no es compatible
- Si cambia el `user` del contenedor del Datadog Agent para que deje de ser el usuario root predeterminado
- Por requisitos de seguridad si no puede usar [ECS Host Volumes][6] en sus contenedores de aplicaciones

## Configure el Datadog Agent para aceptar trazas {#configure-the-datadog-agent-to-accept-traces}

{{< tabs >}}
{{% tab "Unix Domain Socket (UDS)" %}}
### Unix domain socket (UDS) {#unix-domain-socket-uds}
Para recopilar todas las trazas de sus contenedores ECS en ejecución, actualice la definición de tarea de su Agent de la [configuración original de ECS][1] con la configuración a continuación.

Utilice [datadog-agent-ecs-apm-uds.json][2] como punto de referencia para la configuración base requerida. En la definición de tarea para el contenedor del Datadog Agent, establezca `mountPoints` y `volumes` para configurar el montaje `dd-sockets`. Esto monta la ruta de origen del servidor subyacente `/var/run/datadog` en el contenedor del Agent.

```json
{
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            "image": "public.ecr.aws/datadog/agent:latest",
            ...
            "mountPoints": [
                ...
                {
                    "containerPath": "/var/run/datadog",
                    "readOnly": false,
                    "sourceVolume": "dd-sockets"
                }
            ]
        }
    ],
    "volumes": [
        ...
        {
            "host": {
                "sourcePath": "/var/run/datadog"
            },
            "name": "dd-sockets"
        }
    ]
}
```
El Datadog Agent mantendrá archivos de socket de forma predeterminada en `/var/run/datadog/apm.socket` y `/var/run/datadog/dsd.socket` que se utilizarán para la comunicación basada en APM y DogStatsD.

[1]: /es/containers/amazon_ecs/?tab=awscli#manual-setup
[2]: /es/resources/json/datadog-agent-ecs-apm-uds.json
{{% /tab %}}
{{% tab "TCP" %}}

### TCP/IP {#tcpip}
1. Para recopilar todas las trazas de sus contenedores ECS en ejecución, actualice la definición de tarea de su Agent de la [configuración original de ECS][1] con la configuración que aparece a continuación.

    Utilice [datadog-agent-ecs-apm.json][2] como punto de referencia para la configuración base requerida. En la definición de tarea del contenedor de Datadog Agent, configure `portMappings` para asignar un puerto del servidor a un puerto del contenedor en `8126` con el protocolo `tcp`.

    ```json
    {
      "containerDefinitions": [
        {
          "name": "datadog-agent",
          "image": "public.ecr.aws/datadog/agent:latest",
          "cpu": 100,
          "memory": 512,
          "essential": true,
          "portMappings": [
            {
              "hostPort": 8126,
              "protocol": "tcp",
              "containerPort": 8126
            }
          ],
          (...)
        }
      ]
    }
    ```

2. Para **Agent v7.17 o inferior**, agregue las siguientes variables de entorno:
    ```json
    "environment": [
      (...)
      {
        "name": "DD_APM_ENABLED",
        "value": "true"
      },
      {
        "name": "DD_APM_NON_LOCAL_TRAFFIC",
        "value": "true"
      }
    ]
    ```

[1]: /es/containers/amazon_ecs/?tab=awscli#manual-setup
[2]: /es/resources/json/datadog-agent-ecs-apm.json
{{% /tab %}}
{{< /tabs >}}


Si está actualizando un archivo local para la definición de tarea de su Agent, [registre su definición de tarea actualizada][4]. Esto crea una nueva revisión. Luego puede hacer referencia a esta revisión actualizada en el servicio daemon para Datadog Agent.

## Configure el contenedor de su aplicación para enviar trazas a Datadog Agent {#configure-your-application-container-to-submit-traces-to-datadog-agent}

### Instale el SDK {#install-the-sdk}
Siga las [instrucciones de configuración para instalar el SDK de Datadog][2] para el lenguaje de su aplicación. Para ECS, instale el SDK en la imagen del contenedor de su aplicación.

### Proporcione la configuración de UDS {#provide-the-uds-configuration}

La estrategia recomendada es configurar su aplicación para comunicarse mediante el Unix Domain Socket (UDS) que mantiene el Datadog Agent. Si está utilizando el método TCP/IP en su lugar, proceda a [Proporcionar la dirección IP privada](#provide-the-private-ip-address-for-the-ec2-instance).

Para configurar esto en la definición de tarea de su aplicación:
- Replique el enfoque `dd-sockets` de Datadog Agent.
- Proporcione las variables de entorno `DD_TRACE_AGENT_URL` y `DD_DOGSTATSD_URL` para apuntar a los sockets.

```json
{
  "family": "APM-Example",
  "containerDefinitions": [
    {
      "name": "<CONTAINER_NAME>",
      "image": "<CONTAINER_IMAGE>",
      "environment": [
        {
          "name": "DD_TRACE_AGENT_URL",
          "value": "unix:///var/run/datadog/apm.socket"
        },
        {
          "name": "DD_DOGSTATSD_URL",
          "value": "unix:///var/run/datadog/dsd.socket"
        }
      ],
      "mountPoints": [
        {
          "containerPath": "/var/run/datadog",
          "readOnly": true,
          "sourceVolume": "dd-sockets"
        }
      ]
    }
  ],
  "volumes": [
    {
      "host": {
        "sourcePath": "/var/run/datadog"
      },
      "name": "dd-sockets"
    }
  ]
}
```

**Nota:** `DD_DOGSTATSD_URL` solo es necesario si envía métricas personalizadas de DogStatsD o [Runtime Metrics][5].

Una vez implementados, el contenedor de la aplicación y el contenedor de Datadog Agent compartirán el volumen de tipo `sourcePath` en `/var/run/datadog` y podrán comunicarse a través de los sockets en esta carpeta.

### Proporcione la dirección IP privada para la instancia de EC2 {#provide-the-private-ip-address-for-the-ec2-instance}
Si no está utilizando UDS, proporcione al SDK la dirección IP privada de la instancia de EC2 subyacente en la que se ejecuta el contenedor de la aplicación. Esta dirección es el nombre de servidor del punto de conexión del SDK. El contenedor del Datadog Agent en el mismo servidor (con el puerto del servidor habilitado) recibe estas trazas.

Utilice uno de los siguientes métodos para obtener dinámicamente la dirección IP privada:

{{< tabs >}}
{{% tab "Punto de conexión de metadatos de EC2" %}}

El [punto de conexión de metadatos de EC2 de Amazon (IMDSv1)][1] permite descubrir la dirección IP privada. Para obtener la dirección IP privada de cada servidor, ejecute curl en la siguiente URL:

{{< code-block lang="curl" >}}
curl http://169.254.169.254/latest/meta-data/local-ipv4
{{< /code-block >}}

Si está utilizando la versión 2 del [Servicio de metadatos de instancia (IMDSv2)][2]:

{{< code-block lang="curl" >}}
TOKEN=$(curl -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
curl http://169.254.169.254/latest/meta-data/local-ipv4 -H "X-aws-ec2-metadata-token: $TOKEN"
{{< /code-block >}}

[1]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-metadata.html
[2]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
{{% /tab %}}
{{% tab "Archivo de metadatos del contenedor de ECS" %}}

El [archivo de metadatos del contenedor de ECS de Amazon][1] permite descubrir la dirección IP privada sin realizar una solicitud a IMDS. Para obtener la dirección IP privada de cada servidor, primero active los [metadatos del contenedor de Amazon ECS][2]. Una vez habilitado en su servidor, los contenedores tendrán acceso al archivo de metadatos en formato JSON ubicado en la ruta almacenada en la variable de entorno `ECS_CONTAINER_METADATA_FILE`.

Este archivo se puede leer y el valor de `HostPrivateIPv4Address` se puede utilizar como la dirección IP.

{{< code-block lang="curl" >}}
cat $ECS_CONTAINER_METADATA_FILE | jq -r .HostPrivateIPv4Address
{{< /code-block >}}
    
[1]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/container-metadata.html#metadata-file-format
[2]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/enable-metadata.html
{{% /tab %}}
{{< /tabs >}}

Proporcione el resultado de esta solicitud al SDK configurando la variable de entorno `DD_AGENT_HOST` para cada contenedor de aplicación que envíe trazas.

### Configure el punto de conexión del Trace Agent {#configure-the-trace-agent-endpoint}

En los casos en que las variables de su aplicación ECS se establecen al momento del inicio (Java, .NET y PHP), usted **debe** establecer el nombre de servidor del punto de conexión del SDK como una variable de entorno con `DD_AGENT_HOST` usando uno de los métodos anteriores. Los ejemplos a continuación usan el punto de conexión de metadatos IMDSv1, pero la configuración se puede intercambiar si es necesario. Si tiene un script de inicio como punto de entrada, incluya esta llamada como parte del script; de lo contrario, agréguela al `entryPoint` de la Definición de tarea de ECS. Si no puede anular el punto de entrada de su contenedor, consulte [Contenedores con un punto de entrada fijo o personalizado](#containers-with-a-fixed-or-custom-entry-point).

Para otros lenguajes compatibles (Python, JavaScript, Ruby y Go), alternativamente puede establecer el nombre de servidor en el código fuente de su aplicación.

{{< programming-lang-wrapper langs="python,nodeJS,ruby,go,java,.NET,PHP" >}}

{{< programming-lang lang="python" >}}

#### Variable de tiempo de inicio {#launch-time-variable}
Actualice el `entryPoint` de la Definición de tarea con lo siguiente, sustituyendo su `<Python Startup Command>`:

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Python Startup Command>"
]
```
Para Python, el comando de inicio suele ser `ddtrace-run python my_app.py`, pero puede variar según el framework utilizado, por ejemplo, si usa [uWSGI][1] o instrumenta su [código manualmente con `patch_all`][2].

[1]: https://ddtrace.readthedocs.io/en/stable/advanced_usage.html#uwsgi
[2]: https://ddtrace.readthedocs.io/en/stable/basic_usage.html#patch-all
{{< /programming-lang >}}

{{< programming-lang lang="nodeJS" >}}

#### Variable de tiempo de inicio {#launch-time-variable-1}
Actualice el `entryPoint` de la Definición de tarea con lo siguiente, sustituyendo su `<Node.js Startup Command>`:

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Node.js Startup Command>"
]
```

#### Código {#code}
Alternativamente, puede actualizar su código para que el SDK establezca el nombre de servidor explícitamente:

```javascript
const tracer = require('dd-trace').init();
const axios = require('axios');

(async () => {
  const { data: hostname } = await axios.get('http://169.254.169.254/latest/meta-data/local-ipv4');
  tracer.setUrl(`http://${hostname}:8126`);
})();
```

{{< /programming-lang >}}

{{< programming-lang lang="ruby" >}}

#### Variable de tiempo de inicio {#launch-time-variable-2}
Actualice el `entryPoint` de la Task Definition con lo siguiente, sustituyendo su `<Ruby Startup Command>`:

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Ruby Startup Command>"
]
```

#### Código {#code-1}
Alternativamente, puede actualizar su código para que el SDK establezca el nombre de servidor explícitamente:

```ruby
require 'datadog' # Use 'ddtrace' if you're using v1.x
require 'net/http'

Datadog.configure do |c|
  c.agent.host = Net::HTTP.get(URI('http://169.254.169.254/latest/meta-data/local-ipv4'))
end
```

{{< /programming-lang >}}

{{< programming-lang lang="go">}}

#### Variable de tiempo de inicio {#launch-time-variable-3}
Actualice el `entryPoint` de la Task Definition con lo siguiente, sustituyendo su `<Go Startup Command>`:

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Go Startup Command>"
]
```

#### Código {#code-2}
Alternativamente, puede actualizar su código para que el SDK establezca el nombre de servidor explícitamente. {{% tracing-go-v2 %}}

```go
package main

import (
    "net/http"
    "io/ioutil"
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
)

func main() {
    resp, err := http.Get("http://169.254.169.254/latest/meta-data/local-ipv4")
    bodyBytes, err := ioutil.ReadAll(resp.Body)
    host := string(bodyBytes)
    if err == nil {
        //set the output of the curl command to the DD_AGENT_HOST env
        os.Setenv("DD_AGENT_HOST", host)
        // tell the trace agent the host setting
        tracer.Start(tracer.WithAgentAddr(host))
        defer tracer.Stop()
    }
    //...
}
```

{{< /programming-lang >}}

{{< programming-lang lang="java" >}}

#### Variable de tiempo de inicio {#launch-time-variable-4}
Actualice el `entryPoint` de la Task Definition con lo siguiente, sustituyendo su `<Java Startup Command>`:

```java
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Java Startup Command>"
]
```
El comando de inicio de Java debe incluir su `-javaagent:/path/to/dd-java-agent.jar`; consulte la [documentación de tracing de Java para agregar el SDK a la JVM][1] para ver más ejemplos.

[1]: /es/tracing/trace_collection/dd_libraries/java/?tab=containers#add-the-java-sdk-to-the-jvm
{{< /programming-lang >}}

{{< programming-lang lang=".NET" >}}

#### Variable de tiempo de inicio {#launch-time-variable-5}
Actualice el `entryPoint` de la Task Definition con lo siguiente. Sustituyendo su `APP_PATH` si no está establecido:

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); dotnet ${APP_PATH}"
]
```

{{< /programming-lang >}}

{{< programming-lang lang="PHP" >}}

#### Variable de tiempo de inicio {#launch-time-variable-6}
Actualice el `entryPoint` de la Task Definition con lo siguiente:

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); php-fpm -F"
]
```

#### Apache {#apache}

Para Apache y `mod_php` en el archivo de configuración de VirtualHost o del servidor, use `PassEnv` para establecer `DD_AGENT_HOST` y otras variables de entorno, como las variables para [Unified Service Tagging][1], tal como se muestra en el siguiente ejemplo:

```
PassEnv DD_AGENT_HOST
PassEnv DD_SERVICE
PassEnv DD_ENV
PassEnv DD_VERSION
```

#### PHP fpm {#php-fpm}

Cuando el parámetro ini se establece como `clear_env=on`, en el archivo de trabajadores del grupo `www.conf` también debe configurar las variables de entorno para que se lean desde el servidor. Use esto también para establecer `DD_AGENT_HOST` y otras variables de entorno, como las de [Unified Service Tagging][1], tal como se muestra en el siguiente ejemplo:

```
env[DD_AGENT_HOST] = $DD_AGENT_HOST
env[DD_SERVICE] = $DD_SERVICE
env[DD_ENV] = $DD_ENV
env[DD_VERSION] = $DD_VERSION
```

[1]: https://docs.datadoghq.com/es/getting_started/tagging/unified_service_tagging/
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

#### IMDSv2 {#imdsv2}
Al utilizar IMDSv2, la configuración `entryPoint` equivalente se ve de la siguiente manera. Sustituya `<Startup Command>` con el comando apropiado según su lenguaje, como en los ejemplos anteriores.

```json
"entryPoint": [
  "sh",
  "-c",
  "export TOKEN=$(curl -X PUT \"http://169.254.169.254/latest/api/token\" -H \"X-aws-ec2-metadata-token-ttl-seconds: 21600\"); export DD_AGENT_HOST=$(curl -H \"X-aws-ec2-metadata-token: $TOKEN\" http://169.254.169.254/latest/meta-data/local-ipv4); <Startup Command>"
]
```

### Containers con un entry point fijo o personalizado {#containers-with-a-fixed-or-custom-entry-point}

Si el `ENTRYPOINT` de su imagen de contenedor ejecuta un script personalizado que no puede reemplazar, utilice una de estas opciones para conectar su aplicación al Agent.

#### Utilice UDS (recomendado) {#use-uds-recommended}

Con [UDS](#provide-the-uds-configuration), el SDK se conecta al Agent a través de un archivo de socket. No necesita establecer `DD_AGENT_HOST` ni cambiar el entry point de su contenedor. Establezca la variable de entorno `DD_TRACE_AGENT_URL` y el volumen `dd-sockets` en la task definition de su aplicación.

#### Establezca `DD_AGENT_HOST` en su script de entry point {#set-dd-agent-host-in-your-entry-point-script}

Si utiliza TCP, agregue la búsqueda de la dirección IP privada al script de entry point de su imagen, antes de que el script inicie su aplicación. Por ejemplo:

```shell
#!/bin/sh
export DD_AGENT_HOST=$(curl -s http://169.254.169.254/latest/meta-data/local-ipv4)

# Existing startup logic
exec "$@"
```

Si sus instancias requieren IMDSv2, solicite un token primero:

```shell
TOKEN=$(curl -s -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
export DD_AGENT_HOST=$(curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/local-ipv4)
```

Para PHP-FPM con `clear_env=on`, establezca también `env[DD_AGENT_HOST] = $DD_AGENT_HOST` en el archivo de trabajadores del grupo `www.conf`.

### Containers de Windows {#windows-containers}

Los Containers de Windows que se ejecutan en ECS no tienen acceso directo al punto de conexión de metadatos de la instancia EC2 de forma predeterminada. Utilice uno de los siguientes métodos para establecer `DD_AGENT_HOST` con la dirección IP privada de EC2.

#### Archivo de metadatos del contenedor de ECS {#ecs-container-metadata-file}

El archivo de metadatos del contenedor de ECS proporciona la dirección IP privada del servidor sin configuración de red adicional. En el `entryPoint` del contenedor, lea el archivo de metadatos y establezca `DD_AGENT_HOST`. Sustituya `<Windows Startup Command>` con el comando de inicio de su aplicación:

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$env:DD_AGENT_HOST = (Get-Content -Path $env:ECS_CONTAINER_METADATA_FILE -Raw | ConvertFrom-Json).HostPrivateIPv4Address; <Windows Startup Command>"
]
```

Para aplicaciones de IIS que utilizan el tracer de .NET Framework, escriba el valor en un [archivo de configuración `datadog.json`][7] y reinicie IIS. Ajuste la ruta de `datadog.json` para que coincida con el directorio raíz de su aplicación:

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$private_ip = (Get-Content -Path $env:ECS_CONTAINER_METADATA_FILE -Raw | ConvertFrom-Json).HostPrivateIPv4Address; Set-Content -Path 'C:\\inetpub\\wwwroot\\datadog.json' -Value \"{ `\"DD_AGENT_HOST`\": `\"$private_ip`\" }\"; net stop /y was; net start w3svc; C:\\ServiceMonitor.exe w3svc"
]
```

#### Alternativa: punto de conexión de metadatos de EC2 {#alternative-ec2-metadata-endpoint}

Si el archivo de metadatos del contenedor de ECS no está disponible, configure las rutas de red dentro del contenedor para acceder al punto de conexión de metadatos de EC2 (`169.254.169.254`) y al punto de conexión de credenciales de ECS (`169.254.170.2`).

Agregue el script de arranque y la asignación de `DD_AGENT_HOST` al `entryPoint` del contenedor. Sustituya `<Windows Startup Command>` con el comando de inicio de su aplicación:

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$gateway = (Get-NetRoute | Where { $_.DestinationPrefix -eq '0.0.0.0/0' } | Sort-Object RouteMetric | Select NextHop).NextHop; $ifIndex = (Get-NetAdapter -InterfaceDescription 'Hyper-V Virtual Ethernet*' | Sort-Object | Select ifIndex).ifIndex; New-NetRoute -DestinationPrefix 169.254.170.2/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; New-NetRoute -DestinationPrefix 169.254.169.254/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; $env:DD_AGENT_HOST = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4').Content; <Windows Startup Command>"
]
```

Para aplicaciones de IIS que utilizan el tracer de .NET Framework, escriba el valor en un [archivo de configuración `datadog.json`][7] y reinicie IIS. Ajuste la ruta de `datadog.json` para que coincida con el directorio raíz de su aplicación:

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$gateway = (Get-NetRoute | Where { $_.DestinationPrefix -eq '0.0.0.0/0' } | Sort-Object RouteMetric | Select NextHop).NextHop; $ifIndex = (Get-NetAdapter -InterfaceDescription 'Hyper-V Virtual Ethernet*' | Sort-Object | Select ifIndex).ifIndex; New-NetRoute -DestinationPrefix 169.254.170.2/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; New-NetRoute -DestinationPrefix 169.254.169.254/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; $private_ip = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4').Content; Set-Content -Path 'C:\\inetpub\\wwwroot\\datadog.json' -Value \"{ `\"DD_AGENT_HOST`\": `\"$private_ip`\" }\"; net stop /y was; net start w3svc; C:\\ServiceMonitor.exe w3svc"
]
```

Alternativamente, agregue la lógica de inicio completa a un archivo `.ps1` y haga referencia a él en su Dockerfile. El siguiente ejemplo incluye la configuración de IIS:

```powershell
$gateway = (Get-NetRoute | Where { $_.DestinationPrefix -eq '0.0.0.0/0' } | Sort-Object RouteMetric | Select NextHop).NextHop
$ifIndex = (Get-NetAdapter -InterfaceDescription "Hyper-V Virtual Ethernet*" | Sort-Object | Select ifIndex).ifIndex
New-NetRoute -DestinationPrefix 169.254.170.2/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue
New-NetRoute -DestinationPrefix 169.254.169.254/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue
$private_ip = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4').Content
Set-Content -Path "C:\inetpub\wwwroot\datadog.json" -Value "{ `"DD_AGENT_HOST`": `"$private_ip`" }"
net stop /y was
net start w3svc
C:\ServiceMonitor.exe w3svc
```

```dockerfile
ENTRYPOINT ["powershell.exe", "C:\\app\\startup.ps1"]
```

**Nota**: Los ejemplos del punto de conexión de metadatos de EC2 utilizan IMDSv1. Si sus instancias requieren IMDSv2, reemplace la llamada `Invoke-WebRequest` con una solicitud basada en token:

```powershell
$token = (Invoke-WebRequest -UseBasicParsing -Method PUT -Uri 'http://169.254.169.254/latest/api/token' -Headers @{'X-aws-ec2-metadata-token-ttl-seconds'='21600'}).Content
$private_ip = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4' -Headers @{'X-aws-ec2-metadata-token'=$token}).Content
```

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/container/amazon_ecs/
[2]: /es/tracing/trace_collection/
[3]: /es/containers/amazon_ecs/?tab=awscli#create-and-manage-the-task-definition-file
[4]: /es/containers/amazon_ecs/?tab=awscli#register-the-task-definition
[5]: /es/tracing/metrics/runtime_metrics
[6]: https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-properties-ecs-taskdefinition-hostvolumeproperties.html
[7]: /es/tracing/trace_collection/library_config/dotnet-framework/#optional-configuration
---
aliases:
- /fr/agent/amazon_ecs/apm
description: Configurer la collecte de traces APM pour les applications conteneurisées
  exécutées sur Amazon ECS
further_reading:
- link: /agent/amazon_ecs/logs/
  tag: Documentation
  text: Recueillir les logs de votre application
- link: /agent/amazon_ecs/tags/
  tag: Documentation
  text: Attribuez des tags à toutes les données envoyées par un conteneur
title: Traçage des applications ECS
---
## Présentation {#overview}

Pour collecter les traces de vos conteneurs ECS, mettez à jour les définitions de tâche pour votre Agent et votre conteneur d'application comme décrit ci-dessous. Vous pouvez soit modifier le [fichier de définition de tâche][3] utilisé précédemment et [enregistrer votre définition de tâche mise à jour][4], soit modifier la définition de tâche directement depuis l'interface utilisateur Web d'Amazon.

Une fois activé, le conteneur du Datadog Agent collecte les traces émises par les autres conteneurs d'application sur le même host que lui.

Il existe deux options pour la connectivité APM : le socket de domaine Unix (UDS) et la méthode TCP/IP consistant à récupérer l'adresse IP du host à partir du service de métadonnées d'instance (IMDS) AWS. Datadog recommande d'utiliser l'option UDS car elle est la plus efficace en termes de ressources, ne nécessite ni accès à l'IMDS ni modification de vos paramètres de démarrage, et présente la même configuration pour chaque langage.

La stratégie TCP/IP doit être utilisée :
- Dans les environnements basés sur Windows car l'UDS n'est pas pris en charge
- Si vous modifiez le `user` du conteneur du Datadog Agent par rapport à l'utilisateur root par défaut
- Pour des raisons de sécurité si vous ne pouvez pas utiliser de [volumes de host ECS][6] dans vos conteneurs d'application

## Configurer le Datadog Agent pour accepter les traces {#configure-the-datadog-agent-to-accept-traces}

{{< tabs >}}
{{% tab "Socket de domaine Unix (UDS)" %}}
### Socket de domaine Unix (UDS) {#unix-domain-socket-uds}
Pour collecter toutes les traces de vos conteneurs ECS en cours d'exécution, mettez à jour la définition de tâche de votre Agent à partir de la [configuration ECS d'origine][1] avec la configuration ci-dessous.

Utilisez [datadog-agent-ecs-apm-uds.json][2] comme point de référence pour la configuration de base requise. Dans la définition de tâche du conteneur du Datadog Agent, définissez `mountPoints` et `volumes` pour configurer le montage `dd-sockets`. Cela monte le chemin source de l'hôte sous-jacent `/var/run/datadog` dans le conteneur du Datadog Agent.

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
Le Datadog Agent conservera les fichiers de socket situés par défaut aux emplacements `/var/run/datadog/apm.socket` et `/var/run/datadog/dsd.socket`, qui seront utilisés pour les communications APM et DogStatsD.

[1]: /fr/containers/amazon_ecs/?tab=awscli#manual-setup
[2]: /fr/resources/json/datadog-agent-ecs-apm-uds.json
{{% /tab %}}
{{% tab "TCP" %}}

### TCP/IP {#tcpip}
1. Pour collecter toutes les traces de vos conteneurs ECS en cours d'exécution, mettez à jour la définition de tâche de votre Agent à partir de la [configuration ECS d'origine][1] avec la configuration ci-dessous.

    Utilisez [datadog-agent-ecs-apm.json][2] comme point de référence pour la configuration de base requise. Dans la définition de tâche du conteneur du Datadog Agent, définissez le `portMappings` pour un port hôte vers un port de conteneur sur `8126` avec le protocole `tcp`.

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

2. Pour **l'Agent v7.17 ou version inférieure**, ajoutez les variables d'environnement suivantes :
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

[1]: /fr/containers/amazon_ecs/?tab=awscli#manual-setup
[2]: /fr/resources/json/datadog-agent-ecs-apm.json
{{% /tab %}}
{{< /tabs >}}


Si vous mettez à jour un fichier local pour la définition de tâche de votre Agent, [enregistrez votre définition de tâche mise à jour][4]. Cela crée une nouvelle révision. Vous pouvez ensuite référencer cette révision mise à jour dans le service démon du Datadog Agent.

## Configurer votre conteneur d'application pour envoyer des traces au Datadog Agent {#configure-your-application-container-to-submit-traces-to-datadog-agent}

### Installer le SDK {#install-the-sdk}
Suivez les [instructions de configuration pour installer le SDK Datadog][2] pour le langage de votre application. Pour ECS, installez le SDK dans l'image de conteneur de votre application.

### Fournir la configuration UDS {#provide-the-uds-configuration}

La stratégie recommandée consiste à configurer votre application pour communiquer via le socket de domaine Unix (UDS) maintenu par le Datadog Agent. Si vous utilisez plutôt la méthode TCP/IP, passez à [Fournir l'adresse IP privée](#provide-the-private-ip-address-for-the-ec2-instance).

Pour configurer cela dans la définition de tâche de votre application :
- Reprenez l'approche `dd-sockets` de l'Agent Datadog.
- Fournissez les variables d'environnement `DD_TRACE_AGENT_URL` et `DD_DOGSTATSD_URL` pour cibler les sockets.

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

**Remarque :** Le `DD_DOGSTATSD_URL` n'est nécessaire que si vous soumettez des métriques DogStatsD personnalisées ou des [métriques d'exécution][5].

Une fois déployés, le conteneur de l'application et le conteneur du Datadog Agent partageront le volume de type `sourcePath` sur `/var/run/datadog` et pourront communiquer via les sockets dans ce dossier.

### Fournir l'adresse IP privée de l'instance EC2 {#provide-the-private-ip-address-for-the-ec2-instance}
Si vous n'utilisez pas UDS, fournissez au SDK l'adresse IP privée de l'instance EC2 sous-jacente sur laquelle le conteneur de l'application s'exécute. Cette adresse est le nom de host de l'endpoint du SDK. Le conteneur du Datadog Agent sur le même host (avec le port du host activé) reçoit ces traces.

Utilisez l'une des méthodes suivantes pour obtenir dynamiquement l'adresse IP privée :

{{< tabs >}}
{{% tab "Endpoint de métadonnées EC2" %}}

L'[endpoint de métadonnées EC2 d'Amazon (IMDSv1)][1] permet de découvrir l'adresse IP privée. Pour obtenir l'adresse IP privée de chaque host, exécutez la commande curl sur l'URL suivante :

{{< code-block lang="curl" >}}
curl http://169.254.169.254/latest/meta-data/local-ipv4
{{< /code-block >}}

Si vous utilisez la version 2 du [service de métadonnées d'instance (IMDSv2)][2] :

{{< code-block lang="curl" >}}
TOKEN=$(curl -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
curl http://169.254.169.254/latest/meta-data/local-ipv4 -H "X-aws-ec2-metadata-token: $TOKEN"
{{< /code-block >}}

[1]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-metadata.html
[2]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
{{% /tab %}}
{{% tab "Fichier de métadonnées de conteneur ECS" %}}

Le [fichier de métadonnées de conteneur ECS d'Amazon][1] permet de découvrir l'adresse IP privée sans effectuer de requête vers l'IMDS. Pour obtenir l'adresse IP privée de chaque host, activez d'abord les [métadonnées de conteneur Amazon ECS][2]. Une fois cette fonctionnalité activée sur votre host, les conteneurs auront accès au fichier de métadonnées au format JSON situé au chemin stocké dans la variable d'environnement `ECS_CONTAINER_METADATA_FILE`.

Ce fichier peut être lu, et la valeur de `HostPrivateIPv4Address` peut être utilisée comme adresse IP.

{{< code-block lang="curl" >}}
cat $ECS_CONTAINER_METADATA_FILE | jq -r .HostPrivateIPv4Address
{{< /code-block >}}
    
[1]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/container-metadata.html#metadata-file-format
[2]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/enable-metadata.html
{{% /tab %}}
{{< /tabs >}}

Fournissez le résultat de cette requête au SDK en définissant la variable d'environnement `DD_AGENT_HOST` pour chaque conteneur d'application qui envoie des traces.

### Configurer l'endpoint du Trace Agent {#configure-the-trace-agent-endpoint}

Dans les cas où les variables de votre application ECS sont définies au moment du lancement (Java, .NET et PHP), vous **devez** définir le nom de host de l'endpoint du SDK en tant que variable d'environnement avec `DD_AGENT_HOST` en utilisant l'une des méthodes ci-dessus. Les exemples ci-dessous utilisent l'endpoint de métadonnées IMDSv1, mais la configuration peut être modifiée si nécessaire. Si vous avez un script de démarrage comme point d'entrée, incluez cet appel dans le script, sinon ajoutez-le au `entryPoint` de la définition de tâche ECS. Si vous ne pouvez pas remplacer le point d'entrée de votre conteneur, consultez [Containers avec un point d'entrée fixe ou personnalisé](#containers-with-a-fixed-or-custom-entry-point).

Pour les autres langages pris en charge (Python, JavaScript, Ruby et Go), vous pouvez également définir le nom de host dans le code source de votre application.

{{< programming-lang-wrapper langs="python,nodeJS,ruby,go,java,.NET,PHP" >}}

{{< programming-lang lang="python" >}}

#### Variable au moment du lancement {#launch-time-variable}
Mettez à jour le `entryPoint` de la définition de tâche avec ce qui suit, en remplaçant votre `<Python Startup Command>` :

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Python Startup Command>"
]
```
Pour Python, la commande de démarrage est généralement `ddtrace-run python my_app.py` mais peut varier en fonction du framework utilisé, par exemple, en utilisant [uWSGI][1] ou en instrumentant votre [code manuellement avec `patch_all`][2].

[1]: https://ddtrace.readthedocs.io/en/stable/advanced_usage.html#uwsgi
[2]: https://ddtrace.readthedocs.io/en/stable/basic_usage.html#patch-all
{{< /programming-lang >}}

{{< programming-lang lang="nodeJS" >}}

#### Variable au moment du lancement {#launch-time-variable-1}
Mettez à jour le `entryPoint` de la définition de tâche avec ce qui suit, en remplaçant votre `<Node.js Startup Command>` :

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Node.js Startup Command>"
]
```

#### Code {#code}
Vous pouvez également mettre à jour votre code pour que le SDK définisse explicitement le nom de host :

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

#### Variable au moment du lancement {#launch-time-variable-2}
Mettez à jour le `entryPoint` de la définition de tâche avec ce qui suit, en remplaçant votre `<Ruby Startup Command>` :

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Ruby Startup Command>"
]
```

#### Code {#code-1}
Vous pouvez également mettre à jour votre code pour que le SDK définisse explicitement le nom de host :

```ruby
require 'datadog' # Use 'ddtrace' if you're using v1.x
require 'net/http'

Datadog.configure do |c|
  c.agent.host = Net::HTTP.get(URI('http://169.254.169.254/latest/meta-data/local-ipv4'))
end
```

{{< /programming-lang >}}

{{< programming-lang lang="go">}}

#### Variable au moment du lancement {#launch-time-variable-3}
Mettez à jour le `entryPoint` de la définition de tâche avec ce qui suit, en remplaçant votre `<Go Startup Command>` :

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Go Startup Command>"
]
```

#### Code {#code-2}
Vous pouvez également mettre à jour votre code pour que le SDK définisse explicitement le nom de host. {{% tracing-go-v2 %}}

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

#### Variable au moment du lancement {#launch-time-variable-4}
Mettez à jour le `entryPoint` de la définition de tâche avec ce qui suit, en remplaçant votre `<Java Startup Command>` :

```java
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Java Startup Command>"
]
```
La commande de démarrage Java doit inclure votre `-javaagent:/path/to/dd-java-agent.jar` ; consultez la [documentation sur le traçage Java pour ajouter le SDK à la JVM][1] pour d'autres exemples.

[1]: /fr/tracing/trace_collection/dd_libraries/java/?tab=containers#add-the-java-sdk-to-the-jvm
{{< /programming-lang >}}

{{< programming-lang lang=".NET" >}}

#### Variable au moment du lancement {#launch-time-variable-5}
Mettez à jour le `entryPoint` de la définition de tâche avec ce qui suit. En remplaçant votre `APP_PATH` si cette valeur n'est pas définie :

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); dotnet ${APP_PATH}"
]
```

{{< /programming-lang >}}

{{< programming-lang lang="PHP" >}}

#### Variable au moment du lancement {#launch-time-variable-6}
Mettez à jour le `entryPoint` de la définition de tâche avec ce qui suit :

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); php-fpm -F"
]
```

#### Apache {#apache}

Pour Apache et `mod_php` dans le fichier de configuration VirtualHost ou serveur, utilisez `PassEnv` pour définir `DD_AGENT_HOST` et d'autres variables d'environnement, telles que les variables pour [Unified Service Tagging][1], comme dans l'exemple ci-dessous :

```
PassEnv DD_AGENT_HOST
PassEnv DD_SERVICE
PassEnv DD_ENV
PassEnv DD_VERSION
```

#### PHP fpm {#php-fpm}

Lorsque le paramètre ini est défini sur `clear_env=on`, dans le fichier des processus du pool `www.conf`, vous devez également configurer les variables d'environnement pour qu'elles soient lues depuis le host. Utilisez ceci pour définir également `DD_AGENT_HOST` et d'autres variables d'environnement, telles que les variables pour [Unified Service Tagging][1], comme dans l'exemple ci-dessous :

```
env[DD_AGENT_HOST] = $DD_AGENT_HOST
env[DD_SERVICE] = $DD_SERVICE
env[DD_ENV] = $DD_ENV
env[DD_VERSION] = $DD_VERSION
```

[1]: https://docs.datadoghq.com/fr/getting_started/tagging/unified_service_tagging/
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

#### IMDSv2 {#imdsv2}
Lors de l'utilisation d'IMDSv2, la configuration `entryPoint` équivalente ressemble à ce qui suit. Remplacez `<Startup Command>` par la commande appropriée en fonction de votre langage, comme dans les exemples ci-dessus.

```json
"entryPoint": [
  "sh",
  "-c",
  "export TOKEN=$(curl -X PUT \"http://169.254.169.254/latest/api/token\" -H \"X-aws-ec2-metadata-token-ttl-seconds: 21600\"); export DD_AGENT_HOST=$(curl -H \"X-aws-ec2-metadata-token: $TOKEN\" http://169.254.169.254/latest/meta-data/local-ipv4); <Startup Command>"
]
```

### Containers avec un point d'entrée fixe ou personnalisé {#containers-with-a-fixed-or-custom-entry-point}

Si le `ENTRYPOINT` de votre image de conteneur exécute un script personnalisé que vous ne pouvez pas remplacer, utilisez l'une de ces options pour connecter votre application à l'Agent.

#### Utiliser UDS (recommandé) {#use-uds-recommended}

Avec [UDS](#provide-the-uds-configuration), le SDK se connecte à l'Agent via un fichier socket. Vous n'avez pas besoin de définir `DD_AGENT_HOST` ou de modifier le point d'entrée de votre conteneur. Définissez la variable d'environnement `DD_TRACE_AGENT_URL` et le volume `dd-sockets` dans la définition de tâche de votre application.

#### Définissez `DD_AGENT_HOST` dans votre script de point d'entrée {#set-dd-agent-host-in-your-entry-point-script}

Si vous utilisez TCP, ajoutez la recherche de l'adresse IP privée au script de point d'entrée de votre image, avant que le script ne démarre votre application. Par exemple :

```shell
#!/bin/sh
export DD_AGENT_HOST=$(curl -s http://169.254.169.254/latest/meta-data/local-ipv4)

# Existing startup logic
exec "$@"
```

Si vos instances nécessitent IMDSv2, demandez d'abord un jeton :

```shell
TOKEN=$(curl -s -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
export DD_AGENT_HOST=$(curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/local-ipv4)
```

Pour PHP-FPM avec `clear_env=on`, définissez également `env[DD_AGENT_HOST] = $DD_AGENT_HOST` dans le fichier des processus du pool `www.conf`.

### Containers Windows {#windows-containers}

Les conteneurs Windows exécutés sur ECS n'ont pas d'accès direct à l'endpoint des métadonnées de l'instance EC2 par défaut. Utilisez l'une des méthodes suivantes pour définir `DD_AGENT_HOST` avec l'adresse IP privée EC2.

#### Fichier de métadonnées de conteneur ECS {#ecs-container-metadata-file}

Le fichier de métadonnées de conteneur ECS fournit l'adresse IP privée du host sans configuration réseau supplémentaire. Dans le `entryPoint` du conteneur, lisez le fichier de métadonnées et définissez `DD_AGENT_HOST`. Remplacez `<Windows Startup Command>` par la commande de démarrage de votre application :

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$env:DD_AGENT_HOST = (Get-Content -Path $env:ECS_CONTAINER_METADATA_FILE -Raw | ConvertFrom-Json).HostPrivateIPv4Address; <Windows Startup Command>"
]
```

Pour les applications IIS utilisant le traceur .NET Framework, écrivez la valeur dans un [fichier de configuration `datadog.json`][7] et redémarrez IIS. Ajustez le chemin `datadog.json` pour qu'il corresponde au répertoire racine de votre application :

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$private_ip = (Get-Content -Path $env:ECS_CONTAINER_METADATA_FILE -Raw | ConvertFrom-Json).HostPrivateIPv4Address; Set-Content -Path 'C:\\inetpub\\wwwroot\\datadog.json' -Value \"{ `\"DD_AGENT_HOST`\": `\"$private_ip`\" }\"; net stop /y was; net start w3svc; C:\\ServiceMonitor.exe w3svc"
]
```

#### Alternative : endpoint de métadonnées EC2 {#alternative-ec2-metadata-endpoint}

Si le fichier de métadonnées du conteneur ECS n'est pas disponible, configurez les routes réseau au sein du conteneur pour accéder à l'endpoint de métadonnées EC2 (`169.254.169.254`) et à l'endpoint des informations d'identification ECS (`169.254.170.2`).

Ajoutez le script d'amorçage et l'affectation `DD_AGENT_HOST` au `entryPoint` du conteneur. Remplacez `<Windows Startup Command>` par la commande de démarrage de votre application :

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$gateway = (Get-NetRoute | Where { $_.DestinationPrefix -eq '0.0.0.0/0' } | Sort-Object RouteMetric | Select NextHop).NextHop; $ifIndex = (Get-NetAdapter -InterfaceDescription 'Hyper-V Virtual Ethernet*' | Sort-Object | Select ifIndex).ifIndex; New-NetRoute -DestinationPrefix 169.254.170.2/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; New-NetRoute -DestinationPrefix 169.254.169.254/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; $env:DD_AGENT_HOST = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4').Content; <Windows Startup Command>"
]
```

Pour les applications IIS utilisant le traceur .NET Framework, écrivez la valeur dans un [fichier de configuration `datadog.json`][7] et redémarrez IIS. Ajustez le chemin `datadog.json` pour qu'il corresponde au répertoire racine de votre application :

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$gateway = (Get-NetRoute | Where { $_.DestinationPrefix -eq '0.0.0.0/0' } | Sort-Object RouteMetric | Select NextHop).NextHop; $ifIndex = (Get-NetAdapter -InterfaceDescription 'Hyper-V Virtual Ethernet*' | Sort-Object | Select ifIndex).ifIndex; New-NetRoute -DestinationPrefix 169.254.170.2/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; New-NetRoute -DestinationPrefix 169.254.169.254/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; $private_ip = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4').Content; Set-Content -Path 'C:\\inetpub\\wwwroot\\datadog.json' -Value \"{ `\"DD_AGENT_HOST`\": `\"$private_ip`\" }\"; net stop /y was; net start w3svc; C:\\ServiceMonitor.exe w3svc"
]
```

Vous pouvez également ajouter l'ensemble de la logique de démarrage à un fichier `.ps1` et y faire référence dans votre Dockerfile. L'exemple suivant inclut la configuration IIS :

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

**Remarque** : Les exemples d'endpoint de métadonnées EC2 utilisent IMDSv1. Si vos instances nécessitent IMDSv2, remplacez l'appel `Invoke-WebRequest` par une requête basée sur un jeton :

```powershell
$token = (Invoke-WebRequest -UseBasicParsing -Method PUT -Uri 'http://169.254.169.254/latest/api/token' -Headers @{'X-aws-ec2-metadata-token-ttl-seconds'='21600'}).Content
$private_ip = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4' -Headers @{'X-aws-ec2-metadata-token'=$token}).Content
```

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/container/amazon_ecs/
[2]: /fr/tracing/trace_collection/
[3]: /fr/containers/amazon_ecs/?tab=awscli#create-and-manage-the-task-definition-file
[4]: /fr/containers/amazon_ecs/?tab=awscli#register-the-task-definition
[5]: /fr/tracing/metrics/runtime_metrics
[6]: https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-properties-ecs-taskdefinition-hostvolumeproperties.html
[7]: /fr/tracing/trace_collection/library_config/dotnet-framework/#optional-configuration
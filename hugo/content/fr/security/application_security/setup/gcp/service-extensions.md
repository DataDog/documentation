---
aliases:
- /fr/security/application_security/threats/setup/threat_detection/gcp-service-extensions
- /fr/security/application_security/threats_detection/gcp-service-extensions
- /fr/security/application_security/setup/gcp-service-extensions
- /fr/security/application_security/setup/gcp/alb
- /fr/security/application_security/setup/standalone/gcp-service-extensions
- /fr/security/application_security/threats/setup/standalone/gcp-service-extensions
- /fr/security/application_security/setup/threat_detection/gcp-service-extensions
code_lang: gcp-service-extensions
code_lang_weight: 50
further_reading:
- link: https://github.com/DataDog/dd-trace-go/tree/main/contrib/envoyproxy/go-control-plane/cmd/serviceextensions
  tag: Code source
  text: Code source de l'extension de service App and API Protection
- link: https://cloud.google.com/service-extensions/docs/overview
  tag: Documentation
  text: Présentation des Google Cloud Service Extensions
- link: /security/default_rules/?category=cat-application-security
  tag: Documentation
  text: Règles de protection des applications et des API prêtes à l'emploi
- link: /security/application_security/troubleshooting
  tag: Documentation
  text: Dépannage de la protection des applications et des API
title: Activation d'App and API Protection pour les GCP Service Extensions
---
Vous pouvez activer App and API Protection avec les GCP Service Extensions au sein de GCP Cloud Load Balancing. L'intégration Datadog App and API Protection Service Extensions fournit des capacités de détection et de blocage des menaces directement dans votre environnement GCP.

## Prérequis {#prerequisites}

- Le [Datadog Agent][1] est installé et configuré pour le système d'exploitation, le conteneur, le cloud ou l'environnement virtuel de votre application.
- [Remote Configuration][2] est configuré pour permettre le blocage des attaquants via l'interface utilisateur Datadog.
- Dans votre projet GCP, vous disposez soit du rôle `owner`, soit du rôle `editor` au niveau du projet, soit des rôles IAM Compute Engine pertinents : `compute.instanceAdmin.v1` (pour créer des instances) et `compute.networkAdmin` (pour configurer l'équilibrage de charge).
- Un projet GCP avec un Cloud Load Balancer est configuré pour vos services. Le Cloud Load Balancer doit être l'un des [Application Load Balancers qui prennent en charge les Traffic Callouts][3].
- L'API Compute Engine et l'API Network Services sont activées :
  
  ```bash
  gcloud services enable compute.googleapis.com networkservices.googleapis.com
  ```

## Activation de la détection des menaces {#enabling-threat-detection}

Pour configurer l'extension de service App and API Protection dans GCP, utilisez la console Google Cloud avec une VM Compute Engine ou des scripts Terraform, et suivez les étapes suivantes.

**Remarque :** Google Cloud fournit des guides pour créer [un service backend de callout][4] et [configurer une extension de service en tant qu'extension de trafic][5]. Les étapes suivantes utilisent la même configuration générale, mais incluent des configurations personnalisées spécifiques à l'intégration App and API Protection de Datadog.

{{< tabs >}}
{{% tab "VM Compute Engine" %}}

1. Créez une instance de VM Compute Engine en utilisant l'image de conteneur [Datadog App and API Protection Service Extensions Callout][1].

    Consultez [Configuration](#configuration) pour connaître les variables d'environnement disponibles lors de la configuration de votre instance VM.

    <div class="alert alert-info">
      <strong>Remarque :</strong> Assurez-vous de mettre à jour vos règles de pare-feu pour permettre au Load Balancer et au Datadog Agent de communiquer avec l'instance VM Callout.
    </div>

2. Ajoutez la VM à un groupe d'instances non géré.
  
    Spécifiez `http:80` et `grpc:443` (ou vos valeurs configurées) pour les mappages de ports du groupe d'instances.

3. Créez un service de backend avec les paramètres suivants :
    - Protocole : `HTTP2`
    - Nom du port : `grpc`
    - Région : sélectionnez votre région
    - Numéro de port de vérification de l'état : `80` (ou votre valeur configurée)

4. Ajoutez le groupe d'instances avec la VM d'extension de service en tant que backend à ce service de backend.

5. Configurez l'appel à l'extension de service de trafic :
    1. Dans la console Google Cloud, accédez à **Service Extensions** et créez une nouvelle extension de service.
    2. Sélectionnez votre type d'équilibreur de charge.
    3. Sélectionnez `Traffic extensions` comme type.
    4. Sélectionnez vos règles de transfert.
  <br><br>

6. Créer une chaîne d'extensions

    1. Pour envoyer tout le trafic vers l'extension, insérez `true` dans **Match condition**.
    2. Pour **Programability type**, sélectionnez `Callouts`.
    3. Sélectionnez le service de backend que vous avez créé à l'étape précédente.
    4. Dans **Événements**, sélectionnez **uniquement** `Request Headers` et `Response Headers`. Ils sont requis. Ne sélectionnez pas les événements liés aux corps des requêtes et des réponses. Ils sont pris en charge nativement lorsque l'appel à l'extension de service est configuré avec une limite de taille pour le traitement du corps.
    5. Vous pouvez également activer le `fail_open` pour permettre au trafic de passer même si l'extension de service échoue ou dépasse le délai imparti.

    <br>
    <div class="alert alert-danger">
      <strong>Remarque :</strong> Par défaut, si l'extension de service échoue ou dépasse le délai imparti, le proxy renvoie une erreur 5xx. Pour éviter cela, activez le <code>fail_open</code> paramètre. Lorsqu'il est activé, le traitement de la requête ou de la réponse se poursuit sans erreur même si l'extension échoue, garantissant ainsi la disponibilité de votre application.
    </div>

    <div class="alert alert-info">
      <p>
        <strong>Remarque :</strong> Lorsque le traitement du corps est activé, l'extension de service décide en fonction de sa configuration de recevoir le corps de la requête, le corps de la réponse ou les deux, ainsi que les en-têtes, qui sont toujours inclus. Cette décision est prise séparément pour les requêtes et les réponses. La réception du contenu du corps peut augmenter le temps de traitement, en particulier pour les charges utiles volumineuses. Si vous activez le traitement du corps, assurez-vous de <strong>ajuster vos paramètres de délai d'attente</strong> pour tenir compte du temps de traitement supplémentaire requis pour l'inspection et le transfert du corps.
      </p>
    </div>
</br>

{{% appsec-getstarted-2-plusrisk %}}

{{< img src="/security/application_security/appsec-getstarted-threat-and-vuln_2.mp4" alt="Vidéo montrant le Signals Explorer et ses détails, ainsi que le Vulnerabilities Explorer et ses détails." video="true" >}}

[1]: https://github.com/DataDog/dd-trace-go/pkgs/container/dd-trace-go%2Fservice-extensions-callout
{{% /tab %}}

{{% tab "Terraform" %}}

Vous pouvez utiliser Terraform pour automatiser le déploiement de l'extension de service GCP App and API Protection. Cela simplifie le processus de configuration de l'extension de service pour qu'elle fonctionne avec votre équilibreur de charge existant.

### Prérequis pour le déploiement Terraform {#prerequisites-for-terraform-deployment}

- [Terraform][1] installé sur votre machine locale (version 1.0.0 ou ultérieure)
- Identifiants GCP avec les autorisations appropriées
- Une clé d'API Datadog (utilisée pour configurer le Datadog Agent)
- Un GCP Cloud Load Balancer existant pour votre application

### Vue d'ensemble de l'infrastructure {#infrastructure-overview}

Le déploiement Terraform créera les composants suivants :
- Une VM hébergeant le Datadog Agent pour collecter les traces contenant des événements de sécurité
- Une VM exécutant Datadog Service Extension Callout dans un conteneur
- Une règle de pare-feu autorisant la communication entre l'extension et l'Agent
- Un groupe d'instances non géré contenant la VM de l'extension de service
- Un service de backend configuré pour HTTP/2 avec des vérifications d'état
- Une extension de service connectée à votre équilibreur de charge existant

### Étapes de déploiement {#deployment-steps}

Le déploiement de l'extension de service App and API Protection nécessite plusieurs composants qui fonctionnent ensemble. Nous allons créer un module Terraform qui encapsule tous ces composants, rendant le processus de déploiement reproductible et plus facile à maintenir.

1. Créez un nouveau répertoire et les fichiers Terraform nécessaires :

    ```bash
    mkdir gcp-aap-service-extension && cd gcp-aap-service-extension
    touch main.tf variables.tf
    ```

2. Ajoutez le code suivant à votre fichier `main.tf`. Ce fichier définit tous les composants d'infrastructure nécessaires pour l'extension de service App and API Protection, y compris les règles réseau, les instances de VM et la configuration de l'équilibreur de charge :

   ```hcl
   # main.tf

   #----------------------------------------------------------
   # Network Configuration
   #----------------------------------------------------------

   # Firewall rule to allow the Service Extension to communicate with the Datadog Agent
   resource "google_compute_firewall" "aap_se_firewall" {
     name    = "${var.project_prefix}-dd-agent-firewall"
     network = "default"

     allow {
       protocol = "tcp"
       ports    = ["8126"]
     }

     source_tags = ["http-server"]
     target_tags = ["datadog-agent"]
   }

   #----------------------------------------------------------
   # Datadog Agent Configuration
   #----------------------------------------------------------

   # Datadog Agent container configuration
   module "gce-container-datadog-agent" {
     source = "terraform-google-modules/container-vm/google"

     container = {
       image = "public.ecr.aws/datadog/agent:latest"
       env = [
         {
           name = "DD_API_KEY",
           value = var.datadog_agent_api_key,
         },
         {
           name = "DD_ENV",
           value = "dev",
         },
       ]
     }
   }

   # Datadog Agent VM instance that collects traces from the Service Extension
   resource "google_compute_instance" "datadog_agent" {
     name         = "${var.project_prefix}-datadog-agent"
     machine_type = "e2-medium"
     zone         = var.zone

     boot_disk {
       auto_delete = true

       initialize_params {
         image = module.gce-container-datadog-agent.source_image
       }

     }

     network_interface {
       network    = "default"
       subnetwork = var.application_vpc_subnetwork
     }

     metadata = {
       gce-container-declaration = module.gce-container-datadog-agent.metadata_value
       google-logging-enabled    = "true"
     }

     lifecycle {
       create_before_destroy = true
     }

     tags = ["datadog-agent"]
   }

   #----------------------------------------------------------
   # Service Extension Callout Container Configuration
   #----------------------------------------------------------

   # Datadog App and API Protection GCP Service Extension container configuration
   module "gce-container-aap-service-extension" {
     source = "terraform-google-modules/container-vm/google"

     container = {
       image = "ghcr.io/datadog/dd-trace-go/service-extensions-callout:v2.2.2" # Replace with the latest version
       env = [
         {
           name = "DD_AGENT_HOST",
           value = google_compute_instance.datadog_agent.network_interface.0.network_ip,
         },
         # Enable the body processing by uncommenting the following lines. Set accordingly the body processing size limit.
         # {
         #   name = "DD_APPSEC_BODY_PARSING_SIZE_LIMIT",
         #   value = "10000000" # Body processing size limit in bytes. (10MB)
         # }
       ]
     }
   }

   # Service Extension VM instance (callout instance)
   resource "google_compute_instance" "default" {
     name         = "${var.project_prefix}-instance"
     machine_type = "e2-medium"
     zone         = var.zone

     boot_disk {
       auto_delete = true

       initialize_params {
         image = module.gce-container-aap-service-extension.source_image
       }

     }

     network_interface {
       network    = var.application_vpc_network
       subnetwork = var.application_vpc_subnetwork
     }

     metadata = {
       gce-container-declaration = module.gce-container-aap-service-extension.metadata_value
       google-logging-enabled    = "true"
     }

     lifecycle {
       create_before_destroy = true
     }

     # http-server: Allow access on the http server for health checks
     # https-server: Allow access on the 443 port for the AAP Service Extension
     tags = ["http-server", "https-server", "lb-health-check"]
   }

   #----------------------------------------------------------
   # Load Balancer Integration
   #----------------------------------------------------------

   # Unmanaged Instance Group including the App and API Protection Service Extension instance
   resource "google_compute_instance_group" "aap_se_instance_group" {
     name        = "${var.project_prefix}-instance-group"
     description = "Unmanaged instance group for the App and API Protection Service Extension"
     zone        = var.zone

     named_port {
       name = "http"
       port = 80
     }

     named_port {
       name = "grpc"
       port = "443"
     }

     instances = [
       google_compute_instance.default.self_link
     ]
   }

   # Health Check for the Backend Service
   resource "google_compute_health_check" "aap_se_health_check" {
     name                = "${var.project_prefix}-health-check"
     check_interval_sec  = 5
     timeout_sec         = 5
     healthy_threshold   = 2
     unhealthy_threshold = 2

     http_health_check {
       port         = 80
       request_path = "/"
     }
   }

   # Backend Service that points to the Service Extension instance group
   resource "google_compute_backend_service" "se_backend_service" {
     name                  = "${var.project_prefix}-backend-service"
     port_name             = "grpc"
     protocol              = "HTTP2"
     timeout_sec           = 10
     health_checks         = [google_compute_health_check.aap_se_health_check.self_link]
     load_balancing_scheme = "EXTERNAL_MANAGED"

     backend {
       group = google_compute_instance_group.aap_se_instance_group.self_link
     }
   }

   #----------------------------------------------------------
   # GCP Service Extension
   #----------------------------------------------------------

   # GCP Service Extension configuration for traffic interception
   resource "google_network_services_lb_traffic_extension" "default" {
     name        = "${var.project_prefix}-service-extension"
     description = "Datadog App and API Protection Service Extension"
     location    = "global"

     load_balancing_scheme = "EXTERNAL_MANAGED"
     forwarding_rules      = [var.load_balancer_forwarding_rule]

     extension_chains {
       name = "${var.project_prefix}-service-extension-chain"

       match_condition {
         cel_expression = "true" # Match all traffic
       }

       extensions {
         name      = "${var.project_prefix}-service-extension-chain-ext"
         service   = google_compute_backend_service.se_backend_service.self_link

         # Required: Please set your application hostname.
         authority = "datadoghq.com"

         # By default, if the service extension fails or times out, the proxy will return a 500 error.
         # To prevent this, enable the fail_open setting.
         # When enabled, the request processing is stopped when an error occurs but the request is not dropped, ensuring the availability of the application.
         fail_open = true

         # Mandatory, do not touch: Only set the Request and Response Headers events.
         # If bodies events are selected, the service extension will transfer and analyze the bodies for every request without applying relevant selection rules.
         # Please use the DD_APPSEC_BODY_PARSING_SIZE_LIMIT environment variable on the callout container to enable body processing.
         supported_events = ["REQUEST_HEADERS", "RESPONSE_HEADERS"]

         # Adjust your timeout settings depending of your processing needs (e.g. with body processing)
         # Note: This is the same option as the "message_timeout" for an Envoy ext_proc configuration.
         timeout   = "0.5s"
       }
     }
   }
   ```

3. Ajoutez le contenu suivant au fichier `variables.tf`. Ce fichier définit toutes les variables d'entrée requises pour votre configuration Terraform :

   ```hcl
   # variables.tf

   variable "region" {
     description = "The GCP region where resources will be created (e.g., us-central1)"
     type        = string
     validation {
       condition     = length(var.region) > 0
       error_message = "Region cannot be empty."
     }
   }

   variable "zone" {
     description = "The GCP zone where zonal resources will be created (e.g., us-central1-a)"
     type        = string
     validation {
       condition     = length(var.zone) > 0
       error_message = "Zone cannot be empty."
     }
   }

   # Project configuration
   variable "project_prefix" {
     description = "Prefix for the project. All resource names will be prefixed with this value"
     type        = string
     validation {
       condition     = length(var.project_prefix) > 0
       error_message = "Project prefix cannot be empty."
     }
   }

   # Network configuration
   variable "application_vpc_network" {

     description = "Name of the VPC network for the application"
     type        = string
     validation {
       condition     = length(var.application_vpc_network) > 0
       error_message = "VPC network name cannot be empty."
     }
   }

   variable "application_vpc_subnetwork" {

     description = "Name of the VPC subnetwork for the application"
     type        = string
     validation {
       condition     = length(var.application_vpc_subnetwork) > 0
       error_message = "VPC subnetwork name cannot be empty."
     }
   }

   # Authentication and API keys
   variable "datadog_agent_api_key" {
     description = "Datadog API key"
     type        = string
     sensitive   = true
     validation {
       condition     = length(var.datadog_agent_api_key) > 0
       error_message = "Datadog API key cannot be empty."
     }
   }

   # Load balancer configuration
   variable "load_balancer_forwarding_rule" {
     description = "Self link to the forwarding rule for the load balancer"
   }
   ```

4. Incluez le module dans votre projet Terraform principal. Cet exemple montre comment référencer le module que vous avez créé ci-dessus :

   ```hcl
   # main.tf

   module "service_extension" {
     source                        = "./gcp-aap-service-extension"
     zone                          = "us-central1-a"
     region                        = "us-central1"
     project_prefix                = "datadog-aap"
     application_vpc_subnetwork    = "your-subnet-name"
     datadog_agent_api_key         = "your-datadog-api-key"
     load_balancer_forwarding_rule = "projects/your-project/regions/us-central1/forwardingRules/your-lb-rule" # or with a self link on your resource
   }
   ```

5. Déployez l'infrastructure en exécutant ces commandes dans le répertoire où se trouvent vos fichiers Terraform :

   ```bash
   terraform init
   terraform plan
   terraform apply
   ```

### Validation post-déploiement {#post-deployment-validation}

L'extension de service inspecte automatiquement tout le trafic passant par votre équilibreur de charge à la recherche de menaces de sécurité.

{{% appsec-getstarted-2-plusrisk %}}

{{< img src="/security/application_security/appsec-getstarted-threat-and-vuln_2.mp4" alt="Vidéo montrant le Signals Explorer et ses détails, ainsi que le Vulnerabilities Explorer et ses détails." video="true" >}}

[1]: https://www.terraform.io/
{{% /tab %}}
{{< /tabs >}}

## Configuration {#configuration}

L'image Docker de l'extension de service Datadog App and API Protection prend en charge les paramètres de configuration suivants :

| Variable d'environnement                    | Valeur par défaut       | Description                                                                                                                              |
|-----------------------------------------|---------------------|------------------------------------------------------------------------------------------------------------------------------------------|
| `DD_SERVICE_EXTENSION_HOST`             | `0.0.0.0`           | Adresse d'écoute du serveur gRPC.                                                                                                           |
| `DD_SERVICE_EXTENSION_PORT`             | `443`               | Port du serveur gRPC.                                                                                                                        |
| `DD_SERVICE_EXTENSION_HEALTHCHECK_PORT` | `80`                | Port du serveur HTTP pour les contrôles de bon fonctionnement.                                                                                                      |
| `DD_APPSEC_BODY_PARSING_SIZE_LIMIT`     | `0`                 | Taille maximale des corps à traiter en octets. S'il est défini sur `0`, les corps ne sont pas traités. (Valeur recommandée : `10000000` (10MB)) |
| `DD_SERVICE`                            | `serviceextensions` | Nom du service affiché dans l'interface utilisateur Datadog.                                                                                                    |

Configurez le conteneur pour envoyer des traces à votre Datadog Agent en utilisant les variables d'environnement suivantes :

| Variable d'environnement                   | Valeur par défaut | Description                                                                      |
|----------------------------------------|---------------|----------------------------------------------------------------------------------|
| `DD_AGENT_HOST`                        | `localhost`   | Nom de host ou adresse IP de votre Datadog Agent.                                            |
| `DD_TRACE_AGENT_PORT`                  | `8126`        | Port du Datadog Agent pour la collecte des traces.                                  |

L'intégration App and API Protection GCP Service Extensions repose sur le [Datadog Go Tracer][6] et hérite de toutes les variables d'environnement du traceur. Consultez [Configuration du SDK Go][7] et [Configuration de la bibliothèque de protection des applications et des API][8].

<div class="alert alert-danger">
  <strong>Remarque :</strong> Comme l'intégration App and API Protection GCP Service Extensions repose sur le Datadog Go Tracer, elle suit généralement le même processus de publication que le traceur, et ses images Docker portent une étiquette correspondant à la version du traceur (par exemple, <code>v2.2.2</code>). Dans certains cas, des versions préliminaires peuvent être publiées entre les versions officielles du Datadog Go Tracer, et ces images sont marquées avec un suffixe tel que <code>-docker.1</code>.
</div>

## Limitations {#limitations}

L'intégration GCP Service Extensions présente les limitations suivantes :

* L'inspection des corps de requête et de réponse est prise en charge lors de l'utilisation de la version `v2.2.2` ou ultérieure de l'image de callout de l'extension de service.
* Actuellement, GCP Service Extensions ne prend pas en charge le mode asynchrone (observabilité).

Pour plus de détails sur les compatibilités de l'intégration GCP Service Extensions, consultez la [page de compatibilité de l'intégration GCP Service Extensions][9].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/account/settings#agent
[2]: /fr/agent/remote_config/?tab=configurationyamlfile#enabling-remote-configuration
[3]: https://cloud.google.com/service-extensions/docs/lb-extensions-overview#supported-lbs
[4]: https://cloud.google.com/service-extensions/docs/configure-callout-backend-service
[5]: https://cloud.google.com/service-extensions/docs/configure-traffic-extensions
[6]: https://github.com/DataDog/dd-trace-go
[7]: /fr/tracing/trace_collection/library_config/go/
[8]: /fr/security/application_security/policies/library_configuration/
[9]: /fr/security/application_security/setup/compatibility/gcp-service-extensions
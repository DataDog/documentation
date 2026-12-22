---
aliases:
- /es/security/application_security/threats/setup/threat_detection/gcp-service-extensions
- /es/security/application_security/threats_detection/gcp-service-extensions
- /es/security/application_security/setup/gcp-service-extensions
- /es/security/application_security/setup/gcp/alb
- /es/security/application_security/setup/standalone/gcp-service-extensions
- /es/security/application_security/threats/setup/standalone/gcp-service-extensions
- /es/security/application_security/setup/threat_detection/gcp-service-extensions
code_lang: gcp-service-extensions
code_lang_weight: 50
further_reading:
- link: https://github.com/DataDog/dd-trace-go/tree/main/contrib/envoyproxy/go-control-plane/cmd/serviceextensions
  tag: Código fuente
  text: Código fuente de la extensión de servicio de App and API Protection
- link: https://cloud.google.com/service-extensions/docs/overview
  tag: Documentación
  text: Descripción general de las extensiones de servicio de Google Cloud
- link: /security/default_rules/?category=cat-application-security
  tag: Documentación
  text: Reglas de protección de aplicaciones y API listas para usar
- link: /security/application_security/troubleshooting
  tag: Documentación
  text: Solución de problemas de protección de aplicaciones y API
title: Habilitación de App and API Protection para las extensiones de servicio de
  GCP
---
Puede habilitar App and API Protection con las extensiones de servicio de GCP dentro de GCP Cloud Load Balancing. La integración de las extensiones de servicio de App and API Protection de Datadog proporciona capacidades de detección y bloqueo de amenazas directamente en su entorno de GCP.

## Requisitos previos {#prerequisites}

- El [Datadog Agent][1] está instalado y configurado para el sistema operativo o contenedor, la nube o el entorno virtual de su aplicación.
- [Remote Configuration][2] está configurado para permitir el bloqueo de atacantes a través de la interfaz de usuario de Datadog.
- En su proyecto de GCP, usted tiene el rol de proyecto `owner` o `editor`, o los roles de IAM de Compute Engine relevantes: `compute.instanceAdmin.v1` (para crear instancias) y `compute.networkAdmin` (para configurar el balanceo de carga).
- Un proyecto de GCP con un Cloud Load Balancer está configurado para sus servicios. El Cloud Load Balancer debe ser uno de los [Application Load Balancers que admiten Traffic Callouts][3].
- Las API de Compute Engine y Network Services están habilitadas:
  
  ```bash
  gcloud services enable compute.googleapis.com networkservices.googleapis.com
  ```

## Habilitación de la detección de amenazas {#enabling-threat-detection}

Para configurar la extensión de servicio de App and API Protection en GCP, utilice Google Cloud Console con VM Compute Engine o scripts de Terraform, y complete los siguientes pasos.

**Nota:** Google Cloud proporciona guías para crear [un servicio de backend de callout][4] y [configurar una extensión de servicio como una extensión de tráfico][5]. Los siguientes pasos utilizan la misma configuración general, pero incluyen configuraciones personalizadas específicas para la integración de App and API Protection de Datadog.

{{< tabs >}}
{{% tab "VM Compute Engine" %}}

1. Cree una instancia de VM Compute Engine utilizando la imagen de contenedor [Datadog App and API Protection Service Extensions Callout][1].

    Consulte [Configuración](#configuration) para ver las variables de entorno disponibles al configurar su instancia de VM.

    <div class="alert alert-info">
      <strong>Nota:</strong> Asegúrese de actualizar sus reglas de firewall para permitir que el balanceador de carga y el Datadog Agent se comuniquen con la instancia de VM de Callout.
    </div>

2. Agregue la VM a un grupo de instancias no administrado.
  
    Especifique `http:80` y `grpc:443` (o sus valores configurados) para las asignaciones de puertos del grupo de instancias.

3. Cree un servicio de backend con la siguiente configuración:
    - Protocolo: `HTTP2`
    - Nombre del puerto: `grpc`
    - Región: seleccione su región
    - Número de puerto de verificación de estado: `80` (o su valor configurado)

4. Agregue el grupo de instancias con la VM de extensión de servicio como backend a este servicio de backend.

5. Configure el callout de Traffic Service Extension:
    1. En la consola de Google Cloud, vaya a **Service Extensions** y cree una nueva Service Extension.
    2. Seleccione su tipo de balanceador de carga.
    3. Seleccione `Traffic extensions` como el tipo.
    4. Seleccione sus reglas de reenvío.
  <br><br>

6. Cree una cadena de extensiones

    1. Para enviar todo el tráfico a la extensión, inserte `true` en **Match condition**.
    2. Para **Programability type**, seleccione `Callouts`.
    3. Seleccione el servicio de backend que creó en el paso anterior.
    4. En **Eventos**, seleccione **solo** `Request Headers` y `Response Headers`. Estos son obligatorios. No seleccione los eventos del cuerpo. Estos se admiten de forma nativa al configurar el callout de Service Extension con el límite de tamaño de procesamiento del cuerpo.
    5. Opcionalmente, habilite `fail_open` para permitir que el tráfico siga pasando si la extensión de servicio falla o se agota el tiempo de espera.

    <br>
    <div class="alert alert-danger">
      <strong>Nota:</strong> De forma predeterminada, si la extensión de servicio falla o se agota el tiempo de espera, el proxy devolverá un error 5xx. Para evitar esto, habilite la <code>fail_open</code> configuración. Cuando está habilitada, el procesamiento de la solicitud o respuesta continúa sin errores incluso si la extensión falla, lo que garantiza que su aplicación permanezca disponible.
    </div>

    <div class="alert alert-info">
      <p>
        <strong>Nota:</strong> Cuando el procesamiento del cuerpo está habilitado, la extensión de servicio decide según su configuración si recibir el cuerpo de la solicitud, el cuerpo de la respuesta o ambos, junto con los encabezados que siempre se incluyen. Esta decisión se toma por separado para las solicitudes y las respuestas. Recibir el contenido del cuerpo puede aumentar el tiempo de procesamiento, especialmente para cargas útiles grandes. Si habilita el procesamiento del cuerpo, asegúrese de <strong>ajustar su configuración de tiempo de espera</strong> para permitir el tiempo de procesamiento adicional requerido para la inspección y transferencia del cuerpo.
      </p>
    </div>
</br>

{{% appsec-getstarted-2-plusrisk %}}

{{< img src="/security/application_security/appsec-getstarted-threat-and-vuln_2.mp4" alt="Video que muestra el explorador Signals y detalles, y el explorador Vulnerabilities y detalles." video="true" >}}

[1]: https://github.com/DataDog/dd-trace-go/pkgs/container/dd-trace-go%2Fservice-extensions-callout
{{% /tab %}}

{{% tab "Terraform" %}}

Puede usar Terraform para automatizar la implementación de la extensión de servicio de GCP de App and API Protection. Esto simplifica el proceso de configuración de la extensión de servicio para que funcione con su balanceador de carga existente.

### Requisitos previos para la implementación de Terraform {#prerequisites-for-terraform-deployment}

- [Terraform][1] instalado en su máquina local (versión 1.0.0 o posterior)
- Credenciales de GCP con los permisos adecuados
- Una clave de API de Datadog (utilizada para configurar el Datadog Agent)
- Un Cloud Load Balancer de GCP existente para su aplicación

### Descripción general de Infrastructure {#infrastructure-overview}

La implementación de Terraform creará los siguientes componentes:
- Una VM del Datadog Agent para recopilar trazas con eventos de seguridad
- Una VM que ejecuta Datadog Service Extension Callout en un contenedor
- Una regla de firewall que permite la comunicación entre la extensión y el Agent
- Un grupo de instancias no administrado que contiene la VM de Service Extension
- Un servicio de backend configurado para HTTP/2 con comprobaciones de estado
- Una extensión de servicio conectada a su balanceador de carga existente

### Pasos de implementación {#deployment-steps}

La implementación de la extensión de servicio de App and API Protection requiere varios componentes que funcionan en conjunto. Crearemos un módulo de Terraform que encapsule todos estos componentes, haciendo que el proceso de implementación sea repetible y más fácil de mantener.

1. Cree un nuevo directorio y los archivos de Terraform necesarios:

    ```bash
    mkdir gcp-aap-service-extension && cd gcp-aap-service-extension
    touch main.tf variables.tf
    ```

2. Agregue el siguiente código a su archivo `main.tf`. Este archivo define todos los componentes de infraestructura necesarios para la extensión de servicio de App and API Protection, incluidas las reglas de red, las instancias de VM y la configuración del balanceador de carga:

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

3. Agregue el siguiente contenido al archivo `variables.tf`. Este archivo define todas las variables de entrada requeridas para su configuración de Terraform:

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

4. Incluya el módulo en su proyecto principal de Terraform. Este ejemplo muestra cómo hacer referencia al módulo que creó anteriormente:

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

5. Despliegue la infraestructura ejecutando estos comandos en el directorio donde se encuentran sus archivos de Terraform:

   ```bash
   terraform init
   terraform plan
   terraform apply
   ```

### Validación posterior al despliegue {#post-deployment-validation}

La extensión de servicio inspecciona automáticamente todo el tráfico que pasa a través de su balanceador de carga en busca de amenazas de seguridad.

{{% appsec-getstarted-2-plusrisk %}}

{{< img src="/security/application_security/appsec-getstarted-threat-and-vuln_2.mp4" alt="Video que muestra el explorador Signals y detalles, y el explorador Vulnerabilities y detalles." video="true" >}}

[1]: https://www.terraform.io/
{{% /tab %}}
{{< /tabs >}}

## Configuración {#configuration}

La imagen de Docker de la extensión de servicio Datadog App and API Protection admite los siguientes ajustes de configuración:

| Variable de entorno                    | Valor predeterminado       | Descripción                                                                                                                              |
|-----------------------------------------|---------------------|------------------------------------------------------------------------------------------------------------------------------------------|
| `DD_SERVICE_EXTENSION_HOST`             | `0.0.0.0`           | Dirección de escucha del servidor gRPC.                                                                                                           |
| `DD_SERVICE_EXTENSION_PORT`             | `443`               | Puerto del servidor gRPC.                                                                                                                        |
| `DD_SERVICE_EXTENSION_HEALTHCHECK_PORT` | `80`                | Puerto del servidor HTTP para comprobaciones de estado.                                                                                                      |
| `DD_APPSEC_BODY_PARSING_SIZE_LIMIT`     | `0`                 | Tamaño máximo de los cuerpos que se procesarán en bytes. Si se establece en `0`, los cuerpos no se procesan. (Valor recomendado: `10000000` (10MB)) |
| `DD_SERVICE`                            | `serviceextensions` | Nombre del servicio que se muestra en la interfaz de usuario de Datadog.                                                                                                    |

Configure el contenedor para enviar trazas a su Datadog Agent utilizando las siguientes variables de entorno:

| Variable de entorno                   | Valor predeterminado | Descripción                                                                      |
|----------------------------------------|---------------|----------------------------------------------------------------------------------|
| `DD_AGENT_HOST`                        | `localhost`   | Nombre de host o IP de su Datadog Agent.                                            |
| `DD_TRACE_AGENT_PORT`                  | `8126`        | Puerto del Datadog Agent para la recopilación de trazas.                                  |

La integración de App and API Protection GCP Service Extensions está construida sobre el [Datadog Go Tracer][6] y hereda todas las variables de entorno del tracer. Consulte [Configuración del SDK de Go][7] y [Configuración de la biblioteca de protección de aplicaciones y API][8].

<div class="alert alert-danger">
  <strong>Nota:</strong> Como la integración de App and API Protection GCP Service Extensions está construida sobre el Datadog Go Tracer, generalmente sigue el mismo proceso de lanzamiento que el tracer, y sus imágenes de Docker están etiquetadas con la versión del tracer correspondiente (por ejemplo, <code>v2.2.2</code>). En algunos casos, es posible que se publiquen versiones de lanzamiento anticipado entre los lanzamientos oficiales del trazador, y estas imágenes están etiquetadas con un sufijo como <code>-docker.1</code>.
</div>

## Limitaciones {#limitations}

La integración de GCP Service Extensions tiene las siguientes limitaciones:

* Se admite la inspección de los cuerpos de las solicitudes y respuestas cuando se usa la versión `v2.2.2` o posterior de la imagen de callout de la extensión de servicio.
* Actualmente, GCP Service Extensions no admite un modo asíncrono (de observabilidad).

Para obtener detalles adicionales sobre las compatibilidades de la integración de GCP Service Extensions, consulte la [página de compatibilidad de la integración de GCP Service Extensions][9].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/account/settings#agent
[2]: /es/agent/remote_config/?tab=configurationyamlfile#enabling-remote-configuration
[3]: https://cloud.google.com/service-extensions/docs/lb-extensions-overview#supported-lbs
[4]: https://cloud.google.com/service-extensions/docs/configure-callout-backend-service
[5]: https://cloud.google.com/service-extensions/docs/configure-traffic-extensions
[6]: https://github.com/DataDog/dd-trace-go
[7]: /es/tracing/trace_collection/library_config/go/
[8]: /es/security/application_security/policies/library_configuration/
[9]: /es/security/application_security/setup/compatibility/gcp-service-extensions
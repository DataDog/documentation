---
aliases:
- /ko/security/application_security/threats/setup/threat_detection/gcp-service-extensions
- /ko/security/application_security/threats_detection/gcp-service-extensions
- /ko/security/application_security/setup/gcp-service-extensions
- /ko/security/application_security/setup/gcp/alb
- /ko/security/application_security/setup/standalone/gcp-service-extensions
- /ko/security/application_security/threats/setup/standalone/gcp-service-extensions
- /ko/security/application_security/setup/threat_detection/gcp-service-extensions
code_lang: gcp-service-extensions
code_lang_weight: 50
further_reading:
- link: https://github.com/DataDog/dd-trace-go/tree/main/contrib/envoyproxy/go-control-plane/cmd/serviceextensions
  tag: Source Code
  text: App and API Protection 서비스 확장의 소스 코드
- link: https://cloud.google.com/service-extensions/docs/overview
  tag: 설명서
  text: Google Cloud 서비스 확장 개요
- link: /security/default_rules/?category=cat-application-security
  tag: 설명서
  text: OOTB App and API Protection 규칙
- link: /security/application_security/troubleshooting
  tag: 설명서
  text: App and API Protection 문제 해결
title: GCP 서비스 확장을 위한 App and API Protection 활성화
---
GCP Cloud Load Balancing 내에서 GCP 서비스 확장을 통해 App and API Protection을 활성화할 수 있습니다. Datadog App and API Protection 서비스 확장 통합은 GCP 환경에서 직접 위협 탐지 및 차단 기능을 제공합니다.

## Prerequisites {#prerequisites}

- [Datadog Agent][1]는 애플리케이션의 운영 체제나 컨테이너, 클라우드 또는 가상 환경에 맞게 설치 및 구성됩니다.
- [Remote Configuration][2]이 구성되어 Datadog UI를 통해 공격자를 차단할 수 있습니다.
- GCP 프로젝트에 프로젝트 `owner` 또는 `editor` 역할, 또는 관련 Compute Engine IAM 역할인 `compute.instanceAdmin.v1`(인스턴스 생성용) 및 `compute.networkAdmin`(로드 밸런싱 설정용)이 있어야 합니다.
- Cloud Load Balancer가 포함된 GCP 프로젝트가 서비스에 대해 구성되었습니다. Cloud Load Balancer는 [Traffic Callout을 지원하는 Application Load Balancer][3] 중 하나여야 합니다.
- Compute Engine API 및 Network Services API가 활성화됨:
  
  ```bash
  gcloud services enable compute.googleapis.com networkservices.googleapis.com
  ```

## 위협 탐지 활성화 {#enabling-threat-detection}

GCP에서 App and API Protection 서비스 확장을 설정하려면 VM Compute Engine과 함께 Google Cloud Console 또는 Terraform 스크립트를 사용하여 다음 단계를 완료합니다.

**참고:** Google Cloud는 [콜아웃 백엔드 서비스 생성][4] 및 [서비스 확장을 트래픽 확장으로 구성][5]하기 위한 가이드를 제공합니다. 다음 단계는 동일한 일반 설정을 사용하지만 Datadog의 App and API Protection 통합에 특화된 사용자 지정 구성을 포함합니다.

{{< tabs >}}
{{% tab "VM Compute Engine" %}}

1. [Datadog App and API Protection Service Extensions Callout][1] 컨테이너 이미지를 사용하여 VM Compute Engine 인스턴스를 생성합니다.

    VM 인스턴스를 설정할 때 사용 가능한 환경 변수는 [구성](#configuration)을 참조하십시오.

    <div class="alert alert-info">
      <strong>참고:</strong> 로드 밸런서와 Datadog Agent가 Callout VM 인스턴스와 통신할 수 있도록 방화벽 규칙을 업데이트해야 합니다.
    </div>

2. VM을 비관리형 인스턴스 그룹에 추가합니다.
  
    인스턴스 그룹의 포트 매핑에 `http:80` 및 `grpc:443` (또는 구성된 값)을 지정합니다.

3. 다음 설정으로 백엔드 서비스를 생성합니다:
    - 프로토콜: `HTTP2`
    - 포트 이름: `grpc`
    - 리전: 리전을 선택합니다
    - 상태 확인 포트 번호: `80` (또는 구성한 값)

4. 서비스 확장 프로그램 VM이 포함된 인스턴스 그룹을 이 백엔드 서비스의 백엔드로 추가합니다.

5. 트래픽 서비스 확장 프로그램 콜아웃을 구성합니다:
    1. Google Cloud 콘솔에서 **Service Extensions**로 이동하여 새 Service Extension을 생성합니다.
    2. 로드 밸런서 유형을 선택합니다.
    3. 유형으로 `Traffic extensions` 항목을 선택합니다.
    4. 전달 규칙을 선택합니다.
  <br><br>

6. 확장 프로그램 체인 생성

    1. 모든 트래픽을 확장으로 보내려면 **Match condition**에 `true` 값을 입력합니다.
    2. **Programability type**에서 `Callouts` 항목을 선택합니다.
    3. 이전 단계에서 생성한 백엔드 서비스를 선택합니다.
    4. **Events**에서 **only** `Request Headers` 및 `Response Headers` 항목을 선택합니다. 이 항목들은 필수입니다. 본문 이벤트는 선택하지 않습니다. 이 항목들은 본문 처리 크기 제한을 사용하여 서비스 확장 프로그램 콜아웃을 구성함으로써 기본적으로 지원됩니다.
    5. 선택적으로 `fail_open` 옵션을 활성화하여 서비스 확장이 실패하거나 시간이 초과되더라도 트래픽이 계속 통과하도록 허용할 수 있습니다.

    <br>
    <div class="alert alert-danger">
      <strong>참고:</strong> 기본적으로 서비스 확장 프로그램이 실패하거나 시간이 초과되면 프록시는 5xx 오류를 반환합니다. 이를 방지하려면 해당 <code>fail_open</code> 설정을 사용 설정하세요. 활성화되면 확장 프로그램이 실패하더라도 요청 또는 응답 처리가 오류 없이 계속되어 애플리케이션을 계속 사용할 수 있습니다.
    </div>

    <div class="alert alert-info">
      <p>
        <strong>참고:</strong> 본문 처리가 활성화되면 서비스 확장 프로그램은 구성에 따라 항상 포함되는 헤더와 함께 요청 본문, 응답 본문 또는 둘 다를 수신할지 여부를 결정합니다. 이 결정은 요청과 응답에 대해 별도로 이루어집니다. 본문 콘텐츠를 수신하면 특히 대용량 페이로드의 경우 처리 시간이 늘어날 수 있습니다. 본문 처리를 활성화하는 경우 본문 검사 및 전송에 필요한 추가 처리 시간을 고려하여 <strong>시간 제한 설정을 조정</strong>해야 합니다.
      </p>
    </div>
</br>

{{% appsec-getstarted-2-plusrisk %}}

{{< img src="/security/application_security/appsec-getstarted-threat-and-vuln_2.mp4" alt="Signals 탐색기 및 세부 정보, Vulnerabilities 탐색기 및 세부 정보를 보여주는 동영상입니다." video="true" >}}

[1]: https://github.com/DataDog/dd-trace-go/pkgs/container/dd-trace-go%2Fservice-extensions-callout
{{% /tab %}}

{{% tab "Terraform" %}}

Terraform을 사용하여 App and API Protection GCP 서비스 확장의 배포를 자동화할 수 있습니다. 이를 통해 기존 로드 밸런서와 함께 작동하도록 서비스 확장 프로그램을 설정하는 프로세스가 간소화됩니다.

### Terraform 배포를 위한 사전 요구 사항 {#prerequisites-for-terraform-deployment}

- 로컬 머신에 설치된 [Terraform][1](버전 1.0.0 이상)
- 적절한 권한이 있는 GCP 자격 증명
- Datadog API 키(Datadog Agent 구성에 사용)
- 애플리케이션을 위한 기존 GCP 클라우드 로드 밸런서

### 인프라 개요 {#infrastructure-overview}

Terraform 배포는 다음 구성 요소를 생성합니다.
- 보안 이벤트와 함께 추적을 수집하기 위한 Datadog Agent VM
- 컨테이너에서 Datadog Service Extension Callout을 실행하는 VM
- 확장 프로그램과 Agent 간의 통신을 허용하는 방화벽 규칙
- Service Extension VM을 포함하는 관리되지 않는 인스턴스 그룹
- HTTP/2 및 상태 확인으로 구성된 백엔드 서비스
- 기존 로드 밸런서에 연결된 서비스 확장

### 배포 단계 {#deployment-steps}

App and API Protection 서비스 확장 배포에는 함께 작동하는 여러 구성 요소가 필요합니다. 이 모든 구성 요소를 캡슐화하는 Terraform 모듈을 생성하여 배포 프로세스를 반복 가능하고 유지 관리하기 쉽게 만들 것입니다.

1. 새 디렉터리와 필요한 Terraform 파일을 생성합니다.

    ```bash
    mkdir gcp-aap-service-extension && cd gcp-aap-service-extension
    touch main.tf variables.tf
    ```

2. 다음 코드를 `main.tf` 파일에 추가합니다. 이 파일은 네트워크 규칙, VM 인스턴스, 로드 밸런서 구성을 포함하여 App and API Protection 서비스 확장에 필요한 모든 인프라 구성 요소를 정의합니다.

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

3. 다음 내용을 `variables.tf` 파일에 추가합니다. 이 파일은 Terraform 구성에 필요한 모든 입력 변수를 정의합니다.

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

4. 기본 Terraform 프로젝트에 모듈을 포함합니다. 이 예제는 위에서 만든 모듈을 참조하는 방법을 보여줍니다.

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

5. Terraform 파일이 있는 디렉터리에서 다음 명령을 실행하여 인프라를 배포합니다.

   ```bash
   terraform init
   terraform plan
   terraform apply
   ```

### 배포 후 유효성 검사 {#post-deployment-validation}

서비스 확장은 로드 밸런서를 통과하는 모든 트래픽의 보안 위협을 자동으로 검사합니다.

{{% appsec-getstarted-2-plusrisk %}}

{{< img src="/security/application_security/appsec-getstarted-threat-and-vuln_2.mp4" alt="Signals 탐색기 및 세부 정보, Vulnerabilities 탐색기 및 세부 정보를 보여주는 동영상입니다." video="true" >}}

[1]: https://www.terraform.io/
{{% /tab %}}
{{< /tabs >}}

## 구성 {#configuration}

Datadog App and API Protection 서비스 확장 Docker 이미지는 다음 구성 설정을 지원합니다.

| 환경 변수                    | 기본값       | 설명                                                                                                                              |
|-----------------------------------------|---------------------|------------------------------------------------------------------------------------------------------------------------------------------|
| `DD_SERVICE_EXTENSION_HOST`             | `0.0.0.0`           | gRPC 서버 수신 주소입니다.                                                                                                           |
| `DD_SERVICE_EXTENSION_PORT`             | `443`               | gRPC 서버 포트입니다.                                                                                                                        |
| `DD_SERVICE_EXTENSION_HEALTHCHECK_PORT` | `80`                | 서비스 상태 점검을 위한 HTTP 서버 포트입니다.                                                                                                      |
| `DD_APPSEC_BODY_PARSING_SIZE_LIMIT`     | `0`                 | 처리할 본문의 최대 크기(바이트)입니다. `0`으로 설정하면 본문이 처리되지 않습니다. (권장값: `10000000` (10MB)) |
| `DD_SERVICE`                            | `serviceextensions` | Datadog UI에 표시되는 서비스 이름                                                                                                    |

다음 환경 변수를 사용하여 컨테이너가 Datadog Agent로 트레이스를 전송하도록 설정합니다.

| 환경 변수                   | 기본값 | 설명                                                                      |
|----------------------------------------|---------------|----------------------------------------------------------------------------------|
| `DD_AGENT_HOST`                        | `localhost`   | Datadog Agent의 호스트 이름 또는 IP입니다.                                            |
| `DD_TRACE_AGENT_PORT`                  | `8126`        | 트레이스 수집용 Datadog Agent 포트입니다.                                  |

App and API Protection GCP Service Extensions 통합은 [Datadog Go Tracer][6]를 기반으로 구축되었으며 트레이서의 모든 환경 변수를 상속합니다. [Go SDK 구성][7] 및 [App and API Protection 라이브러리 구성][8]을 참조하세요.

<div class="alert alert-danger">
  <strong>참고:</strong> App and API Protection GCP Service Extensions 통합은 Datadog Go Tracer를 기반으로 구축되었으므로 일반적으로 트레이서와 동일한 릴리스 프로세스를 따르며, Docker 이미지에는 해당 트레이서 버전 태그가 지정됩니다(예를 들어, <code>v2.2.2</code>). 경우에 따라 공식 트레이서 릴리스 사이에 초기 릴리스 버전이 게시될 수 있으며, 해당 이미지에는 <code>-docker.1</code>.
</div>

## 제한 사항 {#limitations}

GCP Service Extensions 통합에는 다음과 같은 제한 사항이 있습니다.

* 서비스 확장 콜아웃 이미지 버전 `v2.2.2` 이상을 사용하는 경우 요청 및 응답 본문 검사가 지원됩니다.
* 현재 GCP Service Extensions는 비동기(관측 가능성) 모드를 지원하지 않습니다.

GCP Service Extensions 통합 호환성에 대한 자세한 내용은 [GCP Service Extensions 통합 호환성 페이지][9]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/account/settings#agent
[2]: /ko/agent/remote_config/?tab=configurationyamlfile#enabling-remote-configuration
[3]: https://cloud.google.com/service-extensions/docs/lb-extensions-overview#supported-lbs
[4]: https://cloud.google.com/service-extensions/docs/configure-callout-backend-service
[5]: https://cloud.google.com/service-extensions/docs/configure-traffic-extensions
[6]: https://github.com/DataDog/dd-trace-go
[7]: /ko/tracing/trace_collection/library_config/go/
[8]: /ko/security/application_security/policies/library_configuration/
[9]: /ko/security/application_security/setup/compatibility/gcp-service-extensions
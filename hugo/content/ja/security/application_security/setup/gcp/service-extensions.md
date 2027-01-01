---
aliases:
- /ja/security/application_security/threats/setup/threat_detection/gcp-service-extensions
- /ja/security/application_security/threats_detection/gcp-service-extensions
- /ja/security/application_security/setup/gcp-service-extensions
- /ja/security/application_security/setup/gcp/alb
- /ja/security/application_security/setup/standalone/gcp-service-extensions
- /ja/security/application_security/threats/setup/standalone/gcp-service-extensions
- /ja/security/application_security/setup/threat_detection/gcp-service-extensions
code_lang: gcp-service-extensions
code_lang_weight: 50
further_reading:
- link: https://github.com/DataDog/dd-trace-go/tree/main/contrib/envoyproxy/go-control-plane/cmd/serviceextensions
  tag: ソースコード
  text: App and API Protection Service Extension のソースコード
- link: https://cloud.google.com/service-extensions/docs/overview
  tag: ドキュメント
  text: Google Cloud Service Extensions の概要
- link: /security/default_rules/?category=cat-application-security
  tag: ドキュメント
  text: OOTB App and API Protection ルール
- link: /security/application_security/troubleshooting
  tag: ドキュメント
  text: App and API Protection のトラブルシューティング
title: GCP Service Extensions での App and API Protection の有効化
---
GCP Cloud Load Balancing 内で、GCP Service Extensions を使用して App and API Protection を有効にできます。Datadog App and API Protection Service Extensions 統合により、GCP 環境で直接、脅威を検知してブロックできます。

## 前提条件 {#prerequisites}

- [Datadog Agent][1] が、アプリケーションのオペレーティングシステム、コンテナ、クラウド、または仮想環境にインストールされ、設定されていること。
- [Remote Configuration][2] が設定されており、Datadog UI を通じて攻撃者をブロックできること。
- GCP プロジェクトで、プロジェクトの `owner` または `editor` ロール、あるいは関連する Compute Engine IAM ロールである `compute.instanceAdmin.v1` (インスタンス作成用) および `compute.networkAdmin` (ロードバランシング設定用) が付与されていること。
- Cloud Load Balancer を備えた GCP プロジェクトが、サービス用に構成されていること。Cloud Load Balancer は、[トラフィックコールアウトをサポートするアプリケーションロードバランサ][3] のいずれかである必要があります。
- Compute Engine API と Network Services API が有効になっていること: 
  
  ```bash
  gcloud services enable compute.googleapis.com networkservices.googleapis.com
  ```

## 脅威検知の有効化 {#enabling-threat-detection}

GCP で App and API Protection Service Extension を設定するには、VM Compute Engine を使用する Google Cloud Console または Terraform スクリプトを使い、以下の手順を実行します。

**注:**  Google Cloud は、[コールアウトバックエンドサービスの作成][4]と[サービス拡張のトラフィック拡張としての構成][5]に関するガイドを提供しています。以下の手順では、基本的な設定は同じですが、Datadog の App and API Protection 統合に固有のカスタム設定も含まれています。

{{< tabs >}}
{{% tab "VM Compute Engine" %}}

1. [Datadog App and API Protection Service Extensions Callout][1] コンテナイメージを使用して、VM Compute Engine インスタンスを作成します。

    VM インスタンスの設定時に使用できる環境変数については、[構成](#configuration)を参照してください。

    <div class="alert alert-info">
      <strong>注:</strong>  ロードバランサーと Datadog Agent がコールアウト VM インスタンスと通信できるように、ファイアウォールルールを必ず更新してください。
    </div>

2. VM を非管理インスタンスグループに追加します。
  
    インスタンスグループのポートマッピングには、`http:80` と `grpc:443` (または設定した値) を指定します。

3. 以下の設定でバックエンドサービスを作成します:
    - [Protocol](プロトコル): `HTTP2`
    - [Port name](ポート名): `grpc`
    - [Region](リージョン): リージョンを選択します
    - [Health check port number](ヘルスチェックのポート番号): `80` (または設定した値)

4. サービス拡張 VM を含むインスタンスグループを、このバックエンドサービスのバックエンドとして追加します。

5. トラフィックサービス拡張のコールアウトを設定します:
    1. Google Cloud コンソールで [**Service Extensions**](サービス拡張) に移動し、新しいサービス拡張を作成します。
    2. ロードバランサーのタイプを選択します。
    3. タイプとして`Traffic extensions`を選択します。
    4. 転送ルールを選択します。
  <br><br>

6. 拡張チェーンを作成します

    1. すべてのトラフィックをサービス拡張に送信するには、[**Match condition**](一致条件) に `true` を挿入します。
    2. [**Programability type**](プログラマビリティタイプ) で `Callouts` を選択します。
    3. 前のステップで作成したバックエンドサービスを選択します。
    4. [**Events**](イベント) では、`Request Headers` と `Response Headers` **のみ**を選択します。これらは必須です。ボディイベントは選択しないでください。ボディイベントは、ボディ処理のサイズ制限を指定してサービス拡張のコールアウトを設定すれば、標準でサポートされます。
    5. 必要に応じて `fail_open` を有効にすると、サービス拡張が失敗するかタイムアウトした場合でも、トラフィックを通過させることができます。

    <br>
    <div class="alert alert-danger">
      <strong>注:</strong>  デフォルトでは、サービス拡張が失敗するかタイムアウトした場合、プロキシは 5xx エラーを返します。これを防ぐには、 <code>fail_open</code> 設定を有効にします。有効にすると、拡張が失敗した場合でも、リクエストまたはレスポンスの処理がエラーなしで継続し、アプリケーションの可用性が維持されます。
    </div>

    <div class="alert alert-info">
      <p>
        <strong>注:</strong>  ボディ処理が有効な場合、サービス拡張は設定に基づき、常に含まれるヘッダーに加えて、リクエストボディ、レスポンスボディ、またはその両方を受信するかどうかを決定します。この決定は、リクエストとレスポンスに対して個別に行われます。ボディコンテンツを受信すると、特に大きなペイロードの場合、処理時間が増加する可能性があります。ボディ処理を有効にする場合は、ボディの検査と転送に必要な追加の処理時間を考慮して、<strong>タイムアウト設定を調整</strong>します。
      </p>
    </div>
</br>

{{% appsec-getstarted-2-plusrisk %}}

{{< img src="/security/application_security/appsec-getstarted-threat-and-vuln_2.mp4" alt="Signalsエクスプローラーと詳細、およびVulnerabilitiesエクスプローラーと詳細を示す動画。" video="true" >}}

[1]: https://github.com/DataDog/dd-trace-go/pkgs/container/dd-trace-go%2Fservice-extensions-callout
{{% /tab %}}

{{% tab "Terraform" %}}

Terraform を使用して、App and API Protection GCP Service Extension のデプロイを自動化できます。これにより、既存のロードバランサーで動作するようにサービス拡張を設定するプロセスが簡素化されます。

### Terraform デプロイの前提条件 {#prerequisites-for-terraform-deployment}

- [Terraform][1] がローカルマシンにインストールされていること (バージョン 1.0.0 以降)
- 適切な権限を持つ GCP 認証情報
- Datadog API キー (Datadog Agent の設定に使用)
- アプリケーション用の既存の GCP Cloud Load Balancer

### インフラストラクチャの概要 {#infrastructure-overview}

Terraform デプロイによって、以下のコンポーネントが作成されます。
- セキュリティイベントを含むトレースを収集するための Datadog Agent VM
- コンテナ内で Datadog Service Extension Callout を実行する VM
- サービス拡張と Datadog Agent 間の通信を許可するファイアウォールルール
- Service Extension VM を含む非管理インスタンスグループ
- HTTP/2 に対応し、ヘルスチェックが設定されたバックエンドサービス
- 既存のロードバランサーに接続されたサービス拡張

### デプロイ手順 {#deployment-steps}

App and API Protection Service Extension のデプロイには、連携して動作するいくつかのコンポーネントが必要です。これらのコンポーネントをすべてカプセル化する Terraform モジュールを作成し、デプロイを繰り返し実行でき、保守もしやすくします。

1. 新しいディレクトリと必要な Terraform ファイルを作成します。

    ```bash
    mkdir gcp-aap-service-extension && cd gcp-aap-service-extension
    touch main.tf variables.tf
    ```

2. `main.tf` ファイルに以下のコードを追加します。このファイルは、ネットワークルール、VM インスタンス、ロードバランサーの設定など、App and API Protection Service Extension に必要なすべてのインフラストラクチャコンポーネントを定義します。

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

3. `variables.tf` ファイルに以下の内容を追加します。このファイルは、Terraform 構成に必要なすべての入力変数を定義します。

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

4. メインの Terraform プロジェクトにモジュールを含めます。この例では、上で作成したモジュールを参照する方法を示します。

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

5. Terraform ファイルがあるディレクトリで以下のコマンドを実行して、インフラストラクチャをデプロイします。

   ```bash
   terraform init
   terraform plan
   terraform apply
   ```

### デプロイ後の検証 {#post-deployment-validation}

サービス拡張は、ロードバランサーを通過するすべてのトラフィックを自動的に検査し、セキュリティ上の脅威を検出します。

{{% appsec-getstarted-2-plusrisk %}}

{{< img src="/security/application_security/appsec-getstarted-threat-and-vuln_2.mp4" alt="Signals explorer とその詳細、および Vulnerabilities explorer とその詳細を示す動画。" video="true" >}}

[1]: https://www.terraform.io/
{{% /tab %}}
{{< /tabs >}}

## 設定 {#configuration}

Datadog App and API Protection Service Extension の Docker イメージは、以下の設定をサポートしています。

| 環境変数                    | デフォルト値       | 説明                                                                                                                              |
|-----------------------------------------|---------------------|------------------------------------------------------------------------------------------------------------------------------------------|
| `DD_SERVICE_EXTENSION_HOST`             | `0.0.0.0`           | gRPC サーバーのリスニングアドレス。                                                                                                          |
| `DD_SERVICE_EXTENSION_PORT`             | `443`               | gRPC サーバーのポート。                                                                                                                       |
| `DD_SERVICE_EXTENSION_HEALTHCHECK_PORT` | `80`                | ヘルスチェック用の HTTP サーバーポート。                                                                                                     |
| `DD_APPSEC_BODY_PARSING_SIZE_LIMIT`     | `0`                 | 処理するボディの最大サイズ (バイト単位)。`0`に設定した場合、ボディは処理されません。(推奨値: `10000000` (10MB)) |
| `DD_SERVICE`                            | `serviceextensions` | Datadog UI に表示されるサービス名。                                                                                                   |

以下の環境変数を使用して、Datadog Agent にトレースを送信するようにコンテナを設定します。

| 環境変数                   | デフォルト値 | 説明                                                                      |
|----------------------------------------|---------------|----------------------------------------------------------------------------------|
| `DD_AGENT_HOST`                        | `localhost`   | Datadog Agent のホスト名または IP アドレス。                                           |
| `DD_TRACE_AGENT_PORT`                  | `8126`        | トレース収集用の Datadog Agent のポート。                                 |

App and API Protection GCP Service Extensions 統合は、[Datadog Go Tracer][6] に基づいて構築されており、トレーサーのすべての環境変数を継承します。[Go SDK の設定][7] および [App and API Protection ライブラリの設定][8] を参照します。

<div class="alert alert-danger">
  <strong>注:</strong> App and API Protection GCP Service Extensions 統合は Datadog Go Tracer に基づいて構築されているため、通常はトレーサーと同じリリースプロセスに従い、その Docker イメージには対応するトレーサーのバージョンがタグ付けされます (例: <code>v2.2.2</code>).場合によっては、トレーサーの正式リリースの合間に早期リリース版が公開され、これらのイメージには、次のような接尾辞が付いたタグが付けられます <code>-docker.1</code>.
</div>

## 制限事項 {#limitations}

GCP Service Extensions 統合には、以下の制限事項があります。

* リクエストボディとレスポンスボディの検査は、サービスエクステンションのコールアウトイメージのバージョン `v2.2.2` 以降でサポートされます。
* 現在、GCP Service Extensions は非同期 (オブザーバビリティ) モードをサポートしていません。

GCP Service Extensions 統合の互換性に関する詳細は、[GCP Service Extensions 統合の互換性ページ][9] を参照します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/account/settings#agent
[2]: /ja/agent/remote_config/?tab=configurationyamlfile#enabling-remote-configuration
[3]: https://cloud.google.com/service-extensions/docs/lb-extensions-overview#supported-lbs
[4]: https://cloud.google.com/service-extensions/docs/configure-callout-backend-service
[5]: https://cloud.google.com/service-extensions/docs/configure-traffic-extensions
[6]: https://github.com/DataDog/dd-trace-go
[7]: /ja/tracing/trace_collection/library_config/go/
[8]: /ja/security/application_security/policies/library_configuration/
[9]: /ja/security/application_security/setup/compatibility/gcp-service-extensions
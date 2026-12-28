---
further_reading:
- link: /tracing/trace_collection/library_config/go/
  tag: 설명서
  text: 추가 SDK 구성 옵션
- link: /tracing/trace_collection/dd_libraries/go/
  tag: 설명서
  text: 상세 SDK 설정 지침
- link: /tracing/trace_collection/compatibility/go/
  tag: 설명서
  text: 자동 계측을 위해 지원되는 Go 프레임워크
- link: /tracing/trace_collection/custom_instrumentation/go/
  tag: 설명서
  text: 트레이스 및 스팬 수동 구성
- link: /tracing/trace_pipeline/ingestion_mechanisms/
  tag: 설명서
  text: 수집 메커니즘
- link: https://github.com/DataDog/dd-trace-Go
  tag: 소스 코드
  text: 트레이싱 라이브러리 오픈 소스 코드 리포지토리
title: 튜토리얼 - Fargate 기반 Amazon ECS에서 Go 애플리케이션에 대한 트레이싱 활성화
---
## 개요 {#overview}

이 튜토리얼에서는 Fargate 기반 AWS Elastic Container Service(ECS) 클러스터에 설치된 샘플 Go 애플리케이션에서 트레이싱을 활성화하는 단계를 안내합니다. 이 시나리오에서는 Datadog Agent도 클러스터에 설치됩니다.

호스트에 애플리케이션과 Agent가 있는 경우, 컨테이너에 애플리케이션이 있고 호스트에 Agent가 있는 경우, 클라우드 인프라에 애플리케이션과 Agent가 있는 경우, 그리고 다른 언어로 작성된 애플리케이션을 포함한 다른 시나리오에 대해서는 다른 [트레이싱 활성화 튜토리얼][1]을 참조하세요. 예를 들어 컨테이너나 EKS를 사용하는 일부 다른 튜토리얼에서는 자동 계측과 사용자 지정 계측 간에 Datadog에서 나타나는 차이점을 단계별로 설명합니다. 이 튜토리얼은 완전히 사용자 지정 방식으로 계측된 예제로 바로 넘어갑니다.

이 튜토리얼은 중급 수준의 AWS 주제도 다루므로 AWS 네트워킹과 애플리케이션에 어느 정도 익숙해야 합니다. AWS에 익숙하지 않고 Datadog APM 설정의 기본 사항을 배우려는 경우 대신 호스트 또는 컨테이너 튜토리얼 중 하나를 사용하세요.

Go에 대한 일반적인 포괄적 트레이싱 설정 문서는 [Go 애플리케이션 트레이싱][2]을 참조하세요.  {{% tracing-go-v2 %}}

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- Git
- Docker
- Terraform
- Amazon ECS
- 이미지를 호스팅하기 위한 Amazon ECR 리포지토리
- `AdministratorAccess` 권한이 있는 AWS IAM 사용자. 액세스 키와 비밀 액세스 키를 사용하여 로컬 자격 증명 파일에 프로필을 추가해야 합니다. 자세한 내용은 [Go V2용 AWS SDK 구성][4]을 참조하세요.

## 샘플 Go 애플리케이션 설치 {#install-the-sample-go-application}

다음으로 추적할 샘플 애플리케이션을 설치합니다. 이 튜토리얼의 코드 샘플은 [github.com/DataDog/apm-tutorial-golang.git][5]에서 찾을 수 있습니다. 다음 명령을 실행하여 git 리포지토리를 복제합니다.

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-golang.git
{{< /code-block >}}

이 리포지토리에는 Docker 컨테이너 내에서 실행되도록 사전 구성된 다중 서비스 Go 애플리케이션이 포함되어 있습니다. 컨테이너를 만들기 위한 `docker-compose` YAML 파일은 `docker` 디렉터리에 있습니다. 이 튜토리얼에서는 샘플 애플리케이션을 구성하는 `notes` 및 `calendar` 서비스를 위한 컨테이너를 빌드하는 `service-docker-compose-ECS.yaml` 파일을 사용합니다.

또한 이 튜토리얼에서는 `terraform/Fargate` 디렉터리에 있는 여러 구성 파일을 사용하여 샘플 애플리케이션을 Fargate를 사용하는 ECS에 배포하기 위한 환경을 만듭니다.

### 초기 ECS 설정 {#initial-ecs-setup}

애플리케이션에는 ECS 클러스터를 생성하고 ECR에서 읽을 수 있는 올바른 권한으로 이미 구성된 AWS 프로필, AWS 리전, Amazon ECR 리포지토리 추가를 포함한 몇 가지 초기 구성이 필요합니다.

`terraform/Fargate/global_constants/variables.tf`를 엽니다. 아래 변수 값을 올바른 AWS 계정 정보로 바꿉니다.

```tf
output "aws_profile" {
    value = "<AWS_PROFILE>"
    sensitive = true
}

output "aws_region" {
    value = "<AWS_REGION>"
    sensitive = true
}

output "aws_ecr_repository" {
    value = "<AWS_ECR_REPOSITORY_URL>"
    sensitive = true
}
```

`datadog_api_key` 섹션은 일단 주석 처리된 상태로 둡니다. Datadog은 튜토리얼 뒷부분에서 설정합니다.

### 애플리케이션 이미지 빌드 및 업로드 {#build-and-upload-the-application-images}

컨테이너 이미지용 레지스트리인 Amazon ECR에 익숙하지 않다면 [AWS CLI에서 Amazon ECR 사용][6]을 읽어보세요.

샘플 프로젝트의 `/docker` 디렉터리에서 다음 명령을 실행합니다.

1. 다음 명령에 사용자 이름과 비밀번호를 입력하여 ECR에 인증합니다.
   {{< code-block lang="shell" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. 샘플 앱을 위한 Docker 이미지를 빌드하고 플랫폼 설정을 자신의 환경에 맞게 조정합니다.
   {{< code-block lang="shell" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build{{< /code-block >}}

3. 컨테이너에 ECR 대상 태그를 지정합니다.
   {{< code-block lang="shell" >}}
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

4. 컨테이너를 ECR 레지스트리에 업로드합니다.
   {{< code-block lang="shell" >}}
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

애플리케이션(추적 기능 비활성화 상태)이 컨테이너화되어 ECS에서 가져올 수 있게 되었습니다.

### 애플리케이션 배포 {#deploy-the-application}

애플리케이션을 시작하고 추적 없이 몇 가지 요청을 보냅니다. 애플리케이션이 어떻게 작동하는지 확인한 후, SDK와 Datadog Agent를 사용하여 계측을 수행하게 됩니다.

시작하려면 Terraform 스크립트를 사용하여 Amazon ECS에 배포합니다.

1. `terraform/Fargate/deployment` 디렉터리에서 다음 명령을 실행합니다.

   ```shell
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

   **참고**: `terraform apply` 명령이 CIDR 블록 메시지를 반환하면, 로컬 머신에서 IP 주소를 가져오는 스크립트가 작동하지 않은 것입니다. 이 문제를 해결하려면 `terraform/Fargate/deployment/security.tf` 파일에서 값을 수동으로 설정합니다. `load_balancer_security_group`의 `ingress` 블록에서 `cidr_blocks` 줄 중 주석 처리할 줄을 바꾸고, 주석이 해제된 예제 줄을 자신의 머신의 IP4 주소로 업데이트합니다.

2. 로드 밸런서의 DNS 이름을 기록해 둡니다. 샘플 앱에 대한 API 호출 시 해당 기본 도메인을 사용하게 됩니다. 인스턴스가 시작될 때까지 몇 분 정도 기다립니다.

3. 다른 터미널을 열고 API 요청을 보내 앱을 테스트합니다. 노트 애플리케이션은 동일한 컨테이너에서 실행되는 인메모리 H2 데이터베이스에 데이터를 저장하는 REST API입니다. 몇 가지 명령을 보냅니다.

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=hello'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes?id=1'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X PUT 'BASE_DOMAIN:8080/notes/1?desc=UpdatedNote'`
   : `{"id":1,"description":"UpdatedNote"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"UpdatedNote"}]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=NewestNote&add_date=y'`
   : `{"id":2,"description":"NewestNote with date 12/02/2022."}`

      이 명령은 `notes` 및 `calendar` 서비스를 모두 호출합니다.

4. 애플리케이션이 실행되는 것을 확인한 후, 다음 명령을 실행하여 애플리케이션을 중지하고 추적을 활성화할 수 있도록 AWS 리소스를 정리합니다.
   {{< code-block lang="shell" >}}
terraform destroy{{< /code-block >}}


## 추적 활성화 {#enable-tracing}

다음으로, 추적을 활성화하도록 Go 애플리케이션을 구성합니다.

추적 지원 활성화:

1. `apm-tutorial-golang/cmd/notes/main.go`에서 다음 import의 주석을 해제합니다.

   {{< code-block lang="go" filename="cmd/notes/main.go">}}
     sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
     chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
     httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
     "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
   {{< /code-block >}}

1. `main()` 함수에서 다음 줄의 주석을 해제합니다.

   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   tracer.Start()
   defer tracer.Stop(){{< /code-block >}}

   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   client = httptrace.WrapClient(client, httptrace.RTWithResourceNamer(func(req *http.Request) string {
      return fmt.Sprintf("%s %s", req.Method, req.URL.Path)
   })){{< /code-block >}}

   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   r.Use(chitrace.Middleware(chitrace.WithService("notes"))){{< /code-block >}}

1. `setupDB()`에서 다음 줄의 주석을 해제합니다.
   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   sqltrace.Register("sqlite3", &sqlite3.SQLiteDriver{}, sqltrace.WithService("db"))
   db, err := sqltrace.Open("sqlite3", "file::memory:?cache=shared"){{< /code-block >}}

   {{< code-block lang="go" filename="cmd/notes/main.go" >}}
   db, err := sql.Open("sqlite3", "file::memory:?cache=shared"){{< /code-block >}}

1. 위 단계는 완전히 지원되는 라이브러리를 사용하여 자동 추적을 활성화했습니다. 코드가 지원되는 라이브러리에 해당하지 않는 경우 수동으로 스팬을 생성할 수 있습니다.

   `notes/notesController.go`를 엽니다. 이 예제에는 코드에서 사용자 지정 추적을 설정하는 다양한 방법을 보여주는 주석 처리된 코드가 이미 포함되어 있습니다.

1. `notes/notesController.go`의 `makeSpanMiddleware` 함수는 제공된 이름의 스팬으로 요청을 래핑하는 미들웨어를 생성합니다. 다음 줄의 주석을 해제합니다.

   {{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
   r.Get("/notes", nr.GetAllNotes)                // GET /notes
   r.Post("/notes", nr.CreateNote)                // POST /notes
   r.Get("/notes/{noteID}", nr.GetNoteByID)       // GET /notes/123
   r.Put("/notes/{noteID}", nr.UpdateNoteByID)    // PUT /notes/123
   r.Delete("/notes/{noteID}", nr.DeleteNoteByID) // DELETE /notes/123{{< /code-block >}}

   {{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
   r.Get("/notes", makeSpanMiddleware("GetAllNotes", nr.GetAllNotes))               // GET /notes
   r.Post("/notes", makeSpanMiddleware("CreateNote", nr.CreateNote))                // POST /notes
   r.Get("/notes/{noteID}", makeSpanMiddleware("GetNote", nr.GetNoteByID))          // GET /notes/123
   r.Put("/notes/{noteID}", makeSpanMiddleware("UpdateNote", nr.UpdateNoteByID))    // PUT /notes/123
   r.Delete("/notes/{noteID}", makeSpanMiddleware("DeleteNote", nr.DeleteNoteByID)) // DELETE /notes/123{{< /code-block >}}

   또한 다음 import 주변의 주석을 제거합니다.

   {{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
   {{< /code-block >}}

1. `doLongRunningProcess` 함수는 상위 컨텍스트에서 하위 스팬을 생성합니다. 주석을 제거하여 활성화합니다.
   {{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
   func doLongRunningProcess(ctx context.Context) {
    childSpan, ctx := tracer.StartSpanFromContext(ctx, "traceMethod1")
    childSpan.SetTag(ext.ResourceName, "NotesHelper.doLongRunningProcess")
    defer childSpan.Finish()

    time.Sleep(300 * time.Millisecond)
    log.Println("Hello from the long running process in Notes")
    privateMethod1(ctx)
  }{{< /code-block >}}

1. `privateMethod1` 함수는 컨텍스트에서 완전히 별도의 서비스를 생성하는 방법을 보여줍니다. 주석을 제거하여 활성화합니다.

   {{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
func privateMethod1(ctx context.Context) {
   childSpan, _ := tracer.StartSpanFromContext(ctx, "manualSpan1",
      tracer.SpanType("web"),
      tracer.ServiceName("noteshelper"),
   )
   childSpan.SetTag(ext.ResourceName, "privateMethod1")
   defer childSpan.Finish()

   time.Sleep(30 * time.Millisecond)
   log.Println("Hello from the custom privateMethod1 in Notes")
}
{{< /code-block >}}

   사용자 지정 추적에 대한 자세한 내용은 [Go 사용자 지정 계측][7]을 참조하세요.

1. `terraform/Fargate/deployment/main.tf`를 엽니다. 샘플 앱에는 ECS Fargate에서 Datadog Agent를 실행하고 추적을 수집하는 데 필요한 기본 구성(다음 단계에서 구성할 API 키, ECS Fargate 활성화, APM 활성화)이 이미 포함되어 있습니다. 정의는 `notes` 작업과 `calendar` 작업 모두에 제공됩니다.

1. API 키 변수에 값을 입력합니다. `terraform/Fargate/global_constants/variables.tf`을 열고 `output "datadog_api_key"` 섹션의 주석을 해제한 다음, 조직의 Datadog API 키를 입력합니다.

1. [Universal Service Tags][8]는 서로 다른 버전과 배포 환경에서 추적된 서비스를 식별하여 Datadog에서 서비스 간 상관관계를 파악하고 태그를 검색 및 필터링에 사용할 수 있게 합니다. Unified Service Tagging에 사용되는 세 가지 환경 변수는 `DD_SERVICE`, `DD_ENV`, `DD_VERSION`입니다. ECS에 배포된 애플리케이션의 경우, 이러한 환경 변수는 컨테이너의 작업 정의 내에 설정됩니다.

   이 튜토리얼의 경우, `/terraform/Fargate/deployment/main.tf` 파일에는 이미 notes 및 calendar 애플리케이션에 대해 이러한 환경 변수가 정의되어 있습니다. 예를 들어 `notes`의 경우:

   ```yaml
   {
    ...

      name : "notes-task",
      image : "${module.settings.aws_ecr_repository}:notes",
      essential : true,
      portMappings : [
        {
          containerPort : 8080,
          hostPort : 8080
        }
      ],
      memory : 512,
      cpu : 256,
      environment : [
        {
          name : "CALENDAR_HOST",
          value : "calendar.apmlocalgo"
        },
        {
          name : "DD_SERVICE",
          value : "notes"
        },
        {
          name : "DD_ENV",
          value : "dev"
        },
        {
          name : "DD_VERSION",
          value : "0.0.1"
        }
      ],
      dockerLabels : {
        "com.datadoghq.tags.service" : "notes",
        "com.datadoghq.tags.env" : "dev",
        "com.datadoghq.tags.version" : "0.0.1"
      },
    },

    ...
   ```
   그리고 `calendar`의 경우:

   ```yaml
   ...

      name : "calendar-task",
      image : "${module.settings.aws_ecr_repository}:calendar",
      essential : true,
      environment : [
        {
          name : "DD_SERVICE",
          value : "calendar"
        },
        {
          name : "DD_ENV",
          value : "dev"
        },
        {
          name : "DD_VERSION",
          value : "0.0.1"
        }
      ],
      dockerLabels : {
        "com.datadoghq.tags.service" : "calendar",
        "com.datadoghq.tags.env" : "dev",
        "com.datadoghq.tags.version" : "0.0.1"
      },
    ...
   ```

   동일한 Universal Service Tags `service`, `env`, `version` 값에 대한 Docker 레이블도 설정되어 있음을 확인할 수 있습니다. 이를 통해 애플리케이션이 실행되면 Docker 메트릭도 가져올 수 있습니다.

### 애플리케이션 이미지  재빌드 및 업로드{#rebuild-and-upload-the-application-image}

[이전과 동일한 단계](#build-and-upload-the-application-images)를 사용하여 추적 기능이 활성화된 이미지를 다시 빌드합니다.

{{< code-block lang="shell" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

추적 기능이 활성화된 다중 서비스 애플리케이션이 컨테이너화되어 ECS에서 가져올 수 있게 되었습니다.

## 추적 확인을 위한 앱 실행 {#launch-the-app-to-see-traces}

애플리케이션을 재배포하고 API를 호출해 봅니다.

1. 계측된 버전의 구성 파일을 사용하되, [이전과 동일한 terraform 명령](#deploy-the-application)으로 애플리케이션을 Amazon ECS에 재배포합니다. `terraform/Fargate/deployment` 디렉터리에서 다음 명령을 실행합니다.

   ```shell
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

2. 로드 밸런서의 DNS 이름을 기록해 둡니다. 샘플 앱에 대한 API 호출 시 해당 기본 도메인을 사용하게 됩니다.

3. 인스턴스가 시작될 때까지 몇 분 정도 기다립니다. 애플리케이션의 컨테이너가 준비되도록 몇 분 정도 기다립니다. 계측된 앱을 실행해 보려면 몇 가지 curl 명령을 실행합니다.

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=hello'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes?id=1'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X PUT 'BASE_DOMAIN:8080/notes/1?desc=UpdatedNote'`
   : `{"id":1,"description":"UpdatedNote"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=NewestNote&add_date=y'`
   : `{"id":2,"description":"NewestNote with date 12/02/2022."}`
   : 이 명령은 `notes` 및 `calendar` 서비스를 모두 호출합니다.

4. 잠시 기다린 후 Datadog UI를 확인합니다. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][9]로 이동합니다. Traces 목록은 다음과 같이 표시됩니다.
   {{< img src="tracing/guide/tutorials/tutorial-go-host-traces2.png" alt="Traces 뷰는 호스트에서 들어오는 추적 데이터를 보여줍니다." style="width:100%;" >}}

   데이터베이스(`db`) 및 `notes` 앱에 대한 항목이 있습니다. 추적 목록은 모든 스팬, 시작 시간, 스팬으로 추적된 리소스 및 소요 시간을 보여줍니다.

추적이 보이지 않으면 {{< ui >}}Traces{{< /ui >}} Search 필드에서 모든 필터를 지웁니다(사용하지 않는 `ENV`와 같은 환경 변수로 필터링되는 경우가 있습니다).

### 추적  검사{#examine-a-trace}

Traces 페이지에서 `POST /notes` 추적을 클릭하면 각 스팬이 걸린 시간과 스팬이 완료되기 전에 발생한 다른 스팬을 보여주는 플레임 차트를 볼 수 있습니다. 그래프 상단의 막대는 이전 화면에서 선택한 스팬입니다(이 경우 notes 애플리케이션으로의 초기 진입점).

막대의 너비는 완료까지 걸린 시간을 나타냅니다. 더 낮은 깊이의 막대는 더 높은 깊이의 막대가 지속되는 동안 완료되는 스팬을 나타냅니다.

`POST` 추적의 플레임 차트는 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-go-host-post-flame.png" alt="POST 추적의 플레임 차트" style="width:100%;" >}}

`GET /notes` 추적은 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-go-host-get-flame.png" alt="GET 추적의 플레임 차트" style="width:100%;" >}}

자세한 내용은 [사용자 지정 계측][7]을 읽어보세요.

단일 애플리케이션을 추적하는 것은 좋은 출발점이지만, 추적의 진정한 가치는 요청이 서비스 사이를 어떻게 흐르는지 확인하는 데 있습니다. 이를 _분산 추적_이라고 합니다. 노트에 날짜를 추가한 마지막 API 호출의 추적을 클릭하여 두 서비스 간의 분산 추적을 확인합니다.

{{< img src="tracing/guide/tutorials/tutorial-go-host-distributed.png" alt="분산 추적의 플레임 차트" style="width:100%;" >}}

이 플레임 차트는 여러 애플리케이션의 상호 작용을 결합합니다.
- 첫 번째 스팬은 사용자가 보낸 POST 요청이며 지원되는 `go-chi` 라이브러리를 통해 `chi` 라우터가 처리합니다.
- 두 번째 스팬은 `makeSpanMiddleware` 함수에 의해 수동으로 추적된 `createNote` 함수입니다. 이 함수는 HTTP 요청 컨텍스트에서 스팬을 생성했습니다.
- 다음 스팬은 지원되는 `http` 라이브러리와 `main.go` 파일에서 초기화된 클라이언트를 사용하여 노트 애플리케이션이 보낸 요청입니다. 이 GET 요청은 캘린더 애플리케이션으로 전송됩니다. 캘린더 애플리케이션은 별도의 서비스이므로 해당 애플리케이션의 스팬은 파란색으로 표시됩니다.
- 캘린더 애플리케이션 내부에서 `go-chi` 라우터가 GET 요청을 처리하고 `GetDate` 함수는 GET 요청 아래에 자체 스팬으로 수동 추적됩니다.
- 마지막으로 보라색 `db` 호출은 지원되는 `sql` 라이브러리에서 제공하는 자체 서비스입니다. `GET /Calendar` 요청과 이 호출은 모두 상위 스팬 `CreateNote`에 의해 호출되므로 동일한 수준에 나타납니다.

탐색을 마쳤으면 모든 리소스를 정리하고 배포를 삭제합니다.

{{< code-block lang="shell" >}}
terraform destroy
{{< /code-block >}}

## 문제 해결 {#troubleshooting}

추적이 예상대로 수신되지 않으면 Go 트레이서의 디버그 모드를 설정합니다. 자세한 내용은 [디버그 모드 활성화][10]를 읽어보세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/guide/#enabling-tracing-tutorials
[2]: /ko/tracing/trace_collection/dd_libraries/go/
[3]: /ko/account_management/api-app-keys/
[4]: https://aws.github.io/aws-sdk-go-v2/docs/configuring-sdk/#specifying-credentials
[5]: https://github.com/DataDog/apm-tutorial-golang
[6]: https://docs.aws.amazon.com/AmazonECR/latest/userguide/getting-started-cli.html
[7]: /ko/tracing/trace_collection/custom_instrumentation/go/
[8]: /ko/getting_started/tagging/unified_service_tagging/
[9]: https://app.datadoghq.com/apm/traces
[10]: /ko/tracing/troubleshooting/tracer_debug_logs/?code-lang=go
[11]: /ko/tracing/trace_collection/custom_instrumentation/go/migration
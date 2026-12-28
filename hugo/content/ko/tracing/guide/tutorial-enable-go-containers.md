---
description: 별도의 컨테이너에서 실행되는 Go 애플리케이션 및 Datadog Agent에 대해 분산 트레이싱을 활성화하기 위한 단계별 튜토리얼입니다.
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
  text: 트레이싱 라이브러리 오픈 소스 코드 저장소
title: 튜토리얼 - Containers에서 Go 애플리케이션 및 Datadog Agent에 대한 트레이싱 활성화
---
## 개요 {#overview}

이 튜토리얼에서는 컨테이너에 설치된 샘플 Go 애플리케이션에서 트레이싱을 활성화하는 단계를 안내합니다. 이 시나리오에서는 Datadog Agent도 컨테이너에 설치됩니다.

호스트의 애플리케이션 및 Agent, 클라우드 인프라의 애플리케이션 및 Agent, 다른 언어로 작성된 애플리케이션을 포함한 다른 시나리오는 다른 [트레이싱 활성화 튜토리얼][1]을 참조하세요.

Go에 대한 일반적인 포괄적 트레이싱 설정 문서는 [Go 애플리케이션 트레이싱][2]을 참조하세요. {{% tracing-go-v2 %}}

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- Git
- Docker
- Curl
- Go 버전 1.18+
- Make 및 GCC

## 컨테이너화된 샘플 Go 애플리케이션 설치 {#install-the-sample-containerized-go-application}

이 튜토리얼을 위한 코드 샘플은 GitHub의 [github.com/DataDog/apm-tutorial-golang.git][9]에 있습니다. 시작하려면 git 저장소를 복제하세요.

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-golang.git
{{< /code-block >}}

이 저장소에는 Docker 컨테이너 내에서 실행되도록 사전 구성된 다중 서비스 Go 애플리케이션이 포함되어 있습니다. 샘플 앱은 기본 노트 앱과 캘린더 앱으로 구성되어 있으며, 각각 데이터를 추가하고 변경하기 위한 REST API를 갖추고 있습니다. `docker-compose` YAML 파일은 `docker` 디렉토리에 있습니다.

이 튜토리얼에서는 노트 및 캘린더 애플리케이션과 Datadog Agent용 컨테이너를 빌드하는 `all-docker-compose.yaml` 파일을 사용합니다.

### 샘플 애플리케이션 시작 및 실행 {#starting-and-exercising-the-sample-application}

1. 다음 명령을 실행하여 애플리케이션 컨테이너를 빌드합니다.
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml build{{< /code-block >}}

1. 컨테이너를 시작합니다.

   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml up -d{{< /code-block >}}

1. `docker ps` 명령으로 컨테이너가 실행 중인지 확인합니다. 다음과 같이 표시되어야 합니다.
   {{< code-block lang="shell" disable_copy="true" >}}
   CONTAINER ID   IMAGE                                  COMMAND                  CREATED              STATUS                          PORTS                    NAMES
   0a4704ebed09   docker-notes                           "./cmd/notes/notes"      About a minute ago   Up About a minute               0.0.0.0:8080->8080/tcp   notes
   9c428d7f7ad1   docker-calendar                        "./cmd/calendar/cale…"   About a minute ago   Up About a minute               0.0.0.0:9090->9090/tcp   calendar
   b2c2bafa6b36   registry.datadoghq.com/agent:latest    "/bin/entrypoint.sh"     About a minute ago   Up About a minute (unhealthy)   8125/udp, 8126/tcp       datadog-ag
   {{< /code-block >}}

1.  샘플 `notes` 애플리케이션은 인메모리 데이터베이스에 데이터를 저장하는 기본 REST API입니다. `curl` 명령을 사용해 몇 가지 API 요청을 보내세요.

   `curl localhost:8080/notes`
   : 데이터베이스에 아직 아무것도 없으므로 반환 값은 `[]`입니다.

   `curl -X POST 'localhost:8080/notes?desc=hello'`
   : 설명이 `hello`이고 ID 값이 `1`인 노트를 추가합니다. 반환 값은 `{"id":1,"description":"hello"}`입니다.

   `curl localhost:8080/notes/1`
   : `id` 값이 `1`인 노트를 반환합니다: `{"id":1,"description":"hello"}`

   `curl -X POST 'localhost:8080/notes?desc=otherNote'`
   : 설명이 `otherNote`이고 ID 값이 `2`인 노트를 추가합니다. 반환 값은 `{"id":2,"description":"otherNote"}`입니다.

   `curl localhost:8080/notes`
   : 데이터베이스의 내용을 반환합니다: `[{"id":1,"description":"hello"},{"id";2,"description":"otherNote"}]`

1. API 호출을 더 실행하여 애플리케이션이 작동하는 모습을 확인하세요. 작업이 끝나면 컨테이너를 종료하고 제거한 다음, 제거되었는지 확인합니다.
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml down
   docker-compose -f all-docker-compose.yaml rm{{< /code-block >}}

## 트레이싱 활성화 {#enable-tracing}

다음으로 트레이싱을 활성화하도록 Go 애플리케이션을 구성합니다. Agent가 컨테이너에서 실행되므로 아무것도 설치할 필요가 없습니다.

트레이싱 지원을 활성화하려면 `apm-tutorial-golang/cmd/notes/main.go`에서 다음 import 문을 주석 해제합니다.

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
    sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
    chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
    httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2" 
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer" 
{{< /code-block >}}

`main()` 함수에서 다음 줄을 주석 해제합니다.

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
tracer.Start()
defer tracer.Stop()
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
client = httptrace.WrapClient(client, httptrace.RTWithResourceNamer(func(req *http.Request) string {
   return fmt.Sprintf("%s %s", req.Method, req.URL.Path)
}))
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
{{< /code-block >}}

`setupDB()`에서 다음 줄을 주석 해제합니다.

{{< code-block lang="go" filename="cmd/notes/main.go" >}}
sqltrace.Register("sqlite3", &sqlite3.SQLiteDriver{}, sqltrace.WithService("db"))
db, err := sqltrace.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

다음 줄을 주석 해제합니다.
{{< code-block lang="go" filename="cmd/notes/main.go" >}}
db, err := sql.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

## Agent 컨테이너 추가 {#add-the-agent-container}

빌드에 Agent를 추가하려면 `all-docker-compose.yaml` 파일의 서비스 섹션에 Datadog Agent를 추가합니다.

1. Agent 구성을 주석 해제하고 [Datadog API 키][3]를 지정합니다.
   {{< code-block lang="yaml" filename="docker/all-docker-compose.yaml">}}
     datadog-agent:
     container_name: datadog-agent
     image: "registry.datadoghq.com/agent:latest"
     pid: host
     environment:
       - DD_API_KEY=<DD_API_KEY_HERE>
       - DD_APM_ENABLED=true
       - DD_APM_NON_LOCAL_TRAFFIC=true
     volumes:
       - /var/run/docker.sock:/var/run/docker.sock
       - /proc/:/host/proc/:ro
       - /sys/fs/cgroup:/host/sys/fs/cgroup:ro
   {{< /code-block >}}

1. `notes` 컨테이너의 `datadog-agent`에 대한 `depends_on` 필드를 주석 해제하세요.

1. `notes` 서비스 섹션에서 `DD_AGENT_HOST` 환경 변수가 Agent 컨테이너의 호스트 이름으로 설정되어 있는지 확인하세요. `notes` 컨테이너 섹션은 다음과 같아야 합니다.
   {{< code-block lang="yaml" filename="docker/all-docker-compose.yaml">}}
   notes:
    container_name: notes
    restart: always
    build:
      context: ../
      dockerfile: ../dockerfile.notes
    ports:
      - 8080:8080
    labels:
      - com.datadoghq.tags.service="notes"
      - com.datadoghq.tags.env="dev"
      - com.datadoghq.tags.version="0.0.1"
    environment:
      - DD_SERVICE=notes
      - DD_ENV=dev
      - DD_VERSION=0.0.1
      - DD_AGENT_HOST=datadog-agent
#     - CALENDAR_HOST=calendar
    depends_on:
#     - calendar
      - datadog-agent
   {{< /code-block >}}
   이 튜토리얼의 뒷부분에서 `calendar` 섹션과 변수를 구성하게 됩니다.

## 컨테이너를 시작하여 자동 계측 탐색 {#launch-the-containers-to-explore-automatic-instrumentation}

이제 SDK가 설치되었으므로 애플리케이션 컨테이너를 가동하고 트레이스 수신을 시작하세요. 다음 명령을 실행합니다.

{{< code-block lang="shell" >}}
docker-compose -f all-docker-compose.yaml build
docker-compose -f all-docker-compose.yaml up -d{{< /code-block >}}

트레이스 생성 및 수집을 시작하려면 `make run` 명령으로 애플리케이션을 다시 시작하세요.

터미널에서 지속적인 출력을 확인하거나 Datadog에서 [Events Explorer][8]를 열어 Agent 시작 이벤트를 확인하면 Agent가 작동 중인지 알 수 있습니다.

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-start-event.png" alt="Events Explorer에 표시된 Agent 시작 이벤트" style="width:100%;" >}}

`curl` 명령을 사용하여 애플리케이션에 다시 요청을 보냅니다.

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

잠시 기다린 후 Datadog UI를 확인합니다. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]로 이동합니다. Traces 목록에 다음과 같은 내용이 표시됩니다.

{{< img src="tracing/guide/tutorials/tutorial-go-host-traces2.png" alt="Traces 뷰에는 호스트에서 들어오는 트레이스 데이터가 표시됩니다." style="width:100%;" >}}

데이터베이스(`db`) 및 `notes` 앱에 대한 항목이 있습니다. 트레이스 목록에는 모든 스팬, 시작 시간, 스팬으로 추적된 리소스, 소요 시간이 표시됩니다.

트레이스가 보이지 않으면 {{< ui >}}Traces{{< /ui >}} Search 필드의 필터를 모두 지우세요(사용하지 않는 `ENV`와 같은 환경 변수로 필터링되는 경우가 있습니다).

### 트레이스 검사 {#examine-a-trace}

Traces 페이지에서 `POST /notes` 트레이스를 클릭하면 각 스팬이 소요된 시간과 스팬이 완료되기 전에 발생한 다른 스팬을 보여주는 플레임 차트가 표시됩니다. 그래프 상단의 막대는 이전 화면에서 선택한 스팬입니다(이 경우 notes 애플리케이션으로의 초기 진입점).

막대의 너비는 완료까지 걸린 시간을 나타냅니다. 더 낮은 깊이의 막대는 더 높은 깊이의 막대가 지속되는 동안 완료되는 스팬을 나타냅니다.

`POST` 트레이스에 대한 플레임 차트는 다음과 같습니다:

{{< img src="tracing/guide/tutorials/tutorial-go-host-post-flame.png" alt="POST 트레이스의 플레임 차트" style="width:100%;" >}}

`GET /notes` 트레이스는 다음과 같습니다:

{{< img src="tracing/guide/tutorials/tutorial-go-host-get-flame.png" alt="GET 트레이스의 플레임 차트" style="width:100%;" >}}

## 트레이싱 구성 {#tracing-configuration}

SDK를 구성하여 Datadog으로 전송하는 텔레메트리에 태그를 추가할 수 있습니다. 태그는 대시보드와 그래프에서 데이터를 의미 있게 그룹화, 필터링 및 표시하는 데 도움이 됩니다. 태그를 추가하려면 애플리케이션을 실행할 때 환경 변수를 지정하세요. 프로젝트 `Makefile`에는 [Unified Service Tagging][17]을 활성화하도록 설정된 환경 변수 `DD_ENV`, `DD_SERVICE` 및 `DD_VERSION`이 포함되어 있습니다.

{{< code-block lang="go" filename="docker/all-docker-compose.yaml" disable_copy="true" >}}
environment:
  - DD_API_KEY=<DD_API_KEY_HERE>
  - DD_APM_ENABLED=true
  - DD_APM_NON_LOCAL_TRAFFIC=true
{{< /code-block >}}

사용 가능한 구성 옵션에 대한 자세한 내용은 [Go SDK 구성][14]을 참조하세요.

### 자동 계측 사용 {#use-automatic-instrumentation}

Datadog은 코드에 적용하면 자동 트레이싱을 수행할 수 있는, 공식 지원되는 여러 Go 라이브러리를 제공합니다. `cmd/notes/main.go` 파일에서 `go-chi`, `sql` 및 `http` 라이브러리에 각각 해당 Datadog 라이브러리인 `chitrace`, `sqltrace` 및 `httptrace`의 별칭이 지정된 것을 볼 수 있습니다.

{{< code-block lang="go" filename="cmd/notes/main.go" disable_copy="true" collapsible="true" >}}
import (
  ...
  
  sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
  httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
  ...
)
{{< /code-block >}}

`cmd/notes/main.go`에서 Datadog 라이브러리는 `WithService` 옵션으로 초기화됩니다. 예를 들어, `chitrace` 라이브러리는 다음과 같이 초기화됩니다.

{{< code-block lang="go" filename="cmd/notes/main.go" disable_copy="true" collapsible="true" >}}
r := chi.NewRouter()
r.Use(middleware.Logger)
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
r.Mount("/", nr.Register())
{{< /code-block >}}

`chitrace.WithService("notes")` 옵션을 사용하면 라이브러리가 추적하는 모든 요소가 서비스 이름 `notes` 아래에 포함됩니다.

`main.go` 파일에는 이러한 각 라이브러리에 대한 더 많은 구현 예제가 포함되어 있습니다. 라이브러리의 광범위한 목록은 [Go 호환성 요구 사항][16]을 참조하세요.

### 컨텍스트를 사용한 사용자 지정 추적 사용 {#use-custom-tracing-with-context}

코드가 지원되는 라이브러리에 포함되지 않는 경우 수동으로 스팬을 생성할 수 있습니다.

`notes/notesController.go`에서 `makeSpanMiddleware` 함수 주변의 주석을 제거하세요. 제공된 이름을 가진 스팬으로 요청을 감싸는 미들웨어를 생성합니다. 이 함수를 사용하려면 다음 줄을 주석 처리하세요.

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
r.Get("/notes", nr.GetAllNotes)                // GET /notes
r.Post("/notes", nr.CreateNote)                // POST /notes
r.Get("/notes/{noteID}", nr.GetNoteByID)       // GET /notes/123
r.Put("/notes/{noteID}", nr.UpdateNoteByID)    // PUT /notes/123
r.Delete("/notes/{noteID}", nr.DeleteNoteByID) // DELETE /notes/123
{{< /code-block >}}

다음 줄 주변의 주석을 제거하세요.

{{< code-block lang="go" disable_copy="true" filename="notes/notesController.go" collapsible="true" >}}
r.Get("/notes", makeSpanMiddleware("GetAllNotes", nr.GetAllNotes))               // GET /notes
r.Post("/notes", makeSpanMiddleware("CreateNote", nr.CreateNote))                // POST /notes
r.Get("/notes/{noteID}", makeSpanMiddleware("GetNote", nr.GetNoteByID))          // GET /notes/123
r.Put("/notes/{noteID}", makeSpanMiddleware("UpdateNote", nr.UpdateNoteByID))    // PUT /notes/123
r.Delete("/notes/{noteID}", makeSpanMiddleware("DeleteNote", nr.DeleteNoteByID)) // DELETE /notes/123
{{< /code-block >}}

또한 다음 import 주변의 주석을 제거하세요.

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
"github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

샘플 애플리케이션에는 사용자 지정 추적에 대한 몇 가지 예제가 있습니다. 몇 가지 예제를 더 소개합니다. 이 스팬을 활성화하려면 주석을 제거하세요.

`doLongRunningProcess` 함수는 부모 컨텍스트에서 자식 스팬을 생성합니다.

{{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
func doLongRunningProcess(ctx context.Context) {
	childSpan, ctx := tracer.StartSpanFromContext(ctx, "traceMethod1")
	childSpan.SetTag(ext.ResourceName, "NotesHelper.doLongRunningProcess")
	defer childSpan.Finish()

	time.Sleep(300 * time.Millisecond)
	log.Println("Hello from the long running process in Notes")
	privateMethod1(ctx)
}
{{< /code-block >}}

`privateMethod1` 함수는 컨텍스트에서 완전히 별도의 서비스를 생성하는 방법을 보여줍니다.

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

사용자 지정 추적에 대한 자세한 내용은 [Go 사용자 지정 계측][12]을 참조하세요.

## 분산 추적 확인을 위한 두 번째 애플리케이션 추가 {#add-a-second-application-to-see-distributed-traces}

단일 애플리케이션을 추적하는 것은 훌륭한 시작이지만, 추적의 진정한 가치는 요청이 서비스 전반에 걸쳐 어떻게 흐르는지 확인하는 데 있습니다. 이를 _분산 추적_이라고 합니다.

샘플 프로젝트에는 호출될 때마다 임의의 날짜를 반환하는 `calendar`라는 두 번째 애플리케이션이 포함되어 있습니다. 노트 애플리케이션의 `POST` 엔드포인트에는 `add_date`이라는 두 번째 쿼리 매개변수가 있습니다. `y`로 설정되면 노트 애플리케이션이 캘린더 애플리케이션을 호출하여 노트에 추가할 날짜를 가져옵니다.

캘린더 애플리케이션에서 추적을 활성화하려면 다음 단계를 따릅니다.

1. `cmd/calendar/main.go`에서 다음 줄의 주석 처리를 해제하세요.
   {{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
   chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2" // 2.x
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer" // 2.x
   {{< /code-block >}}

   {{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
   tracer.Start()
   defer tracer.Stop()
   {{< /code-block >}}

   {{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
   r.Use(chitrace.Middleware(chitrace.WithService("calendar")))
   {{< /code-block >}}

1. `docker/all-docker-compose.yaml`을 열고 `calendar` 서비스의 주석 처리를 해제하여 앱 및 Docker에 대한 Agent 호스트와 통합 서비스 태그를 설정하세요.
   {{< code-block lang="yaml" filename="docker/all-docker-compose.yaml" >}}
   calendar:
     container_name: calendar
     restart: always
     build:
       context: ../
       dockerfile: ../dockerfile.calendar
     labels:
       - com.datadoghq.tags.service="calendar"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
     environment:
       - DD_SERVICE=calendar
       - DD_ENV=dev
       - DD_VERSION=0.0.1
       - DD_AGENT_HOST=datadog-agent
     ports:
       - 9090:9090
     depends_on:
       - datadog-agent
   {{< /code-block >}}
1. `notes` 서비스 섹션에서 `CALENDAR_HOST` 환경 변수와 `depends_on`의 `calendar` 항목 주석을 해제하여 두 앱 간에 필요한 연결을 만드세요. 노트 서비스는 다음과 같아야 합니다.
   {{< code-block lang="yaml" filename="docker/all-docker-compose.yaml" >}}
   notes:
     container_name: notes
     restart: always
     build:
       context: ../
       dockerfile: ../dockerfile.notes
     ports:
       - 8080:8080
     labels:
       - com.datadoghq.tags.service="notes"
       - com.datadoghq.tags.env="dev"
       - com.datadoghq.tags.version="0.0.1"
     environment:
       - DD_SERVICE=notes
       - DD_ENV=dev
       - DD_VERSION=0.0.1
       - DD_AGENT_HOST=datadog-agent
       - CALENDAR_HOST=calendar
     depends_on:
       - calendar
       - datadog-agent
   {{< /code-block >}}

1. 실행 중인 모든 컨테이너를 중지하세요.
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml down{{< /code-block >}}

1. 애플리케이션 컨테이너를 실행하세요.
   {{< code-block lang="shell" >}}
   docker-compose -f all-docker-compose.yaml build
   docker-compose -f all-docker-compose.yaml up -d{{< /code-block >}}

1. `add_date` 매개변수를 포함한 POST 요청을 보내세요.
   {{< code-block lang="go">}}curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'{{< /code-block >}}

1. Trace Explorer에서 이 최신 `notes` 추적을 클릭하여 두 서비스 간의 분산 추적을 확인하세요.
   {{< img src="tracing/guide/tutorials/tutorial-go-host-distributed.png" alt="분산 추적의 플레임 차트" style="width:100%;" >}}

이 플레임 차트는 여러 애플리케이션의 상호 작용을 결합합니다.
- 첫 번째 스팬은 사용자가 보낸 POST 요청이며 지원되는 `go-chi` 라이브러리를 통해 `chi` 라우터에서 처리됩니다.
- 두 번째 스팬은 `makeSpanMiddleware` 함수에 의해 수동으로 추적된 `createNote` 함수입니다. 이 함수는 HTTP 요청 컨텍스트에서 스팬을 생성했습니다.
- 다음 스팬은 지원되는 `http` 라이브러리와 `main.go` 파일에서 초기화된 클라이언트를 사용하여 노트 애플리케이션이 보낸 요청입니다. 이 GET 요청은 캘린더 애플리케이션으로 전송됩니다. 캘린더 애플리케이션의 스팬은 별도 서비스에 속하므로 파란색으로 표시됩니다.
- 캘린더 애플리케이션 내부에서 `go-chi` 라우터가 GET 요청을 처리하며, `GetDate` 함수는 GET 요청 하위의 자체 스팬으로 수동 추적됩니다.
- 마지막으로 보라색 `db` 호출은 지원되는 `sql` 라이브러리의 자체 서비스입니다. 이 호출은 부모 스팬 `CreateNote`에 의해 둘 다 호출되므로 `GET /Calendar` 요청과 동일한 수준에 나타납니다.

## 문제 해결 {#troubleshooting}

추적 정보가 예상대로 수신되지 않으면 Go 트레이서에 대한 디버그 모드를 설정하세요. 자세한 내용은 [디버그 모드 활성화][13]를 읽어보세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/guide/#enabling-tracing-tutorials
[2]: /ko/tracing/trace_collection/dd_libraries/go/
[3]: /ko/account_management/api-app-keys/
[4]: /ko/tracing/trace_collection/compatibility/go/
[5]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[6]: /ko/getting_started/site/
[7]: https://www.baeldung.com/go-instrumentation
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-golang
[10]: /ko/getting_started/tagging/unified_service_tagging/#non-containerized-environment
[11]: https://app.datadoghq.com/apm/traces
[12]: /ko/tracing/trace_collection/custom_instrumentation/go/
[13]: /ko/tracing/troubleshooting/tracer_debug_logs/?code-lang=go
[14]: /ko/tracing/trace_collection/library_config/go/
[15]: /ko/tracing/trace_pipeline/ingestion_mechanisms/?tab=Go
[16]: /ko/tracing/trace_collection/compatibility/go/#library-compatibility
[17]: /ko/getting_started/tagging/unified_service_tagging/
[18]: /ko/tracing/trace_collection/custom_instrumentation/go/migration
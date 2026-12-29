---
description: Datadog Agent와 동일한 호스트에서 실행되는 Go 애플리케이션의 분산 트레이싱 활성화를 위한 단계별 튜토리얼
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
- link: /tracing/trace_collection/proxy_setup/apigateway
  tag: 설명서
  text: Amazon API Gateway 계측
title: 튜토리얼 - Datadog Agent와 동일한 호스트에서 실행되는 Go 애플리케이션의 트레이싱 활성화
---
## 개요 {#overview}

이 튜토리얼에서는 호스트에 설치된 샘플 Go 애플리케이션에서 트레이싱을 활성화하는 단계를 안내합니다. 이 시나리오에서는 애플리케이션과 동일한 호스트에 Datadog Agent를 설치합니다.

컨테이너 또는 클라우드 인프라의 애플리케이션, 컨테이너 내의 Agent, 다른 언어로 작성된 애플리케이션을 포함한 다른 시나리오에 대해서는 다른 [트레이싱 활성화 튜토리얼][1]을 참조하세요.

Go에 대한 일반적인 포괄적 트레이싱 설정 문서는 [Go 애플리케이션 트레이싱][2]을 참조하세요.

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- `sudo`을 사용할 때 루트 액세스 권한이 있는 물리적 또는 가상 Linux 호스트. 호스트에는 다음과 같은 요구 사항이 있습니다.
  - Git
  - Curl
  - Go 버전 1.18 이상
  - Make 및 GCC

## Agent 설치 {#install-the-agent}

머신에 Datadog Agent를 설치하지 않았다면 [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5]로 이동하여 운영 체제를 선택하세요. 예를 들어 대부분의 Linux 플랫폼에서는 다음 스크립트를 실행하여 Agent를 설치할 수 있습니다. `<YOUR_API_KEY>`을 [Datadog API 키][3]로 바꿉니다.

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"{{< /code-block >}}

`datadoghq.com`이외의 Datadog 사이트로 데이터를 보내려면 `DD_SITE` 환경 변수를 [사용자의 Datadog 사이트][6]로 바꾸세요.

[{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8]로 이동하여 Agent가 실행 중이며 Datadog으로 데이터를 보내고 있는지 확인하고, 필요한 경우 `Datadog` Source 패싯으로 필터링한 다음 호스트에 Agent가 설치되었음을 확인하는 이벤트를 찾으세요.

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="호스트에 Agent가 설치되었음을 알리는 Datadog 메시지를 표시하는 Event Explorer" style="width:70%;" >}}

<div class="alert alert-info">몇 분이 지나도 Datadog(<strong>Infrastructure > Host map</strong>)에서 호스트가 보이지 않으면, <a href="https://app.datadoghq.com/organization-settings/api-keys"><strong>Organization Settings > API Keys</strong></a>에서 확인할 수 있는 조직의 올바른 API 키를 사용했는지 확인하세요.</div>

## 샘플 Go 애플리케이션 설치 및 실행{#install-and-run-a-sample-go-application}

다음으로, 추적할 샘플 애플리케이션을 설치하세요. 이 튜토리얼의 코드 샘플은 [github.com/DataDog/apm-tutorial-golang.git][9]에서 찾을 수 있습니다. 다음 명령을 실행하여 git 저장소를 복제하세요.

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-golang.git
{{< /code-block >}}

다음 명령을 사용하여 샘플 애플리케이션을 빌드하세요. 처음 실행할 때는 명령이 완료되기까지 시간이 다소 걸릴 수 있습니다.

{{< code-block lang="shell" >}}
make runNotes
{{< /code-block >}}

샘플 `notes` 애플리케이션은 인메모리 데이터베이스에 데이터를 저장하는 기본적인 REST API입니다. `curl`를 사용하여 몇 가지 API 요청을 보내세요.

`curl localhost:8080/notes`
: 데이터베이스에 아직 아무것도 없으므로 `[]`를 반환합니다.

`curl -X POST 'localhost:8080/notes?desc=hello'`
: 설명 `hello`과 ID 값 `1`인 노트를 추가합니다. `{"id":1,"description":"hello"}`을 반환합니다.

`curl localhost:8080/notes/1`
: `id` 값이 `1`인 노트를 반환합니다.: `{"id":1,"description":"hello"}`

`curl -X POST 'localhost:8080/notes?desc=otherNote'`
: 설명 `otherNote`과 ID 값 `2`인 노트를 추가합니다. `{"id":2,"description":"otherNote"}`을 반환합니다.

`curl localhost:8080/notes`
: 반환되는 데이터베이스 내용: `[{"id":1,"description":"hello"},{"id";2,"description":"otherNote"}]`

더 많은 API 호출을 실행하여 애플리케이션이 작동하는 모습을 확인하세요. 완료되면 다음 명령을 실행하여 애플리케이션을 종료하세요:

{{< code-block lang="shell" >}}
make exitNotes
{{< /code-block >}}

## Datadog 트레이싱 설치 {#install-datadog-tracing}

{{% tracing-go-v2 %}}

다음으로 Go 트레이서를 설치합니다. `apm-tutorial-golang` 디렉터리에서 다음을 실행합니다.

{{< code-block lang="shell" >}}
go get github.com/DataDog/dd-trace-go/v2/ddtrace
{{< /code-block >}}

SDK가 `go.mod`에 추가되었으므로 트레이싱 지원을 활성화합니다.

`apm-tutorial-golang/cmd/notes/main.go`에서 다음 import의 주석 처리를 해제합니다.
{{< code-block lang="go" filename="cmd/notes/main.go" >}}
  sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2" 
  httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
  "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
  "fmt"
{{< /code-block >}}

import를 다음과 같이 변경합니다.

{{< code-block lang="go" >}}
_ "github.com/mattn/go-sqlite3"
{{< /code-block >}}

다음으로 변경합니다:
{{< code-block lang="go" >}}
"github.com/mattn/go-sqlite3"
{{< /code-block >}}

`main()` 함수에서 다음 줄의 주석 처리를 해제합니다.

{{< code-block lang="go" filename="cmd/notes/main.go">}}
tracer.Start()
defer tracer.Stop()
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/notes/main.go">}}
client = httptrace.WrapClient(client, httptrace.RTWithResourceNamer(func(req *http.Request) string {
		return fmt.Sprintf("%s %s", req.Method, req.URL.Path)
	}))
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/notes/main.go">}}
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
{{< /code-block >}}

`setupDB()`에서 다음 줄의 주석 처리를 해제합니다.

{{< code-block lang="go" filename="cmd/notes/main.go">}}
sqltrace.Register("sqlite3", &sqlite3.SQLiteDriver{}, sqltrace.WithService("db"))
db, err := sqltrace.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

다음 줄을 주석 처리합니다.
{{< code-block lang="go" filename="cmd/notes/main.go">}}
db, err := sql.Open("sqlite3", "file::memory:?cache=shared")
{{< /code-block >}}

이 변경 사항을 적용한 후 다음을 실행합니다.
{{< code-block lang="shell" >}}
go mod tidy
{{< /code-block >}}

## Go 애플리케이션 시작 및 자동 계측 탐색 {#launch-the-go-application-and-explore-automatic-instrumentation}

트레이스 생성 및 수집을 시작하려면 `make runNotes`을 사용하여 애플리케이션을 다시 시작합니다.

`curl`를 사용하여 애플리케이션에 요청을 다시 보냅니다.

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

잠시 기다린 후 Datadog UI를 확인합니다. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]로 이동합니다. Traces 목록에 다음과 같은 내용이 표시됩니다.

{{< img src="tracing/guide/tutorials/tutorial-go-host-traces2.png" alt="호스트에서 수신한 트레이스 데이터를 보여주는 Traces 뷰" style="width:100%;" >}}

데이터베이스(`db`) 및 `notes` 앱에 대한 항목이 있습니다. 트레이스 목록에는 모든 스팬, 각 스팬이 시작된 시간, 스팬으로 추적된 리소스 및 소요 시간이 표시됩니다.

트레이스가 보이지 않으면 {{< ui >}}Traces{{< /ui >}} Search 필드에서 모든 필터를 지우세요(때로는 사용하지 않는 환경 변수(예: `ENV`)로 필터링될 수 있습니다).

### 트레이스 검사 {#examine-a-trace}

Traces 페이지에서 `POST /notes` 트레이스를 클릭하면 각 스팬이 소요된 시간과 스팬이 완료되기 전에 발생한 다른 스팬을 보여주는 플레임 차트가 표시됩니다. 그래프 상단의 막대는 이전 화면에서 선택한 스팬입니다(이 경우 메모 애플리케이션으로의 초기 진입점).

막대의 너비는 완료까지 걸린 시간을 나타냅니다. 더 낮은 깊이의 막대는 더 높은 깊이의 막대가 지속되는 동안 완료되는 스팬을 나타냅니다.

`POST` 트레이스의 플레임 차트는 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-go-host-post-flame.png" alt="POST 트레이스의 플레임 차트" style="width:100%;" >}}

`GET /notes` 트레이스는 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-go-host-get-flame.png" alt="GET 트레이스의 플레임 차트" style="width:100%;" >}}

## 트레이싱 구성 {#tracing-configuration}

SDK를 구성하여 Datadog으로 전송하는 텔레메트리에 태그를 추가할 수 있습니다. 태그는 대시보드와 그래프에서 데이터를 의미 있게 그룹화, 필터링 및 표시하는 데 도움이 됩니다. 태그를 추가하려면 애플리케이션을 실행할 때 환경 변수를 지정합니다. 프로젝트 `Makefile`에는 [Unified Service Tagging][17]을 활성화하기 위해 설정된 환경 변수 `DD_ENV`, `DD_SERVICE` 및 `DD_VERSION`이 포함되어 있습니다:

{{< code-block lang="go" filename="Makefile" disable_copy="true" collapsible="true" >}}
run: build
  DD_TRACE_SAMPLE_RATE=1 DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.0.1 ./cmd/notes/notes &
{{< /code-block >}}

<div class="alert alert-danger"> <code>Makefile</code> 또한 다음을 설정합니다 <code>DD_TRACE_SAMPLE_RATE</code> 환경 변수를 다음으로 <code>1</code>, 이는 100% 샘플링 비율을 나타냅니다. 100% 샘플링 비율은 이 튜토리얼의 목적을 위해 notes 서비스에 대한 모든 요청이 분석 및 표시를 위해 Datadog 백엔드로 전송되도록 보장합니다. 실제 프로덕션 또는 대용량 환경에서는 이렇게 높은 비율을 지정하지 않습니다. 애플리케이션에서 이 변수로 높은 샘플링 비율을 설정하면 Agent 구성이 재정의되어 매우 많은 양의 데이터가 Datadog으로 전송됩니다. 대부분의 사용 사례에서는 Agent가 샘플링 비율을 자동으로 결정하도록 두세요.</div>

사용 가능한 구성 옵션에 대한 자세한 내용은 [Go SDK 구성][14]을 참조하세요.

### 자동 계측 사용 {#use-automatic-instrumentation}

Datadog은 코드에 구현하면 자동 트레이싱이 가능한, 완전히 지원되는 Go 라이브러리를 여러 개 제공합니다. `cmd/notes/main.go` 파일에서 `go-chi`, `sql`, `http` 라이브러리가 각각 해당 Datadog 라이브러리: `chitrace`, `sqltrace`, `httptrace`로 별칭 지정된 것을 볼 수 있습니다.

{{< code-block lang="go" filename="main.go" disable_copy="true" collapsible="true" >}}
import (
  ...
  sqltrace "github.com/DataDog/dd-trace-go/contrib/database/sql/v2"
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
  httptrace "github.com/DataDog/dd-trace-go/contrib/net/http/v2"
  ...
)
{{< /code-block >}}

`cmd/notes/main.go`에서 Datadog 라이브러리는 `WithService` 옵션으로 초기화됩니다. 예를 들어, `chitrace` 라이브러리는 다음과 같이 초기화됩니다.

{{< code-block lang="go" filename="main.go" disable_copy="true" collapsible="true" >}}
r := chi.NewRouter()
r.Use(middleware.Logger)
r.Use(chitrace.Middleware(chitrace.WithService("notes")))
r.Mount("/", nr.Register())
{{< /code-block >}}

`chitrace.WithService("notes")`을 사용하면 라이브러리가 추적하는 모든 요소가 `notes`라는 서비스 이름 아래에 포함됩니다.

`main.go` 파일에는 이러한 각 라이브러리에 대한 더 많은 구현 예제가 포함되어 있습니다. 광범위한 라이브러리 목록은 [Go 호환성 요구 사항][16]을 참조하세요.

### 컨텍스트를 사용한 사용자 지정 추적 사용 {#use-custom-tracing-with-context}

코드가 지원되는 라이브러리에 포함되지 않는 경우 수동으로 스팬을 생성할 수 있습니다.

`notes/notesController.go`에서 `makeSpanMiddleware` 함수 주변의 주석을 제거하세요. 이 함수는 제공된 이름의 스팬으로 요청을 래핑하는 미들웨어를 생성합니다. 이 함수를 사용하려면 다음 줄을 주석 처리하세요.

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
  r.Get("/notes", nr.GetAllNotes)                // GET /notes
  r.Post("/notes", nr.CreateNote)                // POST /notes
  r.Get("/notes/{noteID}", nr.GetNoteByID)       // GET /notes/123
  r.Put("/notes/{noteID}", nr.UpdateNoteByID)    // PUT /notes/123
  r.Delete("/notes/{noteID}", nr.DeleteNoteByID) // DELETE /notes/123
{{< /code-block >}}

다음 줄 주변의 주석을 제거하세요.

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
  r.Get("/notes", makeSpanMiddleware("GetAllNotes", nr.GetAllNotes))               // GET /notes
  r.Post("/notes", makeSpanMiddleware("CreateNote", nr.CreateNote))                // POST /notes
  r.Get("/notes/{noteID}", makeSpanMiddleware("GetNote", nr.GetNoteByID))          // GET /notes/123
  r.Put("/notes/{noteID}", makeSpanMiddleware("UpdateNote", nr.UpdateNoteByID))    // PUT /notes/123
  r.Delete("/notes/{noteID}", makeSpanMiddleware("DeleteNote", nr.DeleteNoteByID)) // DELETE /notes/123
{{< /code-block >}}

다음 import 주변의 주석도 제거하세요.

{{< code-block lang="go" filename="notes/notesController.go" disable_copy="true" collapsible="true" >}}
"github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

샘플 애플리케이션에는 사용자 지정 추적의 몇 가지 예가 있습니다. 몇 가지 예가 더 있습니다. 이 스팬을 활성화하려면 주석을 제거하세요.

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

다음 import의 주석을 제거하세요.

{{< code-block lang="go" filename="notes/notesHelper.go" disable_copy="true" collapsible="true" >}}
  "github.com/DataDog/dd-trace-go/v2/ddtrace/ext"
  "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

`make runNotes`로 애플리케이션을 시작하고 `curl` 명령을 다시 시도하여 방금 구성한 사용자 지정 스팬과 추적을 확인하세요.

`curl localhost:8080/notes`
: `[]`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes/1`
: `{"id":1,"description":"hello"}`

`curl localhost:8080/notes`
: `[{"id":1,"description":"hello"}]`

{{< img src="tracing/guide/tutorials/privatemethod1.png" alt="privteMethod1 및 doLongRunningProcess에 대한 사용자 지정 추적을 표시하는 플레임 차트" style="width:100%;" >}}

사용자 지정 추적에 대한 자세한 내용은 [Go 사용자 지정 계측][12]을 참조하세요.

## 분산 추적 검사 {#examine-distributed-traces}

단일 애플리케이션을 추적하는 것은 훌륭한 시작이지만, 추적의 진정한 가치는 요청이 서비스 전반에 걸쳐 어떻게 흐르는지 확인하는 데 있습니다. 이를 _분산 추적_이라고 합니다.

샘플 프로젝트에는 호출될 때마다 임의의 날짜를 반환하는 `calendar`라는 두 번째 애플리케이션이 포함되어 있습니다. notes 애플리케이션의 `POST` 엔드포인트에는 `add_date`이라는 두 번째 쿼리 매개변수가 있습니다. 이 매개변수가 `y`로 설정되면, notes 애플리케이션은 calendar 애플리케이션을 호출하여 노트에 추가할 날짜를 가져옵니다.

calendar 애플리케이션에서 추적을 활성화하려면 `cmd/calendar/main.go`에서 다음 줄의 주석을 제거하세요.

{{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
  chitrace "github.com/DataDog/dd-trace-go/contrib/go-chi/chi/v2"
  "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
  tracer.Start()
  defer tracer.Stop()
{{< /code-block >}}

{{< code-block lang="go" filename="cmd/calendar/main.go" disable_copy="true" collapsible="true" >}}
  r.Use(chitrace.Middleware(chitrace.WithService("calendar")))
{{< /code-block >}}

1. notes 애플리케이션이 여전히 실행 중이면 `make exitNotes`를 사용하여 중지하세요.
1. `make run`를 실행하여 샘플 애플리케이션을 시작하세요.
1. `add_date` 매개변수를 사용하여 POST 요청을 보내세요.
   {{< code-block lang="shell">}}curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'{{< /code-block >}}

1. {{< ui >}}Trace Explorer{{< /ui >}}에서 이 최신 `notes` 추적을 클릭하여 두 서비스 간의 분산 추적을 확인하세요.
   {{< img src="tracing/guide/tutorials/tutorial-go-host-distributed.png" alt="분산 추적을 위한 플레임 차트입니다." style="width:100%;" >}}

이 플레임 차트는 여러 애플리케이션의 상호 작용을 결합합니다.
- 첫 번째 스팬은 사용자가 보낸 POST 요청이며 지원되는 `go-chi` 라이브러리를 통해 `chi` 라우터가 처리합니다.
- 두 번째 스팬은 `makeSpanMiddleware` 함수에 의해 수동으로 추적된 `createNote` 함수입니다. 이 함수는 HTTP 요청 컨텍스트에서 스팬을 생성했습니다.
- 다음 스팬은 지원되는 `http` 라이브러리와 `main.go` 파일에서 초기화된 클라이언트를 사용하여 notes 애플리케이션이 보낸 요청입니다. 이 GET 요청은 calendar 애플리케이션으로 전송됩니다. calendar 애플리케이션은 별도의 서비스이므로 해당 애플리케이션의 스팬은 파란색으로 표시됩니다.
- calendar 애플리케이션 내부에서 `go-chi` 라우터가 GET 요청을 처리하고 `GetDate` 함수는 GET 요청 하위의 자체 스팬으로 수동 추적됩니다.
- 마지막으로 보라색 `db` 호출은 지원되는 `sql` 라이브러리의 자체 서비스입니다. 이 호출은 `GET /Calendar` 요청과 동일한 수준에 나타나는데, 이는 둘 다 상위 스팬 `CreateNote`에 의해 호출되기 때문입니다.

## 문제 해결 {#troubleshooting}

예상대로 추적이 수신되지 않으면 Go 트레이서에 대한 디버그 모드를 설정하세요. 자세한 내용은 [디버그 모드 활성화][13]를 참조하세요.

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
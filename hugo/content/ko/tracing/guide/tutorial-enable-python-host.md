---
description: Datadog Agent와 동일한 호스트에서 실행되는 Python 애플리케이션에 대해 분산 트레이싱을 활성화하기 위한 단계별
  튜토리얼입니다.
further_reading:
- link: /tracing/trace_collection/library_config/python/
  tag: 설명서
  text: 추가 SDK 구성 옵션
- link: /tracing/trace_collection/dd_libraries/python/
  tag: 설명서
  text: 상세 SDK 설정 지침
- link: /tracing/trace_collection/compatibility/python/
  tag: 설명서
  text: 자동 계측을 위해 지원되는 Python 프레임워크
- link: /tracing/trace_collection/custom_instrumentation/python/
  tag: 설명서
  text: 트레이스 및 스팬 수동 구성
- link: https://github.com/DataDog/dd-trace-py
  tag: 소스 코드
  text: 트레이싱 라이브러리 오픈 소스 코드 저장소
title: 튜토리얼 - Datadog Agent와 동일한 호스트에서 Python 애플리케이션에 대한 트레이싱 활성화
---
## 개요 {#overview}

이 튜토리얼에서는 호스트에 설치된 샘플 Python 애플리케이션에서 트레이싱을 활성화하는 단계를 안내합니다. 이 시나리오에서는 애플리케이션과 동일한 호스트에 Datadog Agent를 설치합니다.

{{< img src="tracing/guide/tutorials/tutorial-python-host-overview.png" alt="이 튜토리얼의 설치 시나리오를 보여주는 다이어그램" style="width:100%;" >}}

컨테이너 내 애플리케이션, 컨테이너 내 Agent, 다른 언어로 작성된 애플리케이션을 포함한 다른 시나리오는 다른 [트레이싱 활성화 튜토리얼][1]을 참조하세요.

Python에 대한 일반적인 포괄적 트레이싱 설정 문서는 [Python 애플리케이션 트레이싱][2]을 참조하세요.

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- Git
- [SDK 요구 사항][4]을 충족하는 Python

## Agent 설치 {#install-the-agent}

머신에 Datadog Agent를 설치하지 않은 경우, [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5]로 이동하여 운영 체제를 선택하세요. 예를 들어, 대부분의 Linux 플랫폼에서는 `<YOUR_API_KEY>`를 [Datadog API 키][3]로 대체하여 다음 스크립트를 실행함으로써 Agent를 설치할 수 있습니다.

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
{{< /code-block >}}

`datadoghq.com` 이외의 Datadog 사이트로 데이터를 보내려면 `DD_SITE` 환경 변수를 [사용자의 Datadog 사이트][6]로 대체하세요.

호스트에 Agent가 이미 설치되어 있는 경우, 버전이 7.28 이상인지 확인하세요. `ddtrace`를 사용하여 Python 애플리케이션을 트레이싱하는 데 필요한 Datadog Agent 최소 버전은 [SDK 개발자 문서][7]에 기록되어 있습니다.

[{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8]로 이동하여 Agent가 실행 중이며 Datadog으로 데이터를 보내고 있는지 확인하고, 선택적으로 `Datadog` 소스 패싯으로 필터링한 다음 호스트에 Agent가 설치되었음을 확인하는 이벤트를 찾으세요.

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="호스트에 Agent가 설치되었음을 알리는 Datadog 메시지가 표시된 Event Explorer" style="width:70%;" >}}

<div class="alert alert-info">몇 분 후에도 Datadog의 <strong>Infrastructure > Host map</strong>에서 호스트가 보이지 않으면 <a href="https://app.datadoghq.com/organization-settings/api-keys"><strong>Organization Settings > API Keys</strong></a>에서 확인할 수 있는 조직의 올바른 API 키를 사용했는지 확인하세요.</div>


## 샘플 Python 애플리케이션 설치 및 실행 {#install-and-run-a-sample-python-application}

다음으로, 추적할 샘플 애플리케이션을 설치합니다. 이 튜토리얼의 코드 샘플은 [github.com/Datadog/apm-tutorial-python][9]에서 찾을 수 있습니다. 다음 명령을 실행하여 git 저장소를 복제합니다.

{{< code-block lang="shell" >}}
git clone https://github.com/DataDog/apm-tutorial-python.git
{{< /code-block >}}

Poetry 또는 pip를 사용하여 샘플에 대한 Python 종속성을 설정, 구성 및 설치합니다. 다음 중 하나를 실행합니다.

{{< tabs >}}
{{% tab "Poetry" %}}

```shell
poetry install
```

{{% /tab %}}
{{% tab "pip" %}}

```shell
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

{{% /tab %}}
{{< /tabs >}}

다음 명령을 실행하여 애플리케이션을 시작합니다.

{{% tabs %}}
{{% tab "Poetry" %}}

```shell
poetry run python -m notes_app.app
```

{{% /tab %}}

{{% tab "pip" %}}

```shell
python -m notes_app.app
```

{{% /tab %}}
{{< /tabs >}}

샘플 `notes_app` 애플리케이션은 인메모리 데이터베이스에 데이터를 저장하는 기본 REST API입니다. 다른 터미널을 열고 `curl` 명령으로 몇 가지 API 요청을 보냅니다.

`curl -X GET 'localhost:8080/notes'`
: 데이터베이스에 아직 아무것도 없으므로 `{}`을 반환합니다.

`curl -X POST 'localhost:8080/notes?desc=hello'`
: 설명 `hello` 및 ID 값 `1`인 노트를 추가합니다. `( 1, hello)`을 반환합니다.

`curl -X GET 'localhost:8080/notes?id=1'`
: `id` 값이 `1`인 노트를 반환합니다.: `( 1, hello)`

`curl -X POST 'localhost:8080/notes?desc=otherNote'`
: 설명 `otherNote` 및 ID 값 `2`인 노트를 추가합니다. `( 2, otherNote)`을 반환합니다.

`curl -X GET 'localhost:8080/notes'`
: 데이터베이스의 내용을 반환합니다.: `{ "1": "hello", "2": "otherNote" }`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: 첫 번째 노트의 설명 값을 `UpdatedNote`로 업데이트합니다.

`curl -X DELETE 'localhost:8080/notes?id=1'`
: 데이터베이스에서 첫 번째 노트를 제거합니다.

더 많은 API 호출을 실행하여 애플리케이션이 작동하는 모습을 확인하세요. 완료되면 Ctrl+C를 입력하여 애플리케이션을 중지하세요.

## Datadog 트레이싱 설치 {#install-datadog-tracing}

다음으로 Poetry 또는 pip를 사용하여 SDK(최소 버전 18)를 설치합니다. `apm-tutorial-python` 디렉터리에서 다음을 실행합니다.

{{< tabs >}}
{{% tab "Poetry" %}}

```shell
poetry add ddtrace
poetry install

```

{{% /tab %}}
{{% tab "pip" %}}

```shell
pip install ddtrace
```

{{% /tab %}}
{{< /tabs >}}

## 자동 계측으로 Python 애플리케이션 실행 {#launch-the-python-application-with-automatic-instrumentation}

트레이스 생성 및 수집을 시작하려면 이전과는 약간 다른 방식으로 샘플 애플리케이션을 다시 시작하세요. 실행:

{{< tabs >}}
{{% tab "Poetry" %}}

```shell
DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.1.0 \
 poetry run ddtrace-run python -m notes_app.app

```

{{% /tab %}}
{{% tab "pip" %}}

```shell
DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.1.0 \
 ddtrace-run python -m notes_app.app
```

{{% /tab %}}
{{< /tabs >}}

이 명령은 `DD_SERVICE`, `DD_VERSION` 및 `DD_ENV` 환경 변수를 설정하여 [Unified Service Tagging][10]을 활성화하고 Datadog 전반에서 데이터 상관 관계를 활성화합니다.

`curl`를 사용하여 애플리케이션에 다시 요청을 보내세요.

`curl -X GET 'localhost:8080/notes'`
: `{}`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `( 1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `( 1, hello)`

`curl -X POST 'localhost:8080/notes?desc=newNote'`
: `( 2, newNote)`

`curl -X GET 'localhost:8080/notes'`
: `{ "1": "hello", "2": "newNote" }`

잠시 기다린 후 Datadog UI를 확인하세요. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]로 이동하세요). Traces 목록은 다음과 같이 표시됩니다.

{{< img src="tracing/guide/tutorials/tutorial-python-host-traces.png" alt="호스트에서 수신된 트레이스 데이터가 표시된 Traces 보기" style="width:100%;" >}}

트레이스가 보이지 않으면 Traces Search 필드의 필터를 모두 지우세요(사용하지 않는 `ENV` 같은 환경 변수를 기준으로 필터링되는 경우가 있습니다).

### 트레이스 살펴보기 {#examine-a-trace}

Traces 페이지에서 `POST /notes` 트레이스를 클릭하면 각 스팬을 완료하는 데 걸린 시간과 해당 스팬이 완료되기 전에 발생한 다른 스팬을 보여주는 플레임 그래프가 표시됩니다. 그래프 상단의 막대는 이전 화면에서 선택한 스팬입니다(이 경우 노트 애플리케이션으로의 초기 진입점).

막대의 너비는 완료까지 걸린 시간을 나타냅니다. 더 깊은 위치의 막대는 그보다 덜 깊은 위치에 있는 막대가 지속되는 동안 완료되는 스팬을 나타냅니다.

다음은 `POST` 트레이스의 플레임 그래프 예시입니다.

{{< img src="tracing/guide/tutorials/tutorial-python-host-post-flame.png" alt="POST 트레이스의 플레임 그래프" style="width:100%;" >}}

`GET /notes` 트레이스는 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-python-host-get-flame.png" alt="GET 트레이스의 플레임 그래프" style="width:100%;" >}}


## Python 애플리케이션에 사용자 지정 계측 추가 {#add-custom-instrumentation-to-the-python-application}

자동 계측은 편리하지만, 때로는 더 세밀한 스팬이 필요할 때가 있습니다. Datadog의 Python DD Trace API를 사용하면 어노테이션이나 코드를 사용하여 코드 내에서 스팬을 지정할 수 있습니다.

다음 단계에서는 코드에 어노테이션을 추가하여 몇 가지 샘플 메서드를 트레이싱하는 방법을 안내합니다.

1. `notes_app/notes_helper.py`를 엽니다.
2. 다음 import 문을 추가합니다.
   {{< code-block lang="python" >}}
from ddtrace import tracer{{< /code-block >}}

3. `NotesHelper` 클래스 내부에 `notes_helper`이라는 트레이서 래퍼를 추가하여 `notes_helper.long_running_process` 메서드가 어떻게 작동하는지 더 잘 확인합니다.
   {{< code-block lang="python" >}}class NotesHelper:

    @tracer.wrap(service="notes_helper")
    def long_running_process(self):
        time.sleep(.3)
        logging.info("Hello from the long running process")
        self.__private_method_1(){{< /code-block >}}

    이제 트레이서는 래핑된 함수 이름(이 경우 `long_running_process`)으로 리소스를 자동으로 레이블 지정합니다.

4. 일부 HTTP 요청, 특히 `GET` 요청을 다시 보냅니다.
5. Trace Explorer에서 새로운 `GET` 요청 중 하나를 클릭하고 다음과 같은 플레임 그래프를 확인합니다.

   {{< img src="tracing/guide/tutorials/tutorial-python-host-custom-flame.png" alt="사용자 지정 계측이 포함된 GET 트레이스의 플레임 그래프" style="width:100%;" >}}

   `get_notes` 함수에 사용자 지정 트레이싱이 적용되어 스택 트레이스의 세부 정보 수준이 높아진 점에 유의하세요.

자세한 내용은 [Custom Instrumentation][12]을 참조하세요.

## 분산 트레이스 확인을 위한 두 번째 애플리케이션 추가 {#add-a-second-application-to-see-distributed-traces}

단일 애플리케이션의 트레이싱은 시작점이지만, 트레이싱의 핵심은 요청이 서비스 전반에서 어떻게 흐르는지 확인하는 데 있습니다. 이를 _분산 추적_이라고 합니다.

샘플 프로젝트에는 호출될 때마다 임의의 날짜를 반환하는 `calendar_app`이라는 두 번째 애플리케이션이 포함되어 있습니다. Notes 애플리케이션의 `POST` 엔드포인트에는 `add_date`이라는 두 번째 쿼리 매개변수가 있습니다. `y`로 설정되면 Notes는 캘린더 애플리케이션을 호출하여 노트에 추가할 날짜를 가져옵니다.

1. 다음 명령을 실행하여 캘린더 애플리케이션을 시작합니다.

   {{< tabs >}}
   {{% tab "Poetry" %}}

   ```shell
   DD_SERVICE=notes DD_ENV=dev DD_VERSION=0.1.0 \
   poetry run ddtrace-run python -m calendar_app.app

   ```

   {{% /tab %}}
   {{% tab "pip" %}}

   ```shell
   DD_SERVICE=calendar DD_ENV=dev DD_VERSION=0.1.0 \
   ddtrace-run python -m calendar_app.app
   ```
   
   {{% /tab %}}
   {{< /tabs >}}

2. `add_date` 매개변수를 사용하여 POST 요청을 보냅니다.

   `curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
   : `(2, hello_again with date 2022-11-06)`


3. Trace Explorer에서 이 최신 트레이스를 클릭하여 두 서비스 간의 분산 트레이스를 확인합니다.

   {{< img src="tracing/guide/tutorials/tutorial-python-host-distributed.png" alt="분산 트레이스의 플레임 그래프" style="width:100%;" >}}

## 사용자 지정 계측 추가 {#add-more-custom-instrumentation}

코드를 사용하여 사용자 지정 계측을 추가할 수 있습니다. 트레이스를 더 잘 확인하기 위해 캘린더 서비스를 추가로 계측하려고 한다고 가정해 보겠습니다.

1. `notes_app/notes_logic.py`를 엽니다.
2. 다음 import를 추가합니다.

   ```python
   from ddtrace import tracer
   ```
3. `try` 블록 내부의 약 28번째 줄에 다음 `with` 문을 추가합니다.

   ```python
   with tracer.trace(name="notes_helper", service="notes_helper", resource="another_process") as span:
   ```
   결과는 다음과 같습니다.
   {{< code-block lang="python" >}}
def create_note(self, desc, add_date=None):
        if (add_date):
            if (add_date.lower() == "y"):
                try:
                    with tracer.trace(name="notes_helper", service="notes_helper", resource="another_process") as span:
                        self.nh.another_process()
                    note_date = requests.get(f"http://localhost:9090/calendar")
                    note_date = note_date.text
                    desc = desc + " with date " + note_date
                    print(desc)
                except Exception as e:
                    print(e)
                    raise IOError("Cannot reach calendar service.")
        note = Note(description=desc, id=None)
        note.id = self.db.create_note(note){{< /code-block >}}

4. 더 많은 HTTP 요청, 특히 `add_date` 인수가 포함된 `POST` 요청을 보냅니다.
5. Trace Explorer에서 이러한 새로운 `POST` 트레이스 중 하나를 클릭하여 여러 서비스에 걸친 사용자 지정 트레이스를 확인합니다.
   {{< img src="tracing/guide/tutorials/tutorial-python-host-cust-dist.png" alt="사용자 지정 계측이 포함된 분산 트레이스의 플레임 그래프" style="width:100%;" >}}
   `notes_helper.another_process`로 레이블이 지정된 새 스팬을 확인합니다.

트레이스가 예상대로 수신되지 않으면 `ddtrace` Python 패키지에서 디버그 모드를 설정하세요. 자세한 내용은 [디버그 모드 활성화][13]를 참조하세요.


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/guide/#enabling-tracing-tutorials
[2]: /ko/tracing/trace_collection/dd_libraries/python/
[3]: /ko/account_management/api-app-keys/
[4]: /ko/tracing/trace_collection/compatibility/python/
[5]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[6]: /ko/getting_started/site/
[7]: https://ddtrace.readthedocs.io/en/stable/versioning.html
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-python
[10]: /ko/getting_started/tagging/unified_service_tagging/#non-containerized-environment
[11]: https://app.datadoghq.com/apm/traces
[12]: /ko/tracing/trace_collection/custom_instrumentation/python/
[13]: /ko/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
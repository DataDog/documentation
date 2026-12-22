---
description: 별도 컨테이너에서 실행되는 Python 애플리케이션과 Datadog Agent의 분산 트레이싱 활성화를 위한 단계별 튜토리얼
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
  tag: Source Code
  text: 트레이싱 라이브러리 오픈 소스 코드 저장소
title: 튜토리얼 - 컨테이너에서 Python 애플리케이션 및 Datadog Agent에 대한 트레이싱 활성화
---
## 개요 {#overview}

이 튜토리얼에서는 컨테이너에 설치된 샘플 Python 애플리케이션에서 트레이싱을 활성화하는 단계를 안내합니다. 이 시나리오에서는 Datadog Agent도 컨테이너에 설치됩니다.

{{< img src="tracing/guide/tutorials/tutorial-python-containers-overview.png" alt="이 튜토리얼의 설치 시나리오를 보여주는 다이어그램" style="width:100%;" >}}

호스트에서 애플리케이션과 Agent를 실행하거나, 컨테이너에서 애플리케이션을 실행하고 호스트에서 Agent를 실행하는 경우, 그리고 다른 언어로 작성된 애플리케이션을 포함한 다른 시나리오에 대해서는 다른 [트레이싱 활성화 튜토리얼][1]을 참조하세요.

Python에 대한 일반적인 포괄적 트레이싱 설정 문서는 [Python 애플리케이션 트레이싱][2]을 참조하세요.

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- Git
- [SDK 요구 사항][4]을 충족하는 Python

## 샘플 Docker 컨테이너 기반 Python 애플리케이션 설치 {#install-the-sample-dockerized-python-application}

이 튜토리얼의 코드 샘플은 GitHub의 [github.com/Datadog/apm-tutorial-python][9]에 있습니다. 시작하려면 저장소를 복제하세요.

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-python.git
{{< /code-block >}}

이 저장소에는 Docker 컨테이너 내에서 실행되도록 사전 구성된 다중 서비스 Python 애플리케이션이 포함되어 있습니다. 샘플 앱은 데이터를 추가하고 변경하기 위한 REST API가 있는 기본 메모 앱입니다.

### 샘플 애플리케이션 시작 및 테스트 {#starting-and-exercising-the-sample-application}

1. 다음 명령을 실행하여 애플리케이션 컨테이너를 빌드합니다.

   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
{{< /code-block >}}

2. 컨테이너 시작:

   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml up db notes_app
{{< /code-block >}}

   터미널에 다음 출력이 표시되면 애플리케이션을 사용할 준비가 된 것입니다. 

   ```
   notes          |  * Debug mode: on
   notes          | INFO:werkzeug:WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
   notes          |  * Running on all addresses (0.0.0.0)
   notes          |  * Running on http://127.0.0.1:8080
   notes          |  * Running on http://192.168.32.3:8080
   notes          | INFO:werkzeug:Press CTRL+C to quit
   notes          | INFO:werkzeug: * Restarting with stat
   notes          | WARNING:werkzeug: * Debugger is active!
   notes          | INFO:werkzeug: * Debugger PIN: 143-375-699
   ```

   `docker ps` 명령으로 실행 중인 컨테이너를 확인하여 애플리케이션이 실행 중인지 검증할 수도 있습니다.

3. 다른 터미널을 열고 API 요청을 보내 앱의 기능을 사용해 봅니다. 노트 애플리케이션은 다른 컨테이너에서 실행 중인 Postgres 데이터베이스에 데이터를 저장하는 REST API입니다. 몇 가지 명령을 보냅니다.

`curl -X GET 'localhost:8080/notes'`
: `{}`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes'`
: `{”1”, "hello"}`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: `(1, UpdatedNote)`

`curl -X DELETE 'localhost:8080/notes?id=1'`
: `Deleted`

### 애플리케이션 중지 {#stop-the-application}

애플리케이션이 실행되는 것을 확인한 후 트레이싱을 활성화할 수 있도록 중지합니다.

1. 컨테이너 중지:
   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml down
{{< /code-block >}}

2. 컨테이너 제거:
   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml rm
{{< /code-block >}}

## 트레이싱 활성화 {#enable-tracing}

이제 작동하는 Python 애플리케이션이 준비되었으므로 트레이싱을 활성화하도록 구성합니다.

1. 프로젝트에 Python 트레이싱 패키지를 추가합니다. `apm-tutorial-python/requirements.txt` 파일을 열고 `ddtrace`가 목록에 없으면 추가합니다.

   ```
   flask==2.2.2
   psycopg2-binary==2.9.3
   requests==2.28.1
   ddtrace
   ```

2. notes 애플리케이션의 Dockerfile인 `docker/containers/exercise/Dockerfile.notes`에서 애플리케이션을 시작하는 CMD 줄을 `ddtrace` 패키지를 사용하도록 변경합니다.

   ```
   # Run the application with Datadog 
   CMD ["ddtrace-run", "python", "-m", "notes_app.app"]
   ```

   이렇게 하면 Datadog 서비스로 애플리케이션이 자동으로 계측됩니다.

3. 서로 다른 버전 및 배포 환경 전반에서 추적된 서비스를 식별하여 Datadog 내에서 상관관계를 분석하고 검색 및 필터링에 사용할 수 있도록 [Universal Service Tags][10]를 적용합니다. Unified Service Tagging에 사용되는 세 가지 환경 변수는 `DD_SERVICE`, `DD_ENV`, `DD_VERSION`입니다. Dockerfile에 다음 환경 변수를 추가합니다.

   ```
   ENV DD_SERVICE="notes"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. Universal Service Tags에 해당하는 Docker 레이블을 추가합니다. 이를 통해 애플리케이션이 실행되면 Docker 메트릭도 가져올 수 있습니다. 

   ```
   LABEL com.datadoghq.tags.service="notes"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

설정이 올바른지 확인하려면 Dockerfile 파일을 샘플 저장소의 솔루션 파일인 `docker/containers/solution/Dockerfile.notes`에 제공된 파일과 비교하세요.

## Agent 컨테이너 추가 {#add-the-agent-container}

`docker/containers/exercise/docker-compose.yaml` 파일의 서비스 섹션에 Datadog Agent를 추가합니다.

1. Agent 구성을 추가하고 자신의 [Datadog API 키][3]와 [사이트][6]를 지정합니다.
   ```yaml
     datadog:
       container_name: dd-agent
       image: "registry.datadoghq.com/agent:latest"
       environment:
          - DD_API_KEY=<DD_API_KEY>
          - DD_SITE=datadoghq.com  # Default. Change to eu.datadoghq.com, us3.datadoghq.com, us5.datadoghq.com as appropriate for your org
          - DD_APM_ENABLED=true    # Enable APM
       volumes: 
          - /var/run/docker.sock:/var/run/docker.sock:ro 
          - /proc/:/host/proc/:ro
          - /sys/fs/cgroup/:/host/sys/fs/cgroup:ro
   ```

2. 모니터링하려는 코드가 있는 각 컨테이너의 섹션(이 경우 `notes_app` 컨테이너)에 환경 변수 `DD_AGENT_HOST`를 추가하고 Agent 컨테이너의 호스트 이름을 값으로 지정합니다.
   ```yaml
       environment:
        - DD_AGENT_HOST=datadog
   ```

설정이 올바른지 확인하려면 `docker-compose.yaml` 파일을 샘플 저장소의 솔루션 파일인 `docker/containers/solution/docker-compose.yaml`에 제공된 파일과 비교하세요.

## 컨테이너 시작 및 자동 트레이싱 확인 {#launch-the-containers-to-see-automatic-tracing}

이제 SDK가 설치되었으므로 애플리케이션을 다시 시작하고 트레이스 수신을 시작합니다. 다음 명령을 실행합니다.

```
docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/containers/exercise/docker-compose.yaml up db datadog notes_app
```

터미널에서 지속적인 출력을 확인하거나 Datadog에서 [Events Explorer][8]를 열어 Agent 시작 이벤트를 확인하면 Agent가 작동 중인지 알 수 있습니다.

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-start-event.png" alt="Events Explorer에 표시된 Agent 시작 이벤트" style="width:100%;" >}}

애플리케이션이 실행 중인 상태에서 curl 요청을 보냅니다.

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `(1, hello)`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: `(1, UpdatedNote)`

`curl -X DELETE 'localhost:8080/notes?id=1'`
: `Deleted`

잠시 기다린 후 Datadog의 [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]로 이동하면 API 호출에 해당하는 트레이스 목록을 볼 수 있습니다.

{{< img src="tracing/guide/tutorials/tutorial-python-container-traces.png" alt="APM Trace Explorer에 표시된 샘플 앱의 트레이스" style="width:100%;" >}}

몇 분이 지나도 트레이스가 보이지 않으면 Traces Search 필드의 필터를 모두 지우세요(때로는 사용하지 않는 `ENV`와 같은 환경 변수로 필터링될 수 있습니다).

### 트레이스 검사 {#examine-a-trace}

Traces 페이지에서 `POST /notes` 트레이스를 클릭하면 각 스팬이 걸린 시간과 스팬이 완료되기 전에 발생한 다른 스팬을 보여주는 플레임 차트를 볼 수 있습니다. 그래프 상단의 막대는 이전 화면에서 선택한 스팬입니다(이 경우 notes 애플리케이션으로의 초기 진입점). 

막대의 너비는 완료하는 데 걸린 시간을 나타냅니다. 더 낮은 깊이의 막대는 더 높은 깊이의 막대가 지속되는 동안 완료되는 스팬을 나타냅니다. 

`POST` 트레이스의 플레임 차트는 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-python-container-post-flame.png" alt="POST 트레이스의 플레임 차트" style="width:100%;" >}}

`GET /notes` 트레이스는 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-python-container-get-flame.png" alt="GET 트레이스의 플레임 차트" style="width:100%;" >}}


## Python 애플리케이션에 사용자 지정 계측 추가 {#add-custom-instrumentation-to-the-python-application}

자동 계측은 편리하지만 때로는 더 세밀한 스팬이 필요할 때가 있습니다. Datadog의 Python DD Trace API를 사용하면 주석이나 코드를 사용하여 코드 내에서 스팬을 지정할 수 있습니다.

다음 단계에서는 코드에 주석을 추가하여 몇 가지 샘플 메서드를 트레이싱하는 방법을 안내합니다.

1. `notes_app/notes_helper.py`를 엽니다.
2. 다음 import를 추가합니다.
   {{< code-block lang="python" >}}
from ddtrace import tracer{{< /code-block >}}

3. `NotesHelper` 클래스 내부에 `notes_helper`이라는 트레이서 래퍼를 추가하여 `notes_helper.long_running_process` 메서드가 어떻게 작동하는지 더 잘 확인합니다.
   {{< code-block lang="python" >}}class NotesHelper:

    @tracer.wrap(service="notes_helper")
    def long_running_process(self):
        time.sleep(.3)
        logging.info("Hello from the long running process")
        self.__private_method_1(){{< /code-block >}}

    이제 트레이서가 래핑된 함수 이름(이 경우 `long_running_process`)으로 리소스를 자동으로 레이블 지정합니다.

4. 다음 명령을 실행하여 컨테이너를 다시 빌드합니다.
   {{< code-block lang="sh" >}}
docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/containers/exercise/docker-compose.yaml up db datadog notes_app
{{< /code-block >}}
4. 일부 HTTP 요청, 특히 `GET` 요청을 다시 보냅니다.
5. Trace Explorer에서 새로운 `GET` 요청 중 하나를 클릭하면 다음과 같은 플레임 차트가 표시됩니다.

   {{< img src="tracing/guide/tutorials/tutorial-python-container-custom-flame.png" alt="사용자 지정 계측이 포함된 GET 트레이스의 플레임 차트" style="width:100%;" >}}
   
   `get_notes` 함수에 사용자 지정 트레이싱이 적용되어 스택 트레이스의 세부 정보 수준이 높아진 점에 유의하세요.

자세한 내용은 [Custom Instrumentation][12]을 읽어보세요.

## 두 번째 애플리케이션 추가 및 분산 트레이스 확인 {#add-a-second-application-to-see-distributed-traces}

단일 애플리케이션을 트레이싱하는 것도 좋은 시작이지만, 트레이싱의 진정한 가치는 요청이 서비스 간에 어떻게 흐르는지 확인하는 데 있습니다. 이를 _분산 트레이싱_이라고 합니다. 

샘플 프로젝트에는 호출될 때마다 임의의 날짜를 반환하는 `calendar_app`이라는 두 번째 애플리케이션이 포함되어 있습니다. Notes 애플리케이션의 `POST` 엔드포인트에는 `add_date`이라는 두 번째 쿼리 매개변수가 있습니다. 이 매개변수가 `y`로 설정되면 Notes는 캘린더 애플리케이션을 호출하여 노트에 추가할 날짜를 가져옵니다.

1. 이전에 notes 앱에서 했던 것처럼 Dockerfile의 시작 명령에 `dd_trace`을 추가하여 캘린더 앱의 추적을 구성합니다. `docker/containers/exercise/Dockerfile.calendar` 파일을 열고 CMD 줄을 다음과 같이 업데이트합니다.
   ```
   CMD ["ddtrace-run", "python", "-m", "calendar_app.app"] 
   ```

3. notes 앱에서 했던 것처럼 Universal Service Tags를 적용합니다. `Dockerfile.calendar` 파일에 다음 환경 변수를 추가합니다.

   ```
   ENV DD_SERVICE="calendar"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. 마찬가지로 애플리케이션이 실행되면 Docker 메트릭도 가져올 수 있도록 Universal Service Tags에 해당하는 Docker 레이블을 추가합니다. 

   ```
   LABEL com.datadoghq.tags.service="calendar"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

2. 추적을 올바른 위치로 보내려면 Agent 컨테이너의 호스트 이름인 `DD_AGENT_HOST`를 캘린더 애플리케이션 컨테이너에 추가합니다. `docker/containers/exercise/docker-compose.yaml` 파일을 열고 `calendar_app` 섹션에 다음 줄을 추가합니다.

   ```yaml
       environment:
        - DD_AGENT_HOST=datadog
   ```

   설정을 올바르게 완료했는지 확인하려면 샘플 저장소의 `docker/containers/solution` 디렉터리에 제공된 Dockerfile 및 `docker-config.yaml` 파일과 설정을 비교합니다.

5. 컨테이너를 다시 시작하여 다중 서비스 애플리케이션을 빌드합니다. 먼저 실행 중인 모든 컨테이너를 중지합니다.
   ```
   docker-compose -f docker/containers/exercise/docker-compose.yaml down
   ```

   그런 다음 아래 명령을 실행하여 컨테이너를 시작합니다.
   ```
   docker-compose -f docker/containers/exercise/docker-compose.yaml build
   docker-compose -f docker/containers/exercise/docker-compose.yaml up
   ```

6. `add_date` 매개변수를 사용하여 POST 요청을 보냅니다.

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `(2, hello_again with date 2022-11-06)`


7. Trace Explorer에서 이 최신 추적을 클릭하여 두 서비스 간의 분산 추적을 확인합니다.

   {{< img src="tracing/guide/tutorials/tutorial-python-container-distributed.png" alt="분산 추적의 플레임 차트" style="width:100%;" >}}

## 사용자 지정 계측 추가 {#add-more-custom-instrumentation}

코드를 사용하여 사용자 지정 계측을 추가할 수 있습니다. 추적을 더 잘 확인하기 위해 캘린더 서비스를 추가로 계측하려고 한다고 가정해 보겠습니다.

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

4. 컨테이너를 다시 빌드합니다.
   ```
   docker-compose -f docker/containers/exercise/docker-compose.yaml build notes_app
   docker-compose -f docker/containers/exercise/docker-compose.yaml up
   ```

5. HTTP 요청, 특히 `add_date` 인수를 사용하는 `POST` 요청을 더 보냅니다.
6. Trace Explorer에서 이러한 새 `POST` 추적 중 하나를 클릭하여 여러 서비스에 걸친 사용자 지정 추적을 확인합니다.
   {{< img src="tracing/guide/tutorials/tutorial-python-container-cust-dist.png" alt="사용자 지정 계측이 포함된 분산 추적의 플레임 차트" style="width:100%;" >}}
   `notes_helper.another_process`라는 레이블이 붙은 새 스팬을 확인합니다.

추적이 예상대로 수신되지 않으면 `ddtrace` Python 패키지에서 디버그 모드를 설정하세요. 자세한 내용은 [디버그 모드 활성화][13]를 참조하세요.


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/guide/#enabling-tracing-tutorials
[2]: /ko/tracing/trace_collection/dd_libraries/python/
[3]: /ko/account_management/api-app-keys/
[4]: /ko/tracing/trace_collection/compatibility/python/
[6]: /ko/getting_started/site/
[8]: https://app.datadoghq.com/event/explorer
[9]: https://github.com/DataDog/apm-tutorial-python
[10]: /ko/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /ko/tracing/trace_collection/custom_instrumentation/python/
[13]: /ko/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
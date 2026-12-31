---
description: 호스트의 Datadog Agent를 사용하여 컨테이너화된 Python 애플리케이션의 분산 트레이싱을 활성화하는 단계별 튜토리얼
further_reading:
- link: /tracing/trace_collection/library_config/python/
  tag: 설명서
  text: 추가 SDK 구성 옵션
- link: /tracing/trace_collection/dd_libraries/python/
  tag: 설명서
  text: 상세 SDK 설정 지침
- link: /tracing/trace_collection/compatibility/python/
  tag: 설명서
  text: 자동 계측을 지원하는 Python 프레임워크
- link: /tracing/trace_collection/custom_instrumentation/python/
  tag: 설명서
  text: 트레이스 및 스팬 수동 구성
- link: https://github.com/DataDog/dd-trace-py
  tag: Source Code
  text: 트레이싱 라이브러리 오픈 소스 코드 저장소
title: 튜토리얼 - 컨테이너의 Python 애플리케이션과 호스트의 Agent에 대한 트레이싱 활성화
---
## 개요 {#overview}

이 튜토리얼에서는 컨테이너에 설치된 샘플 Python 애플리케이션에서 트레이싱을 활성화하는 단계를 안내합니다. 이 시나리오에서 Datadog Agent는 호스트에 설치됩니다.

{{< img src="tracing/guide/tutorials/tutorial-python-container-agent-host-overview.png" alt="이 튜토리얼의 설치 시나리오를 보여주는 다이어그램" style="width:100%;" >}}

호스트의 애플리케이션과 Agent, 컨테이너의 애플리케이션과 Agent, 다른 언어로 작성된 애플리케이션을 포함한 다른 시나리오는 다른 [트레이싱 활성화 튜토리얼][1]을 참조하세요.

Python에 대한 일반적인 포괄적 트레이싱 설정 문서는 [Python 애플리케이션 트레이싱][2]을 참조하세요.

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- Git
- [SDK 요구 사항][4]을 충족하는 Python

## Agent 설치 {#install-the-agent}

머신에 Datadog Agent를 설치하지 않은 경우, [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Agent{{< /ui >}}][5]로 이동하여 운영 체제를 선택하세요. 예를 들어, 대부분의 Linux 플랫폼에서는 다음 스크립트를 실행하고 `<YOUR_API_KEY>`을 [Datadog API 키][3]로 바꿔 Agent를 설치할 수 있습니다.

{{< code-block lang="shell" >}}
DD_AGENT_MAJOR_VERSION=7 DD_API_KEY=<YOUR_API_KEY> DD_SITE="datadoghq.com" bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
{{< /code-block >}}

`datadoghq.com` 이외의 Datadog 사이트로 데이터를 보내려면 `DD_SITE` 환경 변수를 [Datadog 사이트][6]로 바꾸세요.

Agent가 컨테이너로부터 트레이스 데이터를 수신하도록 구성되었는지 확인하세요. [구성 파일][15]을 열고 `apm_config:`의 주석이 해제되어 있는지, 그리고 `apm_non_local_traffic`의 주석이 해제되어 있고 `true`로 설정되어 있는지 확인하세요.


호스트에 Agent가 이미 설치되어 있다면 버전이 7.28 이상인지 확인하세요. Python 애플리케이션을 추적하기 위해 `ddtrace`을 사용하는 데 필요한 Datadog Agent의 최소 버전은 [SDK 개발자 문서][7]에 설명되어 있습니다.


## 샘플 Docker 기반 Python 애플리케이션 설치 {#install-the-sample-dockerized-python-application}

이 튜토리얼의 코드 샘플은 GitHub의 [github.com/Datadog/apm-tutorial-python][9]에 있습니다. 시작하려면 저장소를 복제합니다.

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-python.git
{{< /code-block >}}

이 저장소에는 Docker 컨테이너 내에서 실행되도록 사전 구성된 다중 서비스 Python 애플리케이션이 포함되어 있습니다. 샘플 앱은 데이터를 추가하고 변경하기 위한 REST API가 있는 기본 노트 앱입니다.

### 샘플 애플리케이션 시작 및 테스트 {#starting-and-exercising-the-sample-application}

1. 다음 명령을 실행하여 애플리케이션의 컨테이너를 빌드합니다.

   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build notes_app
{{< /code-block >}}

2. 컨테이너 시작:

   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up db notes_app
{{< /code-block >}}

   터미널에 다음 출력이 표시되면 애플리케이션을 사용할 준비가 된 것입니다:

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

   `docker ps` 명령으로 컨테이너를 확인하여 실행 중인지 검증할 수도 있습니다.

3.  다른 터미널을 열고 API 요청을 보내 앱을 테스트합니다. 노트 애플리케이션은 다른 컨테이너에서 실행 중인 Postgres 데이터베이스에 데이터를 저장하는 REST API입니다. 몇 가지 명령을 보냅니다.

`curl -X GET 'localhost:8080/notes'`
: `{}`

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes'`
: `{"1", "hello"}`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: `(1, UpdatedNote)`

`curl -X DELETE 'localhost:8080/notes?id=1'`
: `Deleted`

### 애플리케이션 중단 {#stop-the-application}

애플리케이션이 실행되는 것을 확인한 후, 트레이싱을 활성화할 수 있도록 중단합니다.

1. 컨테이너 중단:
   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml down
{{< /code-block >}}

2. 컨테이너 제거:
   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml rm
{{< /code-block >}}

## 트레이싱 활성화 {#enable-tracing}

이제 작동하는 Python 애플리케이션이 준비되었으므로, 트레이싱을 활성화하도록 구성합니다.

1. 프로젝트에 Python 트레이싱 패키지를 추가합니다. `apm-tutorial-python/requirements.txt` 파일을 열고 `ddtrace`이 목록에 없으면 추가합니다.

   ```
   flask==2.2.2
   psycopg2-binary==2.9.3
   requests==2.28.1
   ddtrace
   ```

2. 노트 애플리케이션의 Dockerfile인 `docker/host-and-containers/exercise/Dockerfile.notes`에서 애플리케이션을 시작하는 CMD 명령을 `ddtrace` 패키지를 사용하도록 변경합니다.

   ```
   # Run the application with Datadog
   CMD ["ddtrace-run", "python", "-m", "notes_app.app"]
   ```

   이렇게 하면 Datadog 서비스를 사용하도록 애플리케이션이 자동으로 계측됩니다.

3. 서로 다른 버전과 배포 환경에서 추적된 서비스를 식별하는 [Universal Service Tags][10]를 적용하면 Datadog에서 서비스 간의 연관성을 파악하고 태그를 검색 및 필터링에 사용할 수 있습니다. Unified Service Tagging에 사용되는 세 가지 환경 변수는 `DD_SERVICE`, `DD_ENV`, `DD_VERSION`입니다. Dockerfile에 다음 환경 변수를 추가합니다.

   ```
   ENV DD_SERVICE="notes"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. Universal Service Tags에 해당하는 Docker 레이블을 추가합니다. 이렇게 하면 애플리케이션이 실행될 때 Docker 메트릭도 가져올 수 있습니다.

   ```
   LABEL com.datadoghq.tags.service="notes"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

설정이 올바른지 확인하려면 Dockerfile을 샘플 저장소의 솔루션 파일인 `docker/host-and-containers/solution/Dockerfile.notes`과 비교합니다.

## Agent에 트레이스를 보내도록 컨테이너 구성 {#configure-the-container-to-send-traces-to-the-agent}

1. 컨테이너용 compose 파일인 `docker/host-and-containers/exercise/docker-compose.yaml`을 엽니다.

2. `notes_app` 컨테이너 섹션에 환경 변수 `DD_AGENT_HOST`을 추가하고 Agent 컨테이너의 호스트 이름을 지정합니다:
   ```yaml
       environment:
        - DD_AGENT_HOST=host.docker.internal
   ```

3. **Linux의 경우**: Docker의 내부 네트워크에서 통신할 수 있도록 compose 파일에 `extra_host`을 추가합니다. compose 파일의 `notes-app` 섹션은 대략 다음과 같아야 합니다.

   ```yaml
     notes_app:
       container_name: notes
       restart: always
       build:
          context: ../../..
          dockerfile: docker/host-and-containers/exercise/Dockerfile.notes
       ports:
          - "8080:8080"
       depends_on:
          - db
       extra_hosts:                             # Linux only configuration
         - "host.docker.internal:host-gateway"  # Linux only configuration
      environment:
         - DB_HOST=test_postgres                 # the Postgres container
         - CALENDAR_HOST=calendar                # the calendar container
         - DD_AGENT_HOST=host.docker.internal    # the Agent running on the local machine using docker network
   ```


설정이 올바른지 확인하려면 `docker-compose.yaml` 파일을 샘플 저장소의 솔루션 파일인 `docker/host-and-containers/solution/docker-compose.yaml`와 비교합니다.

## Agent 시작 {#start-the-agent}

호스트에서 Agent 서비스를 시작합니다. 명령어는 [운영 체제에 따라 다릅니다][14]. 예를 들면 다음과 같습니다.

macOS
: `launchctl start com.datadoghq.agent`

Linux
: `sudo service datadog-agent start`

[{{< ui >}}Events{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][8]으로 이동하고, 필요한 경우 `Datadog` 소스 패싯으로 필터링하여 호스트에 Agent가 설치되었음을 확인하는 이벤트를 찾아 Agent가 실행 중이며 Datadog에 데이터를 보내는지 확인합니다.

{{< img src="tracing/guide/tutorials/tutorial-python-host-agent-verify.png" alt="Agent가 호스트에 설치되었음을 알리는 Datadog 메시지가 표시된 Event Explorer" style="width:70%;" >}}

<div class="alert alert-info">몇 분이 지나도 Datadog({{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Host map{{< /ui >}} 아래)에서 호스트가 보이지 않으면, <a href="https://app.datadoghq.com/organization-settings/api-keys">{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}</a>에서 확인할 수 있는 조직의 올바른 API 키를 사용했는지 확인하세요.</div>


## 컨테이너를 실행하여 자동 트레이싱 확인{#launch-the-containers-to-see-automatic-tracing}

SDK가 설치되고 Agent가 실행 중이므로 애플리케이션을 재시작하여 트레이스 수신을 시작합니다. 다음 명령을 실행합니다.

```
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up db notes_app
```

애플리케이션이 실행 중인 상태에서 curl 요청을 몇 개 보냅니다.

`curl -X POST 'localhost:8080/notes?desc=hello'`
: `(1, hello)`

`curl -X GET 'localhost:8080/notes?id=1'`
: `(1, hello)`

`curl -X PUT 'localhost:8080/notes?id=1&desc=UpdatedNote'`
: `(1, UpdatedNote)`

`curl -X DELETE 'localhost:8080/notes?id=1'`
: `Deleted`

잠시 기다린 후 Datadog의 [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]로 이동하면 API 호출에 해당하는 트레이스 목록을 볼 수 있습니다.

{{< img src="tracing/guide/tutorials/tutorial-python-container-traces.png" alt="APM Trace Explorer의 샘플 앱에서 발생한 트레이스" style="width:100%;" >}}

몇 분이 지나도 트레이스가 보이지 않으면 Traces Search 필드의 필터를 모두 지우세요(사용하지 않는 `ENV`와 같은 환경 변수로 필터링되는 경우가 있습니다).

### 트레이스 검사{#examine-a-trace}

Traces 페이지에서 `POST /notes` 트레이스를 클릭하면 각 스팬이 완료되는 데 걸린 시간과 스팬이 완료되기 전에 발생한 다른 스팬을 보여주는 플레임 차트를 볼 수 있습니다. 그래프 상단의 막대는 이전 화면에서 선택한 스팬입니다(이 경우 노트 애플리케이션으로의 초기 진입점).

막대의 너비는 완료까지 걸린 시간을 나타냅니다. 더 낮은 깊이의 막대는 더 높은 깊이의 막대가 지속되는 동안 완료되는 스팬을 나타냅니다.

`POST` 트레이스의 플레임 차트는 대략 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-python-container-post-flame.png" alt="POST 트레이스의 플레임 차트" style="width:100%;" >}}

`GET /notes` 트레이스는 다음과 같습니다.

{{< img src="tracing/guide/tutorials/tutorial-python-container-get-flame.png" alt="GET 트레이스의 플레임 차트" style="width:100%;" >}}


## Python 애플리케이션에 사용자 지정 계측 추가 {#add-custom-instrumentation-to-the-python-application}

자동 계측은 편리하지만, 때로는 더 세밀한 스팬이 필요할 수 있습니다. Datadog의 Python DD Trace API를 사용하면 주석이나 코드를 사용하여 코드 내에서 스팬을 지정할 수 있습니다.

다음 단계에서는 코드에 주석을 추가하여 몇 가지 샘플 메서드를 추적하는 방법을 안내합니다.

1. `notes_app/notes_helper.py`를 엽니다.
2. 다음 import를 추가합니다.
   {{< code-block lang="python" >}}
from ddtrace import tracer{{< /code-block >}}

3. `NotesHelper` 클래스 내부에 `notes_helper`이라는 추적기 래퍼를 추가하여 `notes_helper.long_running_process` 메서드의 작동 방식을 더 자세히 확인하세요.
   {{< code-block lang="python" >}}class NotesHelper:

    @tracer.wrap(service="notes_helper")
    def long_running_process(self):
        time.sleep(.3)
        logging.info("Hello from the long running process")
        self.__private_method_1(){{< /code-block >}}

    이제 추적기가 래핑된 함수 이름(이 경우 `long_running_process`)으로 리소스를 자동으로 레이블 지정합니다.

4. 다음 명령을 실행하여 컨테이너를 다시 빌드하세요.
   {{< code-block lang="sh" >}}
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build notes_app
docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up db notes_app
{{< /code-block >}}
4. 일부 HTTP 요청, 특히 `GET` 요청을 다시 보냅니다.
5. Trace Explorer에서 새로운 `GET` 요청 중 하나를 클릭하여 다음과 같은 플레임 차트를 확인하세요.

   {{< img src="tracing/guide/tutorials/tutorial-python-container-custom-flame.png" alt="사용자 지정 계측이 포함된 GET 트레이스의 플레임 차트" style="width:100%;" >}}

   `get_notes` 함수에 사용자 지정 추적이 적용된 후 스택 트레이스의 세부 정보가 더 많아진 것을 확인하세요.

자세한 내용은 [사용자 지정 계측][12]을 참조하세요.

## 분산 트레이스를 확인하기 위한 두 번째 애플리케이션 추가 {#add-a-second-application-to-see-distributed-traces}

단일 애플리케이션을 추적하는 것도 좋은 시작이지만, 추적의 진정한 가치는 요청이 서비스 간에 어떻게 흐르는지 확인하는 데 있습니다. 이를 _분산 추적_이라고 합니다.

샘플 프로젝트에는 호출될 때마다 임의의 날짜를 반환하는 `calendar_app`이라는 두 번째 애플리케이션이 포함되어 있습니다. Notes 애플리케이션의 `POST` 엔드포인트에는 `add_date`이라는 두 번째 쿼리 매개변수가 있습니다. 이 매개변수가 `y`로 설정되면 Notes는 캘린더 애플리케이션을 호출하여 노트에 추가할 날짜를 가져옵니다.

1. 이전에 notes 앱에 대해 수행한 것처럼 Dockerfile의 시작 명령에 `dd_trace`을 추가하여 캘린더 앱의 추적을 구성하세요. `docker/host-and-containers/exercise/Dockerfile.calendar`를 열고 다음과 같이 CMD 라인을 업데이트하세요.
   ```
   CMD ["ddtrace-run", "python", "-m", "calendar_app.app"]
   ```

3. notes 앱에 적용한 것처럼 Universal Service Tags를 적용하세요. `Dockerfile.calendar` 파일에 다음 환경 변수를 추가합니다.

   ```
   ENV DD_SERVICE="calendar"
   ENV DD_ENV="dev"
   ENV DD_VERSION="0.1.0"
   ```

4. 다시 한번, Universal Service Tags에 해당하는 Docker 레이블을 추가하여 애플리케이션이 실행될 때 Docker 메트릭도 가져올 수 있도록 합니다.

   ```
   LABEL com.datadoghq.tags.service="calendar"
   LABEL com.datadoghq.tags.env="dev"
   LABEL com.datadoghq.tags.version="0.1.0"
   ```

2. 이전에 notes 앱에서 했던 것처럼, Agent 컨테이너 호스트 이름인 `DD_AGENT_HOST`를 캘린더 애플리케이션 컨테이너에 추가하여 올바른 위치로 추적이 전송되도록 합니다. `docker/host-and-containers/exercise/docker-compose.yaml` 파일을 열고 `calendar_app` 섹션에 다음 줄을 추가합니다.

   ```yaml
       environment:
        - DD_AGENT_HOST=host.docker.internal
   ```
   또한 Linux를 사용하는 경우 `extra_host`도 추가합니다.

   ```yaml
       extra_hosts:
         - "host.docker.internal:host-gateway"
   ```


   설정이 올바른지 확인하려면 샘플 저장소의 `docker/host-and-containers/solution` 디렉터리에 제공된 Dockerfile 및 `docker-config.yaml` 파일과 설정을 비교하세요.

5. 컨테이너를 다시 시작하여 다중 서비스 애플리케이션을 빌드합니다. 먼저 실행 중인 모든 컨테이너를 중지합니다.
   ```
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml down
   ```

   그런 다음 아래 명령을 실행하여 컨테이너를 시작합니다.
   ```
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up
   ```

6. `add_date` 매개변수를 사용하여 POST 요청을 보냅니다.

`curl -X POST 'localhost:8080/notes?desc=hello_again&add_date=y'`
: `(2, hello_again with date 2022-11-06)`


7. Trace Explorer에서 가장 최근 트레이스를 클릭하여 두 서비스 간의 분산 트레이스를 확인합니다.

   {{< img src="tracing/guide/tutorials/tutorial-python-container-distributed.png" alt="분산 트레이스의 플레임 차트" style="width:100%;" >}}

## 사용자 지정 계측 추가 {#add-more-custom-instrumentation}

코드를 사용하여 사용자 지정 계측을 추가할 수 있습니다. 트레이스를 더 자세히 확인하기 위해 캘린더 서비스를 추가로 계측한다고 가정해 보겠습니다.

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
                    note_date = requests.get(f"https://{CALENDAR_HOST}/calendar")
                    note_date = note_date.text
                    desc = desc + " with date " + note_date
                    print(desc)
                except Exception as e:
                    print(e)
                    raise IOError("Cannot reach calendar service.")
        note = Note(description=desc, id=None)
        return self.db.create_note(note){{< /code-block >}}

4. 컨테이너를 다시 빌드합니다.
   ```
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml build notes_app
   docker-compose -f docker/host-and-containers/exercise/docker-compose.yaml up
   ```

5. `add_date` 인수를 사용하여 HTTP 요청, 특히 `POST` 요청을 몇 개 더 보냅니다.
6. Trace Explorer에서 새로운 `POST` 트레이스 중 하나를 클릭하여 여러 서비스에 걸친 사용자 지정 트레이스를 확인하세요.
   {{< img src="tracing/guide/tutorials/tutorial-python-container-cust-dist.png" alt="사용자 지정 계측이 포함된 분산 트레이스의 플레임 차트" style="width:100%;" >}}
   `notes_helper.another_process`로 레이블이 지정된 새 스팬을 확인하세요.

트레이스가 예상대로 수신되지 않으면 `ddtrace` Python 패키지에서 디버그 모드를 설정하세요. 자세한 내용은 [디버그 모드 활성화][13]를 읽어보세요.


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
[10]: /ko/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /ko/tracing/trace_collection/custom_instrumentation/python/
[13]: /ko/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /ko/agent/configuration/agent-commands/?tab=agentv6v7#start-the-agent
[15]: /ko/agent/configuration/agent-configuration-files/?tab=agentv6v7
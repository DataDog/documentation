<!--
C/C++/Rust (ddprof) profiler setup — self-contained.
Includes its own Requirements, Installation, and Configuration sections.
-->

{% alert level="danger" %}
`ddprof`는 미리 보기로 제공되고 있습니다. Datadog은 프로덕션 환경에 배포하기 전에 민감한 정보를 다루지 않는 환경에서 프로파일러를 평가할 것을 권장합니다.
{% /alert %}

컴파일된 언어용 네이티브 프로파일러(`ddprof`)는 OS 수준의 API를 사용하여 프로파일링 데이터를 수집합니다. C, C++, Rust와 같이 컴파일된 언어로 작성된 애플리케이션에 적합합니다.
`ddprof`에서 전송된 프로필은 Datadog 웹 앱의 _native_ 런타임 아래에 표시됩니다.

## 요구 사항 {% #requirements %}

모든 언어의 최소 및 권장 런타임과 트레이서 버전 요약은 [지원되는 언어 및 트레이서 버전][1]을 참조하세요.

지원되는 운영 체제
: Linux(glibc 또는 musl)

지원되는 아키텍처
: `amd64` 또는 `arm64` 프로세서

Serverless
: `ddprof`는 AWS Lambda와 같은 서버리스 플랫폼에서 지원되지 않습니다.

OS 설정
: `perf_event_paranoid` 커널 설정값이 2 이하여야 합니다([문제 해결][2] 참조).

디버깅 정보
: 기호를 사용할 수 있어야 합니다. 기호 표가 제거된 경우 프로파일러는 사람이 읽을 수 있는 함수 이름을 제공할 수 없습니다.

## 설치 {% #installation %}

프로파일러는 독립 실행 파일 또는 라이브러리로 사용할 수 있습니다. 라이브러리로 사용하려면 [라이브러리 설치 지침](#library)으로 건너뛰세요.

### 독립 실행형 {% #standalone %}

1. 최신 [`ddprof` 릴리스][3]를 다운로드합니다. 예를 들어 `amd64`(`x86_64`이라고도 함) 플랫폼의 최신 릴리스를 가져오는 방법 중 하나는 다음과 같습니다.

   ```bash
   curl -Lo ddprof-linux.tar.xz https://github.com/DataDog/ddprof/releases/latest/download/ddprof-amd64-linux.tar.xz
   tar xvf ddprof-linux.tar.xz
   mv ddprof/bin/ddprof INSTALLATION_TARGET
   ```

   여기서 `INSTALLATION_TARGET` 변수는 `ddprof` 바이너리를 저장할 위치를 지정합니다. 다음 예시에서는 `INSTALLATION_TARGET` 값이 `./ddprof`로 설정되어 있다고 가정합니다.

   `aarch64` 플랫폼의 경우 `amd64` 대신 `arm64`를 사용하세요.

2. 프로파일러를 포함하도록 서비스 호출을 수정합니다. 기존에 사용하던 명령은 `ddprof` 실행 파일의 마지막 인수로 전달됩니다.

   {% tabs %}

   {% tab label="환경 변수" %}
   ```bash
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   ./ddprof myapp --arg1 --arg2
   ```

   {% alert %}
   예를 들어, 일반적으로 셸 내장 명령어를 사용하여 애플리케이션을 실행하는 경우

   ```bash
   exec myapp --arg1 --arg2
   ```

   해당 내장 명령으로 `ddprof`를 대신 실행해야 합니다.

   ```bash
   export DD_ENV=prod
   export DD_SERVICE=my-web-app
   export DD_VERSION=1.0.3
   exec ./ddprof myapp --arg1 --arg2
   ```
   {% /alert %}
   {% /tab %}

   {% tab label="파라미터" %}
   ```bash
   ./ddprof --environment prod --service my-web-app --service_version 1.0.3 myapp --arg1 --arg2
   ```

   {% alert %}
   예를 들어, 일반적으로 셸 내장 명령어를 사용하여 애플리케이션을 실행하는 경우

   ```bash
   exec myapp --arg1
   ```

   해당 내장 명령으로 `ddprof`를 대신 실행해야 합니다.

   ```bash
   exec ./ddprof --environment prod --service my-web-app --service_version 1.0.3 myapp --arg1 --arg2
   ```
   {% /alert %}
   {% /tab %}

   {% /tabs %}

3. 애플리케이션을 시작한 후 몇 분이 지나면 [Datadog APM > Profiler 페이지][4]에 프로필이 표시됩니다. 표시되지 않으면 [문제 해결][5] 가이드를 참조하세요.

### 라이브러리 {% #library %}

이 라이브러리는 C API를 노출합니다.

1. 라이브러리 지원이 포함된 [ddprof][3] 릴리스(v0.8.0 이상)를 다운로드하고 tarball의 압축을 풉니다. 예를 들면 다음과 같습니다.

   ```bash
   curl -Lo ddprof-linux.tar.xz https://github.com/DataDog/ddprof/releases/latest/download/ddprof-amd64-linux.tar.xz
   tar xvf ddprof-linux.tar.xz --directory /tmp
   ```

2. 코드에서 릴리스와 함께 제공되는 `_dd_profiling.h_` 헤더에 정의된 `ddprof_start_profiling()` 인터페이스를 사용하여 프로파일러를 시작합니다. 프로그램이 닫히면 프로파일러가 자동으로 중지됩니다. 프로파일러를 수동으로 중지하려면 함수가 블로킹되는 최대 시간을 밀리초 단위로 지정하는 `ms` 파라미터와 함께 `ddprof_stop_profiling(ms)`을 사용하세요. 다음은 C 언어로 작성된 독립 실행형 예제(`profiler_demo.c`)입니다.

   ```cpp
   #include <stdlib.h>
   #include "dd_profiling.h"

   int foo(void) {
     int n = 0;
     for (int i = 0; i < 1000; i++) {
       n += 1;
     }
     return n;
   }

   int main(void) {
     // Initialize and start the Datadog profiler. Uses agent defaults if not
     // specified
     setenv("DD_ENV", "prod", 1);
     setenv("DD_SERVICE", "c_testservice", 1);
     setenv("DD_VERSION", "1.0.3", 1);
     ddprof_start_profiling();

     // Do some work
     for (int i = 0; i < 1e6; i++) {
       foo();
     }
     return 0;
   }
   ```

3. 압축을 푼 디렉터리의 `include` 및 `lib` 하위 디렉터리를 빌드 시스템에 전달하고 `libdd_profiling`을 링크하세요. 위 예시의 경우 다음과 같습니다.

   ```bash
   gcc -I/tmp/ddprof/include -L/tmp/ddprof/lib profiler_demo.c -o profiler_demo -ldd_profiling
   ```

### 공유 라이브러리 배포 {% #deploying-the-shared-library %}

공유 라이브러리는 시스템의 라이브러리 검색 경로에 있어야 합니다. 그렇지 않으면 애플리케이션이 시작되지 않습니다. 앞의 예시에 적용하면 다음과 같은 오류가 발생합니다.

```bash
./profiler_demo
./profiler_demo: error while loading shared libraries: libdd_profiling.so: cannot open shared object file: No such file or directory
```

정적 라이브러리를 링크하면 이 문제를 방지할 수 있습니다.

#### 라이브러리 설치 {% #installing-the-library %}

기존 검색 디렉터리 중 하나에 라이브러리를 복사하여 검색 경로에 추가하세요. 검색 디렉터리를 확인하려면 Linux 시스템에서 다음을 실행하세요.

```bash
ld --verbose | grep SEARCH_DIR | tr -s ' ;' \\n
```

#### 검색 디렉터리 추가 {% #appending-a-search-directory %}

`LD_LIBRARY_PATH` 환경 변수를 사용하여 런타임 링커에 검색 경로를 추가하세요. 앞에서 사용한 디렉터리 구조를 적용한 예시는 다음과 같습니다.

```bash
export LD_LIBRARY_PATH=$LD_LIBRARY_PATH:/tmp/ddprof/lib
```

## 구성 {% #configuration %}

`environment`, `service` 및 `service_version` 설정은 프로파일링 UI에서 사용되므로 권장됩니다.

[전체 매개변수 목록][6]을 참조하거나 명령줄을 사용하세요.

```bash
ddprof --help
```

### 로깅 {% #logging %}

여러 엔드포인트 중 하나에 로그를 기록하도록 구성할 수 있습니다.
- `stdout`은 로그를 표준 출력 스트림(기본값)에 출력합니다.
- `stderr` 로그를 표준 오류 스트림으로 출력합니다.
- `syslog` RFC 3164 사양을 준수하려고 시도하며 로그를 syslog에 게시합니다.
- `disable`는 로그를 완전히 비활성화합니다.
- 그 밖의 값은 파일 경로로 처리하며 `/`로 시작하면 절대 경로로 지정됩니다.

### 전역 모드 {% #global %}

실행 중인 모든 프로세스를 계측하려면 `--global` 옵션을 사용해 볼 수 있습니다.
전역 모드는 디버깅 용도로 제공됩니다. 이를 위해서는 높은 권한이 필요합니다. 설정에 따라 루트 권한으로 실행하거나 `CAP_PERFMON` 또는 `CAP_SYSADMIN`을 부여하거나, `perf_event_paranoid`를 `-1`로 설정해야 할 수 있습니다.

```bash
./ddprof --environment staging --global --service_version full-host-profile
```

대부분의 구성에서는 프로파일러의 PID 네임스페이스에서 볼 수 있는 모든 프로세스가 계측 대상에 해당합니다.

[1]: /ko/profiler/enabling/supported_versions/
[2]: /ko/profiler/profiler_troubleshooting
[3]: https://github.com/DataDog/ddprof/releases
[4]: https://app.datadoghq.com/profiling
[5]: /ko/profiler/profiler_troubleshooting/ddprof/
[6]: https://github.com/DataDog/ddprof/blob/main/docs/Commands.md

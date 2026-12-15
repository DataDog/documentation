---
code_lang_weight: 90
further_reading:
- link: /tracing/troubleshooting
  tag: 설명서
  text: APM 문제 해결
private: true
title: 컴파일된 언어용 네이티브 프로파일러 문제 해결
type: multi-code-lang
---
<div class="alert alert-danger">
<code>ddprof</code> 는 미리 보기로 제공되고 있습니다. 프로덕션 환경에 배포하기 전에 민감한 정보를 다루지 않는 환경에서 프로파일러를 평가하는 것이 좋습니다.
</div>

## 프로필 검색 페이지에서 누락된 프로필 {#missing-profiles-in-the-profile-search-page}

프로파일러를 구성했는데 프로필 검색 페이지에 프로필이 표시되지 않으면 자세한 로깅(`-l debug`)을 켜고 [지원 티켓을 여세요][1]. 지원 티켓에 다음 정보와 함께 로그 파일을 포함해 주세요.

- Linux 커널 버전(`uname -r`)
- libc 버전(`ldd --version`)
- `/proc/sys/kernel/perf_event_paranoid`의 값
- 프로파일러 및 애플리케이션 인수를 포함한 전체 명령줄

아래 섹션에는 잠재적인 설정 문제가 나열되어 있습니다.

### '<ERROR\>Error calling perfopen on watcher' {#error-calling-perfopen-on-watcher}

이 오류는 일반적으로 프로파일러를 실행할 권한이 충분하지 않을 때 발생합니다. 가장 일반적인 원인은 필수 운영 체제 기능이 비활성화되어 프로파일링이 실패하는 것입니다. 이는 일반적으로 호스트 수준 구성이며, 개별 포드 또는 컨테이너 수준에서는 설정할 수 없습니다.

재시작 후에도 `perf_event_paranoid`가 유지되도록 설정하는 방법은 배포판에 따라 다릅니다. 진단 단계로 다음을 시도해 보세요.

```shell
echo 1 | sudo tee /proc/sys/kernel/perf_event_paranoid
```

**참고**: 이는 `/proc/sys/kernel/perf_event_paranoid` 객체가 존재하고 쓰기 가능한 마운트 네임스페이스에서 실행해야 합니다. 컨테이너 내에서 이 설정은 호스트로부터 상속됩니다.

`perf_event_paranoid` 값을 재정의하는 데 사용할 수 있는 두 가지 기능은 다음과 같습니다.
- `CAP_SYS_ADMIN`: 많은 권한을 추가하므로 권장되지 않을 수 있습니다.
- `CAP_PERFMON`: BPF 및 `perf_event_open` 기능을 추가합니다(Linux v5.8 이상에서 사용 가능).

흔하지 않은 몇 가지 권한 문제가 있습니다.
- 프로파일러가 일부 컨테이너 런타임에서 허용되지 않는 `perf_event_open()` syscall에 의존합니다. 이 경우에 해당하는지 확인하려면 관련 설명서를 참조하세요.
- 일부 seccomp 프로필은 `perf_event_open()`을 금지합니다. 시스템이 해당 구성을 실행 중인 경우 프로파일러를 실행하지 못할 수 있습니다.

### '<ERROR\>Could not mmap memory for watcher' {#could-not-mmap-memory-for-watcher}

프로파일러가 작동하려면 고정된 메모리가 필요합니다. 이 유형의 메모리는 커널 설정에 의해 제한됩니다. `ulimit -l`을 사용하여 현재 설정을 조회할 수 있습니다. 다음 기능을 사용하여 이 제한을 우회할 수 있습니다.
- `CAP_IPC_LOCK`: 잠긴 메모리 사용을 허용합니다(메모리 페이징 제외).

### '<WARNING\>Could not finalize watcher' {#could-not-finalize-watcher}

시스템이 프로파일러를 위해 충분한 잠긴 메모리를 할당할 수 없을 때 이 경고가 발생할 수 있습니다. 이는 동일한 호스트에서 많은 컨테이너화된 서비스가 개별적으로 계측되는 경우와 같이 특정 호스트에서 너무 많은 프로파일러 인스턴스가 활성화되어 있을 때 가장 흔하게 발생합니다. `mlock()` 메모리 제한을 늘리거나 계측되는 애플리케이션 수를 줄여 이 문제를 해결할 수 있습니다.

다른 프로파일링 도구도 동일한 제한에 영향을 줄 수 있습니다.

### '<WARNING\>Failure to establish connection' {#failure-to-establish-connection}

이 오류는 일반적으로 프로파일러가 Datadog Agent에 연결할 수 없음을 의미합니다. 구성 로깅(`--show_config`)을 활성화하여 프로파일러가 업로드에 사용하는 호스트 이름과 포트 번호를 식별하세요. 또한 오류 메시지의 내용에 사용된 호스트 이름과 포트가 전달될 수 있습니다. 이러한 값을 Agent 구성과 비교하세요. Agent의 URL 구성 방법에 대한 자세한 내용은 프로파일러의 도움말 섹션(`ddprof --help`)을 확인하세요.

## 비어 있거나 데이터가 부족한 프로필 {#profiles-are-empty-or-sparse}

프로필의 루트는 애플리케이션의 바이너리로 주석이 추가된 프레임입니다.  이 프레임에 상당한 CPU 시간이 표시되지만 하위 프레임이 없는 경우 다음을 고려하세요.
- 제거된 바이너리에는 사용 가능한 심볼이 없습니다. 제거되지 않은 바이너리 또는 축소되지 않은 컨테이너 이미지를 사용해 보세요.
- 특정 애플리케이션 및 라이브러리의 경우 해당 디버그 패키지를 설치하면 도움이 됩니다. 이는 리포지토리의 패키지 관리자 또는 유사 도구를 통해 설치된 서비스의 경우에 해당됩니다.

함수 이름이 있어야 할 자리에 `Anonymous`가 표시된다면 해석된 언어나 JIT가 적용된 언어를 사용 중일 수 있습니다. perf 맵 또는 JIT 덤프 정보 활성화를 고려해 보세요.

프로필이 비어 있거나('No CPU time reported') 프레임이 거의 없을 수 있습니다. 애플리케이션에 어느 정도 부하가 걸려 있는지 확인하세요. 프로파일러는 계측된 애플리케이션이 CPU에서 예약되어 있을 때만 활성화됩니다.

## 공유 라이브러리 로드 중 오류 발생 {#error-while-loading-shared-libraries}

컴파일된 언어용 Continuous Profiler를 동적 라이브러리로 사용할 때 다음 오류와 함께 애플리케이션이 실행되지 않을 수 있습니다.

```
error while loading shared libraries: libdd_profiling.so: cannot open shared object file: No such file or directory
```

이는 애플리케이션을 빌드할 때 `libdd_profiling.so`를 종속성으로 사용했지만 런타임 시 종속성을 조정하는 과정에서 이를 찾을 수 없을 때 발생합니다. 다음 중 하나를 수행하여 이 문제를 해결할 수 있습니다.

- 정적 라이브러리를 사용하여 애플리케이션을 다시 빌드하세요. 일부 빌드 시스템에서는 동적 라이브러리 또는 정적 라이브러리의 선택이 모호할 수 있으므로 `ldd`를 사용하여 결과 바이너리에 `libdd_profiling.so`에 대한 원치 않는 동적 종속성이 포함되는지 여부를 확인하세요.
- `libdd_profiling.so`를 동적 링커의 검색 경로에 있는 디렉터리 중 하나로 복사하세요. 대부분의 Linux 시스템에서 `ld --verbose | grep SEARCH_DIR | tr -s ' ;' \\n`을 실행하여 이러한 디렉터리의 목록을 가져올 수 있습니다.


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/help/
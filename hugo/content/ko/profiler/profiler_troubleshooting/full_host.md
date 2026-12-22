---
further_reading:
- link: profiler/enabling/full_host
  tag: 설명서
  text: Full-Host Profiler 활성화
- link: https://github.com/DataDog/datadog-agent/tree/main/cmd/host-profiler/deploy
  tag: 소스 코드
  text: Full-Host Profiler 배포 지침
private: true
title: Full-Host Profiler 문제 해결
---
이 페이지를 사용하여 시작되지 않는 포드, Datadog에 나타나지 않는 프로필, 누락된 함수 이름과 같은 일반적인 Full-Host Profiler 문제를 진단하세요. 이 단계는 Datadog Agent 및 OpenTelemetry 배포 경로를 모두 다룹니다.

## Full-Host Profiler 로그 찾기 {#find-the-full-host-profiler-logs}

Full-Host Profiler가 포함된 포드가 예상 노드에서 실행 중인지 확인합니다.

```shell
kubectl get pods -n <NAMESPACE> -o wide
```

Datadog Agent 배포 경로를 사용하는 경우, Full-Host Profiler는 Agent DaemonSet의 사이드카로 실행됩니다. OpenTelemetry 배포 경로를 사용하는 경우, 자체 OpenTelemetry Collector DaemonSet에서 실행됩니다.

사용한 배포 경로의 로그를 확인합니다.

Datadog Agent 배포 경로의 경우 Full-Host Profiler 사이드카 컨테이너를 사용합니다.

```shell
kubectl logs -n <NAMESPACE> <DATADOG_AGENT_POD_NAME> -c host-profiler
```

OpenTelemetry 배포 경로의 경우, 포드에 단일 컨테이너가 있습니다:

```shell
kubectl logs -n <NAMESPACE> <POD_NAME>
```

API 키 오류, 엔드포인트 오류, 네트워크 오류, 권한 오류 또는 Collector 구성 유효성 검사 실패를 확인합니다.

## 포드가 시작되지 않음 {#pod-does-not-start}

포드 이벤트를 검사합니다.

```shell
kubectl describe pod -n <NAMESPACE> <POD_NAME>
```

일반적인 원인:

- **이미지 풀 오류**: 값 또는 매니페스트의 미리 보기 이미지 태그가 올바른지, 그리고 클러스터가 `registry.datadoghq.com`에서 이미지를 가져올 수 있는지 확인합니다.
- **API 키 보안 비밀 누락**: 예시 OpenTelemetry 배포 경로의 경우, `datadog-secret` 보안 비밀이 Full-Host Profiler와 동일한 네임스페이스에 존재하며 `api-key` 키를 포함하는지 확인합니다. 값을 표시하지 않고 키가 있는지 확인하는 방법:

  ```shell
  kubectl get secret -n <NAMESPACE> datadog-secret \
    -o jsonpath='{.data.api-key}' | wc -c
  ```

  `0`보다 큰 값은 인코딩된 키가 있음을 의미합니다.

- **클러스터 보안 정책**: 호스트 전체 eBPF 프로파일링에는 `hostPID: true`, 호스트 커널 마운트 및 eBPF 관련 Linux 기능을 포함한 호스트 수준 액세스 권한이 필요합니다. 클러스터에서 Pod Security Admission, OPA Gatekeeper, Kyverno 또는 다른 승인 컨트롤러를 사용하는 경우, 사용 중인 배포 경로의 설정을 허용하는지 확인합니다. Full-Host Profiler는 권한 있는 컨테이너로 실행되지 않습니다.
- **SELinux 프로필 오류**: 배포 예제에서는 `spc_t` SELinux 유형을 사용합니다. 해당 유형을 환경에서 사용할 수 없는 경우, 사용 중인 배포판과 보안 정책에서 지원하는 동등한 유형으로 교체합니다. 배포 경로에 대한 `seLinuxOptions` 설정은 [Full-Host Profiler 배포 지침][1]을 참조하세요. 교체 시 Full-Host Profiler에 필요한 호스트 및 프로세스 액세스가 허용되어야 합니다.
- **Seccomp 또는 AppArmor 프로필 오류**: OpenTelemetry 배포 경로에서는 초기화 컨테이너가 seccomp 프로필을 자동으로 설치합니다. 포드가 초기화 단계에서 멈춘 경우, 초기화 컨테이너의 로그를 검사합니다. Datadog Operator 미리 보기 경로에서 seccomp는 선택 사항이며, 활성화하려면 수동으로 프로비저닝해야 합니다. AppArmor는 선택 사항입니다. 활성화하는 경우 Full-Host Profiler가 실행될 수 있는 모든 노드에 프로필이 로드되어 있는지 확인하십시오.
- **지원되지 않는 환경**: 이 미리 보기에는 호스트 수준 DaemonSet을 지원하는 Kubernetes 노드가 필요합니다. Serverless, 가상 노드 및 제한된 노드 환경은 지원되지 않습니다. [지원되는 환경][2]을 참조하세요.

## Datadog에 프로필이 나타나지 않음 {#profiles-do-not-appear-in-datadog}

프로필은 일반적으로 롤아웃이 완료된 후 몇 분 이내에 [Datadog Profiler][3] 페이지에 나타납니다.

프로필이 나타나지 않는 경우:

1. Full-Host Profiler 포드가 예상한 노드에서 실행 중인지 확인합니다.
2. Full-Host Profiler 로그에서 내보내기 또는 구성 오류를 확인합니다.
3. `DD_SITE`이 Datadog 사이트와 일치하는지 확인합니다. 예를 들어 `datadoghq.com`, `datadoghq.eu` 또는 기타 지원되는 [Datadog 사이트][4]를 사용합니다.
4. Datadog API 키를 Full-Host Profiler에서 사용할 수 있는지 확인합니다. OpenTelemetry 배포 경로는 구성된 보안 비밀에서 Datadog API 키를 읽습니다. Datadog Agent 배포 경로는 기본적으로 Agent 구성을 사용합니다.
5. 클러스터가 `https://otlp.<DD_SITE>`으로의 이그레스를 허용하는지 확인합니다. NetworkPolicy 또는 CiliumNetworkPolicy를 활성화한 경우, Datadog OTLP 이그레스를 허용하는지 확인합니다.
6. Datadog Profiler UI에서 선택된 시간 범위, 환경, 서비스 및 호스트 필터를 확인합니다.

## 프로필이 누락되었거나 잘못된 서비스 아래에 그룹화됨 {#profiles-are-missing-or-grouped-under-the-wrong-service}

일부 워크로드에는 프로필이 나타나지만 특정 프로세스에는 나타나지 않는 경우:

- 워크로드가 Full-Host Profiler DaemonSet이 예약된 노드에서 실행되는지 확인합니다.
- 프로세스가 샘플링 및 내보내기에 충분히 오래 실행되는지 확인합니다. 단기 실행 프로세스는 즉시 나타나지 않을 수 있습니다.
- 프로필이 예상한 서비스 아래에 나타나도록 워크로드에 `OTEL_SERVICE_NAME` 또는 `DD_SERVICE`을 설정합니다. 두 환경 변수가 모두 설정되지 않은 경우, Full-Host Profiler는 인터프리터 언어로 실행되는 워크로드의 `java` 또는 `python`과 같은 바이너리 이름에서 서비스 이름을 추론합니다.
- Datadog Profiler UI에서 더 세부적으로 필터링할 수 있도록 `DD_ENV` 및 `DD_VERSION`을 설정합니다.

## 함수 이름이 누락되었거나 읽기 어려움 {#function-names-are-missing-or-hard-to-read}

C, C++, Rust, Go와 같은 컴파일 언어의 경우, 읽기 쉬운 함수 이름을 위해 디버그 심볼이 필요합니다.

Full-Host Profiler는 로컬에서 사용 가능한 디버그 심볼을 Datadog에 업로드합니다. 프로덕션 바이너리에서 심볼이 제거된 경우, 빌드 아티팩트의 심볼을 별도로 업로드합니다. [디버그 심볼][5]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-agent/tree/main/cmd/host-profiler/deploy
[2]: /ko/profiler/enabling/full_host/#supported-environments
[3]: https://app.datadoghq.com/profiling
[4]: /ko/getting_started/site/
[5]: /ko/profiler/enabling/full_host/#debug-symbols
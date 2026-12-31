---
aliases:
- /ko/synthetics/private_locations/dimensioning
description: 컨테이너화된 프라이빗 로케이션의 크기 조정 요구 사항
further_reading:
- link: /synthetics/private_locations/monitoring
  tag: 설명서
  text: 프라이빗 위치 모니터링하기
title: 프라이빗 로케이션 크기 조정
---
<div class="alert alert-info">크기 조정 권장 사항은 컨테이너화된 프라이빗 로케이션을 위한 것입니다.</div>

## 개요 {#overview}

프라이빗 로케이션은 [API][1], [다단계 API][2] 및 [브라우저 테스트][3]를 실행할 수 있습니다. 브라우저 테스트는 API 및 다단계 API 테스트보다 리소스를 더 많이 사용합니다. 하나의 프라이빗 로케이션에서 여러 유형의 테스트를 실행할 수도 있습니다.

테스트 유형, 최대 테스트 실행 횟수 및 총 하드웨어 요구 사항을 정의하여 프라이빗 로케이션의 크기를 계산하고 여러 워커에 리소스를 분산하여 테스트 실행 효율성을 높일 수 있습니다.

크기 조정을 개선하려면 테스트 유형에 따라 테스트 할당을 분할합니다. 예를 들어, 일부 프라이빗 로케이션은 API 및 다단계 API 테스트만 실행하고 다른 프라이빗 로케이션은 브라우저 테스트만 실행하도록 할 수 있습니다.

### 전제 조건 {#prerequisites}

프라이빗 로케이션 크기 조정을 시작하려면 다음이 필요합니다.

1. 컨테이너 오케스트레이션과 프라이빗 로케이션을 실행하는 데 사용하는 특정 옵션에 대한 기본적인 이해.
2. 선택한 오케스트레이터와 함께 마운트되어 기본 프라이빗 로케이션 컨테이너에서 액세스할 수 있는 프라이빗 로케이션 구성 파일.
3. [IP 차단이 있는 브라우저 테스트][4]를 사용하는 경우 `sudo` 액세스가 필요할 수 있습니다.

### 최대 테스트 실행 횟수 정의 {#define-your-maximum-number-of-test-runs}

리소스 요구 사항은 프라이빗 로케이션이 병렬로 실행할 수 있는 최대 테스트 실행 횟수와 테스트하려는 애플리케이션에 따라 다릅니다. 온디맨드 테스트 시 발생할 수 있는 급증(예: [CI/CD 파이프라인][5]의 일부로 테스트를 실행할 때)과 로드해야 하는 에셋의 크기 및 수를 고려합니다.

최대 테스트 실행 횟수로 프라이빗 로케이션의 `concurrency` 매개변수를 정의합니다. 기본적으로 병렬로 실행되는 최대 테스트 수는 10입니다.

자세한 정보는 [고급 구성][4]을 참조하세요.

### 총 하드웨어 요구 사항 정의 {#define-your-total-hardware-requirements}

실행할 테스트 유형과 병렬로 실행할 최대 테스트 실행 횟수를 파악했다면, 프라이빗 로케이션에 대한 총 하드웨어 요구 사항을 정의합니다.  

CPU의 기본 요구 사항은 150mCores(즉, CPU 코어의 0.15)이며, 메모리의 경우 150 MiB입니다.

추가 요구 사항은 프라이빗 로케이션의 테스트 유형에 따라 다릅니다.

| 테스트 유형                                     | CPU/메모리/디스크 권장 사항    |
| --------------------------------------------- | --------------------------------- |
| [API 테스트][1] 및 [다단계 API 테스트][2] | 테스트 실행당 100mCores/200MiB/100MiB   |
| [브라우저 테스트][3]                           | 테스트 실행당 800mCores/1GiB/500MiB |

예를 들어, Datadog은 최대 동시 테스트 실행 횟수가 `10`인 브라우저 테스트만 실행하는 프라이빗 로케이션에 ~ 8 cores CPU `(150mCores + (800mCores*10 test runs))`, ~ 10GiB 메모리 `(150MiB + (1GiB*10 test runs))`, ~ 5GiB 디스크 `(500MiB*10 test runs)`를 권장합니다.

**참고:** 프라이빗 로케이션에서 API 또는 다단계 API 테스트와 브라우저 테스트를 모두 실행하려면, Datadog은 브라우저 테스트 요구 사항을 기준으로 총 하드웨어 요구 사항을 계산할 것을 권장합니다.

### 프라이빗 로케이션에 리소스 할당 {#assign-resources-to-your-private-location}

[프라이빗 로케이션에 대한 총 요구 사항](#define-your-total-hardware-requirements)을 결정했다면, 모든 리소스를 단일 워커에 할당할지 여러 워커에 분산할지 결정합니다.
모든 리소스를 단일 워커에 할당하려면 구성 파일과 함께 프라이빗 로케이션용 컨테이너를 하나 실행합니다.
1. [`concurrency` 파라미터][4]의 값을 `maximum number of test runs that can be executed in parallel on your private location`로 설정합니다.
2. 단일 컨테이너에 [총 프라이빗 로케이션 리소스 요구 사항](#define-your-total-hardware-requirements)을 할당합니다.
  
여러 워커에 리소스를 분산하려면 구성 파일과 함께 프라이빗 로케이션용 컨테이너를 여러 개 실행합니다.
 
 1. [`concurrency` 파라미터][4]의 값을 `maximum number of test runs that can be executed on your private location / number of workers associated with your private location`로 설정합니다.
 2. 모든 프라이빗 로케이션 컨테이너에 `total private location resource requirements / number of workers` 리소스를 할당합니다.


예를 들어, Datadog은 최대 동시 테스트 실행 횟수가 `10`인 브라우저 테스트만 실행하는 프라이빗 로케이션에 ~ 8 cores CPU, ~ 10GiB 메모리, ~ 5GiB 디스크를 권장합니다. 이 리소스를 두 워커에 분산하려면 [`concurrency` 파라미터][4]를 5로 설정하고 각 워커에 ~ 4 cores CPU, ~ 5GiB 메모리, ~ 2.5GiB 디스크를 할당합니다.

#### 대기열 메커니즘 {#queueing-mechanism}

여러 워커가 프라이빗 로케이션과 연결된 경우, 각 워커는 [`concurrency` 파라미터][4] 및 할당 가능한 추가 테스트 실행 횟수에 따라 두 건의 테스트 실행을 요청합니다.   

예를 들어, 2개의 워커가 실행 중인 프라이빗 로케이션에서 10개의 테스트가 동시에 실행되도록 예약되어 있습니다. 워커 1이 2개의 테스트를 실행 중인 경우, 워커 1은 3개의 추가 테스트 실행을 요청할 수 있습니다. 워커 2가 테스트를 실행하고 있지 않은 경우, 워커 2는 다음 5개의 테스트를 요청할 수 있습니다. 

남은 2개의 테스트는 테스트를 먼저 완료한 워커(사용 가능한 슬롯이 있는 워커)가 요청할 수 있습니다.

#### Helm 멀티 컨테이너 모드 {#helm-multi-container-mode}

[Helm 차트][6]를 사용하여 루트가 아닌 멀티 컨테이너 모드(`multiContainer.enabled=true`)로 배포할 때, 차트는 최상위 `resources` 값을 무시합니다. 대신 각 컨테이너에 대한 요청 및 제한을 구성합니다.

| Helm 값 | 기본값 | 참고 |
| --- | --- | --- |
| `multiContainer.worker.resources` | `500m` CPU, `1Gi` 메모리 | 브라우저가 `browser-pool`에서 실행되므로, 워커는 단일 컨테이너 모드보다 적은 리소스가 필요합니다. |
| `multiContainer.browserPool.resources` | `2` CPU, `6Gi` 메모리 | 동시 브라우저 테스트에 맞춰 이 컨테이너의 크기를 조정합니다. |
| `multiContainer.browserPool.shmSizeLimit` | `2Gi` | 인메모리 `/dev/shm` 볼륨 크기 기본 `64Mi` 런타임 제한은 더 무거운 페이지에서 렌더러를 충돌시킵니다. |
| `multiContainer.denoExecutor.resources` | `200m` CPU, `1Gi` 메모리 | 각 JavaScript 테스트 단계는 30-50 MiB의 메모리를 사용합니다. |
| `multiContainer.tracerouteServer.resources` | `100m` CPU, `128Mi` 메모리 | 네트워크 경로(traceroute) 기능에 사용됩니다. |

`multiContainer.browserPool.maxConcurrent`(기본값: `20`)을 워커 `concurrency`(기본값: `10`)의 2배로 유지하고, `multiContainer.browserPool.resources`도 그에 맞춰 크기를 조정합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/synthetics/api_tests/
[2]: /ko/synthetics/multistep?tab=requestoptions
[3]: /ko/synthetics/browser_tests/?tab=requestoptions
[4]: /ko/synthetics/private_locations/configuration#advanced-configuration
[5]: /ko/synthetics/cicd_integrations
[6]: /ko/synthetics/platform/private_locations/?tab=helmchart
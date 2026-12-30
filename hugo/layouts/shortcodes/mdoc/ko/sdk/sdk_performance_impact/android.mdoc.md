<!--
This partial contains SDK performance impact content for the Android SDK.
-->

이 벤치마크를 사용하여 SDK가 애플리케이션의 CPU, 메모리, 시작 시간 및 크기에 미치는 영향을 평가하세요.

### 성능 영향 벤치마크 {% #performance-impact-benchmarks %}

Datadog SDK의 일반적인 사용을 시뮬레이션하기 위해 [Docile-Alligator/Infinity-For-Reddit][1] 애플리케이션에 통합하고 일반적인 사용자 행동(피드 스크롤, 서브레딧 탐색)을 시뮬레이션했습니다.

다음 SDK 모듈이 애플리케이션에 추가되었습니다:

* `dd-sdk-android-logs`
* `dd-sdk-android-trace`
* `dd-sdk-android-rum`
* `dd-sdk-android-okhttp`
* `dd-sdk-android-glide`

SDK는 기본 설정으로 구성되었습니다.

다음 표는 결과를 보여줍니다.

| 측정 항목       | SDK 포함                       | SDK 미포함    |
|-------------------|---------------------------------|----------------|
| 최대 CPU 사용량    | 26.8%                          | 25.2%          |
| 최대 메모리 사용량 | 432.6MB                       | 437MB         |
| 앱 시작 시간  | 243ms                         | 228.8ms       |
| APK 크기          | 11566506bytes                 | 11044045bytes |
| 네트워크 사용량     | 72.5KB 전송, 22.9KB 수신 | 해당 없음            |

이 벤치마크에 대한 자세한 내용은 [SDK 성능 문서][2]를 참조하세요.

### 지속적 벤치마크 {% #continuous-benchmarks %}

Datadog은 지속적 벤치마킹을 위한 내부 인프라를 갖추고 있습니다. SDK에 변경 사항이 있을 때마다 특수 벤치마크 애플리케이션에서 실행되는 내부 UI 테스트 세트가 있습니다. 이러한 방식으로 Datadog은 성능 회귀를 조기에 감지하고 프로덕션 릴리스에 반영되지 않도록 할 수 있습니다.

[벤치마크 앱 소스 코드][3]를 참조하세요.

[1]: https://github.com/Docile-Alligator/Infinity-For-Reddit
[2]: https://github.com/DataDog/dd-sdk-android/blob/develop/docs/sdk_performance.md
[3]: https://github.com/DataDog/dd-sdk-android/tree/develop/sample/benchmark

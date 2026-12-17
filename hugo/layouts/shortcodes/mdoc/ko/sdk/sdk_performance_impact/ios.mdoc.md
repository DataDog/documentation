<!--
This partial contains SDK performance impact content for the iOS SDK.
-->

이 벤치마크를 사용하여 SDK가 애플리케이션의 CPU, 메모리, 시작 시간 및 크기에 미치는 영향을 평가하세요.

### 성능 영향 벤치마크 {% #performance-impact-benchmarks %}

Datadog SDK의 일반적인 사용을 시뮬레이션하기 위해 SDK를 [Beam][1] 애플리케이션에 통합하고 일반적인 사용자 행동(피드 스크롤, 서브레딧 탐색)을 시뮬레이션했습니다.

사용된 SDK 기능:
1. 뷰, 작업 및 리소스 추적을 위한 기본 RUM 계측
2. 로깅
3. 추적

다음 표는 결과를 보여줍니다.

| 측정 항목       | SDK 사용                        | SDK 미사용 |
|-------------------|---------------------------------|-------------|
| 최대 CPU 사용량    | 44%                             | 40%         |
| 최대 메모리 사용량 | 72.4 MB                         | 67.96 MB    |
| 앱 시작 시간  | 유의미한 영향 없음           | 유의미한 영향 없음 |
| 번들 크기       | 23.6 MB                         | 22.2 MB     |
| 네트워크 사용량     | 21.88 KB 전송됨, 1.68 KB 수신됨 | 해당 없음         |

이 벤치마크에 대한 자세한 내용은 [SDK 성능 문서][2]를 참조하세요.

### 지속적인 벤치마크 {% #continuous-benchmarks %}

Datadog은 지속적 벤치마킹을 위한 내부 인프라를 갖추고 있습니다. UI 테스트는 모든 SDK 변경 사항에 대해 벤치마크 애플리케이션에서 자동으로 실행됩니다. 이를 통해 Datadog은 성능 회귀를 조기에 감지하고 프로덕션 릴리스에 반영되지 않도록 방지할 수 있습니다.

[GitHub의 벤치마크 앱 소스 코드][3]를 참조하세요.

[1]: https://github.com/awkward/beam
[2]: https://github.com/DataDog/dd-sdk-ios/blob/develop/docs/sdk_performance.md
[3]: https://github.com/DataDog/dd-sdk-ios/tree/develop/BenchmarkTests

## 메인 프로세스 트레이스 {% #main-process-traces %}

Electron SDK는 `dd-trace-js`을 사용하고 구성하므로 트레이싱에 추가 설정이 필요하지 않습니다. SDK는 다음 메인 프로세스 활동에 대한 트레이스를 생성합니다.

- 네트워크 요청
- 명령 실행

추적 동의가 `'granted'` 또는 `'pending'`인 경우 메인 프로세스가 수행하는 요청에 트레이스 헤더가 포함됩니다. 동의가 거부되면 트레이스 헤더를 전달하지 않습니다. [데이터 수집 관리][1]를 참조하세요.

### 트레이스 샘플링 비율 {% #trace-sampling-rate %}

메인 프로세스 `init` 호출에서 `traceSampleRate`을 `traceSamplingRules` 규칙이 일치하지 않을 때 유지할 메인 프로세스 트레이스의 비율(`0`에서 `100` 사이)로 설정하세요. 기본값은 `100`입니다.

### 트레이스 샘플링 규칙 {% #trace-sampling-rules %}

`traceSamplingRules`을 사용하여 SDK가 유지할 메인 프로세스 트레이스를 제어하세요. 루트 트레이스가 시작되면 SDK는 규칙을 순서대로 평가합니다. 첫 번째 일치하는 규칙이 유지할 트레이스 비율을 설정하며, 어떤 규칙과도 일치하지 않는 트레이스는 `traceSampleRate`을 사용합니다.

| 필드 | 필수 | 설명 |
|-------|----------|-------------|
| `sampleRate` | 예 | 일치하는 트레이스 중 유지할 비율(`0`에서 `100` 사이) |
| `name` | 아니요 | `http.request`와 같은 루트 스팬 작업 이름과 일치합니다. |
| `resource` | 아니요 | HTTP 메서드 `GET`과 같은 루트 스팬 리소스와 일치합니다. |
| `tags` | 아니요 | 이름과 값으로 루트 스팬 태그와 일치합니다. 구성된 모든 태그가 일치해야 합니다. |

패턴은 대소문자를 구분하지 않는 글로브입니다. 자식 스팬은 루트 스팬의 결정을 상속합니다.

```typescript
await init({
  // ...
  traceSamplingRules: [{ tags: { 'http.url': '*/health' }, sampleRate: 0 }],
});
```

## 렌더러 프로세스 트레이스 {% #renderer-process-traces %}

렌더러 프로세스에서 생성된 요청을 백엔드 트레이스에 연결하려면 브라우저 SDK에서 `allowedTracingUrls`을 구성하세요. [브라우저 SDK의 프런트엔드-백엔드 트레이스 추적][2]을 참조하세요.

[1]: /ko/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
[2]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser

---
description: Datadog APM을 사용하여 애플리케이션의 WebSocket 연결, 메시지 및 수명 주기 이벤트를 추적하세요.
further_reading:
- link: /tracing/
  tag: 설명서
  text: Datadog APM 추적에 대해 알아보기
- link: /tracing/glossary/
  tag: 설명서
  text: APM 용어 및 개요
title: WebSocket Observability
---
## 개요 {#overview}

WebSocket 관측 가능성은 애플리케이션의 WebSocket 연결에 대한 포괄적인 추적을 제공합니다. 이 기능은 HTTP 핸드셰이크, 수신 및 발신 메시지, 연결 종료 이벤트를 캡처하여 추적에서 WebSocket 세션의 전체 수명 주기를 모니터링할 수 있도록 합니다.

## 요구 사항 {#requirements}

### 트레이서 버전 {#tracer-versions}

다음 트레이서 버전은 WebSocket 관측 가능성을 즉시 지원합니다.

| 트레이서   | 버전    |
|----------|------------|
| Node.js  | `>=5.82.0` |
| Python   | `>=4.3.0`  |
| Java     | `>=1.59.0` |
| PHP      | `>=1.8.0`  |

### 호환 라이브러리 {#compatible-libraries}

다음 라이브러리 버전이 지원됩니다.

| 언어 | 라이브러리                       | 버전   |
|----------|-------------------------------|-----------|
| Node.js  | `ws`                          | `>=8.0.0` |
| Python   | ASGI                          | `>=2.0`   |
| Java     | `javax.websocket`             | `>=1.0`   |
| Java     | `jakarta.websocket`           | `>=2.0`   |
| Java     | `org.eclipse.jetty.websocket` | `12.0.x`  |
| PHP      | `ratchet/pawl`                | `>=0.4`   |
| PHP      | `cboden/ratchet`              | `>=0.4`   |

## 작동 방식 {#how-it-works}

WebSocket 관측 가능성은 WebSocket 세션의 전체 수명 주기를 추적합니다.

1. **HTTP 핸드셰이크**: WebSocket 연결을 설정하는 초기 HTTP 업그레이드 요청
2. **수신 메시지**: 애플리케이션이 수신한 메시지
3. **발신 메시지**: 애플리케이션에서 보낸 메시지
4. **연결 종료**: WebSocket 연결이 종료될 때

각 수신 WebSocket 메시지는 별도의 추적을 생성합니다. 수신, 발신 및 종료 스팬은 스팬 링크를 사용하여 원래 HTTP 핸드셰이크 스팬에 다시 연결됩니다. 이 접근 방식은 핸드셰이크와 이후의 모든 메시지 간의 관계를 유지하면서 추적을 관리하기 쉽게 만듭니다.

### 추적 구조 {#trace-structure}

**HTTP Handshake**
- 일반 HTTP 서버 또는 클라이언트 스팬
- 연결이 업그레이드될 때 종료됨(연결이 닫힐 때가 아님)
- 태그 지정: `http.upgraded: websocket`

**메시지 스팬**
- 각 수신 메시지는 핸드셰이크 스팬에 대한 링크가 포함된 새 추적 루트를 생성합니다
- 각 발신 메시지는 현재 추적 컨텍스트에서 핸드셰이크 스팬으로 연결되는 링크가 포함된 스팬을 생성합니다
- 스팬 링크는 `dd.kind` 속성을 사용하여 관계를 나타냅니다.
  - `executed_by`: 수신 메시지용
  - `resuming`: 발신 메시지용

**연결 종료 스팬**
- 피어가 시작한 연결 종료: 새 추적 루트 생성(수신 메시지와 유사)
- 로컬에서 시작한 연결 종료: 현재 추적에 스팬 생성(발신 메시지와 유사)

## 구성 {#configuration}

### 샘플링 동작 제어 {#control-sampling-behavior}

수신 WebSocket 메시지 추적은 기본적으로 HTTP 핸드셰이크 추적에서 샘플링 결정을 상속합니다. 이는 전체 WebSocket 세션을 캡처하는 데 도움이 되며 불완전한 추적을 방지합니다.

이 샘플링 결정은 모든 발신 WebSocket 메시지에 적용될 수 없습니다. 예를 들어, 애플리케이션이 Kafka 큐에서 메시지를 수신 대기하다가 메시지를 수신한 후 WebSocket 메시지를 보낼 수 있습니다. Kafka 큐 소비가 샘플링되지 않으면 관련 WebSocket 전송도 샘플링되지 않습니다.

```sh
# Inherit sampling from handshake (default)
DD_TRACE_WEBSOCKET_MESSAGES_INHERIT_SAMPLING=true

# Sample messages independently
DD_TRACE_WEBSOCKET_MESSAGES_INHERIT_SAMPLING=false
```

이를 `false`로 설정하면 샘플링 비율이 낮아도 메시지를 샘플링하려는 트래픽이 적은 WebSocket 애플리케이션에 유용합니다.

### 별도 추적과 단일 추적 {#separate-traces-vs-single-trace}

기본적으로 WebSocket 메시지는 핸드셰이크에 연결된 별도의 추적을 생성합니다. 수명이 짧은 WebSocket 연결의 경우 모든 메시지를 단일 추적에 유지할 수 있습니다.

```sh
# Create separate traces for each message (default)
DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=true

# Keep all messages in the handshake trace
DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=false
```

연결하고, 몇 개의 메시지를 교환한 후, 즉시 연결을 닫는 애플리케이션에는 `false`을 사용하세요.

### 세션 ID 태그 지정 {#tag-session-ids}

WebSocket 라이브러리가 세션 ID를 제공하는 경우 스팬 태그에 포함할 수 있습니다.

```sh
DD_TRACE_WEBSOCKET_TAG_SESSION_ID=true
```

<div class="alert alert-info">모든 WebSocket 라이브러리에 내장된 세션 ID 개념이 있는 것은 아닙니다. 라이브러리가 이를 제공하지 않는 경우 이 설정은 아무런 효과가 없습니다. 트레이서는 세션 ID를 생성하지 않습니다.</div>

### WebSocket 관측 가능성 비활성화 {#disable-websocket-observability}

WebSocket 추적을 비활성화하려면 환경 변수를 `false`로 설정합니다.

```sh
DD_TRACE_WEBSOCKET_MESSAGES_ENABLED=false
```

## 스팬 태그 및 메트릭 {#span-tags-and-metrics}

### HTTP 핸드셰이크 스팬 {#http-handshake-span}

| 태그 이름 | 값 | 유형 |
|----------|-------|------|
| `http.upgraded` | `websocket` | meta |
| `websocket.session.id` | 세션 식별자(사용 가능하고 태깅이 활성화된 경우) | meta |

### 수신 메시지 스팬 {#incoming-message-spans}

**시맨틱 컨벤션**
- **서비스**: HTTP 핸드셰이크 스팬과 동일
- **작업**: `websocket.receive`
- **리소스**: `websocket` 뒤에 HTTP 메서드 없이 핸드셰이크 리소스 이름이 옵니다(예: `websocket /ws`)
- **스팬 종류**: `consumer`
- **스팬 유형**: `websocket`

**태그**

| 태그 이름 | 값 | 유형 |
|----------|-------|------|
| `websocket.message.type` | `text` 또는 `binary` | meta |
| `websocket.session.id` | 세션 식별자(사용 가능하고 태깅이 활성화된 경우) | meta |
| `websocket.message.length` | 메시지 크기(바이트) | 메트릭 |
| `websocket.message.frames` | 메시지의 프레임 수 | 메트릭 |
| `websocket.message.receive_time` | 모든 프레임을 수신하는 데 걸린 총 시간(나노초) | 메트릭 |
| `websocket.duration.style` | `handler` 또는 `blocking` (아래 지속 시간 스타일 참조) | meta |
| `_dd.dm.inherited` | `1` (상속된 샘플링 결정을 나타냄) | 메트릭 |
| `_dd.dm.service` | 결정자 스팬의 서비스 이름 | meta |
| `_dd.dm.resource` | 결정자 스팬의 리소스 이름 | meta |

**지속 시간 스타일**
- **handler**: 스팬은 메시지를 처리하는 핸들러 함수의 수명을 측정합니다.
- **blocking**: 스팬은 차단 읽기가 완료된 시점부터 다음 읽기가 시작될 때까지를 측정합니다(비동기 반복자 또는 차단 루프의 경우, Python에서만 사용).

### 발신 메시지 스팬 {#outgoing-message-spans}

**시맨틱 컨벤션**
- **서비스**: 부모 스팬에서 상속받거나 기본 서비스 이름을 사용합니다
- **작업**: `websocket.send`
- **리소스**: `websocket` 뒤에 HTTP 메서드가 없는 핸드셰이크 리소스 이름이 옵니다(예: `websocket /ws`)
- **스팬 종류**: `producer`
- **스팬 유형**: `websocket`

**태그**

| 태그 이름 | 값 | 유형 |
|----------|-------|------|
| `websocket.message.type` | `text` 또는 `binary` | meta |
| `websocket.session.id` | 세션 식별자(사용 가능하고 태깅이 활성화된 경우) | meta |
| `websocket.message.length` | 바이트 단위의 메시지 크기 | 메트릭 |
| `websocket.message.frames` | 메시지의 프레임 수 | 메트릭 |
| `websocket.message.send_time` | 모든 프레임을 보내는 데 걸린 총 시간(나노초) | 메트릭 |

### 연결 종료 스팬 {#connection-close-spans}

**의미론적 규칙**
- **서비스**: HTTP 핸드셰이크 스팬과 동일합니다.
- **작업**: `websocket.close`
- **리소스**: `websocket` 뒤에 HTTP 메서드가 없는 핸드셰이크 리소스 이름이 옵니다(예: `websocket /ws`).
- **스팬 종류**: `consumer` (피어에 의해 닫힌 경우) 또는 `producer` (로컬에서 닫힌 경우)
- **스팬 유형**: `websocket`

**태그**

| 태그 이름 | 값 | 유형 |
|----------|-------|------|
| `websocket.session.id` | 세션 식별자(사용 가능하고 태깅이 활성화된 경우) | 메타 |
| `websocket.close.code` | WebSocket 종료 상태 코드 | 메타 |
| `websocket.close.reason` | 종료 사유 문자열(제공된 경우) | 메타 |
| `_dd.dm.inherited` | `1` (피어에 의해 종료된 경우에만) | 메트릭 |
| `_dd.dm.service` | 결정자 스팬의 서비스 이름(피어에 의해 종료된 경우에만) | 메타 |
| `_dd.dm.resource` | 결정자 스팬의 리소스 이름(피어에 의해 종료된 경우에만) | 메타 |

## 분산 추적 {#distributed-tracing}

분산 추적을 지원하기 위해 Datadog과 같은 도구는 메시지에 메타데이터를 삽입합니다. HTTP나 Kafka와 같은 프로토콜의 경우, 이는 헤더에 메타데이터를 추가하는 것을 의미합니다. WebSocket 초기 핸드셰이크는 헤더를 지원하지만, 개별 메시지 송수신 작업은 그렇지 않습니다. 일부 라이브러리는 임의의 데이터 추가를 지원하지만(예: 메시지가 JSON 객체임이 보장되는 경우), 모든 라이브러리에서 보장되지는 않습니다. 이러한 이유로 Datadog은 WebSocket 메시지에 분산 추적 메타데이터를 추가하는 것을 지원하지 않습니다.

하지만 핸드셰이크 중에 추적 정보를 알 수 있고 각 메시지를 카운트할 수 있으므로, 연결 식별자와 메시지 카운터를 결합하여 추적 식별자를 추론할 수 있습니다.

분산 추적은 업스트림 작업과 다운스트림 작업을 연결합니다. 그러나 배기지 전파와 같은 다른 기능은 지원되지 않습니다.

## 스팬 포인터 {#span-pointers}

스팬 포인터는 다음 속성을 가진 스팬 링크를 사용하여 관련 WebSocket 메시지를 연결합니다.

| 속성 | 값 |
|-----------|-------|
| `link.name` | `span-pointer-down` (발신) 또는 `span-pointer-up` (수신) |
| `dd.kind` | `span-pointer` |
| `ptr.kind` | `websocket` |
| `ptr.dir` | `d` (발신) 또는 `u` (수신) |
| `ptr.hash` | 트레이스 ID, 스팬 ID 및 메시지 카운터를 결합한 해시 |

메시지 카운터는 전송된 메시지와 수신된 메시지에 대해 별도로 증가하므로 분산 WebSocket 통신에서 관련 메시지 간의 정확한 상관관계를 파악할 수 있습니다.

Datadog 트레이스 뷰 인터페이스 내에서 스팬 링크를 클릭할 수 있으며, 이를 통해 개별 스팬과 핸드셰이크 사이를 이동할 수 있습니다.

## 트레이스 통계 {#trace-statistics}

WebSocket 스팬은 고유한 작업 이름으로 인해 HTTP 스팬과 별도의 트레이스 통계를 생성합니다.

- `websocket.receive`
- `websocket.send`
- `websocket.close`

이러한 분리를 통해 WebSocket 트래픽이 기존 HTTP 메트릭 및 대시보드에 영향을 주지 않도록 합니다. Datadog Agent는 `consumer` 및 `producer` 스팬 종류를 기반으로 이러한 스팬에 대한 통계를 자동으로 계산합니다.

## 모범 사례 {#best-practices}

- **단기 연결**: 메시지를 몇 개만 교환하는 WebSocket 연결에는 `DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=false`를 사용하세요.
- **오래 유지되는 연결**: 트레이스가 너무 커지지 않도록 기본값인 `DD_TRACE_WEBSOCKET_MESSAGES_SEPARATE_TRACES=true`를 유지하세요.
- **처리량이 많은 애플리케이션**: 가시성을 유지하면서 트레이스 양을 제어하려면 샘플링 설정을 고려하세요.
- **세션 추적**: 라이브러리에서 세션 ID를 제공한다면 디버깅을 더 쉽게 할 수 있도록 `DD_TRACE_WEBSOCKET_TAG_SESSION_ID=true`를 활성화하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
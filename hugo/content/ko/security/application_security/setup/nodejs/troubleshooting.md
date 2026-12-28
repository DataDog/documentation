---
title: Node.js App and API Protection 문제 해결
---
## 일반적인 문제 {#common-issues}

### Security 신호 미표시 {#no-security-signals-appearing}

Node.js 애플리케이션의 [트레이스 및 신호 탐색기][1]에 AAP 위협 정보가 표시되지 않는 경우 다음 단계에 따라 문제를 해결합니다.

1. Agent 버전 확인:
   - Datadog Agent v7.41.1 이상을 실행 중인지 확인합니다.
   - Agent 상태 확인: `datadog-agent status`.

2. Node.js 트레이서 버전 확인:
   - Node.js 트레이서 v4.30.0 이상을 사용 중인지 확인합니다.
   - 트레이서가 로드되었는지 확인: `node -e "console.log(require('dd-trace/package.json').version)"`.

3. 환경 변수 확인:
   - `DD_APPSEC_ENABLED=true`가 설정되어 있는지 확인합니다.
   - `DD_SERVICE` 및 `DD_ENV`이 올바르게 구성되었는지 확인합니다.
   - APM 기능을 사용하는 경우 `DD_APM_ENABLED=true`의 설정 여부를 확인합니다.

4. 트레이서 초기화 확인:
   - 애플리케이션 시작 부분에서 `dd-trace/init`을 require로 불러오는지 확인합니다.
   - 애플리케이션 코드보다 먼저 트레이서가 올바르게 로드되었는지 확인합니다.

### 애플리케이션 시작 실패 {#application-fails-to-start}

1. Node.js 버전 호환성 확인:
   - 지원되는 Node.js 버전을 사용 중인지 확인합니다([호환성 요구 사항][2] 참조).
   - Node.js 버전 확인: `node --version`.

2. dd-trace 설치 확인:
   - `dd-trace`의 올바른 설치 여부 확인: `npm list dd-trace`.
   - 필요한 경우 재설치: `npm install dd-trace`.

3. 모듈 로딩 오류:
   - 다른 SDK와의 충돌을 확인합니다.
   - 다른 모듈보다 먼저 트레이서를 require로 불러오는지 확인합니다.

### 성능 영향 {#performance-impact}

1. 높은 지연 시간:
   - Agent 리소스 사용량을 확인합니다.
   - Agent와 Datadog 간의 네트워크 연결을 확인합니다.
   - 샘플링 비율 조정을 고려합니다.
   - [성능 고려 사항][3]을 검토합니다.

2. 높은 메모리 사용량:
   - Node.js 프로세스 메모리 사용량을 모니터링합니다.
   - 애플리케이션에서 메모리 누수를 확인합니다.
   - 트레이서 구성 조정을 고려합니다.

### 구성 문제 {#configuration-issues}

1. 환경 변수가 인식되지 않음:
   - 애플리케이션을 시작하기 전에 환경 변수가 설정되었는지 확인합니다.
   - 환경 변수 이름에 오타가 있는지 확인합니다.
   - 트레이서가 올바른 구성으로 초기화되었는지 확인합니다.

2. 트레이서 초기화 문제:
   - 애플리케이션의 첫 번째 줄이 `require('dd-trace/init')`인지 확인합니다.
   - 트레이서 구성에 구문 오류가 있는지 확인합니다.
   - 트레이서가 올바르게 임포트되는지 확인합니다.

### NestJS에서 Exploit Prevention 차단 시 500 오류 {#exploit-prevention-blocks-return-a-500-error-on-nestjs}

**증상:** NestJS 애플리케이션에서 Exploit Prevention이 차단하는 요청이 차단 페이지 대신 500 오류를 수신하며, 트레이스에 해당 요청이 차단된 것으로 표시되지 않습니다.

**원인:** 트레이서가 응답을 차단 페이지로 대체하기 전에 NestJS가 자체 예외 계층에서 오류에 응답합니다.

**해결 방법:** Datadog 차단 오류를 다시 발생시키는 전역 예외 필터를 등록하여 트레이서가 차단 페이지를 전송하도록 합니다. 이 작업에는 dd-trace-js 5.138.0 이상 또는 6.27.0 이상이 필요합니다.

```typescript
import { ArgumentsHost, Catch } from '@nestjs/common'
import { BaseExceptionFilter } from '@nestjs/core'

// typeorm keeps the original error in driverError, sequelize in parent and original
function isDatadogBlockError (err: any): boolean {
  const errors = [err]
  for (let i = 0; i < errors.length && i < 10; i++) {
    const e = errors[i]
    if (!e) continue
    if (e.name === 'DatadogRaspAbortError') return true
    errors.push(e.cause, e.driverError, e.parent, e.original)
  }
  return false
}

@Catch()
export class RethrowDatadogBlockFilter extends BaseExceptionFilter {
  catch (exception: unknown, host: ArgumentsHost) {
    if (isDatadogBlockError(exception)) throw exception // the tracer answers with the block page
    super.catch(exception, host)
  }
}
```

전체 애플리케이션에 적용되도록 루트 모듈에 필터를 등록합니다.

```typescript
import { Module } from '@nestjs/common'
import { APP_FILTER } from '@nestjs/core'
import { RethrowDatadogBlockFilter } from './rethrow-datadog-block.filter'

@Module({
  providers: [{ provide: APP_FILTER, useClass: RethrowDatadogBlockFilter }],
})
export class AppModule {}
```

애플리케이션에 이미 catch-all 예외 필터가 있는 경우 해당 필터의 맨 위에 `isDatadogBlockError` 확인을 추가합니다. 다른 오류는 일반적인 응답을 유지합니다.

### 지속되는 문제 {#still-having-issues}

여전히 문제가 발생하는 경우:
1. [Application Security Monitoring 문제 해결 가이드][1]를 확인하세요.
2. [Node.js 트레이서 문서][4]를 검토하세요.
3. 디버그 로깅 활성화: `DD_TRACE_DEBUG=true`.
4. [Datadog 지원팀][5]에 문의하세요.

[1]: /ko/security/application_security/troubleshooting
[2]: /ko/security/application_security/setup/compatibility/nodejs
[3]: /ko/tracing/trace_collection/compatibility/nodejs/#performance
[4]: /ko/tracing/trace_collection/compatibility/nodejs/
[5]: /ko/help
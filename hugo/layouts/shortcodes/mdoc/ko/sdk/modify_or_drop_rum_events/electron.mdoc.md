SDK가 RUM 이벤트를 Datadog으로 전송하기 전에 `beforeSendRum`을 사용하여 메인 프로세스 및 렌더러에서 RUM 이벤트를 수정하거나 삭제하세요. 콜백은 이벤트와 해당 이벤트의 `source`(`'main'` 또는 `'renderer'`)가 포함된 객체를 수신합니다.

```typescript
await init({
  // ...
  beforeSendRum: (event, { source }) => {
    if (event.type === 'error') {
      event.error.message = event.error.message.replace(/token=[^&\s]+/g, 'token=[REDACTED]');
      event.error.stack = event.error.stack?.replace(/token=[^&\s]+/g, 'token=[REDACTED]');
    }
    if (source === 'main' && event.context?.internal === true) {
      return false;
    }
    return true;
  },
});
```

## RUM 이벤트 삭제 {% #drop-rum-events %}

이벤트를 삭제하려면 `false`을 반환하세요. 그 외의 값을 반환하면 이벤트가 유지됩니다. 뷰, 실행 컨텍스트 및 네이티브 크래시 이벤트는 삭제할 수 없습니다.

## 수정 가능한 속성 {% #modifiable-attributes %}

다음 필드를 수정할 수 있습니다.

- 모든 이벤트: `context`, `service`, `version`, `execution_context.name`
- 렌더러 이벤트: `view.name`, `view.url`, `view.referrer`
- 렌더러 뷰 이벤트: `view.performance.lcp.resource_url`
- 오류: `error.message`, `error.stack`, `error.handling_stack`, `error.resource.url`, `error.fingerprint`, `_dd.debug_ids`
- 리소스: `resource.url`, GraphQL 변수, 요청 및 응답 헤더, WebSocket 종료 사유 및 프로토콜
- 액션: `action.target.name`
- 롱 태스크: 스크립트 소스 URL, 호출자 및 `_dd.debug_ids`

식별자, 세션, 애플리케이션과 같은 다른 모든 필드는 변경되지 않습니다.

`beforeSendRum` 콜백을 작성할 때 다음 사항을 고려합니다.

- 콜백은 동기식입니다. 빠르게 실행되도록 합니다.
- 편집 가능한 문자열 필드는 문자열로 유지되어야 합니다. 필드를 지우려면 빈 문자열로 설정합니다. 필드를 삭제하거나 `null` 또는 `undefined`로 설정해도 무시됩니다.
- 콜백이 오류를 발생시키면 SDK는 해당 오류를 로그에 기록하고 이벤트를 변경하지 않은 상태로 전송합니다.
- SDK는 개인 식별 정보(PII)를 자동으로 감지하지 않습니다.

## 렌더러 이벤트 {% #renderer-events %}

렌더러에서 발생한 이벤트는 먼저 [Browser SDK][1]의 `beforeSend` 콜백을 거친 다음, 메인 프로세스가 컨텍스트를 추가한 후 `beforeSendRum`을 거칩니다. `beforeSendRum`에서 렌더러 이벤트를 삭제하면 해당 이벤트가 업로드되지 않지만, Browser SDK가 이미 집계한 내용이나 Electron SDK가 세션에 이미 기록한 활동은 되돌릴 수 없습니다.

[1]: /ko/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser

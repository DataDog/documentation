---
further_reading:
- link: https://docs.aws.amazon.com/step-functions/latest/dg/redrive-executions.html
  tag: AWS 개발자 가이드
  text: Step Functions에서 리드라이브를 사용하여 상태 머신 실행 다시 시작하기
- link: /actions/app_builder/
  tag: 설명서
  text: Datadog App Builder
title: AWS Step Functions 실행 리드라이브
---
이 페이지에서는 상태 머신을 다시 시작하지 않고 Datadog에서 직접 실행을 [리드라이브][1]하여 실패한 AWS Step Functions 실행을 실패 지점부터 계속하는 방법을 설명합니다.

{{< img src="serverless/step_functions/redrive_2.png" alt="실패한 Step Function 실행의 시각화." style="width:100%;" >}}

## Datadog 내에서 리드라이브 활성화 {#enable-redrive-within-datadog}
Datadog 내에서 리드라이브를 사용하려면 [Datadog App Builder][4]를 사용하여 [AWS 연결][3]을 구성하세요. IAM 역할에 재시도 작업을 위해 Step Function을 실행할 수 있는 권한(`StartExecution`) 또는 리드라이브 작업을 위해 Step Function을 리드라이브할 수 있는 권한(`RedriveExecution`)이 포함되어 있는지 확인하세요.

## 사용량 {#usage}
Datadog에서 Step Function에 대해 작업을 수행하려면 다음 단계를 따릅니다. 
1. [Step Functions][2] 페이지로 이동합니다. 
2. 리드라이브하려는 Step Function을 찾습니다.
3. 이 Step Function의 측면 패널을 엽니다. {{< ui >}}Executions{{< /ui >}} 탭에서 리드라이브하려는 실패한 실행을 찾습니다.
4. {{< ui >}}Failed{{< /ui >}} 필을 클릭하여 리드라이브 모달을 엽니다.
5. {{< ui >}}Redrive{{< /ui >}} 버튼을 클릭합니다.

## 리드라이브 추적 {#tracing-redrives}
리드라이브된 실행을 모니터링할 때는 원래 실행과 리드라이브 사이의 시간 간격이 커서 {{< ui >}}Flame Chart{{< /ui >}} 보기에서는 확인하기 어려울 수 있으므로 {{< ui >}}Waterfall{{< /ui >}} 보기를 사용하세요.

### 누락된 리드라이브 추적 문제 해결 {#troubleshooting-missing-redrive-traces}
리드라이브는 원래 실행과 항상 동일한 샘플링 결정을 따르지는 않을 수 있습니다. 리드라이브된 실행도 샘플링되도록 하려면 보존 쿼리에서 `@redrive:true` 스팬 태그를 참조할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/step-functions/latest/dg/redrive-executions.html
[2]: https://app.datadoghq.com/functions?cloud=aws&entity_view=step_functions
[3]: https://docs.aws.amazon.com/dtconsole/latest/userguide/welcome-connections.html
[4]: /ko/actions/app_builder/
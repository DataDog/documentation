---
further_reading:
- link: /serverless/step_functions/installation
  tag: 설명서
  text: AWS Step Functions용 Serverless Monitoring 설치
- link: /serverless/step_functions/merge-step-functions-lambda
  tag: 설명서
  text: Step Functions 및 Lambda 트레이스 병합
- link: /serverless/step_functions/enhanced-metrics
  tag: 설명서
  text: AWS Step Functions용 향상된 메트릭
- link: /serverless/step_functions/redrive
  tag: 설명서
  text: Redrive Executions
- link: /serverless/step_functions/distributed-maps
  tag: 설명서
  text: 분산형 맵 상태 추적
- link: /serverless/step_functions/troubleshooting
  tag: 설명서
  text: AWS Step Functions용 Serverless Monitoring 문제 해결
- link: /serverless/guide/disable_serverless
  tag: 설명서
  text: Serverless Monitoring 비활성화
title: AWS Step Functions용 Serverless Monitoring
---
AWS Step Functions는 개발자가 다단계 애플리케이션 워크플로를 생성하고 관리할 수 있게 해주는 Serverless 오케스트레이션 서비스입니다. Datadog의 [AWS Step Functions 통합][2]에서 CloudWatch 메트릭을 가져오는 것 외에도, Datadog은 CloudWatch 로그 수집을 통해 AWS Step Function 추적, 로그 및 [향상된 메트릭][3]를 제공합니다.

{{< img src="serverless/step_functions/overview_725.png" alt="AWS Step Function 개요 탭" style="width:100%;" >}}

### How it works {#how-it-works}
Datadog AWS Step Functions Monitoring은 [AWS Step Functions 통합][2]의 CloudWatch 메트릭과 Datadog Forwarder 또는 Amazon Data Firehose를 통해 전송된 CloudWatch 로그를 사용합니다. Forwarder와 Firehose 모두 사용자 환경에서 실행됩니다. CloudWatch 로그를 전송하면 추적 및 [향상된 메트릭][3]가 제공됩니다.

<!-- {{< img src="serverless/step_functions/how_it_works.png" alt="Datadog AWS Step Function 모니터링의 두 가지 구성 요소를 보여주는 다이어그램: AWS Step Functions 통합을 통해 전송되는 CloudWatch 메트릭과 Datadog Lambda Forwarder 또는 Amazon Data Firehose를 통해 전송되는 로그, 추적 및 향상된 메트릭" style="width:100%;" >}} -->

### Serverless 뷰에서 Step Functions의 전반적인 상태 모니터링 {#monitor-the-overall-health-of-step-functions-in-the-serverless-view}
{{< ui >}}Serverless{{< /ui >}} 뷰는 Step Functions의 상태를 쉽게 파악할 수 있도록 주요 메트릭을 한곳에 보여줍니다. 각 Step Function의 상세 뷰에 액세스하여 특정 시간 범위 내의 모든 관련 메트릭, 로그 및 추적을 확인하고 문제 있는 실행에 대한 모니터를 설정할 수 있습니다. 

{{< img src="serverless/step_functions/overview_trace_725.png" alt="스팬 태그가 포함된 AWS Step Function 시각화" style="width:100%;" >}}


###  상태 머신 맵에서 AWS Step Function 추적 시각화 {#visualize-aws-step-function-traces-on-a-state-machine-map}
[Step Function 추적을 활성화하면][1] 상태 머신 맵을 통해 AWS Step Function 실행을 시각적으로 확인할 수 있습니다. 성공 또는 실패한 실행이 상태 머신을 통해 예상된 경로를 따랐는지 한눈에 파악할 수 있습니다. 비정상적인 실행을 자세히 조사하여 어떤 상태에 문제가 있거나 지연 시간이 높은지 식별하세요.

{{< img src="serverless/step_functions/traceview_725.png" alt="플레임 차트 시각화에 표시된 AWS Step Function 스팬" style="width:100%;" >}}


### 상세한 실행 추적을 통해 Step Function 디버깅 시간 단축 {#reduce-step-function-debugging-time-with-detailed-execution-traces}
단일 Step Function 실행의 엔드투엔드 추적과 관련 로그, 오류 및 메트릭을 확인하여 Step Function 로직의 문제를 식별할 수 있습니다. Step Function 스팬에는 단계 입력 및 출력, 관련 Lambda 추적, 단계 지속 시간에 대한 풍부한 메타데이터도 포함되어 있어 버그를 재현하고 병목 현상을 해결하는 데 도움이 됩니다.

시작하려면 [설치 지침][1]을 따르세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/serverless/step_functions/installation
[2]: /ko/integrations/amazon_step_functions/
[3]: /ko/serverless/step_functions/enhanced-metrics
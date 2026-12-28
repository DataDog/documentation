---
further_reading:
- link: https://www.datadoghq.com/blog/faster-visibility-into-aws-lambda-functions
  tag: 블로그
  text: 원격 계측을 통한 AWS Lambda 함수 가시성의 신속한 확보
title: AWS Lambda용 원격 계측
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">이 기능은 선택한 Datadog 사이트에서는 지원되지 않습니다. ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{< img src="serverless/lambda/svl_lambda_remote.png" alt="Datadog의 AWS Remote Instrumentation 페이지에 표시된 Scope functions to instrument using tags 상자와 원격 계측에 사용할 수 있는 함수" style="width:100%;" >}}

원격 계측을 사용하여 AWS Lambda 함수에 계측을 빠르게 추가하고 안전하게 계측 상태를 유지할 수 있습니다.

_instrumenter_는 대상 함수에 Datadog Lambda 확장 및 Datadog Lambda 라이브러리가 추가되었는지 확인하는 Lambda 함수입니다. 또한 instrumenter는 함수가 계속 계측된 상태를 유지하고 Datadog으로 텔레메트리 데이터를 보낼 수 있도록 합니다.

instrumenter는 함수를 계측하려는 모든 리전과 계정에 배포되어야 합니다.

### 전제 조건 {#prerequisites}

- [Datadog-AWS 통합][1]이 설정되어 있고 [리소스 수집][2]이 활성화되어 있습니다.
- 사용자 계정에 다음 권한이 있습니다.
   - Serverless AWS Instrumentation Read
   - Serverless AWS Instrumentation Write
- API 키에 [Remote Configuration access][4] 권한이 있어야 합니다.

  {{<img src="agent/remote_config/RC_Key_updated.png" alt="Remote Configuration 기능의 Enable 버튼이 있는 API 키 속성" width="90%" style="center">}}



## 설정 {#setup}

1. {{< ui >}}Serverless{{< /ui >}} > {{< ui >}}AWS Lambda{{< /ui >}} 페이지에서 [{{< ui >}}Settings{{< /ui >}}][3]을 선택합니다. {{< ui >}}Remote Instrumentation{{< /ui >}} 섹션에서 {{< ui >}}AWS Lambda{{< /ui >}} 탭을 선택합니다.

1. {{< ui >}}Select AWS Region and Launch CloudFormation{{< /ui >}} 모달에서:
   - {{< ui >}}Select API Key{{< /ui >}}을 클릭하여 AWS 계정으로 데이터를 보내는 데 사용할 Datadog API 키를 선택합니다.
   - {{< ui >}}Select a region{{< /ui >}} 드롭다운을 사용하여 계측을 활성화할 리전을 선택합니다.

1. {{< ui >}}Launch CloudFormation Template{{< /ui >}}을 클릭합니다. 환경에 템플릿을 배포하라는 메시지가 표시됩니다. 템플릿을 시작하는 데 몇 분 정도 걸릴 수 있습니다.

   <div class="alert alert-info">Datadog은 스테이징 및 프로덕션 환경으로 이동하기 전에 항상 개발 함수에서 원격 계측을 테스트할 것을 권장합니다.</div>

   CloudFormation 스택은 계정 및 리전에 instrumenter 함수인 **datadog-remote-instrumenter**를 배포합니다. 또한 스택은 CloudTrail 및 일부 관련 리소스를 생성합니다.

1. instrumenter 함수가 배포된 후 계측할 함수를 선택합니다. 함수 이름, 태그 또는 태그 조합으로 함수를 선택할 수 있습니다. 자세한 내용은 [함수 선택](#selecting-functions) 섹션을 참조하세요.

   선택을 마친 후 {{< ui >}}Next{{< /ui >}}을 클릭합니다.

1. 함수 선택을 확인합니다.

   레이어 버전을 설정하고 로깅 및 추적을 전환할 수도 있습니다. 이 설정은 향후 모든 계측에 사용되며 수동으로 업데이트할 때까지 고정된 상태로 유지됩니다. 업데이트가 적용되는 데 몇 분 정도 걸릴 수 있습니다.

구성을 설정하면 instrumenter가 구성된 타겟팅 규칙을 새로 충족하는 모든 함수를 자동으로 계측합니다. 또한 instrumenter는 함수가 계속 계측된 상태로 유지되도록 합니다. 원격 계측 외부에서 일치하는 함수의 Datadog 레이어 또는 환경 변수가 수정되면 instrumenter가 자동으로 함수를 다시 계측합니다.

### 함수 선택 {#selecting-functions}
다음 기준으로 함수를 선택할 수 있습니다.
- 함수 이름
- AWS 리소스 태그
- `DD_TAGS`에 구성된 태그

태그 일치는 대소문자를 구분하지 않습니다.

여러 함수에 대해 한 번에 계측을 활성화하려면 계측하려는 모든 함수에 사용자 지정 태그(예: `dd_serverless_instrument:true`)를 적용하고 이 태그를 사용하여 원하는 모든 함수를 선택할 수 있습니다.

#### 논리 연산자 {#logical-operators}

태그에 논리 연산자를 사용할 수 있습니다.
- `OR`: 합집합 연산자를 사용하여 동일한 키를 가진 여러 태그를 선택합니다.
  - **예시**: `name:(app-staging OR app-prod)`
- `AND`: 교집합 연산자를 사용하여 서로 다른 키를 가진 여러 태그를 선택합니다.
  - **예시**: `name:app-staging AND team:engineering`
- `!`: 부정 연산자를 사용하여 태그 또는 함수 이름을 제외합니다.
  - **예시**: `team:engineering AND !function_name:lambda-name`

## 건너뛴 함수 {#skipped-functions}
기존 Datadog 레이어 또는 환경 변수가 있는 함수는 수동으로 계측된 것으로 간주됩니다. 수동으로 계측된 함수는 `manual`로 표시되며, 레이어 충돌을 방지하기 위해 원격 instrumenter가 해당 함수를 건너뜁니다.

Datadog은 계측된 Lambda 함수에 대해 최소 256 MB의 메모리 크기를 권장합니다. 원격 instrumenter는 더 작은 함수에 대해 경고하거나 해당 함수를 건너뛰지 않습니다. 해당 함수를 건너뛰려면 선택하지 마세요. 자세한 내용은 [AWS Lambda 애플리케이션 계측: 메모리 요구 사항][7]을 참조하세요.

## 검증 {#verification}

원격 instrumenter Lambda가 함수에 계측을 적용한 후 상태 열에 {{< ui >}}Instrumented{{< /ui >}} 상태가 표시됩니다. 또한 AWS 콘솔을 열고 선택한 각 함수에 두 개의 레이어(Datadog Lambda 확장 및 Datadog 추적 레이어)가 추가되었는지 확인하여 함수가 계측되었는지 확인할 수 있습니다.

## 새 버전으로 업그레이드 {#upgrading-to-a-new-version}

1. 이름을 바꾸지 않은 경우 [datadog-remote-instrument][5] CloudFormation 스택을 찾습니다.
2. {{< ui >}}Template{{< /ui >}} 탭에서 스택 템플릿의 현재 버전을 찾습니다.
   ```yaml
   Mappings:
     Constants:
      DdRemoteInstrumentApp:
        Version: <TEMPLATE_VERSION>
   ```
   새 버전에서 문제가 발생하여 롤백해야 할 경우를 대비해 `1.10.0`과 같은 템플릿 버전 값을 기록해 둡니다.
3. 템플릿 URL `https://datadog-cloudformation-template.s3.amazonaws.com/aws/remote-instrument/latest.yaml`을 사용하여 스택을 업데이트합니다. 필요한 경우 `latest`을 `1.10.0`와 같은 특정 버전으로 바꿀 수도 있습니다. 새로운 기능 및 수정 사항은 [릴리스 페이지][6]에서 확인합니다. 업데이트를 적용하기 전에 변경 세트를 검토합니다.


## 계측 제거 {#removing-instrumentation}

리전의 CloudFormation 스택을 삭제하면 해당 리전의 모든 함수에서 계측이 자동으로 제거됩니다.

## 문제 해결 {#troubleshooting}

IAM 역할과 관련된 문제가 발생하면 다음 서비스에 대한 리소스를 생성할 권한이 있는지 확인합니다.

- EventBridge
- S3
- CloudTrail
- Lambda

[1]: /ko/integrations/amazon_web_services
[2]: https://app.datadoghq.com/integrations/amazon-web-services?panel=resource-collection
[3]: https://app.datadoghq.com/serverless/settings?serverless__section=aws-lambda
[4]: /ko/agent/remote_config/?tab=configurationyamlfile#setup
[5]: https://console.aws.amazon.com/cloudformation/home#/stacks?filteringText=datadog-remote-instrument
[6]: https://github.com/DataDog/serverless-remote-instrumentation/releases
[7]: /ko/serverless/aws_lambda/instrumentation/#memory-requirements

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
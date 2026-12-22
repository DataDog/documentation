---
aliases:
- /ko/serverless/installation/dotnet
- /ko/serverless/aws_lambda/installation/dotnet
further_reading:
- link: /serverless/configuration
  tag: 설명서
  text: Serverless Monitoring 구성
- link: /serverless/guide/troubleshoot_serverless_monitoring
  tag: 설명서
  text: Serverless Monitoring 문제 해결
- link: serverless/custom_metrics/
  tag: 설명서
  text: 서버리스 애플리케이션에서 Custom Metrics 제출
title: .NET Serverless 애플리케이션 계측
---
<div class="alert alert-info">Datadog Lambda Extension의 버전 67+는 콜드 스타트 시간을 크게 줄이도록 최적화되었습니다. <a href="/serverless/aws_lambda/configuration/?tab=datadogcli#using-datadog-lambda-extension-v67">자세히 읽기</a>.</div>

## 설정 {#setup}

{{% svl-lambda-memory %}}

{{< tabs >}}
{{% tab "Datadog UI" %}}
Datadog 내에서 직접 .NET AWS Lambda 애플리케이션을 계측할 수 있습니다. [{{< ui >}}Serverless{{< /ui >}} > {{< ui >}}AWS Lambda{{< /ui >}}][2] 페이지로 이동하여 [{{< ui >}}Settings{{< /ui >}}][3]를 선택합니다. {{< ui >}}Remote Instrumentation{{< /ui >}} 섹션에서 {{< ui >}}AWS Lambda{{< /ui >}} 탭을 선택합니다.

자세한 내용은 [AWS Lambda에 대한 원격 계측][1]을 참조하세요.

[1]: /ko/serverless/aws_lambda/remote_instrumentation
[2]: https://app.datadoghq.com/serverless/aws/lambda
[3]: https://app.datadoghq.com/serverless/settings?serverless__section=aws-lambda
{{% /tab %}}
{{% tab "Datadog CLI" %}}

Datadog CLI는 기존 Lambda 함수의 구성을 수정하여 새로운 배포 없이 계측을 가능하게 합니다. Datadog의 Serverless Monitoring을 시작하는 가장 빠른 방법입니다.

1. Datadog CLI 클라이언트를 설치합니다.

    ```sh
    npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-lambda
    ```

2. Datadog Serverless Monitoring을 처음 사용하는 경우 Datadog CLI를 대화형 모드로 실행하면 첫 설치 안내를 따라 빠르게 시작할 수 있으며, 나머지 단계는 건너뛸 수 있습니다. 프로덕션 애플리케이션에 Datadog을 영구적으로 설치하려면 이 단계를 건너뛰고 나머지 단계를 따라 일반 _배포 후_ CI/CD 파이프라인에서 Datadog CLI 명령을 실행합니다.

    ```sh
    datadog-ci lambda instrument -i
    ```

3. AWS 자격증명을 구성합니다.

    Datadog CLI는 AWS Lambda 서비스에 대한 접근 권한이 필요하며, [자격 증명을 확인하기 위해][1] AWS JavaScript SDK에 의존합니다. AWS 자격증명이 AWS CLI를 호출할 때 사용하는 것과 동일한 방법으로 구성되어 있는지 확인하세요.

4. Datadog 사이트를 구성합니다.

    ```sh
    export DATADOG_SITE="<DATADOG_SITE>"
    ```

    Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (오른쪽에서 올바른 SITE가 선택되어 있는지 확인하세요).

5. Datadog API 키를 구성합니다.

    Datadog에서는 보안 및 간편한 교체를 위해 Datadog API 키를 AWS Secrets Manager에 저장할 것을 권장합니다. 키는 일반 텍스트 문자열로 저장되어야 합니다(JSON 블롭이 아님). Lambda 함수에 필요한 `secretsmanager:GetSecretValue` IAM 권한이 있는지 확인하세요.

    ```sh
    export DATADOG_API_KEY_SECRET_ARN="<DATADOG_API_KEY_SECRET_ARN>"
    ```

    For quick testing purposes, you can also set the Datadog API key in plaintext:

    ```sh
    export DATADOG_API_KEY="<DATADOG_API_KEY>"
    ```

6. Lambda 함수 계측

    **참고**: 먼저 개발 또는 스테이징 환경에서 Lambda 함수를 계측하세요! 계측 결과가 만족스럽지 않으면, 동일한 인수로 `uninstrument`를 실행하여 변경 사항을 되돌리세요.

    Lambda 함수를 계측하려면 다음의 명령어를 실행하세요.

    ```sh
    datadog-ci lambda instrument -f <functionname> -f <another_functionname> -r <aws_region> -v {{< latest-lambda-layer-version layer="dd-trace-dotnet" >}} -e {{< latest-lambda-layer-version layer="extension" >}}
    

```

    To fill in the placeholders:
    - Replace `<functionname>` and `<another_functionname>` with your Lambda function names. Alternatively, you can use `--functions-regex` to automatically instrument multiple functions whose names match the given regular expression.
    - Replace `<aws_region>` with the AWS region name.

    Additional parameters can be found in the [CLI documentation][2].

[1]: https://docs.aws.amazon.com/sdk-for-javascript/v2/developer-guide/setting-credentials-node.html
[2]: https://docs.datadoghq.com/ko/serverless/serverless_integrations/cli
{{% /tab %}}
{{% tab "Serverless 프레임워크" %}}

[Datadog Serverless Plugin][1]이 [Datadog Lambda Extension][2]을 통해 메트릭, 트레이스, 로그를 Datadog로 전송하도록 함수를 자동 설정합니다.

Datadog Serverless Plugin을 설치하고 설정하려면 다음 절차를 따라주세요.

1. Datadog Serverless Plugin 설치:

    ```sh
    serverless plugin install --name serverless-plugin-datadog
    ```

2. `serverless.yml`을 업데이트합니다.

    ```yaml
    custom:
      datadog:
        site: <DATADOG_SITE>
        apiKeySecretArn: <DATADOG_API_KEY_SECRET_ARN>
    ```

    To fill in the placeholders:
    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (오른쪽에서 올바른 SITE가 선택되어 있는지 확인하세요).
    - `<DATADOG_API_KEY_SECRET_ARN>`을 [Datadog API 키][3]가 안전하게 저장된 AWS 암호의 ARN으로 교체하세요. 키는 일반 텍스트 문자열로 저장되어야 합니다(JSON 블롭이 아님). `secretsmanager:GetSecretValue` 권한이 필요합니다. 빠른 테스트를 위해 대신 `apiKey`를 사용하고 Datadog API 키를 일반 텍스트로 설정할 수 있습니다.

    For more information and additional settings, see the [plugin documentation][1].

[1]: https://docs.datadoghq.com/ko/serverless/serverless_integrations/plugin
[2]: https://docs.datadoghq.com/ko/serverless/libraries_integrations/extension
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "AWS SAM" %}}

[Datadog CloudFormation 매크로][1]는 Lambda 레이어를 사용하여 함수에 Datadog 설치하기 위한 SAM 애플리케이션 템플릿을 자동으로 변환합니다. 또한 함수를 설정해 [Datadog Lambda Extension][2]을 통해 Datadog에 메트릭, 트레이스 및 로그를 전송할 수 있습니다.

1. Datadog CloudFormation 매크로 설치

    다음 명령을 [AWS 자격 증명][3]으로 실행하여 매크로 AWS 리소스를 설치하는 CloudFormation 스택을 배포하세요. 주어진 리전에 대해 매크로를 **한 번만** 설치하면 됩니다. 매크로를 최신 버전으로 업데이트하려면 `create-stack`를 `update-stack`으로 교체하세요.

    ```sh
    aws cloudformation create-stack \
      --stack-name datadog-serverless-macro \
      --template-url https://datadog-cloudformation-template.s3.amazonaws.com/aws/serverless-macro/latest.yml \
      --capabilities CAPABILITY_AUTO_EXPAND CAPABILITY_IAM
    ```

    The macro is now deployed and ready to use.

2. Lambda 함수 계측

    SAM의 `template.yml` 파일 `Transform` 섹션의 `AWS::Serverless` 변환 **뒤에** `DatadogServerless` 변환을 추가합니다.

    ```yaml
    Transform:
      - AWS::Serverless-2016-10-31
      - Name: DatadogServerless
        Parameters:
          stackName: !Ref "AWS::StackName"
          dotnetLayerVersion: {{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}
          extensionLayerVersion: {{< latest-lambda-layer-version layer="extension" >}}
          site: "<DATADOG_SITE>"
          apiKeySecretArn: "<DATADOG_API_KEY_SECRET_ARN>"
    ```

    To fill in the placeholders:
    - Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (오른쪽에서 올바른 SITE가 선택되어 있는지 확인하세요).
    - `<DATADOG_API_KEY_SECRET_ARN>`을 [Datadog API 키][4]가 안전하게 저장된 AWS 암호의 ARN으로 교체하세요. 키는 일반 텍스트 문자열로 저장되어야 합니다(JSON 블롭이 아님). `secretsmanager:GetSecretValue` 권한이 필요합니다. 빠른 테스트를 위해 대신 `apiKey`를 사용하고 Datadog API 키를 일반 텍스트로 설정할 수 있습니다.

    More information and additional parameters can be found in the [macro documentation][1].


[1]: https://docs.datadoghq.com/ko/serverless/serverless_integrations/macro
[2]: https://docs.datadoghq.com/ko/serverless/libraries_integrations/extension
[3]: https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-configure.html
[4]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}

{{% tab "AWS CDK" %}}
{{< lambda-install-cdk language="dotnet" layer="dd-trace-dotnet" layerParamTypescript="dotnetLayerVersion" layerParamPython="dotnet_layer_version">}}
{{% /tab %}}

{{% tab "컨테이너 이미지" %}}

1. Datadog Lambda Extension 설치

    ```dockerfile
    COPY --from=public.ecr.aws/datadog/lambda-extension:<TAG> /opt/. /opt/
    ```

    Replace `<TAG>` with either a specific version number (for example, `{{< latest-lambda-layer-version layer="extension" >}}`) or with `latest`. Alpine is also supported with specific version numbers (such as `{{< latest-lambda-layer-version layer="extension" >}}-alpine`) or with `latest-alpine`. [Amazon ECR 리포지토리][1]에서 가능한 태그의 전체 목록을 확인할 수 있습니다.

2. Datadog .NET APM 클라이언트 설치

    ```dockerfile
    RUN yum -y install tar wget gzip
    RUN wget https://github.com/DataDog/dd-trace-dotnet/releases/download/v<TRACER_VERSION>/datadog-dotnet-apm-<TRACER_VERSION>.tar.gz
    RUN mkdir /opt/datadog
    RUN tar -C /opt/datadog -xzf datadog-dotnet-apm-<TRACER_VERSION>.tar.gz
    ENV AWS_LAMBDA_EXEC_WRAPPER /opt/datadog_wrapper
    ```

    Replace `<TRACER_VERSION>` with the version number of `dd-trace-dotnet` you would like to use (for example, `2.3.0`). The minimum supported version is `2.3.0`. You can see the latest versions of `dd-trace-dotnet` in [GitHub][2].

3. 필수 환경 변수 설정

    - 환경 변수 `DD_SITE`를 다음으로 설정하세요. {{< region-param key="dd_site" code="true" >}} (오른쪽에서 올바른 SITE가 선택되어 있는지 확인하세요).
    - `DD_API_KEY_SECRET_ARN`환경 변수를 [Datadog API 키][3]가 안전하게 저장된 AWS 암호의 ARN으로 설정하세요. 키는 일반 텍스트 문자열로 저장되어야 합니다(JSON 블롭이 아님). `secretsmanager:GetSecretValue` 권한이 필요합니다. 빠른 테스트를 위해 대신 `DD_API_KEY`를 사용하고 Datadog API 키를 일반 텍스트로 설정할 수 있습니다.

[1]: https://gallery.ecr.aws/datadog/lambda-extension
[2]: https://github.com/DataDog/dd-trace-dotnet/releases
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Terraform" %}}

[`lambda-datadog`][1] Terraform 모듈은 [`aws_lambda_function`][2] 리소스를 래핑하고 다음과 같은 작업을 거쳐 Lambda 함수를 Datadog Serverless Monitoring에 대해 구성합니다.

- Datadog Lambda 레이어 추가
- Lambda 핸들러 리디렉션
- 메트릭, 트레이스 및 로그를 Datadog으로 수집하고 전송하도록 설정합니다.

```tf
module "lambda-datadog" {
  source  = "DataDog/lambda-datadog/aws"
  version = "4.10.0"

  environment_variables = {
    "DD_API_KEY_SECRET_ARN" : "<DATADOG_API_KEY_SECRET_ARN>"
    "DD_ENV" : "<ENVIRONMENT>"
    "DD_SERVICE" : "<SERVICE_NAME>"
    "DD_SITE": "<DATADOG_SITE>"
    "DD_VERSION" : "<VERSION>"
  }

  datadog_extension_layer_version = {{< latest-lambda-layer-version layer="extension" >}}
  datadog_dotnet_layer_version = {{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}

  # aws_lambda_function arguments
}
```

1. `aws_lambda_function` 리소스를 `lambda-datadog` Terraform 모듈로 교체한 다음 모듈의 `source` 및 `version`를 지정합니다.

2. `aws_lambda_function` 인수를 설정합니다.

   `aws_lambda_function` 리소스에서 사용할 수 있는 모든 인수가 이 Terraform 모듈에서도 사용할 수 있습니다. `aws_lambda_function` 리소스에서 블록으로 정의된 인수는 중첩된 인수와 함께 변수로 재정의됩니다.

   예를 들어, `aws_lambda_function`에서 `environment`은 `variables` 인수를 가진 블록으로 정의됩니다. `lambda-datadog` Terraform 모듈에서 `environment_variables`의 값은 `aws_lambda_function`의 `environment.variables` 인수로 전달됩니다. 이 모듈의 변수 전체 목록은 [입력][3]을 참조하세요.

3. 환경 변수 자리 표시자를 다음과 같이 채웁니다.

   - `<DATADOG_API_KEY_SECRET_ARN>`를 Datadog API 키가 안전하게 저장된 AWS 암호의 ARN으로 교체하세요. 키는 일반 텍스트 문자열로 저장되어야 합니다(JSON 블롭이 아님). `secretsmanager:GetSecretValue` 권한이 필요합니다. 빠른 테스트를 위해 대신 환경 변수 `DD_API_KEY`을 사용하고 Datadog API 키를 일반 텍스트로 설정할 수 있습니다.
   - `<ENVIRONMENT>`를 Lambda 함수의 환경, 예를 들어 `prod` 또는 `staging`으로 교체합니다.
   - `<SERVICE_NAME>`을 Lambda 함수의 서비스 이름으로 교체합니다.
   - `<DATADOG_SITE>`로 교체하세요. {{< region-param key="dd_site" code="true" >}}. (이 페이지에서 올바른 [Datadog 사이트][4]가 선택되었는지 확인하세요).
   - `<VERSION>`를 Lambda 함수의 버전 번호로 교체하세요.

4. 사용할 Datadog Extension Lambda 레이어 및 Datadog .NET Lambda 레이어의 버전을 선택합니다. 기본값은 최신 레이어 버전입니다.

```
  datadog_extension_layer_version = {{< latest-lambda-layer-version layer="extension" >}}
  datadog_dotnet_layer_version = {{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}
```

[1]: https://registry.terraform.io/modules/DataDog/lambda-datadog/aws/latest
[2]: https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/lambda_function
[3]: https://github.com/DataDog/terraform-aws-lambda-datadog?tab=readme-ov-file#inputs
[4]: /ko/getting_started/site/
{{% /tab %}}
{{% tab "사용자 지정" %}}

1. Datadog Tracer 설치

    다음 형식에 맞추어 ARN을 사용해 Lambda 함수의 [레이어를 설정합니다][1].

    ```sh
    # Use this format for x86-based Lambda deployed in AWS commercial regions
    arn:aws:lambda:<AWS_REGION>:464622532012:layer:dd-trace-dotnet:{{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}

    # Use this format for arm64-based Lambda deployed in AWS commercial regions
    arn:aws:lambda:<AWS_REGION>:464622532012:layer:dd-trace-dotnet-ARM:{{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}

    # Use this format for x86-based Lambda deployed in AWS GovCloud regions
    arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:dd-trace-dotnet:{{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}

    # Use this format for arm64-based Lambda deployed in AWS GovCloud regions
    arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:dd-trace-dotnet-ARM:{{< latest-lambda-layer-version layer="dd-trace-dotnet" >}}
    

```

    Replace `<AWS_REGION>` with a valid AWS region, such as `us-east-1`.

2. Datadog Lambda Extension 설치

    다음 형식에 맞추어 ARN을 사용해 Lambda 함수의 [레이어를 설정합니다][1].

    ```sh
    # Use this format for x86-based Lambda deployed in AWS commercial regions
    arn:aws:lambda:<AWS_REGION>:464622532012:layer:Datadog-Extension:{{< latest-lambda-layer-version layer="extension" >}}

    # Use this format for arm64-based Lambda deployed in AWS commercial regions
    arn:aws:lambda:<AWS_REGION>:464622532012:layer:Datadog-Extension-ARM:{{< latest-lambda-layer-version layer="extension" >}}

    # Use this format for x86-based Lambda deployed in AWS GovCloud regions
    arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:Datadog-Extension:{{< latest-lambda-layer-version layer="extension" >}}

    # Use this format for arm64-based Lambda deployed in AWS GovCloud regions
    arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:Datadog-Extension-ARM:{{< latest-lambda-layer-version layer="extension" >}}
    

```

    Replace `<AWS_REGION>` with a valid AWS region, such as `us-east-1`.

3. 필수 환경 변수 설정

    - `AWS_LAMBDA_EXEC_WRAPPER`를 `/opt/datadog_wrapper`로 설정합니다.
    - `DD_SITE`을 다음 값으로 설정합니다. {{< region-param key="dd_site" code="true" >}} (오른쪽에서 올바른 SITE가 선택되어 있는지 확인하세요).
    - [Datadog API 키][2]가 안전하게 저장된 AWS 시크릿의 ARN으로 `DD_API_KEY_SECRET_ARN`을 설정합니다. 키는 일반 텍스트 문자열로 저장되어야 합니다(JSON 블롭이 아님). `secretsmanager:GetSecretValue` 권한이 필요합니다. 빠른 테스트를 위해 대신 `DD_API_KEY`를 사용하고 Datadog API 키를 일반 텍스트로 설정할 수 있습니다.

[1]: https://docs.aws.amazon.com/lambda/latest/dg/configuration-layers.html
[2]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

{{% svl-tracing-env %}}

## 사용자 지정 스팬 추가 {#add-custom-spans}

[.NET용 Datadog Lambda 추적 레이어][9]를 사용할 때는 다른 버전의 .NET SDK가 애플리케이션 코드와 함께 패키징되지 않았는지 확인하세요. 이 추가 트레이서가 제외되도록 `ExcludeAssets` 명령을 추가합니다.

```xml
<PackageReference Include="Datadog.Trace" Version="3.26.3"/>
```

그런 다음 .NET 트레이서를 사용하여 사용자 지정 스팬 및 스팬 태그를 추가할 수 있습니다. 스팬 추가 방법에 대한 지침은 [.NET 사용자 지정 계측][10]을 참조하세요.

## FIPS 규정 준수 {#fips-compliance}

{{% svl-lambda-fips %}}

## AWS Lambda 및 VPC {#aws-lambda-and-vpc}

{{% svl-lambda-vpc %}}

- 환경 변수 `DD_TAGS`를 사용하여 텔레메트리에 사용자 지정 태그를 추가하세요.
- 함수의 JSON 요청 및 응답 페이로드를 캡처하도록 [페이로드 수집][11]을 구성합니다.
- Datadog Lambda Extension을 사용하는 경우, Datadog Forwarder의 Lambda 로그를 해제하세요.
- [AWS Lambda에 대한 Serverless Monitoring 구성][5]을 참조하여 추가 기능을 확인하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://app.datadoghq.com/functions
[2]: https://docs.datadoghq.com/ko/metrics/dogstatsd_metrics_submission/
[3]: /ko/tracing/custom_instrumentation/dotnet/
[4]: /ko/serverless/guide/troubleshoot_serverless_monitoring/
[5]: /ko/serverless/configuration/
[6]: /ko/security/application_security/serverless/
[7]: https://github.com/DataDog/datadog-lambda-extension
[8]: https://github.com/DataDog/datadog-lambda-extension/issues
[9]: https://github.com/DataDog/dd-trace-dotnet-aws-lambda-layer
[10]: https://docs.datadoghq.com/ko/tracing/trace_collection/custom_instrumentation/dotnet/dd-api/
[11]: /ko/serverless/aws_lambda/configuration?tab=datadogcli#collect-the-request-and-response-payloads
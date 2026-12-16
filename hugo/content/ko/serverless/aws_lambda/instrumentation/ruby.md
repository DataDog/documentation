---
aliases:
- /ko/serverless/datadog_lambda_library/ruby/
- /ko/serverless/installation/ruby
- /ko/serverless/aws_lambda/installation/ruby
further_reading:
- link: serverless/datadog_lambda_library/ruby
  tag: 설명서
  text: Ruby용 Datadog Lambda 라이브러리
- link: serverless/distributed_tracing/
  tag: 설명서
  text: Serverless 애플리케이션 추적
- link: serverless/custom_metrics/
  tag: 설명서
  text: 서버리스 애플리케이션에서 Custom Metrics 제출
- link: /serverless/guide/troubleshoot_serverless_monitoring
  tag: 설명서
  text: Serverless Monitoring 문제 해결
title: Ruby Serverless 애플리케이션 계측
---
<div class="alert alert-danger">이전에 Datadog Forwarder를 사용하여 Lambda 함수를 설정한 경우, <a href="https://docs.datadoghq.com/serverless/guide/datadog_forwarder_ruby">Datadog Forwarder를 사용한 계측</a>을 참조하세요. 그렇지 않은 경우, 이 가이드의 지침에 따라 Datadog Lambda Extension을 사용하여 계측하세요.</div>

<div class="alert alert-info">Datadog Lambda Extension의 버전 67+는 콜드 스타트 시간을 크게 줄이도록 최적화되었습니다. <a href="/serverless/aws_lambda/configuration/?tab=datadogcli#using-datadog-lambda-extension-v67">자세히 읽기</a>.</div>

## 설정 {#setup}

{{% svl-lambda-memory %}}

{{< tabs >}}
{{% tab "Datadog UI" %}}
Datadog 내에서 직접 Ruby AWS Lambda 애플리케이션을 계측할 수 있습니다. [{{< ui >}}Serverless{{< /ui >}} > {{< ui >}}AWS Lambda{{< /ui >}}][2] 페이지로 이동하여 [{{< ui >}}Settings{{< /ui >}}][3]를 선택합니다. {{< ui >}}Remote Instrumentation{{< /ui >}} 섹션에서 {{< ui >}}AWS Lambda{{< /ui >}} 탭을 선택합니다.

자세한 내용은 [AWS Lambda에 대한 원격 계측][1]을 참조하세요.

[1]: /ko/serverless/aws_lambda/remote_instrumentation
[2]: https://app.datadoghq.com/serverless/aws/lambda
[3]: https://app.datadoghq.com/serverless/settings?serverless__section=aws-lambda
{{% /tab %}}
{{% tab "Datadog CLI" %}}

Datadog CLI는 기존 Lambda 함수의 구성을 수정하여 새로운 배포 없이 계측을 가능하게 합니다. Datadog의 Serverless Monitoring을 시작하는 가장 빠른 방법입니다.

1. Lambda 함수 구성

    Datadog APM을 활성화하고 Datadog Lambda 라이브러리에서 제공하는 래퍼를 사용하여 Lambda 핸들러 함수를 래핑합니다.

    ```ruby
    require 'datadog/lambda'

    Datadog::Lambda.configure_apm do |c|
    # Enable the instrumentation
    end

    def handler(event:, context:)
        Datadog::Lambda.wrap(event, context) do
            return { statusCode: 200, body: 'Hello World' }
        end
    end
    ```

2. Datadog CLI 클라이언트를 설치합니다.

    ```sh
    npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-lambda
    ```

3. Datadog Serverless Monitoring을 처음 사용하는 경우, Datadog CLI를 대화형 모드로 실행하여 첫 설치를 안내받으면 빠르게 시작할 수 있으며, 나머지 단계는 건너뛸 수 있습니다. 프로덕션 애플리케이션에 Datadog을 영구적으로 설치하려면 이 단계를 건너뛰고 나머지 단계를 따라 일반 _배포 후_ CI/CD 파이프라인에서 Datadog CLI 명령을 실행합니다.

    ```sh
    datadog-ci lambda instrument -i
    ```

4. AWS 자격 증명 구성

    Datadog CLI는 AWS Lambda 서비스에 대한 접근이 필요하며, [자격증명을 해결하기 위해][1] AWS JavaScript SDK에 의존합니다. AWS 자격증명이 AWS CLI를 호출할 때 사용하는 것과 동일한 방법으로 구성되어 있는지 확인하세요.

5. Datadog 사이트 구성

    ```sh
    export DATADOG_SITE="<DATADOG_SITE>"
    ```

    Replace `<DATADOG_SITE>` with {{< region-param key="dd_site" code="true" >}} (오른쪽에서 올바른 SITE가 선택되어 있는지 확인하세요).

6. Datadog API 키 구성

    Datadog에서는 보안 및 간편한 교체를 위해 Datadog API 키를 AWS Secrets Manager에 저장할 것을 권장합니다. 키는 일반 텍스트 문자열로 저장되어야 합니다(JSON 블롭이 아님). Lambda 함수에 필요한 `secretsmanager:GetSecretValue` IAM 권한이 있는지 확인하세요.

    ```sh
    export DATADOG_API_KEY_SECRET_ARN="<DATADOG_API_KEY_SECRET_ARN>"
    ```

    For quick testing purposes, you can also set the Datadog API key in plaintext:

    ```sh
    export DATADOG_API_KEY="<DATADOG_API_KEY>"
    ```

7. Lambda 함수 계측

    **참고**: 먼저 개발 또는 스테이징 환경에서 Lambda 함수를 계측하세요! 계측 결과가 만족스럽지 않으면, 동일한 인수로 `uninstrument`를 실행하여 변경 사항을 되돌리세요.

    Lambda 함수를 계측하려면 다음의 명령어를 실행하세요.

    ```sh
    datadog-ci lambda instrument -f <functionname> -f <another_functionname> -r <aws_region> -v {{< latest-lambda-layer-version layer="ruby" >}} -e {{< latest-lambda-layer-version layer="extension" >}}
    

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

1. Lambda 함수 구성

    Datadog APM을 활성화하고 Datadog Lambda 라이브러리에서 제공하는 래퍼를 사용하여 Lambda 핸들러 함수를 래핑합니다.

    ```ruby
    require 'datadog/lambda'

    Datadog::Lambda.configure_apm do |c|
    # Enable the instrumentation
    end

    def handler(event:, context:)
        Datadog::Lambda.wrap(event, context) do
            return { statusCode: 200, body: 'Hello World' }
        end
    end
    ```

2. Datadog Serverless Plugin 설치:

    ```sh
    serverless plugin install --name serverless-plugin-datadog
    ```

3. `serverless.yml`을 업데이트합니다.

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

1. Lambda 함수 구성

    Datadog APM을 활성화하고 Datadog Lambda 라이브러리에서 제공하는 래퍼를 사용하여 Lambda 핸들러 함수를 래핑합니다.

    ```ruby
    require 'datadog/lambda'

    Datadog::Lambda.configure_apm do |c|
    # Enable the instrumentation
    end

    def handler(event:, context:)
        Datadog::Lambda.wrap(event, context) do
            return { statusCode: 200, body: 'Hello World' }
        end
    end
    ```

2. Datadog CloudFormation 매크로 설치

    다음 명령을 [AWS 자격 증명][3]으로 실행하여 매크로 AWS 리소스를 설치하는 CloudFormation 스택을 배포하세요. 주어진 리전에 대해 매크로를 **한 번만** 설치하면 됩니다. 매크로를 최신 버전으로 업데이트하려면 `create-stack`를 `update-stack`으로 교체하세요.

    ```sh
    aws cloudformation create-stack \
      --stack-name datadog-serverless-macro \
      --template-url https://datadog-cloudformation-template.s3.amazonaws.com/aws/serverless-macro/latest.yml \
      --capabilities CAPABILITY_AUTO_EXPAND CAPABILITY_IAM
    ```

    The macro is now deployed and ready to use.

3. Lambda 함수 계측

    SAM `template.yml`에서 `Transform` 섹션의 `AWS::Serverless` 변환 **뒤에** `DatadogServerless` 변환을 추가합니다.

    ```yaml
    Transform:
      - AWS::Serverless-2016-10-31
      - Name: DatadogServerless
        Parameters:
          stackName: !Ref "AWS::StackName"
          rubyLayerVersion: {{< latest-lambda-layer-version layer="ruby" >}}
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
{{< lambda-install-cdk language="ruby" layer="ruby" layerParamTypescript="rubyLayerVersion" layerParamPython="ruby_layer_version">}}
{{% /tab %}}

{{% tab "컨테이너 이미지" %}}

1. Datadog Lambda 라이브러리를 설치합니다.

    Lambda 함수를 컨테이너 이미지로 배포하는 경우, Datadog Lambda 라이브러리를 Lambda 레이어로 사용할 수 없습니다. 대신 이미지 내에 Datadog Lambda 및 SDK를 패키지로 포함해야 합니다.

    Gemfile에 다음을 추가합니다.

    ```Gemfile
    gem 'datadog'
    gem 'datadog-lambda'
    ```

    `datadog` contains native extensions that must be compiled for Amazon Linux to work with AWS Lambda.

    Install `gcc`, `gmp-devel`, and `make` prior to running `bundle install` in your function's Dockerfile to ensure that the native extensions can be successfully compiled.

    ```dockerfile
    FROM <base image>

    # assemble your container image

    RUN yum -y install gcc gmp-devel make
    RUN bundle config set path 'vendor/bundle'
    RUN bundle install
    ```

2. Datadog Lambda Extension 설치

    다음을 Docker 파일에 추가하여 Datadog Lambda Extension을 컨테이너 이미지에 추가합니다.

    ```dockerfile
    COPY --from=public.ecr.aws/datadog/lambda-extension:<TAG> /opt/. /opt/
    ```

    Replace `<TAG>` with either a specific version number (for example, `{{< latest-lambda-layer-version layer="extension" >}}`) or with `latest`. Alpine is also supported with specific version numbers (such as `{{< latest-lambda-layer-version layer="extension" >}}-alpine`) or with `latest-alpine`. [Amazon ECR 리포지토리][1]에서 가능한 태그의 전체 목록을 확인할 수 있습니다.

3. Lambda 함수 구성

    Datadog APM을 활성화하고 Datadog Lambda 라이브러리에서 제공하는 래퍼를 사용하여 Lambda 핸들러 함수를 래핑합니다.

    ```ruby
    require 'datadog/lambda'

    Datadog::Lambda.configure_apm do |c|
    # Enable the instrumentation
    end

    def handler(event:, context:)
        Datadog::Lambda.wrap(event, context) do
            return { statusCode: 200, body: 'Hello World' }
        end
    end
    ```

4. Datadog 사이트 및 API 키 설정

    - 환경 변수 `DD_SITE`를 다음으로 설정하세요. {{< region-param key="dd_site" code="true" >}} (오른쪽에서 올바른 SITE가 선택되어 있는지 확인하세요).
    - `DD_API_KEY_SECRET_ARN`환경 변수를 [Datadog API 키][3]가 안전하게 저장된 AWS 암호의 ARN으로 설정하세요. 키는 일반 텍스트 문자열로 저장되어야 합니다(JSON 블롭이 아님). `secretsmanager:GetSecretValue` 권한이 필요합니다. 빠른 테스트를 위해 대신 `DD_API_KEY`를 사용하고 Datadog API 키를 일반 텍스트로 설정할 수 있습니다.


[1]: https://gallery.ecr.aws/datadog/lambda-extension
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Terraform" %}}

[`lambda-datadog`][1] Terraform 모듈은 [`aws_lambda_function`][2] 리소스를 래핑하고 다음과 같은 작업을 거쳐 Lambda 함수를 Datadog Serverless Monitoring에 대해 구성합니다.

- Datadog Lambda 레이어 추가
- Lambda 핸들러 리디렉션
- 메트릭, 트레이스 및 로그를 Datadog으로 수집하고 전송하도록 설정합니다.

1. Lambda 함수 구성

    Datadog APM을 활성화하고 Datadog Lambda 라이브러리에서 제공하는 래퍼를 사용하여 Lambda 핸들러 함수를 래핑합니다.

    ```ruby
    require 'datadog/lambda'

    Datadog::Lambda.configure_apm do |c|
    # Enable the instrumentation
    end

    def handler(event:, context:)
        Datadog::Lambda.wrap(event, context) do
            return { statusCode: 200, body: 'Hello World' }
        end
    end
    ```

2. Terraform 모듈 설치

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
      datadog_ruby_layer_version = {{< latest-lambda-layer-version layer="ruby" >}}

      # aws_lambda_function arguments
    }
    ```

3. `aws_lambda_function` 리소스를 `lambda-datadog` Terraform 모듈로 교체한 다음 모듈의 `source` 및 `version`를 지정합니다.

4. `aws_lambda_function` 인수를 설정합니다.

   `aws_lambda_function` 리소스에서 사용할 수 있는 모든 인수가 이 Terraform 모듈에서도 사용할 수 있습니다. `aws_lambda_function` 리소스에서 블록으로 정의된 인수는 중첩된 인수와 함께 변수로 재정의됩니다.

   예를 들어, `aws_lambda_function`에서 `environment`은 `variables` 인수를 가진 블록으로 정의됩니다. `lambda-datadog` Terraform 모듈에서 `environment_variables`의 값은 `aws_lambda_function`의 `environment.variables` 인수로 전달됩니다. 이 모듈의 변수 전체 목록은 [입력][3]을 참조하세요.

5. 환경 변수 플레이스홀더를 채웁니다.

   - `<DATADOG_API_KEY_SECRET_ARN>`를 Datadog API 키가 안전하게 저장된 AWS 암호의 ARN으로 교체하세요. 키는 일반 텍스트 문자열로 저장되어야 합니다(JSON 블롭이 아님). `secretsmanager:GetSecretValue` 권한이 필요합니다. 빠른 테스트를 위해 대신 환경 변수 `DD_API_KEY`을 사용하고 Datadog API 키를 일반 텍스트로 설정할 수 있습니다.
   - `<ENVIRONMENT>`를 Lambda 함수의 환경, 예를 들어 `prod` 또는 `staging`으로 교체합니다.
   - `<SERVICE_NAME>`을 Lambda 함수의 서비스 이름으로 교체합니다.
   - `<DATADOG_SITE>`로 교체하세요. {{< region-param key="dd_site" code="true" >}}. (이 페이지에서 올바른 [Datadog 사이트][4]가 선택되었는지 확인하세요).
   - `<VERSION>`를 Lambda 함수의 버전 번호로 교체하세요.

6. 사용할 Datadog Extension Lambda 레이어와 Datadog Ruby Lambda 레이어의 버전을 선택합니다. 기본값은 최신 레이어 버전입니다.

```
  datadog_extension_layer_version = {{< latest-lambda-layer-version layer="extension" >}}
  datadog_ruby_layer_version = {{< latest-lambda-layer-version layer="ruby" >}}
```

[1]: https://registry.terraform.io/modules/DataDog/lambda-datadog/aws/latest
[2]: https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/lambda_function
[3]: https://github.com/DataDog/terraform-aws-lambda-datadog?tab=readme-ov-file#inputs
[4]: /ko/getting_started/site/
{{% /tab %}}
{{% tab "사용자 지정" %}}

<div class="alert alert-info">Serverless Framework와 같이 Datadog이 지원하는 Serverless 개발 도구를 사용하지 않는 경우, Datadog에서는 <a href="./?tab=datadogcli">Datadog CLI</a>를 사용하여 Serverless 애플리케이션을 계측할 것을 강력히 권장합니다.</div>

1. Datadog Lambda 라이브러리를 설치합니다.

    Datadog Lambda 라이브러리는 레이어 또는 gem으로 설치할 수 있습니다. 대부분의 함수의 경우, Datadog은 라이브러리를 레이어로 설치할 것을 권장합니다. Lambda 함수가 컨테이너 이미지로 배포되는 경우, 라이브러리를 gem으로 설치해야 합니다.

    `datadog-lambda` gem의 마이너 버전은 항상 레이어 버전과 일치합니다. 예를 들어 datadog-lambda v0.5.0은 레이어 버전 5와 일치합니다.

    - 옵션 A: 다음 형식의 ARN을 사용하여 Lambda 함수의 [레이어를 설정하세요][1]:

      ```sh
      # Use this format for x86-based Lambda deployed in AWS commercial regions

      arn:aws:lambda:<AWS_REGION>:464622532012:layer:Datadog-<RUNTIME>:{{< latest-lambda-layer-version layer="ruby" >}}

      # Use this format for arm64-based Lambda deployed in AWS commercial regions
      arn:aws:lambda:<AWS_REGION>:464622532012:layer:Datadog-<RUNTIME>-ARM:{{< latest-lambda-layer-version layer="ruby" >}}


      # Use this format for x86-based Lambda deployed in AWS GovCloud regions
      arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:Datadog-<RUNTIME>:{{< latest-lambda-layer-version layer="ruby" >}}

      # Use this format for arm64-based Lambda deployed in AWS GovCloud regions
      arn:aws-us-gov:lambda:<AWS_REGION>:002406178527:layer:Datadog-<RUNTIME>-ARM:{{< latest-lambda-layer-version layer="ruby" >}}
      ```

      Replace `<AWS_REGION>` with a valid AWS region such as `us-east-1`. The available `<RUNTIME>` options are: {{< latest-lambda-layer-version layer="ruby-versions" >}}의 VPC CIDR 블록에 대해 아웃바운드 포트 443이 허용되지 않았을 수 있습니다.

    - Option B: If you cannot use the prebuilt Datadog Lambda layer, alternatively you can install the gems `datadog-lambda` and `datadog` by adding them to your Gemfile as an alternative:

      ```Gemfile
      gem 'datadog'
      gem 'datadog-lambda'
      ```

      `datadog` contains native extensions that must be compiled for Amazon Linux to work with AWS Lambda. Datadog therefore recommends that you build and deploy your Lambda as a container image. If your function cannot be deployed as a container image and you would like to use Datadog APM, Datadog recommends installing the Lambda Library as a layer instead of as a gem.

      Install `gcc`, `gmp-devel`, and `make` prior to running `bundle install` in your function's Dockerfile to ensure that the native extensions can be successfully compiled.

      ```dockerfile
      FROM <base image>

      # assemble your container image

      RUN yum -y install gcc gmp-devel make
      RUN bundle config set path 'vendor/bundle'
      RUN bundle install
      ```

2. Datadog Lambda Extension 설치

    - 옵션 A: 다음 형식의 ARN을 사용하여 Lambda 함수의 [레이어를 설정하세요][1]:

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

    - Option B: Add the Datadog Lambda Extension to your container image by adding the following to your Dockerfile:

      ```dockerfile
      COPY --from=public.ecr.aws/datadog/lambda-extension:<TAG> /opt/extensions/ /opt/extensions
      ```

      Replace `<TAG>` with either a specific version number (for example, `{{< latest-lambda-layer-version layer="extension" >}}`) or with `latest`입니다. [Amazon ECR 리포지토리][2]에서 가능한 태그의 전체 목록을 확인할 수 있습니다.

3. Lambda 함수 구성

    Datadog APM을 활성화하고 Datadog Lambda 라이브러리에서 제공하는 래퍼를 사용하여 Lambda 핸들러 함수를 래핑합니다.

    ```ruby
    require 'datadog/lambda'

    Datadog::Lambda.configure_apm do |c|
    # Enable the instrumentation
    end

    def handler(event:, context:)
        Datadog::Lambda.wrap(event, context) do
            return { statusCode: 200, body: 'Hello World' }
        end
    end
    ```

4. Datadog 사이트 및 API 키를 설정합니다.

    - 환경 변수 `DD_SITE`를 다음으로 설정하세요. {{< region-param key="dd_site" code="true" >}} (오른쪽에서 올바른 SITE가 선택되어 있는지 확인하세요).
    - `DD_API_KEY_SECRET_ARN`환경 변수를 [Datadog API 키][3]가 안전하게 저장된 AWS 암호의 ARN으로 설정하세요. 키는 일반 텍스트 문자열로 저장되어야 합니다(JSON 블롭이 아님). `secretsmanager:GetSecretValue` 권한이 필요합니다. 빠른 테스트를 위해 대신 `DD_API_KEY`를 사용하고 Datadog API 키를 일반 텍스트로 설정할 수 있습니다.

[1]: https://docs.aws.amazon.com/lambda/latest/dg/configuration-layers.html
[2]: https://gallery.ecr.aws/datadog/lambda-extension
[3]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

{{% svl-tracing-env %}}

## FIPS 규정 준수 {#fips-compliance}

{{% svl-lambda-fips %}}

## AWS Lambda 및 VPC {#aws-lambda-and-vpc}

{{% svl-lambda-vpc %}}

## 다음 단계는 무엇입니까? {#whats-next}

- 환경 변수 `DD_TAGS`를 사용하여 텔레메트리에 사용자 지정 태그를 추가하세요.
- Datadog Lambda Extension을 사용하는 경우, Datadog Forwarder의 Lambda 로그를 해제하세요.
- [AWS Lambda에 대한 Serverless Monitoring 구성][6]을 참조하여 추가 기능을 확인하세요.

### 사용자 지정 비즈니스 로직을 모니터링하세요 {#monitor-custom-business-logic}

사용자 지정 비즈니스 로직을 모니터링하려면 아래 샘플 코드를 사용하여 사용자 지정 메트릭 또는 스팬을 제출하세요. 추가 옵션에 대해서는 [Serverless 애플리케이션을 위한 사용자 지정 메트릭 제출][7] 및 [사용자 지정 계측][8]에 대한 APM 가이드를 참조하세요.

```ruby
require 'datadog'
require 'datadog/lambda'

Datadog::Lambda.configure_apm do |c|
# Enable the instrumentation
end

def handler(event:, context:)
    # Apply the Datadog wrapper
    Datadog::Lambda::wrap(event, context) do
        # Add custom tags to the lambda function span,
        # does NOT work when X-Ray tracing is enabled
        current_span = Datadog::Tracing.active_span
        current_span.set_tag('customer.id', '123456')

        some_operation()

        Datadog::Tracing.trace('hello.world') do |span|
          puts "Hello, World!"
        end

        # Submit a custom metric
        Datadog::Lambda.metric(
          'coffee_house.order_value', # metric name
          12.45, # metric value
          time: Time.now.utc, # optional, must be within last 20 mins
          "product":"latte", # tag
          "order":"online" # another tag
        )
    end
end

# Instrument the function
def some_operation()
    Datadog::Tracing.trace('some_operation') do |span|
        # Do something here
    end
end
```

사용자 지정 메트릭 제출에 대한 자세한 내용은 [Serverless Custom Metrics][7]를 참조하세요. 사용자 지정 계측에 대한 자세한 내용은 [사용자 지정 계측][8]에 대한 Datadog APM 문서를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ko/serverless/forwarder/
[2]: https://docs.aws.amazon.com/lambda/latest/dg/configuration-layers.html
[3]: /ko/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/#collecting-logs-from-cloudwatch-log-group
[4]: https://app.datadoghq.com/functions
[5]: /ko/serverless/guide/troubleshoot_serverless_monitoring/
[6]: /ko/serverless/configuration
[7]: /ko/serverless/custom_metrics?tab=ruby
[8]: /ko/tracing/custom_instrumentation/ruby/
[9]: /ko/security/application_security/serverless/
[10]: https://github.com/DataDog/datadog-lambda-extension
[11]: https://github.com/DataDog/datadog-lambda-extension/issues
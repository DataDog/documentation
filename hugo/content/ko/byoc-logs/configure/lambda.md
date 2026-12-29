---
aliases:
- /ko/cloudprem/configure/lambda/
description: AWS에서 BYOC for Logs를 위한 Lambda 기반 검색 오프로딩 구성 방법을 알아보세요.
further_reading:
- link: /byoc-logs/configure/
  tag: 설명서
  text: BYOC for Logs 구성
- link: /byoc-logs/operate/sizing/
  tag: 설명서
  text: 클러스터 규모 산정
title: Lambda 검색 오프로딩
---
<div class="alert alert-warning">Lambda 검색 오프로딩은 실험적 기능입니다.</div>

<div class="alert alert-info">Lambda 검색 오프로딩은 AWS에서만 사용할 수 있습니다.</div>

## 개요 {#overview}

BYOC(Bring Your Own Cloud) for Logs는 수평적 확장을 위해 리프 검색 작업을 AWS Lambda로 오프로드할 수 있습니다. 로컬 검색 대기열이 포화 상태가 되면 오버플로 분할이 처리를 위해 Lambda 함수로 자동 전송됩니다.
이를 통해 BYOC는 추가 검색기 노드를 프로비저닝하지 않고도 트래픽 급증을 처리할 수 있습니다.

## 시작 유효성 검사 {#startup-validation}

Lambda 구성이 정의되면 BYOC는 시작 시 다음을 확인하기 위해 드라이 런 호출을 수행합니다.
- Lambda 함수가 존재함
- 함수 버전이 실행 중인 BYOC 바이너리와 일치함
- 호출자에게 함수를 호출할 권한이 있음

## 필수 조건: IAM 권한 {#prerequisite-iam-permissions}

Lambda 검색 오프로딩에는 두 개의 개별 IAM 역할에 대한 특정 권한이 필요합니다.
- **BYOC 노드 역할**: BYOC를 실행하는 Kubernetes 노드(또는 포드 아이덴티티)에 연결된 역할입니다. 이 역할은 `values.yaml`의 `serviceAccount` 섹션에 정의되어 있습니다. 이 역할에는 Lambda 함수를 호출하고 배포할 권한이 필요합니다.
- **Lambda 실행 역할**: 런타임에 Lambda 함수 자체가 맡는 역할입니다. 이 역할에는 S3의 인덱스 데이터에 대한 읽기 액세스 권한이 필요합니다. 해당 ARN은 `config.searcher.lambda.auto_deploy.execution_role_arn` 키에 설정되어야 합니다. 자세한 내용은 [구성](#configuration) 섹션을 참조하세요.

### BYOC 노드 권한 {#byoc-logs-node-permissions}

BYOC를 실행하는 IAM 역할은 Lambda 함수를 호출하고 배포하기 위해 다음 권한이 필요합니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "lambda:CreateFunction",
        "lambda:GetFunction",
        "lambda:UpdateFunctionCode",
        "lambda:PublishVersion",
        "lambda:ListVersionsByFunction",
        "lambda:DeleteFunction",
        "lambda:InvokeFunction",
        "lambda:TagResource"
      ],
      "Resource": "arn:aws:lambda:<REGION>:<ACCOUNT_ID>:function:cloudprem-*"
    },
    {
      "Effect": "Allow",
      "Action": "iam:PassRole",
      "Resource": "<LAMBDA_EXECUTION_ROLE_ARN>",
      "Condition": {
        "StringEquals": {
          "iam:PassedToService": "lambda.amazonaws.com"
        }
      }
    }
  ]
}
```

`<REGION>`, `<ACCOUNT_ID>`, `<LAMBDA_EXECUTION_ROLE_ARN>`을 사용자 환경에 맞는 값으로 바꾸세요.

### Lambda 실행 역할 {#lambda-execution-role}

Lambda 함수에는 S3 버킷에 대한 읽기 액세스 권한이 있는 자체 실행 역할이 필요합니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::<YOUR_INDEX_BUCKET>/*"
    }
  ]
}
```

실행 역할에는 Lambda가 해당 역할을 맡을 수 있도록 허용하는 신뢰 정책도 있어야 합니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "lambda.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

선택적으로, CloudWatch에서 Lambda 로그를 캡처하려면 실행 역할에 다음 권한을 추가하세요.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:<REGION>:<ACCOUNT_ID>:*"
    }
  ]
}
```

## 구성 {#configuration}

<div class="alert alert-warning">Lambda 구성은 <strong>유효해야</strong> BYOC 검색기가 시작됩니다.</div>

[IAM 권한](#prerequisite-iam-permissions)을 설정한 후, Helm 차트 values 파일의 `config.searcher` 아래에 `lambda` 섹션을 추가하여 Lambda 오프로딩을 활성화하세요.

{{< code-block lang="yaml" filename="datadog-values.yaml">}}
config:
  searcher:
    lambda:
      function_name: cloudprem-search
      offload_threshold: 100
      auto_deploy:
        execution_role_arn: arn:aws:iam::123456789012:role/cloudprem-lambda-role
        invocation_timeout_secs: 15
{{< /code-block >}}

`arn:aws:iam::123456789012:role/cloudprem-lambda-role`을 생성한 Lambda 실행 역할로 바꾸세요.

그런 다음 Helm 차트 릴리스를 업그레이드할 수 있습니다.

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  -n <NAMESPACE_NAME> \
  -f datadog-values.yaml
```

### Lambda 구성 옵션 {#lambda-configuration-options}

| 파라미터 | 설명 | 기본값 |
| --- | --- | --- |
| `max_splits_per_invocation` | 단일 Lambda 호출로 보낼 최대 분할 수입니다. 1 이상이어야 합니다. | `10` |
| `offload_threshold` | Lambda로 오프로드하기 전의 보류 중인 로컬 검색 수입니다. 모든 검색을 Lambda로 오프로드하려면 `0`로 설정하세요. | `100` |
| `auto_deploy` | 자동 배포 구성입니다. 아래를 참조하세요. | (none) |

### 자동 배포 구성 옵션 {#auto-deploy-configuration-options}

| 파라미터 | 설명 | 기본값 |
| --- | --- | --- |
| `execution_role_arn` | **필수.** Lambda 함수의 실행 역할을 위한 IAM 역할 ARN. | |
| `memory_size` | Lambda 함수에 할당된 메모리. 메모리가 많을수록 더 많은 CPU 자원이 제공됩니다. | `5 GiB` |
| `invocation_timeout_secs` | Lambda 호출에 대한 제한 시간(초). | `15` |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
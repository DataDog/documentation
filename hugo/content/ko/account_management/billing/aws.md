---
aliases:
- /ko/integrations/faq/i-can-t-filter-out-my-elb-instances-will-i-be-charged-for-them/
title: AWS 통합 요금
---
## 개요 {#overview}

Datadog은 Datadog Agent를 실행하는 AWS 호스트와 Datadog-AWS 통합을 통해 감지된 모든 EC2 인스턴스에 대해 요금을 청구합니다. AWS 통합을 통해 감지된 EC2 인스턴스에서 Agent를 실행하는 경우 **요금이 이중으로 청구되지 않습니다**.

**중요**: Datadog은 EC2 인스턴스 메타데이터를 사용하여 Agent를 실행하고 AWS 통합을 통해 크롤링되는 호스트에 대해 요금이 이중으로 청구되지 않도록 합니다. EC2 인스턴스에 IMDSv1 대신 [인스턴스 메타데이터 서비스 버전 2(IMDSv2)][1]가 필요한 경우, 이중 청구를 방지하기 위해 다음 중 하나를 수행합니다.
- Agent 버전 `7.64.0` 이상 사용
- [Agent 구성][2]에서 `ec2_prefer_imdsv2` 매개변수를 `true`로 설정

Fargate 및 Lambda 통합 타일과 사용자 지정 메트릭을 설정하면 Datadog 요금에 영향을 미칩니다.

ELB, RDS, DynamoDB와 같은 다른 AWS 리소스는 월별 인프라 요금 청구에 포함되지 않으며 구성 제외가 적용되지 않습니다.

## AWS 리소스 제외 {#aws-resource-exclusion}

일부 서비스에 대해 수집되는 AWS 메트릭을 특정 리소스로 제한할 수 있습니다. [Datadog-AWS 통합 페이지][3]에서 AWS 계정을 선택하고 {{< ui >}}Metric Collection{{< /ui >}} 탭을 클릭합니다. {{< ui >}}Limit Metric Collection to Specific Resources{{< /ui >}} 아래에서 AWS 서비스와 리소스 유형을 선택합니다. 그런 다음 해당 리소스에 설정된 사용자 지정 태그를 기반으로 필터 표현식을 입력합니다. `* (all resource types)`을 선택하여 해당 서비스의 모든 리소스 유형에 필터를 적용합니다. 서비스 필터와 일치하지 않는 리소스는 메트릭을 전송하지 않습니다.

필터 표현식에서 태그를 `AND` 또는 `OR`로 결합하고, `!`로 제외하고, 괄호로 그룹화하며, `*` 또는 `?`을 와일드카드로 사용합니다. 예: `env:prod AND team:web`.

**참고**: 제외 표기법(`!`)을 사용하는 경우 리소스에 지정된 태그가 없는지 확인합니다.

{{< img src="account_management/billing/aws-resource-exclusion.png" alt="Datadog AWS 통합 페이지의 AWS 계정 Metric Collection 탭으로, AWS 서비스, 리소스 유형 및 필터 표현식을 선택하여 메트릭 수집을 특정 리소스로 제한하는 옵션을 보여줍니다." >}}

[v2 AWS Integration API][4]의 `resource_type_tag_filters` 필드를 사용하여 AWS 메트릭을 제한할 수도 있습니다. 리소스 유형 필터링이 네임스페이스 기반 필터링을 대체하는 방법에 대한 자세한 내용은 [AWS 메트릭 태그 필터링 변경 사항][10]을 참조하세요.

**참고**: EC2(호스트), Lambda(활성 함수), CloudWatch Custom Metrics(사용자 지정 메트릭) 및 [컨테이너][9]에 대해서만 Datadog 요금이 부과됩니다. 필터링할 수 있는 다른 서비스에 대해 통합된 메트릭에는 Datadog 요금이 부과되지 않습니다.

### EC2 {#ec2}

EC2 메트릭을 필터링하려면 AWS 서비스로 `ec2`을 선택하고 리소스 유형으로 `instance` 또는 `* (all resource types)`을 선택한 다음 필터 표현식을 입력합니다. EC2의 경우 두 옵션 모두 동일한 리소스인 EC2 인스턴스와 여기에 연결된 EBS 볼륨에 적용됩니다. EBS 볼륨은 별도의 리소스 유형으로 선택할 수 없습니다.

{{< img src="account_management/billing/aws-resource-exclusion-ec2.png" alt="AWS 서비스로 ec2, 리소스 유형으로 instance, 필터 표현식으로 env:prod AND team:web을 선택한 AWS 리소스 필터입니다." >}}

기존 AWS 계정에 제한을 추가하면 이전에 검색된 인스턴스가 최대 2시간 동안 [Infrastructure 목록][5]에 유지될 수 있습니다. 전환 기간 동안 EC2 인스턴스는 `???` 상태를 표시합니다. `???` 상태인 인스턴스는 청구 대상에 포함되지 않습니다.

Agent가 실행 중인 호스트는 계속 표시되며 청구에 포함됩니다. EC2 필터를 사용하여 AWS에서 `aws.ec2.*` 메트릭 수집을 제한하고 AWS 통합이 호스트로 보고하는 EC2 인스턴스를 제한합니다.

#### 예시 {#examples}

다음 필터는 `datadog:no` 태그가 포함된 모든 EC2 인스턴스를 제외합니다.

```
!datadog:no
```

다음 필터는 `env:prod` 및 `team:web` 태그가 모두 포함된 EC2 인스턴스에서만 메트릭을 수집합니다.

```
env:prod AND team:web
```

다음 필터는 _오직_ `datadog:monitored`, `env:production`, **또는** `instance-type:c1.*` 태그가 지정되었지만 **그렇지만** `region:us-east-1` 태그는 지정되지 않은 EC2 인스턴스에서만 메트릭을 수집합니다.

```
(datadog:monitored OR env:production OR instance-type:c1.*) AND !region:us-east-1
```

**참고**: Datadog에서는 대문자가 소문자로 변경되고 공백은 밑줄로 바뀝니다. 예를 들어, `Team:Frontend App` 태그가 있는 EC2 인스턴스에서 메트릭을 수집하려면 Datadog에 적용되는 태그는 `team:frontend_app`여야 합니다.
 
### Amazon Data Firehose를 사용한 CloudWatch Metric Streams {#cloudwatch-metric-streams-with-amazon-data-firehose}

기본 API 폴링 방식 대신 [CloudWatch Metric Streams 및 Amazon Data Firehose를 사용하여 CloudWatch 메트릭을 Datadog으로 전송][8]할 수도 있습니다. AWS 통합 타일에서 구성된 태그 필터링은 CloudWatch Metric Streams**에도 적용됩니다**.

## Agent 또는 AWS를 통한 호스트 모니터링 여부 확인 {#check-if-a-host-is-monitored-by-the-agent-or-aws}

Infrastructure Host List에서:

- **AWS 통합을 통한 모니터링**

  호스트에 AWS 로고만 표시되거나 메트릭이 `aws.*` 네임스페이스로 제한되는 경우, 해당 호스트는 AWS 통합을 통해서만 모니터링되고 있음을 나타냅니다.

  {{< img src="account_management/billing/infra-aws.png" alt="AWS 로고만 있는 여러 호스트를 보여주는 Infrastructure Host List로, AWS 통합을 통한 모니터링을 나타냅니다." >}}

- **Datadog Agent를 통한 모니터링**

  호스트에 Datadog Agent 로고는 표시되지만 AWS 로고는 표시되지 않거나, 메트릭이 Datadog Agent(`datadog.*`, `system.*` 등)에서 수집되는 경우, 해당 호스트는 Datadog Agent에 의해 모니터링되고 있음을 나타냅니다.

  {{< img src="account_management/billing/infra-agent.png" alt="Datadog Agent 로고는 있지만 AWS 로고는 없는 호스트를 보여주는 Infrastructure Host List로, Datadog Agent를 통한 모니터링을 나타냅니다." >}}

## 문제 해결 {#troubleshooting}

기술 관련 문의는 [Datadog 지원팀][6]에 문의하세요.

요금 청구 관련 문의는 [Customer Success][7] 매니저에게 문의하세요.

[1]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
[2]: /ko/agent/configuration/agent-configuration-files/
[3]: https://app.datadoghq.com/integrations/amazon-web-services
[4]: /ko/api/latest/aws-integration/
[5]: /ko/infrastructure/
[6]: /ko/help/
[7]: mailto:success@datadoghq.com
[8]: /ko/integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/?tab=cloudformation#streaming-vs-polling
[9]: /ko/account_management/billing/containers/
[10]: /ko/integrations/guide/aws-tag-filtering-by-resource-type/
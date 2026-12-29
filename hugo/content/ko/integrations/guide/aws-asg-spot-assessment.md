---
description: Spot 마이그레이션을 평가할 AWS Auto Scaling 그룹을 식별하고, 예상 절감액을 비교하며, 호환되는 인스턴스 유형을
  검토하세요.
further_reading:
- link: integrations/amazon_web_services/
  tag: 설명서
  text: AWS 통합
- link: cloud_cost_management/setup/aws/
  tag: 설명서
  text: AWS Cloud Cost Management 설정
title: Spot 마이그레이션을 위한 AWS Auto Scaling 그룹 평가
---
{{< callout url="https://www.datadoghq.com/product-preview/spot-migration-assessment/" header="false" >}}
Spot 마이그레이션 평가는 미리 보기 상태입니다. 액세스를 요청하려면 양식을 작성하세요.
{{< /callout >}}

## 개요 {#overview}

<!-- vale Datadog.words_case_insensitive = NO -->
Spot 마이그레이션 평가는 온디맨드 인스턴스에서 Spot 인스턴스로 전환할 후보인 Amazon EC2 Auto Scaling 그룹(ASG)을 식별합니다. 이를 사용하여 예상 월간 절감액을 비교하고, Spot 잠재력을 검토하며, 연결된 AWS 계정 및 리전 전반에서 호환되는 대체 인스턴스 유형을 조사하세요.
<!-- vale Datadog.words_case_insensitive = YES -->

이 평가는 Datadog이 수집하는 AWS 리소스 데이터, 최대 30일간의 ASG 메트릭, 그리고 AWS 가격 책정 및 중단 데이터를 사용합니다. 사용 가능한 경우, Cloud Cost Management는 현재 컴퓨팅 비용 기준을 제공합니다.

Spot 잠재력은 조사할 그룹의 우선순위를 정하는 데 도움이 됩니다. 마이그레이션하기 전에 애플리케이션이 중단을 허용할 수 있는지, 그리고 제안된 인스턴스 유형에서 실행될 수 있는지 확인하세요. 이 평가는 AWS 리소스를 변경하지 않습니다.

## 설정 {#setup}

1. [ASG가 포함된 AWS 계정을 연결][1]하세요.
2. [AWS 통합의 리소스 수집 권한][2]을 사용하여 해당 계정 및 리전에 대한 리소스 수집을 활성화하세요. 이 평가에는 ASG 정보와 해당 그룹이 사용하는 EC2 시작 설정이 필요합니다.
3. AWS 통합의 **Metric Collection** 탭에서 `AWS/AutoScaling` 네임스페이스를 활성화하세요. 메트릭 필터에 `aws.autoscaling.group_in_service_instances`가 포함되어 있는지 확인하세요. `AWS/EC2` 네임스페이스는 활성화할 필요가 없습니다.
4. (권장) 추정치에 실행 중인 인스턴스 기록을 사용할 수 있도록 `GroupInServiceInstances`를 포함한 [AWS의 그룹 메트릭을 활성화][3]하세요.
5. (선택 사항) [AWS용 Cloud Cost Management를 설정][8]하여 실제 AWS 비용을 기준으로 현재 비용 추정치를 산출하세요. ASG에 대한 비용 데이터가 없는 경우, 평가는 공개 온디맨드 가격을 사용합니다.

추정치는 30일 전체 기록이 있을 때 가장 대표성을 띱니다. 인스턴스 기록이 없는 경우, 추정치는 가능한 한 ASG의 구성된 희망 용량을 사용합니다.

## 평가할 그룹 찾기 {#find-groups-to-evaluate}

1. [Spot 마이그레이션 평가][4]를 엽니다.
2. 평가가 마지막으로 업데이트된 시점을 확인하려면 **Assessed** 타임스탬프를 확인하세요. 결과는 가장 최근에 완료된 평가를 반영합니다.
3. AWS 계정 또는 리전별로 필터링하거나 이름으로 ASG를 검색하세요. **Spot candidacy**를 사용하여 **Spot potential** 등급별로 필터링하세요.
4. 각 그룹의 예상 월간 절감액과 **Spot potential**을 검토하세요.
5. ASG를 선택하여 세부 정보를 엽니다.

이 평가는 온디맨드 인스턴스만 사용하도록 구성된 실행 중인 그룹을 대상으로 합니다. 결과는 귀하의 ASG에 대한 전체 인벤토리가 아닙니다. 다음 그룹은 평가에 나타나지 않습니다:

- 이미 Spot을 사용하도록 구성된 그룹
- 가중치 기반 용량 또는 속성 기반 인스턴스 선택을 사용하는 그룹
- 평가를 완료하는 데 필요한 리소스 또는 시장 데이터가 누락된 그룹

용량이 부족한 그룹은 기본적으로 숨겨져 있습니다. 이 그룹을 검사하려면 **Show ASGs outside migration scope**를 선택하세요(사용 가능한 경우).

### Spot potential 등급 해석 {#interpret-the-spot-potential-rating}

| Spot potential | 사용 방법 |
| --- | --- |
| **HIGH** | 사용 가능한 대체 인스턴스 유형, 중단 데이터 및 예상 절감액을 고려할 때 해당 그룹은 Spot의 유력한 후보입니다. 마이그레이션하기 전에 애플리케이션 동작을 확인하세요. |
| **MEDIUM** | 해당 그룹은 Spot에 대한 잠재력이 있지만 일부 평가 신호는 추가 검토가 필요합니다. 마이그레이션하기 전에 세부 정보 패널의 설명과 뒷받침하는 증거를 확인하세요. |
| **LOW** | 세부 정보 패널의 설명을 검토하세요. 해당 그룹은 인스턴스 수, 호환되는 대체 인스턴스 유형의 다양성 또는 예상 절감액이 부족할 수 있습니다. |

높은 등급이 Spot 용량이나 애플리케이션 복원력을 보장하지는 않습니다. 기록이 누락되었거나 단일 가용 영역이라고 해서 해당 그룹이 Spot에 부적합한 것은 아닙니다.

## 그룹 검토 {#review-a-group}

세부 정보 패널을 사용하여 다음을 검사하세요:

- **Monthly costs**: 현재 기준과 예상 비용 및 예상 절감액을 비교하세요.
- **Projected cost at your Spot mix**: Spot 비율을 조정하여 비용 시나리오를 비교하세요.
- **Spot pricing by instance type**: 제안된 유형, 공개 시간당 가격, 가용 영역 및 중단 위험을 검토하세요.
- **Spot potential**: 관찰된 용량, 로드 밸런서 연결 및 대체 인스턴스 유형의 다양성을 포함하여 등급의 근거가 되는 증거를 검토하세요.
- **Instance and cost history**: 데이터를 사용할 수 있는 경우 실행 중인 인스턴스 및 컴퓨팅 비용 기록을 검사하세요.

대체 유형은 현재 인스턴스 유형과의 하드웨어 호환성을 기준으로 선별됩니다. 사용하기 전에 AMI 지원, 애플리케이션 성능, 스토리지 및 네트워크 요구 사항을 확인하세요. AWS가 더 많은 용량 옵션을 가질 수 있도록 적합한 인스턴스 유형을 여러 개 구성하세요.

중단 위험은 [AWS Spot Instance Advisor][6]에서 제공하며 과거 중단 범위를 설명합니다. 특정 인스턴스에 대한 중단을 예측하지는 않습니다. 마이그레이션을 계획할 때는 둘 이상의 가용 영역을 사용하고 [AWS Spot 모범 사례][7]를 따르는 것을 고려하세요.

## 절감액 예상치 이해 {#understand-savings-estimates}

기본 시나리오는 **50% Spot 및 50% On-Demand** 용량을 모델링합니다. 월별 예상치에는 730시간을 적용하고, 관찰된 평균 실행 인스턴스 수가 있으면 이를 사용합니다. 해당 기록이 없는 경우, 공개 가격 예상치는 구성된 희망 용량이 한 달 동안 실행된다고 가정합니다.

현재 비용 기준은 데이터 가용성에 따라 달라집니다:

| 기준 | 의미 |
| --- | --- |
| **Current monthly** | 사용자 지정 비용 조정을 제외하고 Cloud Cost Management에 기록된 순 상각 AWS 비용에서 추정한 월별 컴퓨팅 비용입니다. |
| **Modeled current monthly** | 입력한 **On-Demand discount**으로 조정된 공개 On-Demand 가격 기준의 예상 컴퓨팅 비용입니다. |

예상 비용은 현재 기준의 나머지 부분과 교체 유형에 대한 공개 Spot 가격을 결합합니다. 예를 들어, 월 $1,000의 기준 비용과 동일한 용량을 전적으로 Spot으로 사용할 경우 $400로 예상되는 비용을 가정해 보세요. Spot 비율이 50%인 구성에서는 월 $700의 비용, 즉 $300의 예상 절감액이 산출됩니다.

공개 가격 예상치의 경우, 유효한 **On-Demand discount**을 입력하여 Spot과 할인된 On-Demand 요금을 비교하세요. 이 제어 항목은 Cloud Cost Management 비용에 다른 할인을 적용하지 않습니다. 긍정적인 절감액을 없애는 할인은 Spot potential을 **LOW**로 변경할 수 있습니다.

다른 비율을 살펴보려면 **Projected cost at your Spot mix**에서 Spot 비율을 조정하세요. 이렇게 하면 선택한 구성에 대한 예상 비용과 예상 절감액이 업데이트됩니다. Spot potential은 계속해서 기본 50% 시나리오를 반영합니다.

공개 가격 예상치는 Linux 가격을 사용하며 소프트웨어 라이선스 비용은 제외합니다. 예상치는 컴퓨팅 비용을 대상으로 하며 AWS 청구 금액이 줄어든다고 보장하지는 않습니다. Cloud Cost Management 시나리오는 마이그레이션으로 확보된 약정을 다른 곳에 사용할 수 있다고 가정합니다. 예상 절감액에 따라 조치를 취하기 전에 Savings Plans 및 예약 인스턴스 사용률을 검토합니다.

## 누락되었거나 오래된 평가 결과 문제 해결 {#troubleshoot-missing-or-stale-assessment-results}

| 표시되는 내용 | 확인할 내용 |
| --- | --- |
| **평가 준비 중** | 완료된 평가를 아직 사용할 수 없습니다. 리소스 수집 및 권한을 확인한 다음 평가가 완료되면 다시 확인합니다. |
| ASG 누락 | 표 필터를 지우고 **Show ASGs outside migration scope**를 선택합니다. 계정 및 리전 수집, 실행 중인 인스턴스, 지원되는 그룹 구성을 확인합니다. 시작 설정, 가격 책정 또는 중단 데이터가 누락되면 평가가 수행되지 않을 수 있습니다. |
| 실행 중인 인스턴스 기록 없음 | AWS 그룹 메트릭 게시와 Datadog의 `aws.autoscaling.group_in_service_instances` 수집을 확인합니다. 새로 활성화된 수집은 즉시 전체 30일 기록을 제공하지 않습니다. |
| Cloud Cost Management 비용 대신 공개 가격 추정치 | [AWS Cloud Cost Management 설정][8]과 평가 기간 동안 ASG에 귀속된 비용 데이터를 확인합니다. 활용 가능한 비용 데이터가 없는 경우 공개 가격이 대체 수단으로 사용됩니다. |
| 기록 차트가 없음 | 데이터를 사용할 수 없는 경우 차트가 숨겨집니다. 실행 중인 인스턴스 기록이 없어도 사용 가능한 비용 기록은 나타날 수 있습니다. |
| **오래된** 결과 | 표시된 평가는 완료된 지 48시간이 넘었습니다. 수집 설정을 확인하고 결과가 계속 오래된 상태라면 [Datadog 지원][5]에 문의합니다. 페이지를 새로 고치면 가장 최근에 완료된 평가가 로드됩니다. |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/getting_started/integrations/aws/
[2]: /ko/integrations/amazon_web_services/#resource-collection
[3]: https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-metrics.html#as-enable-group-metrics
[4]: https://app.datadoghq.com/integrations/amazon-web-services/spot-assessment
[5]: /ko/help/
[6]: https://aws.amazon.com/ec2/spot/instance-advisor/
[7]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/spot-best-practices.html
[8]: /ko/cloud_cost_management/setup/aws/
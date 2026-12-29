---
description: Amazon Athena를 Datadog Data Observability에 연결하여 쿼리 기록, 실패, 성능 및 비용을 모니터링합니다.
further_reading:
- link: /data_observability/quality_monitoring/data_lakes/aws_glue/
  tag: 설명서
  text: AWS Glue
- link: /data_observability/lineage/
  tag: 설명서
  text: Data Observability 계보
- link: /integrations/amazon-web-services/
  tag: 설명서
  text: AWS 통합
- link: /monitors/types/data_observability/
  tag: 설명서
  text: Data Observability 모니터
title: Amazon Athena 쿼리 기록
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
Amazon Athena 쿼리 기록 모니터링은 미리 보기 상태입니다. 조직에서 이 기능을 활성화하려면 Datadog 담당자에게 문의하세요.
{{< /callout >}}

## Overview {#overview}

Amazon Athena 통합은 Athena 워크그룹에서 실행되는 쿼리 기록을 수집합니다. 다음 용도로 사용하세요.

- 워크그룹 및 리전 전반의 쿼리 볼륨, 스캔된 데이터 및 실행 시간을 추적합니다.
- 실패하거나 오래 실행되는 쿼리를 찾습니다.
- Athena 쿼리 컴퓨팅 비용을 추정합니다.
- 쿼리가 읽고 쓰는 AWS Glue 테이블 간의 계보를 구축합니다.

{{< img src="data_observability/amazon_athena/query-history-explorer.png" alt="Data Observability의 Athena 쿼리로, 워크그룹, 개수, 실행 시간, 스캔된 바이트 및 예상 비용이 포함된 정규화된 쿼리를 보여줍니다." style="width:100%;" >}}

Datadog은 Athena API에서 쿼리 메타데이터를 수집합니다. 쿼리 결과를 읽거나 Amazon S3의 쿼리 결과 위치에 액세스하지 않습니다.

## 전제 조건 {#prerequisites}

시작하기 전에 다음 사항을 확인하세요.

- [Datadog에 연결된 AWS 계정][1]
- Datadog 역할의 정책을 수정할 수 있는 IAM 권한
- (권장) Datadog이 계보에서 쿼리를 Glue 테이블에 연결할 수 있도록 동일한 AWS 계정에 대해 구성된 [AWS Glue 통합][2].

## 필수 IAM 권한 추가 {#add-required-iam-permissions}

AWS 통합을 위해 구성된 Datadog IAM 역할에 다음 정책을 연결합니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AthenaQueryHistory",
      "Effect": "Allow",
      "Action": [
        "athena:ListQueryExecutions",
        "athena:BatchGetQueryExecution",
        "athena:ListWorkGroups"
      ],
      "Resource": "*"
    }
  ]
}
```

## 쿼리 기록 구성 {#configure-query-history}

1. [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][3]로 이동합니다.
2. Amazon Athena 옆의 {{< ui >}}Configure{{< /ui >}}를 클릭합니다.
3. 이미 Datadog에 연결된 기존 AWS 계정을 선택하거나 새 계정을 추가합니다. 새 계정 추가에 대한 도움이 필요하면 [AWS 통합 문서][1]를 참조하세요. 그런 다음 {{< ui >}}Next{{< /ui >}}를 클릭합니다.
4. {{< ui >}}Athena query history{{< /ui >}} 토글을 활성화합니다.
5. {{< ui >}}Add AWS Region{{< /ui >}}를 클릭한 후 리전을 선택합니다.
6. (선택 사항) 해당 리전에서 모니터링할 워크그룹 이름을 입력합니다.
   - **목록을 비워두면** 나중에 생성된 워크그룹을 포함하여 해당 리전의 모든 워크그룹을 검색하고 모니터링합니다.
   - **하나 이상의 워크그룹 이름을 입력하여** 해당 워크그룹만 모니터링합니다.

   Datadog은 설정 중에 AWS에서 워크그룹 이름을 확인하지 않으므로 각 이름이 기존 워크그룹과 일치하는지 확인합니다.
7. 각 추가 리전에 대해 5단계와 6단계를 반복합니다.

   {{< img src="data_observability/amazon_athena/query-history-configuration.png" alt="쿼리 기록이 활성화되고, 리전이 선택되었으며, 필요한 IAM 권한이 있는 Amazon Athena 구성." style="width:100%;" >}}

8. {{< ui >}}Add Account{{< /ui >}}를 클릭합니다.

리전 모니터링을 중지하려면 구성에서 해당 리전을 제거합니다. 모든 리전의 모니터링을 중지하려면 {{< ui >}}Athena query history{{< /ui >}} 토글을 비활성화합니다.

## 쿼리 기록 수집 방식 {#how-query-history-is-collected}

- Datadog은 구성된 각 워크그룹에 대해 매시간 쿼리 기록을 동기화합니다.
- 첫 번째 동기화는 지난 24시간 동안 제출된 쿼리를 수집합니다. Datadog은 이전 쿼리를 백필하지 않습니다.
- Datadog은 쿼리가 완료(성공, 실패 또는 취소)되면 쿼리를 수집합니다. 쿼리 기록에는 대기 중이거나 진행 중인 쿼리가 포함되지 않습니다.

수집된 쿼리는 동기화 일정에 비해 언제 완료되었는지에 따라 표시되기까지 1시간 넘게 걸릴 수 있습니다.

### 수집된 데이터 {#collected-data}

각 쿼리에 대해 Datadog은 다음을 수집합니다.

- SQL 텍스트, 문 유형, 카탈로그 및 데이터베이스.
- 워크그룹, AWS 리전 및 Athena 엔진 버전.
- 최종 상태와 실패한 쿼리의 경우 오류 범주 및 유형.
- 총 시간, 대기 시간, 계획 시간 및 엔진 실행 시간을 포함한 타이밍 통계.
- 스캔된 데이터와 용량 예약 쿼리의 경우 DPU 수.
- Athena가 이전 쿼리 결과를 재사용했는지 여부.

## 비용 추정치 {#cost-estimates}

Datadog은 Athena가 컴퓨팅 비용을 청구한 방식에 따라 각 쿼리를 분류합니다.

| 청구 모드 | 설명 |
|--------------|-------------|
| 온디맨드 | Athena가 스캔된 데이터를 기준으로 쿼리 비용을 청구했습니다. |
| 용량 예약 | 쿼리가 프로비저닝된 용량에서 실행되었습니다. |
| 알 수 없음 | Athena가 쿼리를 분류할 수 있는 충분한 정보를 반환하지 않았습니다. |

청구 모드에 따라 Datadog은 두 가지 비용 측정값을 보고합니다.

- **추정 온디맨드 비용**: 온디맨드로 청구되는 쿼리에 대한 추정 컴퓨팅 요금입니다. 용량 예약 쿼리의 경우 예약 비용을 개별 쿼리에 귀속시킬 수 없으므로 이 측정값은 보고되지 않습니다.
- **온디맨드 등가 비용**: 스캔된 데이터를 기준으로 온디맨드 요금제에 따라 쿼리에 부과될 비용입니다. 이 측정값은 온디맨드 쿼리와 용량 예약 쿼리 모두에 대해 보고됩니다. 워크로드를 비교하거나 워크그룹이 용량 예약에 적합한지 평가할 때 사용하세요. 실제 지출을 나타내지는 않습니다.

두 측정값 모두 Athena 쿼리 컴퓨팅만 포함합니다. 예약 용량 요금, Amazon S3 스토리지 및 요청, 데이터 전송, AWS Glue 데이터 카탈로그 요금, 페더레이션 커넥터 요금, 그리고 할인, 크레딧 또는 협의된 요금은 제외됩니다.

## 계보 {#lineage}

Datadog은 수집된 쿼리의 SQL 텍스트를 구문 분석하여 각 쿼리가 읽고 쓰는 AWS Glue 테이블 간의 계보를 구축합니다. 기본 `AwsDataCatalog` 카탈로그에 대한 쿼리는 [AWS Glue 통합][2]의 해당 테이블에 연결됩니다. 자세한 내용은 [계보][4]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/amazon-web-services/
[2]: /ko/data_observability/quality_monitoring/data_lakes/aws_glue/
[3]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: /ko/data_observability/lineage/
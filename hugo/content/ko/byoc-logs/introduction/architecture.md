---
aliases:
- /ko/cloudprem/architecture/
- /ko/cloudprem/introduction/architecture/
description: Observability Pipelines와 BYOC Logs 엔진이 사용자 환경에서 로그를 수집, 저장, 유지 관리 및 쿼리하는
  방법을 알아보세요.
further_reading:
- link: /observability_pipelines/
  tag: 설명서
  text: Observability Pipelines
- link: /byoc-logs/install/
  tag: 설명서
  text: BYOC Logs 설치 필수 조건
- link: /byoc-logs/introduction/network/
  tag: 설명서
  text: BYOC Logs를 Datadog에 연결
title: 아키텍처
---
## 개요 {#overview}

{{< img src="/cloudprem/overview_architecture_v2.png" alt="Observability Pipelines를 통해 BYOC Logs 엔진으로 데이터를 보내는 로그 소스를 보여주는 BYOC Logs 아키텍처. 엔진에는 인덱서, 컴팩터, 서처, 제어 평면, 메타스토어 및 자니터가 포함되어 있으며 객체 스토리지와 PostgreSQL을 사용합니다. 서처는 Datadog UI에 연결됩니다." style="width:100%;" >}}

BYOC(Bring Your Own Cloud) Logs는 두 가지 주요 블록으로 구성됩니다.

- [**Observability Pipelines**][1]은 로그를 수집, 처리 및 라우팅합니다.
- **BYOC Logs 엔진**은 로그를 인덱싱, 저장 및 쿼리합니다. Datadog은 엔진을 `datadog/cloudprem` Docker 이미지로 배포합니다.

Observability Pipelines Worker와 BYOC Logs 엔진은 사용자 환경에서 로그 데이터를 처리합니다. Datadog은 파이프라인 구성 UI와 Log Explorer를 호스팅하고 쿼리를 엔진으로 라우팅합니다.

BYOC Logs 엔진은 컴퓨팅과 객체 스토리지를 분리합니다. 워크로드 수요에 따라 수집, 압축 및 검색을 독립적으로 확장하면서 로그 데이터를 사용자의 객체 스토리지에 유지할 수 있습니다.

## 아키텍처 구성 요소 {#architecture-components}

### Observability Pipelines {#observability-pipelines}

Observability Pipelines는 BYOC Logs를 위한 수집 블록입니다. Observability Pipelines Worker는 Datadog Agent 및 기타 소스로부터 로그를 수신하고, 파이프라인에 정의된 처리 규칙을 적용하며, 처리된 로그를 BYOC Logs 엔진으로 라우팅합니다. Datadog에서 파이프라인을 구성하면 Worker가 사용자 환경에서 실행됩니다.

### BYOC Logs 엔진 {#byoc-logs-engine}

BYOC Logs 엔진은 사용자 환경에서 실행됩니다. Kubernetes 배포에서 `datadog/cloudprem` 이미지는 서로 다른 역할로 실행됩니다.

**인덱서**
: Observability Pipelines에서 처리된 로그를 수신하고, *스플릿*이라는 인덱스 파일을 생성하며, 스플릿을 객체 스토리지에 씁니다.

**컴팩터**
: 객체 스토리지에서 스플릿을 읽고, 병합한 다음, 병합된 스플릿을 다시 씁니다. 컴팩터는 병합 작업을 인덱싱 작업과 분리하기 위해 전용 노드에서 실행됩니다.

**서처**
: Datadog의 쿼리를 실행하고, 메타스토어를 통해 인덱스 메타데이터를 읽으며, 객체 스토리지에서 일치하는 데이터를 검색합니다.

**Metastore**
: 객체 스토리지 내 스플릿 위치를 포함하여 인덱스 메타데이터에 대한 액세스를 제공합니다. 메타스토어는 이 메타데이터를 PostgreSQL에 유지합니다.

**컨트롤 플레인**
: 인덱서에서 *인덱싱 파이프라인*이라는 인덱싱 작업을 예약합니다.

**Janitor**
: 유지 관리 작업을 수행하고, 보존 정책을 적용하며, 만료된 스플릿을 가비지 컬렉션하고, 삭제 쿼리 작업을 실행합니다.

### 데이터 스토어 {#data-stores}

엔진은 사용자 환경에서 두 개의 데이터 스토어를 사용합니다.

- **객체 스토리지**는 인덱싱된 로그 데이터를 스플릿으로 저장합니다. 지원되는 서비스에는 Amazon S3, Azure Blob Storage, Google Cloud Storage 및 S3 호환 스토리지가 포함됩니다.
- **PostgreSQL**은 메타스토어에서 사용하는 인덱스 메타데이터를 저장합니다.

## 데이터 흐름 {#data-flow}

### 수집 및 압축 경로 {#ingestion-and-compaction-path}

로그는 수집 과정 전반에 걸쳐 사용자 환경에 유지됩니다.

1. 애플리케이션 및 기타 소스가 **Observability Pipelines Worker**로 로그를 보냅니다.
2. Worker는 로그를 처리하고 이를 BYOC Logs 엔진으로 라우팅합니다.
3. **인덱서**는 객체 스토리지에 스플릿을 생성하고 메타스토어를 통해 메타데이터를 등록합니다.
4. **컴팩터**는 전용 노드에서 비동기적으로 스플릿을 병합하고 병합된 스플릿을 다시 객체 스토리지에 씁니다.

**수집 중에 로그 데이터가 사용자 환경을 벗어나지 않습니다.** 로그는 사용자 객체 스토리지에만 저장됩니다.

### 쿼리 경로 {#query-path}

Log Explorer에서 BYOC Logs 데이터를 검색하면 쿼리가 Datadog과 BYOC Logs 엔진 간의 보안 연결을 통해 전송됩니다.

1. Datadog UI가 검색 쿼리를 Datadog 백엔드로 보냅니다.
2. Datadog은 역방향 연결 또는 인그레스를 통해 쿼리를 엔진으로 전달합니다.
3. **서처**는 PostgreSQL의 메타데이터를 사용하여 객체 스토리지에서 일치하는 데이터를 가져옵니다.
4. 엔진은 표시를 위해 일치하는 결과만 Datadog으로 반환합니다.

**쿼리 결과만 사용자 환경과 Datadog 사이를 이동합니다.** 전체 데이터 세트는 사용자 객체 스토리지에 유지되며 Datadog으로는 전송되지 않습니다.

## Datadog UI 연결 {#connection-to-datadog-ui}

다음 방법 중 하나로 Datadog UI를 BYOC Logs 엔진에 연결하세요. [Datadog Operator][4]가 관리하는 배포는 역방향 연결만 지원합니다.

- **[역방향 연결][2]**: 엔진이 Datadog으로 보안 연결을 시작하도록 합니다.
- **[Datadog의 외부 요청][3]**: Datadog에 DNS 엔드포인트를 제공하고 요청을 수락하도록 퍼블릭 인그레스를 구성하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/observability_pipelines/
[2]: /ko/byoc-logs/introduction/network/
[3]: /ko/byoc-logs/configure/ingress/
[4]: /ko/byoc-logs/install/datadog_operator/
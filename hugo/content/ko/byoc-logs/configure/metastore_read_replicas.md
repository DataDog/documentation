---
description: BYOC for Logs에서 검색을 확장하기 위해 데이터베이스 읽기 복제본을 기반으로 하는 읽기 전용 메타스토어를 구성하는
  방법을 알아보세요.
further_reading:
- link: /byoc-logs/configure/
  tag: 설명서
  text: BYOC for Logs 구성
- link: /byoc-logs/operate/sizing/
  tag: 설명서
  text: 클러스터 크기 조정
- link: /byoc-logs/operate/best_practices/
  tag: 설명서
  text: 모범 사례
title: 메타스토어 읽기 복제본
---
## 개요 {#overview}

기본적으로 Bring Your Own Cloud(BYOC) for Logs 클러스터의 인덱서와 검색기는 모두 동일한 메타스토어 데이터베이스에서 인덱스 메타데이터를 읽습니다. 데이터베이스 읽기 복제본을 기반으로 하는 읽기 전용 메타스토어를 배포하여 검색기가 대신 복제본을 쿼리하도록 할 수 있습니다. 이렇게 하면 인덱싱과 독립적으로 검색 요청을 확장하고 검색 경로를 인덱싱 경로와 격리할 수 있습니다.

## 필수 조건: 읽기 복제본 데이터베이스 {#prerequisite-a-read-replica-database}

메타스토어 PostgreSQL 데이터베이스의 읽기 복제본 인스턴스를 하나 이상 준비하세요.

<div class="alert alert-info">Amazon Aurora를 사용하는 경우 개별 읽기 복제본 엔드포인트 대신 리더 엔드포인트를 사용하세요. 리더 엔드포인트는 사용 가능한 복제본 간에 부하를 분산하며 더 나은 가용성을 제공합니다.</div>

## 읽기 복제본에 대한 Kubernetes 보안 비밀 생성 {#create-a-kubernetes-secret-for-the-read-replica}

읽기 전용 메타스토어에는 `QW_METASTORE_READ_REPLICA_URI`라는 환경 변수가 필요합니다. 기본 메타스토어의 `QW_METASTORE_URI`와 유사하게 읽기 복제본 인스턴스의 연결 URI로 설정하세요. 이 URI를 BYOC 네임스페이스의 Kubernetes 보안 비밀에 저장하세요.

```shell
kubectl create secret generic byoclogs-metastore-read-replica-uri \
-n <NAMESPACE_NAME> \
--from-literal QW_METASTORE_READ_REPLICA_URI="postgres://<USERNAME>:<PASSWORD>@<READ_REPLICA_ENDPOINT>:<PORT>/<DATABASE>"
```

## 읽기 전용 메타스토어 배포 {#deploy-the-read-only-metastore}

`datadog-values.yaml` 파일에 `metastore_ro` 섹션을 추가하여 읽기 전용 메타스토어를 배포하세요. 최소한 `metastore_ro.enabled`을 `true`로 설정하고 생성한 보안 비밀을 참조하도록 `extraEnvFrom`을 구성하세요.

{{< code-block lang="yaml" filename="datadog-values.yaml">}}
metastore_ro:
  enabled: true
  extraEnvFrom:
    - secretRef:
        name: byoclogs-metastore-read-replica-uri
{{< /code-block >}}

<div class="alert alert-info">나머지 <code>metastore_ro</code> 매개변수(예: <code>podSize</code>, 리소스 요청 및 제한, 노드 배치)를 기본 <code>metastore</code> 구성과 일치하도록 설정하세요.</div>

변경 사항을 적용하려면 Helm 차트 릴리스를 업그레이드하세요.

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  -n <NAMESPACE_NAME> \
  -f datadog-values.yaml
```

업그레이드가 완료되면 검색기는 읽기 전용 메타스토어를 사용하여 검색 요청을 처리하고, 인덱서는 기본 메타스토어를 계속 사용합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
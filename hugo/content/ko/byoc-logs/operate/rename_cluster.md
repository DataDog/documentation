---
description: BYOC Logs 배포의 클러스터 ID를 직접 변경하거나 롤링 마이그레이션을 통해 변경합니다.
further_reading:
- link: /byoc-logs/install/
  tag: 설명서
  text: BYOC Logs 설치
- link: /byoc-logs/operate/monitoring/
  tag: 설명서
  text: BYOC Logs 모니터링하기
title: BYOC Logs 클러스터 이름 변경
---
## 개요 {#overview}

`config.cluster_id` Helm 값은 Datadog에서 BYOC Logs 클러스터를 식별합니다. 이 값을 변경하면 클러스터 노드가 재시작됩니다.

클러스터 이름을 변경하면 BYOC Logs 인덱스 이름이 `byoc--<old_cluster_id>--<index_name>`에서 `byoc--<new_cluster_id>--<index_name>`로 변경됩니다. 이전 인덱스 이름을 사용하는 모니터와 대시보드를 업데이트합니다.

이름 변경 작업 중에 배포가 업그레이드되지 않도록 설치된 차트 버전을 그대로 사용합니다.

## 가동 중지를 동반한 이름 변경 {#rename-with-downtime}

일시적인 수집 및 검색 실패가 허용되는 경우 이 절차를 사용합니다.

1. Helm 값 파일에서 `config.cluster_id` 값을 변경합니다.

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
   ```

2. Helm 릴리스를 업그레이드합니다.

   ```shell
   helm upgrade <RELEASE_NAME> datadog/cloudprem \
     --version <CHART_VERSION> \
     --namespace <NAMESPACE_NAME> \
     --values datadog-values.yaml
   ```

3. 롤아웃이 완료될 때까지 기다립니다. 롤아웃 중에는 클러스터 ID가 다른 노드 간에 통신할 수 없으므로 수집 및 검색이 중단될 수 있습니다.
4. 모든 파드가 준비 상태이고 수집 및 검색이 복구되었는지 확인합니다.

## 가동 중지 없이 이름 변경 {#rename-without-downtime}

이름 변경 중에 이전 클러스터 ID와 새 클러스터 ID를 가진 노드가 통신할 수 있도록 `config.extra_cluster_ids`를 사용합니다. 이 별칭은 노드 간 통신에만 적용되며 이전 Datadog 인덱스 이름은 유지되지 않습니다. 각 롤아웃을 완료한 후 다음 롤아웃을 시작합니다.

Helm 값을 변경할 때마다 다음 명령으로 릴리스를 업그레이드합니다.

```shell
helm upgrade <RELEASE_NAME> datadog/cloudprem \
  --version <CHART_VERSION> \
  --namespace <NAMESPACE_NAME> \
  --values datadog-values.yaml
```

1. 이전 클러스터 ID를 가진 노드가 새 클러스터 ID를 허용하도록 구성합니다.

   ```yaml
   config:
     cluster_id: <OLD_CLUSTER_ID>
     extra_cluster_ids:
       - <NEW_CLUSTER_ID>
   ```

2. Helm 릴리스를 업그레이드하고 롤아웃이 완료될 때까지 기다립니다.
3. 이전 클러스터 ID와의 호환성을 유지하면서 클러스터 ID를 변경합니다.

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
     extra_cluster_ids:
       - <OLD_CLUSTER_ID>
   ```

4. Helm 릴리스를 업그레이드하고 롤아웃이 완료될 때까지 기다립니다.
5. `extra_cluster_ids` 항목을 제거합니다.

   ```yaml
   config:
     cluster_id: <NEW_CLUSTER_ID>
   ```

6. Helm 릴리스를 업그레이드하고 롤아웃이 완료될 때까지 기다립니다.
7. 모든 파드가 준비 상태이고 수집 및 검색을 계속 사용할 수 있는지 확인합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
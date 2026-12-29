---
further_reading:
- link: /integrations/servicenow/
  tag: 설명서
  text: ServiceNow 통합
- link: https://www.datadoghq.com/blog/servicenow-cmdb-it-management-datadog
  tag: 블로그
  text: ServiceNow CMDB 및 Datadog을 사용한 인프라 관리
title: ServiceNow CMDB Enrichment 설정
---
## 개요 {#overview}

**ServiceNow Integration**은 ServiceNow의 구성 관리 데이터베이스(CMDB)를 사용하여 Datadog 내의 데이터를 보강하고 맥락을 제공합니다. 이 통합은 다음과 같은 주요 기능을 제공합니다:

- [**Host Tagging**](#host-tagging): ServiceNow CMDB의 메타데이터로 Datadog 호스트를 보강하여 데이터 구성 및 필터링을 개선합니다.
- [**Service Tagging**](#service-tagging): ServiceNow CMDB의 서비스 및 관련 메타데이터로 Datadog Service Catalog를 채웁니다.
- [**Network Device Tagging**](#network-device-tagging): ServiceNow CMDB의 메타데이터를 사용하여 Datadog에서 모니터링하는 네트워크 장치에 태그를 지정합니다.
- [**Reference Tables**](#reference-tables): 값 필드를 기본 키에 매핑하여 ServiceNow CI의 추가 필드로 Datadog의 로그 및 이벤트를 자동으로 보강합니다.

## 설정 {#setup}

통합을 구성하기 전에 Datadog에서 [ServiceNow 타일이 구성][10]되어 있고 ServiceNow 인스턴스가 연결되어 있는지 확인하세요.

## 호스트 태깅 {#host-tagging}

호스트 태깅을 통해 ServiceNow CMDB 메타데이터로 Datadog 호스트를 보강하세요.
호스트 태그 수집을 활성화하려면 다음 단계를 따릅니다.

1. ServiceNow에서 Datadog에 태그를 지정하려는 모든 호스트를 반환하는 [Query Builder][1] 쿼리를 구성하세요. 원하는 새로 고침 간격으로 쿼리가 실행되도록 예약하고 저장하세요.
1. Datadog의 ServiceNow 통합 타일로 이동하세요. **Configure** 섹션의 **CMDB Enrichment** 탭에서 **Host Tagging**을 선택하세요.
1. **Query Configuration** 아래에서 **Add New Query**를 클릭하세요.
1. 드롭다운 메뉴에서 **ServiceNow Instance**와 **Query**를 선택하세요.
1. 쿼리의 루트 CI 호스트 이름 필드를 Datadog의 호스트 이름 필드에 매핑하는 **Hostname Column** 값을 선택하세요. 드롭다운 옵션은 쿼리 빌더 쿼리의 시작 노드에서 가져옵니다.
1. **Column Name Maps**을 사용하여 선택적 필드 이름 재매핑을 선택하세요. 기본적으로 태그는 `tagName:columnValue` 형식으로 호스트에 적용되며, 여기서 `tagName`는 표 이름과 열 이름의 조합입니다.
1. **Save**를 클릭합니다.

쿼리가 예약된 시간에 실행된 직후 Datadog에 호스트 태그가 채워집니다. `source:servicenow`을 검색하여 Datadog [Events Explorer][2]에서 수집 프로세스를 모니터링할 수 있습니다.

### 추가 비 CMDB 필드 태깅{#additional-non-cmdb-field-tagging}

일부 ServiceNow 표는 비 CMDB 표이며 쿼리 빌더에서 선택할 수 없습니다. 이러한 표의 태그로 Datadog 호스트를 보강하려면 구성 타일에서 **Additional Fields**를 클릭하고 위에서 설명한 대로 전체 도트 워킹 경로를 제공하여 호스트 태깅 쿼리를 구성하세요. 경로는 쿼리에 대해 구성된 루트 표의 첫 번째 속성 이름부터 시작해야 합니다. 예를 들어, 루트 CI `cmdb_ci_server`인 쿼리에 대해 `vendor.manufacturer.name`을 입력하면 호스트에 `cmdb_ci_server_manufacturer_name` 태그가 적용됩니다.

**참고**: ServiceNow Table API에서 지원하는 도트 워킹 경로만 Additional Fields에서 사용할 수 있습니다. 다대다 관계는 즉시 작동하지 않을 수 있으며 추가 구성이 필요할 수 있습니다.

## 서비스 태깅{#service-tagging}

서비스 태깅을 통해 ServiceNow CMDB 메타데이터로 Datadog Service Catalog를 보강하세요.
서비스 태깅을 사용하면 ServiceNow CMDB의 서비스로 Datadog [Service Catalog][3]를 채울 수 있습니다.

서비스 데이터 수집을 활성화하려면 다음 단계를 따릅니다.

1. ServiceNow에서 Service Catalog를 보강하려는 모든 서비스를 반환하는 [Query Builder][1] 쿼리를 구성하세요. 원하는 새로 고침 간격으로 쿼리가 실행되도록 예약하고 저장하세요.
1. Datadog의 ServiceNow 통합 타일로 이동하세요. **Configure** 섹션의 **CMDB Enrichment** 탭에서 **Service Tagging**을 선택하세요.
1. **Query Configuration** 아래에서 **Add New Query**를 클릭하세요.
1. 드롭다운 메뉴에서 **ServiceNow Instance**와 **Query**를 선택하세요.
1. **Service Name Column** 드롭다운 메뉴에서 값을 선택하세요. 이 값은 쿼리의 루트 서비스 CI에 있는 열 이름과 일치하며, 서비스 카탈로그의 서비스 이름을 채웁니다.
1. 서비스에 대한 추가 메타데이터를 Service Catalog로 가져오도록 스키마 매핑을 구성하세요. 자세한 내용은 [서비스 정의][4]를 참조하세요. Datadog이 수집을 허용하려면 매핑의 각 필드가 Service Catalog의 서비스 정의 스키마에 매핑될 수 있는 올바른 유형이어야 합니다.
1. **Save**를 클릭합니다.

쿼리의 예약된 실행 후 몇 분이 지나면 Datadog에 서비스 데이터가 채워집니다. 수집 오류를 보려면 [Events Explorer][2]로 이동하여 `source:servicenow`이 포함된 이벤트를 검색하세요.

## 네트워크 장치 태깅 {#network-device-tagging}

ServiceNow CMDB 데이터로 채운 태그를 Datadog의 네트워크 장치에 추가하세요.

장치 태그 지정을 사용하면 Datadog [Network Device Monitoring][5]에서 모니터링하는 네트워크 장치를 ServiceNow CMDB의 장치 메타데이터로 동적으로 보강할 수 있습니다. 이 기능을 사용하려면 Datadog Agent 7.71+가 필요합니다.

**참고**:
* 태그 보강이 이루어지려면 장치가 Datadog 인프라와 ServiceNow 토폴로지 모두에 존재해야 합니다.
* Datadog은 Datadog Agent의 [`snmp.d/conf.yaml`][6] 파일에서 `init_config` 아래에 `use_device_id_as_hostname: true` 설정을 권장합니다. 이 설정은 SNMP 체크의 메트릭과 서비스 체크에 `host:device:<DEVICE_ID>` 태그를 지정합니다. 그러면 Dashboards, 모니터 및 쿼리에서 각 데이터 포인트를 해당 데이터를 생성한 장치와 연결할 수 있습니다.

장치 태그 수집을 활성화하려면 다음 단계를 따릅니다.

1. ServiceNow 인스턴스에서 [Query Builder][1] 쿼리를 구성하세요. 장치 IP 주소가 반환되는지 확인하세요. IP는 기본 IP뿐만 아니라 Datadog에서 장치에 대해 수집된 모든 IP 주소와 대조됩니다. 원하는 새로 고침 간격으로 쿼리가 실행되도록 예약하세요(Datadog은 매시간 실행할 것을 권장합니다).
1. Datadog에서 사용자 지정 IP 네임스페이스를 사용하는 경우, 이를 ServiceNow에 추가해야 합니다. 네트워크 장치 CI에 `u_dd_device_namespace`이라는 열을 생성하고 각 장치에 해당하는 네임스페이스로 채우세요. 이 열이 없으면 ServiceNow는 기본 네임스페이스를 사용합니다.
1. ServiceNow에 쿼리가 저장된 후 Datadog의 ServiceNow 통합 타일로 이동합니다. **Configure** 섹션의 **CMDB Enrichment** 탭에서 **Device Tagging**을 선택합니다.
1. **Query Configuration** 아래에서 **Add New Query**를 클릭합니다.
1. 드롭다운 메뉴에서 **ServiceNow Instance**와 **Query**를 선택합니다.
1. 쿼리의 IP 주소 필드를 Datadog의 IP 주소 필드에 매핑하는 **IP Address** 열을 선택합니다.
1. 선택적 필드 이름 재매핑을 선택합니다.
1. **Save**를 클릭합니다.

쿼리가 예약된 대로 실행된 후 몇 분 이내에 Datadog에 네트워크 장치 태그가 채워지는 것을 확인할 수 있습니다. 모든 수집 오류는 이벤트 탐색기에서 볼 수 있는 이벤트를 통해 보고됩니다.

`source:servicenow`에서 검색 쿼리 범위를 지정하여 Datadog [Events Explorer][2]에서 수집 프로세스를 모니터링할 수 있습니다.

## 참조 테이블 {#reference-tables}

ServiceNow 데이터를 Reference Table로 가져오기 전:

1. 수집할 인스턴스로 [ServiceNow 통합 타일을 구성][10]합니다.
2. 구성된 ServiceNow 사용자에게 `cmdb_query_builder_read` 역할을 부여합니다. 동일한 사용자로 Query Builder 쿼리를 생성하고 실행합니다.
3. [Query Builder][8] 쿼리를 생성하고 저장합니다. 원하는 새로 고침 간격으로 실행되도록 예약합니다.

쿼리를 선택하고, 점 표기법으로 연결된 경로를 사용해 비 CMDB 필드를 추가하고, Datadog에서 표를 생성하는 방법은 [ServiceNow에서 Reference Table 만들기][11]를 참조하세요.

## 문제 해결 {#troubleshooting}

태깅이 올바르게 작동하려면 시스템이 다음 조건을 충족하는지 확인하세요.

- Query Builder 쿼리를 생성하고 실행하는 사용자가 Datadog 구성의 사용자 이름과 일치해야 합니다. ServiceNow의 사용자는 `cmdb_query_builder_read` 역할을 가지고 있어야 합니다.
- 쿼리에서 반환된 결과 수는 ServiceNow의 `glide.cmdb.query.max_results_limit` 설정보다 작거나 같아야 합니다. 기본적으로 최대 결과 수는 10000개입니다. 설정을 변경하려면 **Configuration** > **CMDB Properties** > **Query Builder Properties**로 이동합니다.
- Query Builder 쿼리에 구성된 모든 CI에는 `1` 레이블이 있어야 합니다. 이렇게 하면 파서가 지원하지 않는 중복 CI를 생성하지 않게 됩니다.

## 제한 사항 {#limitations}

- 한 번 실행할 때 수집할 수 있는 호스트는 최대 100k대입니다.
- 호스트 및 장치에 대한 업데이트는 시간당 수천 개로 제한됩니다. 일정의 실행 간격을 선택할 때 이 제한을 고려하세요.
- Datadog의 호스트 별칭은 대소문자를 구분합니다. 수집된 CMDB 호스트 이름은 Datadog의 해당 호스트 이름과 정확히 일치해야 합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.servicenow.com/bundle/xanadu-servicenow-platform/page/product/configuration-management/concept/cmdb-query-builder-landing-page.html
[2]: https://app.datadoghq.com/event/explorer
[3]: https://docs.datadoghq.com/ko/tracing/service_catalog/
[4]: https://docs.datadoghq.com/ko/tracing/service_catalog/adding_metadata/
[5]: https://docs.datadoghq.com/ko/network_monitoring/devices/
[6]: https://docs.datadoghq.com/ko/network_monitoring/devices/snmp_metrics/
[8]: https://docs.servicenow.com/bundle/rome-servicenow-platform/page/product/configuration-management/task/use-cmdb-query-builder.html
[10]: /ko/integrations/servicenow/#configure-the-servicenow-tile-in-datadog
[11]: /ko/reference_tables/?tab=integrations#servicenow
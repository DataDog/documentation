---
description: Cloud SIEM을 TAXII 2.1 서버에 연결하여 Datadog이 일정에 따라 위협 인텔리전스 컬렉션을 폴링하고 해당
  지표를 사용해 로그를 보강하도록 하세요.
disable_toc: false
further_reading:
- link: /security/cloud_siem/ingest_and_enrich/threat_intelligence/
  tag: 설명서
  text: 사용자 보유 위협 인텔리전스를 Cloud SIEM으로 가져오기
- link: /security/cloud_siem/ingest_and_enrich/stix_threat_intelligence/
  tag: 설명서
  text: STIX 위협 인텔리전스 수집
- link: /security/cloud_siem/triage_and_investigate/ioc_explorer/
  tag: 설명서
  text: IOC Explorer로 지표 조사
title: TAXII 위협 인텔리전스 수집
---
## 개요 {#overview}

위협 인텔리전스 제공업체나 위협 인텔리전스 플랫폼(TIP)이 [TAXII 2.1][1] 서버를 통해 지표를 게시하는 경우, Cloud SIEM을 해당 서버에 직접 연결할 수 있습니다. Datadog은 선택한 컬렉션을 일정에 따라 폴링하고 해당 지표를 사용하여 [로그를 보강][2]합니다.

클라이언트 인증서(mTLS), 베어러 토큰 및 OAuth는 지원되지 않습니다. TAXII 서버는 기본 인증을 사용하거나 인증을 사용하지 않아야 합니다.

대신 자체 스크립트나 작업에서 지표를 푸시하려면 [STIX 위협 인텔리전스 수집][3]을 참조하세요.

## 작동 방식 {#how-it-works}

TAXII 서버는 하나 이상의 컬렉션을 호스팅하며, 각 컬렉션은 STIX 2.1 객체의 피드입니다. 서버와 해당 컬렉션을 추가한 후:

1. Datadog은 폴링이 활성화된 각 컬렉션을 설정한 간격으로 폴링하고 새로운 객체를 점진적으로 가져옵니다.
2. Datadog은 폴링이 활성화되어 있는 동안 컬렉션의 지표를 사용하여 로그를 보강합니다.

백로그가 큰 컬렉션은 첫 번째 동기화를 완료하는 데 여러 번의 폴링 주기가 걸릴 수 있습니다. 보강은 지표를 사용할 수 있게 된 후 Cloud SIEM이 수신하는 로그에 적용됩니다.

각 조직은 한 번에 최대 20개의 컬렉션에 대해 폴링을 활성화할 수 있습니다. 해당 제한을 초과하여 컬렉션을 추가할 수는 있지만, 해당 컬렉션의 일정에 따른 폴링은 비활성화 상태로 두어야 합니다. 제한에 도달한 후 컬렉션에서 폴링을 활성화하면 오류가 반환되며, 다른 컬렉션의 폴링을 비활성화할 때까지 해당 컬렉션의 폴링은 비활성화 상태로 유지됩니다.

### 지표 처리 {#indicator-handling}

| 지표 유형 | STIX 패턴 객체 |
|---|---|
| IP 주소 | `ipv4-addr`, `ipv6-addr` |
| 도메인 | `domain-name` |
| SHA-256 파일 해시 | `file:hashes.'SHA-256'` |

Datadog은 다른 지표 유형은 건너뜁니다. Datadog은 STIX 패턴의 `=` 및 `IN` 비교에서 정확한 값을 추출하며, `OR` 표현식도 허용하여 각 값을 별도의 지표로 가져옵니다. 대괄호로 묶인 표현식 사이의 `AND`, 부정, 범위, 와일드카드 일치, 정규 표현식 일치, 서브넷 관계, 존재 확인, 시간 한정자 및 `FOLLOWEDBY`는 지원되지 않습니다. Datadog은 지원되지 않는 표현식이 포함된 패턴을 가진 모든 지표를 건너뜁니다.

선택 사항인 `valid_until` 필드는 지표의 만료 시간을 설정하며, Datadog은 해당 시간이 지나면 지표를 제거합니다. `valid_until` 없이 게시된 지표는 자동으로 만료되지 않습니다.

`"revoked": true`와 함께 게시된 지표는 참조 표에서 삭제됩니다.

## 전제 조건 {#prerequisites}

- 조직에 Cloud SIEM이 활성화되어 있습니다
- 다음 [권한][5] 중 하나 이상:
  - TAXII 서버 및 컬렉션을 보려면 Integrations Read 권한이 필요합니다.
  - TAXII 서버 및 컬렉션을 추가, 변경 또는 삭제하려면 Integrations Manage 권한이 필요합니다.
- TIP에서: 서버의 API 루트 URL, 서버에서 요구하는 경우 자격 증명, 수집하려는 각 컬렉션의 UUID

## TAXII 서버 추가 {#add-a-taxii-server}

<div class="alert alert-info">
<ul>
<li>저장하기 전에 서버 이름, API 루트 URL 및 인증 방법을 확인합니다. 저장 후에는 이를 변경할 수 없습니다.</li>
<li>저장된 자격 증명은 볼 수 없지만 나중에 교체할 수 있습니다. <a href="#replace-credentials">자격 증명 교체</a>를 참조하세요.</li>
<li>Datadog은 서버를 저장할 때가 아니라 첫 번째 활성화된 컬렉션이 폴링될 때 API 루트 URL과 자격 증명을 검증합니다.</li>
</ul>
</div>

1. Datadog에서 {{< ui >}}Integrations{{< /ui >}}로 이동하여 {{< ui >}}TAXII{{< /ui >}} 타일을 엽니다.
1. {{< ui >}}Configure{{< /ui >}}을 클릭한 다음 {{< ui >}}New{{< /ui >}}을 클릭합니다.
1. 서버의 {{< ui >}}Name{{< /ui >}}을 입력합니다(예: `Production threat intelligence`).
1. {{< ui >}}TAXII API root URL{{< /ui >}}을 입력합니다(예: `https://taxii.example.com/api/taxii2/`). URL은 HTTPS를 사용해야 합니다.
1. {{< ui >}}Authentication{{< /ui >}}에서 {{< ui >}}Basic authentication{{< /ui >}} 또는 {{< ui >}}None{{< /ui >}}을 선택합니다. 기본 인증의 경우 공급자로부터 받은 {{< ui >}}Username or API token{{< /ui >}} 및 {{< ui >}}Password{{< /ui >}}을 입력합니다. 공급자가 단일 API 토큰을 발급하는 경우 {{< ui >}}Password{{< /ui >}}에 입력합니다.
1. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

## 컬렉션 추가 {#add-a-collection}

1. {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}으로 이동하여 {{< ui >}}TAXII servers{{< /ui >}} 목록에서 서버를 선택한 다음 {{< ui >}}Add Collection{{< /ui >}}을 클릭합니다.
1. {{< ui >}}Collection UUID{{< /ui >}} 및 {{< ui >}}Display name{{< /ui >}}를 입력합니다. Datadog은 서버의 컬렉션을 자동으로 검색하지 않으므로 공급자로부터 UUID를 가져와야 합니다.
1. {{< ui >}}Initial lookback (days){{< /ui >}}을 설정합니다. 기본값은 30일입니다. 조회 기간은 객체가 컬렉션에 추가된 시점을 기준으로 하며, 나중에 변경할 수 없습니다.
1. 30분, 1시간(기본값), 6시간 또는 24시간 중 {{< ui >}}Polling interval{{< /ui >}}을 선택합니다.
1. {{< ui >}}Enable scheduled polling{{< /ui >}}을 선택한 상태로 두어 즉시 수집을 시작합니다.
1. {{< ui >}}Add Collection{{< /ui >}}를 클릭합니다.

## 컬렉션 상태{#collection-status}

Datadog은 서버 페이지({{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}로 이동한 다음 서버 선택)의 {{< ui >}}Collections{{< /ui >}} 표에 각 컬렉션의 상태를 표시합니다.

| 상태 | 의미 |
|---|---|
| {{< ui >}}Healthy{{< /ui >}} | 가장 최근의 폴링이 성공했습니다. |
| {{< ui >}}Pending{{< /ui >}} | 폴링이 활성화되었지만 아직 완료된 폴링이 없습니다. |
| {{< ui >}}Error{{< /ui >}} | 가장 최근의 폴링이 실패했거나 폴링 간격의 두 배에 해당하는 기간 동안 성공한 폴링이 없습니다. |
| {{< ui >}}Not polling{{< /ui >}} | 폴링이 비활성화되었습니다. |
| {{< ui >}}Enabling{{< /ui >}}, {{< ui >}}Disabling{{< /ui >}} | 폴링 변경 사항이 적용되고 있습니다. |
| {{< ui >}}Deleting{{< /ui >}} | 컬렉션과 해당 지표가 제거되고 있습니다. |
| {{< ui >}}Delete failed{{< /ui >}} | 제거가 완료되지 않았습니다. 다시 시도하려면 컬렉션을 다시 삭제합니다. |

서버는 컬렉션 중 하나 이상이 정상일 때 {{< ui >}}Healthy{{< /ui >}} 상태이고, 정상인 컬렉션이 하나도 없고 오류가 있는 컬렉션이 하나 이상일 때 {{< ui >}}Error{{< /ui >}} 상태이며, 그 외의 경우에는 {{< ui >}}Pending{{< /ui >}} 상태입니다.

## 폴링 비활성화 또는 활성화 {#disable-or-enable-polling}

서버 페이지({{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}})의 {{< ui >}}Collections{{< /ui >}} 표에 있는 {{< ui >}}Poll{{< /ui >}} 열의 토글을 사용하여 폴링을 비활성화하거나 활성화합니다.
- 비활성화하면 폴링이 중지되고 컬렉션의 지표는 삭제되지 않은 채 Cloud SIEM 보강에서 제외됩니다.
- 활성화하면 폴링이 재개되고 보강이 복원됩니다. 활성화된 컬렉션은 20개 제한에 포함됩니다.

## 자격 증명 교체 {#replace-credentials}

기본 인증을 사용하는 서버의 경우:
1. {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}로 이동하여 서버를 선택한 다음 {{< ui >}}Replace Credentials{{< /ui >}}을 클릭합니다.
1. 새 사용자 이름과 비밀번호를 모두 입력합니다.
1. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

새 자격 증명은 다음 폴링부터 적용됩니다. 자격 증명이 유효하지 않으면 서버의 컬렉션에 {{< ui >}}Error{{< /ui >}}가 표시됩니다.

## 컬렉션 또는 서버 삭제 {#delete-a-collection-or-server}

서버 페이지({{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}에서 서버 선택)에서 컬렉션이나 전체 서버를 삭제할 수 있습니다.

- {{< ui >}}Delete Collection{{< /ui >}}는 {{< ui >}}Collections{{< /ui >}} 표의 컬렉션 행 아래에 있으며, 폴링을 중지하고 컬렉션의 지표를 제거하며 인리치먼트를 중지합니다. 서버의 다른 컬렉션은 영향을 받지 않습니다.
페이지 상단의 - {{< ui >}}Delete TAXII Server{{< /ui >}}를 사용하면 서버의 모든 컬렉션과 해당 지표를 삭제한 다음 서버와 자격 증명을 삭제합니다.

인리치먼트를 중지하되 지표를 유지하려면 대신 [폴링을 비활성화](#disable-or-enable-polling)하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.oasis-open.org/cti/taxii/v2.1/taxii-v2.1.html
[2]: /ko/security/cloud_siem/ingest_and_enrich/threat_intelligence/
[3]: /ko/security/cloud_siem/ingest_and_enrich/stix_threat_intelligence/
[5]: /ko/account_management/rbac/permissions/#integrations
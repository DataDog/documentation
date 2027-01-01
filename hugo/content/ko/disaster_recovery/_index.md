---
aliases:
- /ko/agent/guide/datadog-disaster-recovery/
further_reading:
- link: https://www.datadoghq.com/blog/ddr-mitigates-cloud-provider-outages/
  tag: 블로그
  text: Datadog Disaster Recovery로 클라우드 공급자 중단 문제 완화하기
site_support_id: datadog_disaster_recovery
title: Datadog Disaster Recovery
---
{{< callout header="제한적 제공" url="#" btn_hidden="true" >}}
Datadog Disaster Recovery는 현재 제한적으로 제공됩니다. 조직의 제공 가능 여부를 확인하려면 Datadog 계정 팀에 문의하세요.
{{< /callout >}}

Datadog Disaster Recovery(DDR)는 클라우드 공급자 리전이나 해당 리전 내 Datadog 서비스에 장애가 발생하더라도 관측 가능성을 유지합니다. DDR을 사용하면 다른 리전에 보조 Datadog 조직을 미리 구성하고 리소스를 복제할 수 있습니다. 장애 조치를 수행하면 보조 사이트에 팀에 필요한 대시보드, 모니터, 사용자가 이미 준비되어 있습니다.

DDR은 액티브-패시브 모델을 사용합니다. 보조 사이트는 동기화된 상태를 유지하지만 장애 조치를 결정하기 전까지는 패시브 상태로 유지됩니다. 장애 조치는 자동으로 수행되지 않으며, 전환 시점은 사용자가 직접 선택합니다.

또한 DDR을 사용하면 정기적으로 재해 복구 훈련을 실시하여 중단으로부터 복구하는 능력을 테스트하고 비즈니스 및 규정 준수 요구 사항을 충족할 수 있습니다.

## DDR 작동 방식 {#how-ddr-works}

DDR은 두 개의 독립적인 부분으로 구성됩니다. 장애 조치를 위해서는 두 가지 모두 필요합니다.

* **조직 동기화**: Datadog은 대시보드, 모니터, 사용자, 노트북 및 기타 리소스를 기본 조직에서 다른 리전의 보조 조직으로 정기적으로 복제합니다. 보조 조직 생성, SSO 구성, 클라우드 통합 설정을 포함한 초기 설정은 사용자의 책임입니다.
* **트래픽 장애 조치**: 기본 리전을 사용할 수 없는 경우, Agent 및 기타 텔레메트리 소스는 보조 리전으로 데이터를 전송해야 합니다. Datadog은 이 트래픽을 리디렉션하기 위해 고객 주도 DNS 장애 조치를 권장합니다. 기타 장애 조치 옵션은 Datadog 계정 팀에 문의하세요.

## DDR 지원 항목 {#what-ddr-supports}

| 범주 | 지원됨 | 지원되지 않음 |
|----------|-----------|---------------|
| 텔레메트리 | APM 트레이스, 로그, 메트릭, 프로세스, 프로파일링 및 Synthetic Monitoring | 기타 텔레메트리 유형(예: RUM) |
| 자산 및 구성 | 사용자, 역할, 대시보드, 모니터, 로그 구성 및 기타 리소스([Datadog Sync CLI에서 지원][6]) | Cloud SIEM 탐지 규칙 및 신호 구성, Observability Pipelines 구성(파이프라인, 프로세서, 대상) |
| Integrations | Agent 및 클라우드 통합(AWS, Azure, Google Cloud) | 조직 간 통합 설정 및 자격 증명의 자동 동기화. |

**통합 설정**: 보조 조직에서 통합 및 자격 증명을 수동으로 구성해야 합니다. [클라우드 통합 구성](#set-up-cloud-integrations)을 참조하세요.

## 전제 조건 {#prerequisites}

필요한 최소 Datadog Agent 버전은 사용하는 제품에 따라 다릅니다.

|지원되는 텔레메트리 |지원되는 제품          |필요한 Agent 버전 | 
|--------------------|----------------------------|-----------------------|
|로그                |로그                        | v7.54+                |
|메트릭             |Infrastructure Monitoring   | v7.54+                |
|트레이스              |APM                         | v7.68+                |

사용 중인 지원 대상 텔레메트리 소스 중 Agent가 아닌 각 소스의 DNS 캐싱 및 연결 재사용 동작을 확인합니다. 구성 지침은 [DNS 장애 조치를 위한 권장 설정][14]을 참조하세요.

**고객 주도 DNS 장애 조치 요구 사항**: 텔레메트리는 해당 유형, 소스 및 수집 경로가 이 문서에 지원되는 것으로 나열된 경우에만 지원됩니다. 소스는 Datadog이 위임한 도메인으로 텔레메트리를 전송하고, 대상 변경 사항을 반영할 수 있도록 DNS를 다시 조회해야 합니다. DNS를 다시 조회하지 않거나 DNS 결과를 무기한 캐시하는 소스는 지원되지 않습니다.

## Setup {#setup}

Datadog Disaster Recovery를 활성화하려면 다음 단계를 따르세요. 단계와 관련하여 궁금한 점이 있으면 [Customer Success Manager][8] 또는 [Datadog Support][9]에 문의하세요.

### 1. 보조 조직 생성 및 연결 {#1-create-and-link-your-secondary-organization}

{{% collapse-content title="1\. 보조 조직 생성" level="h4" %}}

기본 조직과 다른 리전 및 데이터 센터의 Datadog 사이트에서 새 Datadog 조직에 [가입][10]합니다. 이는 지리적 분리를 제공합니다.

이 조직은 독립형이어야 하며 다른 조직의 하위 조직이 아니어야 합니다. 사용 가능한 사이트는 [Datadog 사이트 목록][11]을 참조하세요. Datadog 계정 팀과 협력하여 조직에 적합한 보조 사이트를 결정하세요.

{{% /collapse-content %}}

{{% collapse-content title="2\. 동기화를 위한 전용 서비스 계정 생성" level="h4" id="syncing-data" %}}

Datadog은 오픈 소스 [datadog-sync-cli][5] 도구를 사용하여 사용자를 대신하여 리소스 동기화를 관리합니다. 이 도구는 대시보드, 모니터, 사용자, 노트북 및 [기타 지원되는 리소스 유형][6]을 기본 조직에서 보조 조직으로 일정에 따라 복제합니다.

관리형 동기화를 위해 보조 조직에 Datadog [서비스 계정][7]을 생성하고 해당 UUID를 Datadog 계정 팀과 공유합니다.

동기화된 리소스는 가능한 경우 원래 소유자에게 매핑된 사용자 하위에서 프로비저닝됩니다. 그렇지 않은 경우 서비스 계정 하위에서 프로비저닝됩니다.

{{% /collapse-content %}}

{{% collapse-content title="3\. Datadog과 조직 세부 정보 공유" level="h4" %}}

새 조직의 이름과 세부 정보를 Datadog 계정 팀과 공유합니다.

Datadog은 새 조직을 보조 장애 조치 조직으로 구성하고 동기화 프로세스를 시작합니다. 동기화가 시작되었다는 확인을 기다립니다.

{{% /collapse-content %}}

{{% collapse-content title="4\. 조직 ID 확인 및 조직 연결" level="h4" %}}

<div class="alert alert-info">보안상의 이유로 Datadog은 사용자를 대신하여 조직을 연결할 수 없습니다.</div>

Datadog 계정 팀이 동기화가 시작되었음을 확인한 후:

1. 기본 조직의 [애플리케이션 키][13]에 [`disaster_recovery_status_write` 범위][12]를 추가합니다.

1. [관리 조직 나열하기][1] 엔드포인트를 사용하여 기본 조직과 보조 조직의 공개 ID를 검색합니다.

1. 플레이스홀더를 적절한 값으로 바꾸고 다음 명령을 실행합니다.

    ```shell
    export PRIMARY_DD_API_KEY=<PRIMARY_ORG_API_KEY>
    export PRIMARY_DD_APP_KEY=<PRIMARY_ORG_APP_KEY>
    export PRIMARY_DD_API_URL=<PRIMARY_ORG_API_SITE>

    export DDR_ORG_ID=<DDR_ORG_PUBLIC_ID>
    export PRIMARY_ORG_ID=<PRIMARY_ORG_PUBLIC_ID>
    export USER_EMAIL=<USER_EMAIL>
    export CONNECTION='{"data":{"id":"'${PRIMARY_ORG_ID}'","type":"hamr_org_connections","attributes":{"TargetOrgUuid":"'${DDR_ORG_ID}'","HamrStatus":1,"ModifiedBy":"'${USER_EMAIL}'", "IsPrimary":true}}}'

    curl -v -H "Content-Type: application/json" -H \
    "dd-api-key:${PRIMARY_DD_API_KEY}" -H \
    "dd-application-key:${PRIMARY_DD_APP_KEY}" --data "${CONNECTION}" --request POST ${PRIMARY_DD_API_URL}/api/v2/hamr
    ```

조직을 연결한 후에는 보조 조직에만 DDR 배너가 표시됩니다.

{{% /collapse-content %}}

### 2. 액세스, 통합 및 동기화 구성 {#2-configure-access-integrations-and-sync}

{{% collapse-content title="1\. 보조 조직에 대한 Single Sign-On(SSO) 구성" level="h4" %}}

Datadog은 모든 사용자가 중단 중에 보조 조직에 로그인할 수 있도록 SSO 사용을 권장합니다. 보조 조직의 [Organization Settings][2]으로 이동하여 사용자를 위한 [SAML][3] 또는 Google Login을 구성합니다.

관리형 동기화는 기본 조직에서 보조 조직으로 사용자 계정을 복제합니다. Datadog은 사용자가 비밀번호를 재설정하지 않고도 장애 조치 중에 보조 조직에 액세스할 수 있도록 [SAML을 사용한 Just-in-Time 프로비저닝][4]을 구성하는 것을 권장합니다.

{{% /collapse-content %}}

{{% collapse-content title="2\. 클라우드 통합 구성" level="h4" id="set-up-cloud-integrations" %}}

AWS 및 Google Cloud와 같은 클라우드 통합은 클라우드 공급자의 API를 통해 데이터를 수집합니다. 이들의 장애 조치는 DNS 장애 조치와는 별개입니다.

인시던트가 발생하기 전에 기본 조직과 보조 조직 모두에서 각 지원 대상 통합의 설정과 자격 증명을 구성합니다. 정상 작동 중에는 Datadog이 기본 조직의 통합을 통해서만 데이터를 수집합니다.

<div class="alert alert-danger">클라우드 통합을 보조 조직으로 장애 조치하면 통합이 장애 조치 상태로 유지되는 동안 기본 조직의 모든 클라우드 통합 데이터 수집이 중단됩니다. 실제 장애 조치를 수행할 때만 클라우드 통합을 보조 조직으로 장애 조치합니다.</div>

{{% /collapse-content %}}

{{% collapse-content title="3\. 액세스 및 동기화된 리소스 확인" level="h4" %}}

동기화가 설정된 후 다음을 확인합니다.

- 보조 조직에 액세스할 수 있습니다.
- 사용자, 역할, 대시보드, 모니터 및 로그 구성이 기본 조직에서 복사되었습니다.

{{% /collapse-content %}}

### 3. DNS 기반 장애 조치 설정 {#3-set-up-dns-based-failover}

{{% collapse-content title="1\. 고객 주도 DNS 장애 조치 설정" level="h4" id="set-up-customer-initiated-dns-failover" %}}

고객 주도 DNS 장애 조치를 사용하면 소유한 DNS 레코드로 장애 조치 시점과 대상을 직접 제어할 수 있습니다. 장애 조치 시점에 Datadog과 조정할 필요가 없으므로 DDR 장애 조치를 트리거할 때 권장하는 방식입니다. 고객 주도 DNS 장애 조치가 조직에 적합하지 않다면 Datadog 계정 팀에 대안을 문의하세요.

고객 주도 DNS 장애 조치는 2단계 DNS 위임을 통해 작동합니다.

- Datadog에서 사용자 도메인으로 위임: `<CUSTOMER>.mrf.datadoghq.com` → `CNAME` → `datadog.<YOUR_DOMAIN>`
- 활성 데이터 센터를 가리키는 사용자 도메인의 레코드: `datadog.<YOUR_DOMAIN>` → `CNAME` → `mrf.<DATA_CENTER>.datadoghq.com`

2단계 DNS 위임을 설정하려면:

1. DNS 공급자를 사용하여 `CNAME` 레코드(예: `datadog.<YOUR_DOMAIN>`)를 생성합니다.
1. 이 레코드가 기본 Datadog 데이터 센터 엔드포인트를 가리키도록 설정합니다. Datadog 계정 팀에서 귀하의 조직에 사용할 수 있는 데이터 센터 엔드포인트 목록을 제공합니다.
1. Datadog이 자체적으로 초기 `CNAME` 위임을 구성할 수 있도록 선택한 도메인을 Datadog 계정 팀과 공유합니다.

{{% /collapse-content %}}

{{% collapse-content title="2\. 에이전트 및 기타 텔레메트리 소스 구성" level="h4" id="optimize-dns-configurations" %}}

장애 조치 속도는 DNS 레코드의 유효 시간(TTL)과 에이전트 및 기타 텔레메트리 소스가 DNS 변경 사항을 얼마나 빨리 감지하는지에 따라 달라집니다. 복구 시간 목표(RTO)를 충족할 수 있도록 DNS 캐싱과 연결 재사용을 함께 구성합니다.

1. 에이전트 및 기타 텔레메트리 소스가 표준 Datadog [사이트 URL][11] 대신 Datadog에 위임한 도메인(`<CUSTOMER>.mrf.datadoghq.com`)을 수집 엔드포인트로 사용하도록 구성합니다.
1. DNS 캐싱과 연결 재사용을 구성하려면 [DNS 장애 조치를 위한 권장 설정][14]을 적용합니다.
1. 실제 장애 조치에 사용하기 전에 Datadog 계정 팀과 함께 종단 간 DNS 체인을 검증합니다.

{{% /collapse-content %}}

{{% collapse-content title="3\. DNS 장애 조치 테스트" level="h4" %}}

Datadog은 실제 인시던트에서 필요하기 전에 예정된 훈련을 통해 DNS 장애 조치 설정을 검증할 것을 권장합니다. 이 훈련 중에는 클라우드 통합에 대한 장애 조치를 수행하지 않습니다.

1. `CNAME` 레코드를 업데이트하여 보조 Datadog 데이터 센터 엔드포인트를 가리키도록 합니다(예: 변경 전 `mrf.us5.datadoghq.com`, 변경 후 `mrf.us3.datadoghq.com`). DNS 장애 조치를 시작하기 위해 Datadog과 조정할 필요는 없습니다.
1. 새 텔레메트리가 보조 조직에 나타나는지 확인합니다.
1. `CNAME` 레코드의 원래 값을 복원하여 롤백합니다.
1. 새 텔레메트리가 기본 조직에서 다시 나타나는지 확인합니다.

Datadog은 이 훈련을 최소 연 1회, 그리고 DNS 공급자나 텔레메트리 파이프라인에 중요한 변경 사항이 있을 때마다 수행할 것을 권장합니다.

{{% /collapse-content %}}

## 인시던트 발생 시 장애 조치 {#fail-over-during-an-incident}

DNS 장애 조치 설정을 완료하고 테스트한 후에는 인시던트 발생 시 장애 조치를 수행할 수 있습니다. 장애 조치 방법:

1. `CNAME` 레코드를 업데이트하여 보조 Datadog 데이터 센터 엔드포인트를 가리키도록 합니다(예: 변경 전 `mrf.us5.datadoghq.com`, 변경 후 `mrf.us3.datadoghq.com`). DNS 장애 조치를 시작하기 위해 Datadog과 조정할 필요는 없습니다.
1. 지원되는 클라우드 통합을 사용하는 경우 보조 조직에서 {{< ui >}}Disaster Recovery{{< /ui >}} 페이지로 이동하여 {{< ui >}}Fail over your integrations{{< /ui >}} 버튼을 클릭합니다. Datadog은 기본 조직에서 통합 데이터 수집을 중단하고 보조 조직에서 수집을 시작합니다.
1. 보조 조직에 새 텔레메트리가 나타나는지 확인합니다.

기본 리전이 사용 가능해지고 복귀할 준비가 되면 `CNAME` 레코드의 원래 값을 복원합니다. 기본 조직에서 새 텔레메트리가 다시 나타나는지 확인합니다.

클라우드 통합에 장애 조치를 수행한 경우 보조 조직에서 {{< ui >}}Disaster Recovery{{< /ui >}} 페이지로 돌아가 동일한 버튼을 사용하여 통합 데이터 수집을 기본 조직으로 다시 전환합니다. Datadog은 기본 조직에서 수집을 재개하고 보조 조직에서 수집을 중단합니다. 기본 조직에 새 통합 데이터가 나타나는지 확인합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/api/latest/organizations/list-your-managed-organizations/
[2]: https://app.datadoghq.com/organization-settings/users
[3]: /ko/account_management/saml/
[4]: /ko/account_management/saml/#just-in-time-jit-provisioning
[5]: https://github.com/DataDog/datadog-sync-cli
[6]: https://github.com/DataDog/datadog-sync-cli#supported-resources
[7]: /ko/account_management/org_settings/service_accounts/
[8]: mailto:success@datadoghq.com
[9]: https://www.datadoghq.com/support/
[10]: https://app.datadoghq.com/signup
[11]: /ko/getting_started/site#access-the-datadog-site
[12]: /ko/account_management/guide/secure-configuration/#audit-and-compliance
[13]: /ko/account_management/api-app-keys#application-keys
[14]: /ko/disaster_recovery/recommended_settings
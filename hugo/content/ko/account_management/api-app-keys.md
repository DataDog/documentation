---
algolia:
  tags:
  - api key
aliases:
- /ko/account_management/faq/how-do-i-reset-my-application-keys/
- /ko/agent/faq/how-do-i-reset-my-datadog-api-keys/
- /ko/account_management/faq/api-app-key-management/
description: 보안 기능을 사용해 브라우저 애플리케이션의 API 키, 애플리케이션 키, 클라이언트 토큰을 관리하세요.
title: API 및 애플리케이션 키
---
## API 키 {#api-keys}

API 키는 조직에 대해 고유합니다. Datadog Agent가 Datadog에 메트릭 및 이벤트를 제출하려면 [API 키][1]가 필요합니다.

## 애플리케이션 키 {#application-keys}

[애플리케이션 키][2]를 조직의 API 키와 함께 사용하면 사용자가 Datadog의 프로그램 방식 API에 액세스할 수 있습니다. 애플리케이션 키는 키를 생성한 사용자 계정과 연결되며, 기본적으로 키를 생성한 사용자의 권한이 있습니다. 일부 API를 사용하려면 먼저 애플리케이션 키에 추가 액세스 권한을 부여해야 합니다. [Actions API 액세스](#actions-api-access)를 참조하세요.

애플리케이션 키는 생성된 조직에 고유합니다. 둘 이상의 조직(예: 상위 조직 및 그 하위 조직)에 속한 사용자는 각 조직마다 별도의 애플리케이션 키가 필요합니다.

<div class="alert alert-info">AI 에이전트 및 MCP 클라이언트를 포함한 새로운 통합에는 애플리케이션 키 대신 <a href="/account_management/personal-access-tokens/">개인 액세스 토큰</a> 또는 <a href="/account_management/service-access-tokens/">서비스 액세스 토큰</a>을 사용하세요. 액세스 토큰은 API 키가 필요 없지만 범위가 필요하며 만료될 수 있습니다. Datadog MCP Server를 연결하려면 <a href="/mcp_server/setup/#authentication">MCP Server 인증</a>을 참조하세요.</div>

### 일회성 읽기 모드 {#one-time-read-mode}

일회성 읽기(OTR) 모드는 애플리케이션 키 시크릿을 생성 시간에만 표시하도록 제한하는 보안 기능입니다. OTR 모드를 활성화하면 애플리케이션 키 시크릿은 생성 시 한 번만 표시되며, 보안상 이후에는 다시 검색할 수 없습니다.

#### 신규 조직의 경우 {#for-new-organizations}

2025년 8월 20일 이후에 생성된 신규 상위 조직(및 그 하위 조직)의 모든 애플리케이션 키에는 기본적으로 OTR 모드가 활성화되어 있습니다. 이 설정은 영구적이며 변경할 수 없습니다.

#### 기존 조직의 경우 {#for-existing-organizations}

조직 관리자가 [**Organization Settings** > **Application Keys**][2]에서 OTR 모드를 활성화 또는 비활성화할 수 있습니다. OTR 모드를 활성화한 이후:

- 애플리케이션 키 시크릿은 생성 시 한 번만 표시됨
- 더 이상 애플리케이션 키 시크릿을 UI 또는 API로 검색할 수 없음
- 활성화한 이후 3개월간 조직 관리자가 설정을 켜기 또는 끄기로 토글할 수 있음
- 3개월 동안 계속 활성화 상태를 유지한 뒤에는 OTR 모드가 영구적으로 설정되고 토글이 제거됨

**권한**: 사용자가 소속 조직의 OTR 모드를 활성화 또는 비활성화하려면 `org_app_keys_write` 및 `org_management` 권한이 모두 있어야 합니다.

### 범위 {#scopes}

애플리케이션을 더욱 안전하게 보호하기 위해 애플리케이션 키의 권한 부여 범위를 지정하여 좀 더 세분화된 권한을 정의하고, 애플리케이션이 Datadog 데이터에 대해 보유하는 액세스 권한을 최소화할 수 있습니다. 이렇게 하면 애플리케이션에 대한 세분화된 액세스 제어를 적용할 수 있고 관계없는 액세스를 제한하여 보안 취약성을 최소화할 수 있습니다. 예를 들어, 대시보드를 읽기만 하는 애플리케이션은 사용자 관리나 조직 데이터 삭제에 필요한 관리자 권한을 부여받을 필요가 없습니다.

애플리케이션 키 범위를 지정할 때 권장되는 모범 사례는 키에 최소한의 특권 및 애플리케이션이 의도한 대로 작동하는 데 필요한 최소 권한을 부여하는 것입니다. 범위가 지정된 애플리케이션 키는 사용자가 지정한 범위만 부여되며, 다른 추가적인 권한은 부여되지 않습니다. 언제든 애플리케이션 키의 권한 부여 범위를 수정할 수 있지만, 그러한 변경 사항이 애플리케이션의 기존 기능이나 액세스에 어떤 영향을 미칠지 고려하세요.

**참고:**

- 애플리케이션 키를 생성 또는 편집할 [권한][3]이 있는 사용자 또는 서비스 계정은 애플리케이션 키의 범위를 지정할 수 있습니다. 사용자가 자체 애플리케이션 키의 범위를 지정하려면 `user_app_keys` 권한이 있어야 하며, 자신이 속한 조직의 임의의 사용자가 소유한 애플리케이션 키의 범위를 지정하려면 `org_app_keys_write` 권한이 있어야 합니다. 사용자에게 서비스 계정의 애플리케이션 키 범위를 지정할 `service_account_write` 권한이 있어야 합니다.
- 애플리케이션 소유자에게 필수 권한이 없으면 애플리케이션에 권한을 부여할 수 없습니다. 이는 본인이 보유하지 않은 권한 부여 범위를 애플리케이션 키에 지정하더라도 마찬가지입니다.
- 애플리케이션 키를 작성하거나 애플리케이션에 권한을 부여할 때 권한이 누락되어 발생하는 오류에는 `403 Forbidden` 오류가 표시됩니다. 다양한 오류 응답에 관한 자세한 정보는 [Datadog API][4] 설명서를 참조하세요.
- 사용자의 역할 또는 권한이 변경되더라도 해당 사용자의 애플리케이션 키에 지정된 권한 부여 범위는 변경되지 않습니다.

### Actions API 액세스 {#actions-api-access}

액션 API에 포함되는 내용:
- [App Builder][5]
- [Actions Connections][6]
- [Workflow Automation][7]

이러한 API와 함께 애플리케이션 키를 사용하려면 애플리케이션 키에서 Actions API 액세스를 활성화해야 합니다. 이 작업은 [UI를 통해서나][2] [API][21]를 사용해 수행할 수 있습니다. 기본적으로 애플리케이션 키를 이러한 API와 함께 사용할 수 없습니다.

{{< img src="account_management/click-enable-actions-api-access.png" alt="Enable for Actions API Access 클릭" style="width:80%;" >}}

## 클라이언트 토큰 {#client-tokens}

보안상의 이유로, API 키는 브라우저, 모바일 또는 TV 앱에서 데이터를 보내는 데는 사용할 수 없습니다. 클라이언트 측에 API 키가 노출되기 때문입니다. 대신, 최종 사용자 대상 애플리케이션은 클라이언트 토큰을 사용해 Datadog에 데이터를 보냅니다.

 클라이언트 토큰을 사용해야 데이터 전송이 가능한 클라이언트는 여러 유형이 있습니다. 예시는 다음과 같습니다.
- [웹 브라우저][8], [Android][9], [iOS][10], [React Native][11], [Flutter][12] 및 [Roku][13]의 로그 수집기가 로그를 제출합니다.
- [Real User Monitoring][14] 애플리케이션이 이벤트 및 로그를 제출합니다.

클라이언트 토큰은 조직에 고유합니다. 클라이언트 토큰을 관리하려면 {{< ui >}}Organization Settings{{< /ui >}}로 이동하여 {{< ui >}}Client Tokens{{< /ui >}} 탭을 클릭하세요.

**참고**: 클라이언트 토큰을 생성한 사용자가 비활성화되어도 해당 클라이언트 토큰은 활성 상태로 유지됩니다.

## API 키 또는 클라이언트 토큰 추가 {#add-an-api-key-or-client-token}

Datadog API 키 또는 클라이언트 토큰을 추가하려면 다음 단계를 따르세요.

1. Organization settings로 이동한 다음 [**API keys**][1] 또는 [**Client Tokens**][15] 탭을 클릭합니다.
2. 무엇을 생성하는지에 따라 {{< ui >}}New Key{{< /ui >}} 또는 {{< ui >}}New Client Token{{< /ui >}} 버튼을 클릭합니다.
3. 키 또는 토큰의 이름을 입력합니다.
4. {{< ui >}}Create API key{{< /ui >}} 또는 {{< ui >}}Create Client Token{{< /ui >}}을 클릭합니다.

{{< img src="account_management/api-key.png" alt="Datadog의 조직 API 키 페이지로 이동" style="width:80%;" >}}

**참고:**

- 조직에는 API 키가 하나 이상 있어야 하며 기본적으로 최대 50개까지 보유할 수 있습니다. 더 많은 키가 필요한 경우 [지원팀에 문의][19]하여 한도 상향을 요청하세요. Name 열에 {{< ui >}}Managed{{< /ui >}} 레이블이 표시된 관리형 API 키는 사용자가 아닌 Datadog 통합 또는 서비스에서 생성하고 제어하며 이 한도에 포함되지 않습니다. 관리형 API 키가 있는지 조회하고 취소할 수는 있지만, 해당 값을 조회하거나 이름을 편집할 수는 없습니다.
- 키 이름은 조직 전체에서 고유해야 합니다.

## API 키 취소 또는 클라이언트 토큰 제거 {#revoke-api-keys-or-remove-client-tokens}

Datadog API 키를 취소하려면 키 목록으로 이동한 다음 키 옆의 {{< ui >}}Revoke{{< /ui >}} {{< img src="icons/delete.png" inline="true" style="width:14px;">}} 아이콘을 클릭하세요. 클라이언트 토큰을 제거하려면 토큰 목록으로 이동한 다음 토큰 옆의 {{< ui >}}Delete{{< /ui >}} {{< img src="icons/delete.png" inline="true" style="width:14px;">}} 아이콘을 클릭하세요.

취소된 API 키는 7일 동안 {{< ui >}}Revoked{{< /ui >}} 상태로 목록에 유지되며 이 기간 동안 복원할 수 있습니다. [API 키 취소 해제](#unrevoke-an-api-key)를 참조하세요. 취소된 API 키는 그 7일 동안에도 조직의 API 키 제한에 포함되지 않습니다. 클라이언트 토큰에는 이 복원 기간이 적용되지 않으며 제거한 후에는 복원할 수 없습니다.

## API 키 취소 해제 {#unrevoke-an-api-key}

실수로 API 키를 취소한 경우 취소 후 7일 이내에 복원할 수 있습니다. 7일이 지나면 취소된 API 키는 영구적으로 제거되며 복원할 수 없습니다.

API 키 취소를 해제하려면 다음 단계를 따르세요.

1. Organization settings로 이동한 다음 [**API keys**][1] 탭을 클릭합니다.
2. {{< ui >}}Status{{< /ui >}} 필터에서 {{< ui >}}Revoked{{< /ui >}}를 선택합니다.
3. 복원하려는 키를 찾습니다.
4. 키 옆의 {{< ui >}}Unrevoke{{< /ui >}} 아이콘을 클릭합니다.

{{< img src="account_management/unrevoke-api-key.png" alt="Revoked 상태로 필터링된 API Keys 페이지에서 취소된 키 옆의 Unrevoke 아이콘이 강조 표시된 모습" style="width:80%;" >}}

키가 {{< ui >}}Active{{< /ui >}} 상태로 돌아가며 원래 이름, ID 및 값은 변경되지 않습니다.

API 키 취소 해제는 UI에서만 가능하며, 이를 위한 공개 API 엔드포인트는 제공되지 않습니다.

## 키가 마지막으로 사용된 시점 확인 {#check-when-a-key-was-last-used}

API 또는 애플리케이션 키에 대한 {{< ui >}}Last used{{< /ui >}} 타임스탬프는 지난 30일 동안 해당 키가 마지막으로 사용된 시점을 보여줍니다. 조직에서 [Audit Trail][22]을 활성화한 경우 타임스탬프에는 지난 90일간의 사용 이력이 반영됩니다.

해당 기간 동안 키가 사용되지 않은 경우 {{< ui >}}Last used{{< /ui >}} 값은 비어 있습니다. 빈 값은 한 번도 사용되지 않은 키와 해당 기간 이전에 마지막으로 사용된 키를 구분하지 않습니다.

특정 API 키를 사용한 요청을 확인하려면 키 ID별로 Audit Trail 이벤트를 필터링하세요. [API 키 감사][25]를 참조하세요.

## 애플리케이션 키 추가 {#add-application-keys}

Datadog 애플리케이션 키를 추가하려면 [**Organization Settings** > **Application Keys**][2]로 이동하세요. 애플리케이션 키를 생성할 [권한][3]이 있는 경우, {{< ui >}}New Key{{< /ui >}}를 클릭하세요.

{{< img src="account_management/app-key.png" alt="Datadog의 조직 애플리케이션 키 페이지로 이동" style="width:80%;" >}}

{{< site-region region="ap2,gov,gov2" >}}
<div class="alert alert-danger">애플리케이션 키를 생성한 직후 안전하게 저장하세요. 키 시크릿은 나중에 다시 검색할 수 없습니다.</div>
{{< /site-region >}}

{{< site-region region="us,us3,us5,eu,ap1" >}}
<div class="alert alert-info">조직에 일회성 읽기(OTR) 모드가 활성화된 경우 애플리케이션 키를 생성한 직후 안전하게 저장하세요. 키 시크릿은 나중에 다시 검색할 수 없습니다.</div>
{{< /site-region >}}

API 키와 애플리케이션 키는 수명이 길고 만료 기능이 내장되어 있지 않으므로 소스 코드나 환경 파일이 아니라 AWS Secrets Manager, HashiCorp Vault 또는 Azure Key Vault와 같은 시크릿 관리자에 저장하세요. AWS Secrets Manager는 [Datadog API 키 및 애플리케이션 키에 대한 관리형 순환][24]을 지원합니다.

**참고:**

- 애플리케이션 키 이름은 비워둘 수 없습니다.

## 애플리케이션 키 제거 {#remove-application-keys}

Datadog 애플리케이션 키를 제거하려면 [**Organization Settings** > **Application Keys**][2]로 이동하세요. 애플리케이션 키를 생성하고 관리할 [권한][3]이 있는 경우, 자신의 키가 표시됩니다. 취소하고자 하는 키 옆에 있는 {{< ui >}}Revoke{{< /ui >}}를 클릭하세요. 모든 조직 애플리케이션 키를 관리할 권한이 있는 경우, 취소하고자 하는 키를 검색한 다음 그 옆에 있는 {{< ui >}}Revoke{{< /ui >}}를 클릭하세요.

**참고**: 취소된 애플리케이션 키는 직접 복원할 수 없습니다. [API 키 취소 해제](#unrevoke-an-api-key)에 설명된 7일 복원 기간은 API 키에만 적용됩니다.

## 키 전파 지연 및 최종 일관성 {#key-propagation-delay-and-eventual-consistency}

Datadog의 API 및 애플리케이션 키는 최종 일관성 모델을 따릅니다. Datadog 시스템은 분산형이기 때문에 생성 및 취소와 같은 키 업데이트가 완전히 전파되려면 몇 초 걸릴 수 있습니다.

따라서 다음이 적용됩니다.

- 중요한 워크플로에서 새 API 또는 애플리케이션 키를 즉시 사용하지 마세요. 전파를 위해 잠깐(몇 초) 기다려 주세요. 전파 기간 중 일시적인 오류를 처리하기 위해 짧은 지수 백오프로 재시도 전략을 구현할 수 있습니다.
- API 키가 활성이고 사용 가능한지 검증하려면 [/api/v1/validate][16] 엔드포인트를 호출하세요.
- 애플리케이션 키가 활성인지 검증하려면 적절한 키 쌍과 함께 `/api/v2/validate_keys` 엔드포인트를 사용하세요.

새로 생성한 키가 완전히 전파되기 전에 사용하려 시도하면 403 Forbidden 또는 401 Unauthorized와 같은 일시적인 인증 오류가 발생할 수 있습니다.

## 애플리케이션 키 범위 지정 {#scope-application-keys}

애플리케이션 키의 권한 부여 범위를 지정하려면 [Datadog API][4] 또는 UI에 애플리케이션 키 생성 또는 편집을 요청하세요. [현재 사용자][17] 또는 [서비스 계정][18]이 소유한 애플리케이션 키의 범위를 지정할 수 있습니다. 이 필드가 지정되지 않은 경우, 애플리케이션 키는 기본적으로 해당 키를 생성한 사용자와 같은 범위 및 권한을 보유하게 됩니다.

**참고:**

- 범위 이름은 대소문자를 구별합니다.

## 여러 API 키 사용 {#using-multiple-api-keys}

조직에 API 키를 여러 개 설정하는 것을 고려해 보세요. 예를 들어, 다양한 배포 방식마다 다른 API 키를 사용할 수 있습니다. AWS의 Kubernetes에 Agent를 배포하는 데 하나, Chef를 사용해 온프레미스에 배포하는 데 하나, 대시보드 또는 모니터링을 자동화하는 Terraform 스크립트용으로 하나, 로컬로 배포하는 개발자용으로 하나 등입니다.

여러 API 키를 사용하면 보안 대책의 일부로서 키를 순환할 수 있고, 특정 키가 부주의로 노출되었거나 해당 키와 연계된 서비스 이용을 중단하고자 하는 경우에 해당 키를 취소할 수 있습니다.

조직에 기본 한도인 50개보다 API 키가 더 많이 필요한 경우, [지원팀][19]에 문의하여 한도 상향을 요청하세요.

## 사용자 계정 비활성화 {#disabling-a-user-account}

사용자의 계정이 비활성화되면 해당 사용자가 생성한 모든 애플리케이션 키가 취소됩니다. 비활성화된 계정이 생성한 모든 API 키는 삭제되지 않고, 여전히 유효합니다.

## 조직 비활성화 {#disabling-an-organization}

조직이 비활성화되면 해당 조직의 모든 API 키, 애플리케이션 키 및 클라이언트 토큰이 취소됩니다.

조직이 다시 활성화되면 취소 후 7일 이내에 API 키를 복원할 수 있습니다. [API 키 취소 해제](#unrevoke-an-api-key)를 참조하세요. 애플리케이션 키나 클라이언트 토큰 복원을 요청하려면 [Datadog 지원팀][19]에 문의하세요. 지원팀은 이러한 요청을 사례별로 검토합니다.

## 키 양도 {#transferring-keys}

보안상의 이유로 Datadog은 한 사용자의 애플리케이션 키를 다른 사용자에게 양도하지 않습니다. 애플리케이션 키를 공유해야 하는 경우, [서비스 계정][20]을 사용하세요.

## API 또는 애플리케이션 키가 노출된 경우 대처 방법 {#what-to-do-if-an-api-or-application-key-was-exposed}

프라이빗 키가 침해되었거나 공개적으로 노출된 경우, 최대한 빨리 조처하여 계정의 보안을 확보해야 합니다. 해당 키를 포함한 파일을 GitHub와 같은 퍼블릭 사이트에서 제거해도 해당 파일에 이미 다른 사람이 액세스하지 않았다고 보장할 수 **없습니다**.

다음의 절차를 따라 계정을 보호하세요.

**참고:** 활성 키를 취소하면 서비스에 영향이 발생할 수 있습니다. 사용 범위가 넓거나 불분명한 경우, 영향을 받은 키를 취소하기 **전에** 2~5단계를 고려하세요.

1. 영향을 받은 키를 취소합니다.
2. 해당 프라이빗 키를 포함한 코드를 공개적으로 액세스할 수 있는 모든 파일에서 제거합니다.
    - 새니타이즈한 파일을 퍼블릭 리포지토리에 게시합니다.
    - 커밋 기록에서 민감한 데이터를 제거합니다.
3. 새 키를 생성합니다.
4. 영향을 받은 서비스를 새 키로 업데이트합니다.
5. 계정에 승인되지 않은 액세스가 있었는지 검토합니다.
    - 최근에 추가된 사용자
    - 새 리소스
    - 역할 또는 권한 변경
    - 영향을 받는 키로 수행된 요청 [키가 마지막으로 사용된 시점 확인](#check-when-a-key-was-last-used)을 참조하세요.
    - [Safety Center][26]의 유출된 키 경보

비정상적 활동이 확인되었거나 계정 보안 확보에 더 많은 도움이 필요한 경우 [Datadog 지원팀][19]에 문의하세요.

## 유출된 애플리케이션 키의 자동 취소 {#automatic-revocation-of-leaked-application-keys}

Datadog이 지난 30일 동안 사용되지 않은 공개적으로 노출된 애플리케이션 키를 탐지하면 Datadog은 해당 키를 자동으로 취소합니다. Datadog은 키를 취소할 때 별도의 이메일 알림을 보내지 않습니다.

각 자동 취소는 [Audit Trail][22]에 System 행위자와 `leaked_and_unused` 사유가 포함된 애플리케이션 키 `deleted` 이벤트로 기록됩니다. 이 이벤트를 보려면 Audit Trail에 대한 액세스 권한이 필요합니다.

키가 실수로 취소된 경우 [Datadog 지원팀][19]에 문의하세요.

## 문제 해결 {#troubleshooting}

도움이 필요하신가요? [Datadog 지원팀][19]에 문의하세요.

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: https://app.datadoghq.com/organization-settings/application-keys
[3]: /ko/account_management/rbac/permissions
[4]: /ko/api/latest/key-management/
[5]: /ko/api/latest/app-builder/
[6]: /ko/api/latest/action-connection/
[7]: /ko/api/latest/workflow-automation/
[8]: /ko/logs/log_collection/javascript/
[9]: /ko/logs/log_collection/android/
[10]: /ko/logs/log_collection/ios/
[11]: /ko/logs/log_collection/reactnative/
[12]: /ko/logs/log_collection/flutter/
[13]: /ko/logs/log_collection/roku/
[14]: /ko/real_user_monitoring/
[15]: https://app.datadoghq.com/organization-settings/client-tokens
[16]: /ko/api/latest/authentication/#validate-api-key
[17]: /ko/api/latest/key-management/#create-an-application-key-for-current-user
[18]: /ko/api/latest/service-accounts/
[19]: /ko/help/
[20]: /ko/account_management/org_settings/service_accounts/
[21]: /ko/api/latest/action-connection/#register-a-new-app-key
[22]: /ko/account_management/audit_trail/#setup
[23]: /ko/account_management/rbac/permissions/#compliance
[24]: https://aws.amazon.com/about-aws/whats-new/2026/05/secrets-manager-managed-external-secrets-datadog-snowflake/
[25]: /ko/account_management/audit_trail/#api-key-auditing
[26]: /ko/account_management/safety_center/#security-alerts
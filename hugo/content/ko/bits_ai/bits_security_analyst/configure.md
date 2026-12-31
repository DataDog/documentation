---
description: Bits Security Analyst를 설정하고, 조사할 규칙을 선택하고, 완화 조치를 위한 타사 소스 및 서비스를 연결하고,
  사용자 연락을 구성하세요.
title: Bits Security Analyst 설정
---
이 페이지의 설정을 사용하여 다음을 수행할 수 있습니다.

- Bits Security Analyst를 활성화하고 조사할 신호를 선택합니다.
- 타사 소스를 연결하여 Bits가 Datadog에 없는 데이터를 쿼리할 수 있도록 합니다.
- Bits가 완화 조치를 실행하는 데 필요한 서비스를 연결합니다.
- 사용자 연락을 설정합니다.

## Prerequisites {#prerequisites}

- 조직에서 Cloud SIEM의 레거시가 아닌 버전을 사용하고 있어야 합니다. 도움이 필요하면 [Datadog 지원팀][2]에 문의하세요.
- Bits Security Analyst를 설정하려면 **Bits Security Analyst Config Write** [권한][10]이 필요합니다.

## Bits Security Analyst 활성화 {#enable-bits-security-analyst}

Bits Security Analyst를 활성화하면 Datadog은 사용자 지정 규칙을 포함하여 어떤 규칙이 조사 [대상으로 적합한지](#rule-eligibility) 확인합니다. 기본적으로 Bits는 조사에 적합한 모든 규칙에서 발생한 중간 심각도 이상의 신호를 자율적으로 조사합니다.

1. Datadog에서 **Security** > **Settings** > **Bits Security Analyst** > [**Analyst Configuration**][1]로 이동합니다.
1. **Enable Bits Security Analyst** 토글을 켭니다. 추가 설정이 표시됩니다.
1. (선택 사항) Bits가 조사할 규칙 및 심각도를 변경합니다. 기본적으로 Bits는 중간 심각도 이상의 신호를 조사합니다. 이를 변경하는 방법에는 두 가지가 있습니다.
   - **Rule Settings**를 클릭해 개별 규칙별로 조사를 구성합니다. 신호를 조사할 최소 심각도를 변경하거나 개별 규칙의 조사 여부를 활성화 또는 비활성화할 수 있습니다.
   - **Query Filter**를 클릭하여 Bits가 필터와 일치하는 신호만 조사하도록 신호 쿼리 필터를 작성합니다.
1. 로그 소스 중 자격 증명이 필요한 소스가 있으면 [타사 소스를 연결](#connect-third-party-sources)하세요.

## 규칙의 조사 적합성 {#rule-eligibility}

[지원되는 소스](#supported-sources)의 모든 탐지 규칙은 기본적으로 Bits Security Analyst의 조사 대상이 될 자격이 있습니다. 여기에는 기본 제공 규칙과 사용자 지정 규칙이 모두 포함되며, 나중에 생성하는 새 규칙에도 적용됩니다. 적격 규칙이란 **Rule Settings**에서 Bits 조사를 위해 켤 수 있는 규칙을 의미합니다.

규칙이 적격한 경우는 다음과 같습니다.

- Cloud SIEM에서 활성화되어 있고 더 이상 사용되지 않는 상태가 아닙니다.
- 규칙의 소스가 [지원되는 소스](#supported-sources) 중 하나입니다.

지원되는 소스 목록에 없는 소스의 규칙은 적격하지 않습니다. 드문 경우지만, 지원되는 소스에 대한 규칙이라도 조사가 추가적인 비 SIEM 텔레메트리를 필요로 하는 등의 이유로 부적격일 수 있습니다. 부적격 규칙을 보려면 [**Analyst Configuration**][1]로 이동한 다음 **Show currently ineligible rules**을 켭니다.

적격하지 않은 규칙에 대해 궁금한 점이 있으면 [Datadog 지원팀][2]에 문의하세요.

{{% collapse-content title="지원되는 소스" level="h3" expanded=false id="supported-sources" %}}

Bits Security Analyst는 다음 보안 로그 소스에 대한 전용 조사 기능을 제공합니다.

- 1Password
- Abnormal Security
- Airtable (Crest Data Systems)
- Amazon ELB
- Amazon FSx
- Amazon GuardDuty에서 지원되는 [발견 사항 유형][3]의 범위:
  - 비정상적이고 침해된 IAM 자격 증명
  - EC2 및 리소스 자격 증명의 유출 및 오용
  - Bedrock 로깅 변경, 비정상적인 모델 호출, 비용 수익화 및 다이렉트 프롬프트 인젝션
  - 침해된 EKS 및 ECS 클러스터의 공격 시퀀스
  - Kubernetes 자격 증명 액세스, 비정상적인 동작, 실행, 권한 상승, 지속성, 정책 변경 및 악의적인 호출자
  - S3 비정상적인 동작, 데이터 노출, 악의적인 호출자 및 침투 테스트 활동
  - CloudTrail 또는 S3의 방어 회피
  - IAM 자격 증명 및 S3 데이터 침해의 상관관계를 정립하는 공격 시퀀스
- Apache
- Asana
- Atlassian Event Logs
- Auth0
- AWS CloudTrail
- Azure
- Check Point Harmony Email & Collaboration
- Cisco Duo
- Cisco Umbrella DNS
- Claude Compliance Logs
- Cloudflare
- Confluence Audit Records
- CrowdStrike
- Datadog Audit Trail
- Datadog Code Security
- Datadog Supply Chain Firewall
- Delinea Privilege Manager
- DNSFilter
- 이메일 피싱
- Fastly
- Forcepoint Secure Web Gateway
- Forcepoint Security Service Edge
- GCP
- GitHub
- GitLab
- Google Workspace
- GuardDog
- HashiCorp Vault
- iboss
- IIS
- Jira Audit Records
- JumpCloud
- Keeper
- Keycloak
- Kubernetes
- LastPass
- Linux Audit Logs
- Microsoft 365
- Microsoft Defender for Endpoint
- Microsoft Entra ID
- MySQL
- Netskope
- NGINX
- NGINX Ingress Controller
- Okta
- OneLogin
- Oracle Cloud Infrastructure
- Oracle Fusion
- OSSEC Security
- Palo Alto Networks Firewall
- PingFederate
- PingOne
- PostgreSQL
- Salesforce
- SentinelOne
- Slack
- Snowflake
- Suricata
- Symantec VIP
- Tailscale
- Trellix Endpoint Security
- Twilio
- Twistlock
- Windows
- Workday
- Zeek
- Zendesk
- Zoom
- Zscaler

{{% /collapse-content %}}

## 타사 소스 연결 {#connect-third-party-sources}

일부 소스에는 Bits가 조사 중 Datadog에 없는 데이터를 쿼리하거나 완화 조치를 실행하는 데 필요한 자격 증명이 있습니다. 모든 소스를 관리하는 **Integrations** 페이지로 이동하려면 **Security** > **Settings** > **Bits Security Analyst** > **[Integrations][5]**로 이동합니다.

이 페이지는 두 부분으로 구성됩니다:

- **Available integrations**: Microsoft Defender for Endpoint와 같이 Bits Security Analyst를 위해 구축된 통합입니다. 타일에서 **Connect**를 클릭하여 설정합니다.
- **Integration Connections**: Actions Catalog에 저장된 자격 증명을 사용하는 소스입니다. 각 소스에는 자격 증명의 용도를 나타내는 레이블이 있습니다.
  - **Required for Investigations**: Bits가 이 소스의 신호를 조사하려면 이 자격 증명이 필요합니다.
  - **Optional for Investigations**: Bits는 이 자격 증명 없이도 조사할 수 있지만, 조사를 보강하기 위해 사용합니다.
  - **Mitigation Actions**: Bits는 이 자격 증명을 사용하여 [완화 조치를 실행](#connect-services-for-mitigation-actions)합니다.

  목록 상단의 레이블을 클릭하여 필터링합니다.

### 소스에 대한 자격 증명 추가 {#add-credentials-for-a-source}

1. **Integrations** 페이지의 **Integration Connections**에서 소스를 찾습니다.
1. **Add credentials**를 클릭하거나, 소스에 이미 연결이 있으면 **Edit credentials**를 클릭합니다.
1. **Select or Add Connection** 창에서 Actions Catalog의 [기존 연결][4]을 선택하거나 새 연결을 추가합니다. Datadog은 Actions Catalog로 모든 자격 증명을 안전하게 저장하고 제한합니다.

일부 소스는 연결을 생성하기 위해 추가 설정이 필요합니다. 소스에 대한 지침을 따릅니다.

{{% collapse-content title="CrowdStrike" level="h4" expanded=false id="crowdstrike" %}}

1. CrowdStrike에서 **Support and resources**로 이동한 다음 **API clients and keys**를 클릭합니다.
1. **Create API client**를 클릭합니다.
1. API 클라이언트에 대한 범위 선택:
   - **NGSIEM**을 제외하고 모든 범위를 **Read Only**로 설정합니다.
   - **NGSIEM** 범위를 **Read and Write**로 설정합니다. NGSIEM을 쿼리하려면 POST 요청이 필요하며, CrowdStrike에서는 이를 쓰기 작업으로 분류합니다.
1. API 클라이언트를 생성한 후 **Client ID**, **Secret** 및 **Base URL**을 안전하게 저장합니다. 시크릿은 한 번만 표시되며, 기본 URL은 CrowdStrike 리전에 맞는 URL이어야 합니다.
1. Datadog의 **Select or Add Connection** 창에 있는 드롭다운에서 **New Connection**을 선택한 다음 **HTTP** 타일을 클릭합니다.
1. 다음 정보를 추가합니다.
   - **Base URL** 필드에 CrowdStrike 관리 URL을 입력합니다.
   - **Authentication Type**에서 **2 Step Auth**를 선택합니다.
1. **Query your access token**:
   - **Secret Type**에서 **Token Auth**를 선택한 다음 두 개의 토큰을 추가합니다.

     | 토큰 이름 | 토큰 값                |
     | ---------- | -------------------------- |
     | `secret`   | CrowdStrike 시크릿    |
     | `clientid` | 사용자의 CrowdStrike 클라이언트 ID |

   - **Request URL** 필드에 `{your_base_url}/oauth2/token`를 입력합니다(예: `https://api.crowdstrike.com/oauth2/token`).
   - **Body** 필드에 `client_id` 및 `client_secret`을 추가합니다. 콘텐츠 유형은 `application/x-www-form-urlencoded`이어야 합니다.
1. **Get Access Token from Response** 아래:
   - **Variable Path to Access Token**를 `body.access_token`로 설정합니다.
   - **Refresh Interval**을 `1700`로 설정합니다.
   - **Request Headers** 아래에 다음 두 헤더를 추가합니다.

     | 이름            | 값                    |
     | --------------- | ------------------------ |
     | `Authorization` | `Bearer {{accessToken}}` |
     | `Accept`        | `application/json`       |

1. 연결을 확인하려면 **Next, Confirm Access**를 클릭합니다.

{{% /collapse-content %}}

{{% collapse-content title="SentinelOne" level="h4" expanded=false id="sentinelone" %}}

1. SentinelOne에서 API 토큰을 만들 권한이 있는지 확인합니다. SentinelOne API 서비스 사용자를 만든 다음 해당 사용자에게 **Viewer** 역할을 할당합니다.
1. Datadog의 **Select or Add Connection** 창에 있는 드롭다운에서 **New Connection**을 선택한 다음 **HTTP** 타일을 클릭합니다.
1. 다음 정보를 추가합니다.
   - Datadog은 나중에 토큰 만료일을 확인할 수 있도록 **Description** 필드에 토큰 만료일을 추가할 것을 권장합니다.
   - **Base URL** 필드에 SentinelOne 관리 콘솔 URL을 입력합니다.
   - **Token Auth** 아래의 **Token Name** 필드에 토큰 이름을 입력하고, **Token Value** 필드에 API 토큰을 입력합니다.
1. **Headers** 탭의 **Request Headers** 아래에서 **Add a Header**를 클릭합니다. 다음 2개의 헤더를 추가하세요.

   | 이름            | 값                     |
   | --------------- | ------------------------- |
   | `Authorization` | `Bearer {{ <TOKEN_NAME> }}` |
   | `Content-Type`  | `application/json`        |

   `<TOKEN_NAME>`를 **Token Name** 필드에 입력한 토큰 이름으로 바꾸고 `Bearer` 뒤의 공백을 유지합니다. 예를 들어, 토큰 이름이 `s1_token`인 경우 값은 `Bearer {{ s1_token }}`.
1. **Next, Confirm Access**를 클릭하여 연결을 확인합니다.

{{% /collapse-content %}}

{{% collapse-content title="Microsoft Defender for Endpoint" level="h4" expanded=false id="microsoft-defender-for-endpoint" %}}

1. [Microsoft Entra admin center][12]에서 **Entra ID** > **App registrations**로 이동한 다음 **New registration**을 선택합니다.
1. **API permissions**에서 **Microsoft Graph** API를 추가하고 다음 _application_ 권한을 부여합니다.
   - `ThreatHunting.Read.All`
   - `SecurityAlert.Read.All`
   - `SecurityIncident.Read.All`
   - `DeviceManagementManagedDevices.Read.All`
   - `Device.Read.All`
   - `User.Read.All`
1. 권한에 대한 관리자 동의를 부여합니다.
1. **Certificates & secrets**에서 클라이언트 암호를 만들고 해당 값을 안전하게 저장합니다. 값은 한 번만 표시됩니다.
1. 앱 등록의 **Overview** 페이지에서 **Directory (tenant) ID** 및 **Application (client) ID**를 복사합니다.
1. Datadog의 Bits Security Analyst **Integrations** 페이지에서 **Microsoft Defender for Endpoint** 타일의 **Connect**를 클릭한 다음 **Configure** 탭으로 이동합니다.
1. 다음 정보를 추가합니다.
   - **Account name** 필드에 Datadog에서 이 계정을 식별할 이름을 입력합니다.
   - **Microsoft Entra tenant ID** 필드에 Directory(테넌트) ID를 입력합니다.
   - **Application (client) ID** 필드에 Application(클라이언트) ID를 입력합니다.
   - **Client secret** 필드에 클라이언트 암호를 입력합니다.
   - (선택 사항) **Description of the account scope** 필드에 테넌트나 사업부 등 계정이 포함하는 범위를 설명합니다.
1. **Create Account**를 클릭합니다.

{{% /collapse-content %}}

## 완화 작업을 위한 서비스 연결 {#connect-services-for-mitigation-actions}

조사에서 [완화 작업을 실행][6]하려면 Bits가 작업이 실행되는 서비스에 연결되어야 합니다. Bits는 Actions Catalog의 [Action Connections][4]를 사용하므로 동일한 연결을 Workflow Automation에서 재사용할 수 있습니다.

1. **Integrations** 페이지의 **Integration Connections**에서 **Mitigation Actions** 레이블을 클릭하여 AWS, Azure, Cloudflare, CrowdStrike와 같이 완화 작업을 지원하는 소스를 표시합니다.
1. **Add credentials**를 클릭하거나, 소스에 이미 연결이 있는 경우 **Edit credentials**를 클릭합니다.
1. **Select or Add Connection** 창에서 기존 연결을 선택하거나 새로 만듭니다. 연결 자격 증명에는 Bits가 실행하려는 작업을 수행할 수 있는 권한이 있어야 합니다. 예를 들어, Bits가 사용자를 일시 중단하게 하려면 연결에 사용자 상태를 변경할 수 있는 권한이 필요합니다.

## 사용자 아웃리치 구성 {#configure-user-outreach}

[사용자 아웃리치][7]를 사용하면 Bits가 의심스러운 조사의 대상자에게 Slack을 통해 해당 활동이 본인의 것인지 물어볼 수 있습니다. 모든 아웃리치에 분석가의 승인이 필요한지, 아니면 신뢰하는 탐지에 대해 Bits가 단독으로 보낼 수 있는지 선택할 수 있습니다.

### 사전 요구 사항 {#user-outreach-prerequisites}

사용자 아웃리치는 Slack만 지원합니다. 설정하기 전에 Slack 워크스페이스에 [Datadog Slack app][8]을 설치합니다.

### 사용자 아웃리치 설정 {#set-up-user-outreach}

1. Datadog에서 **Security** > **Settings** > **Bits Security Analyst** > **User Outreach**로 이동합니다.
1. **Outreach Mode**에서 모드를 선택합니다.
   - **Off**: 분석가가 시작한 아웃리치를 포함하여 Bits가 어떠한 아웃리치도 보내지 않습니다.
   - **Manual**: 분석가가 모든 아웃리치를 검토하고 승인한 후에 전송됩니다. 클릭 없이는 아무것도 전송되지 않습니다.
   - **Automated**: Bits가 조사하는 모든 규칙에 대해 자동으로 아웃리치를 보내지만, 사용자가 끈 규칙은 제외합니다.
1. **Allowed Email Domains** 아래에 `example.com`와 같은 도메인을 입력하고 **Add Domain**을 클릭합니다. 각 도메인에 대해 반복합니다. Bits는 이메일 주소가 이러한 도메인 중 하나에 속하는 사람들에게만 아웃리치를 보냅니다. **Automated** 모드에는 최소 하나의 도메인이 필요합니다.
1. (자동 모드 전용) **Automated Rules**에서 Bits가 자동으로 아웃리치를 보낼 규칙을 선택합니다. 기본적으로 Bits가 조사하는 모든 Cloud SIEM 및 Workload Protection 규칙은 켜져 있습니다. 변경 방법:
   - 소스를 확장하여 개별 규칙을 켜거나 끕니다. **Rule Severity** 필터나 검색 필드를 사용하여 규칙 또는 소스를 찾습니다.
   - **Bulk Toggle Rules**를 클릭하여 여러 규칙을 한 번에 켜거나 끕니다.

   분석가는 여기서 끄는 규칙을 포함하여 모든 규칙에 대해 수동으로 아웃리치를 시작할 수 있습니다.

## Bits Security Analyst 비활성화 {#disable-bits-security-analyst}

<div class="alert alert-warning">Bits Security Analyst를 비활성화하면 모든 구성 설정이 영구적으로 재설정됩니다.</div>

1. Datadog에서 **Security** > **Settings** > **Bits Security Analyst** > [**Analyst Configuration**][1]로 이동합니다.
1. 페이지 하단으로 스크롤합니다. **Disable Bits Security Analyst**에서 **Enabled** 토글을 끕니다.

[1]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/analyst-configuration
[2]: /ko/help
[3]: https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_finding-types-active.html
[4]: /ko/actions/connections
[5]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/integrations
[6]: /ko/bits_ai/bits_security_analyst/respond#run-mitigation-actions
[7]: /ko/bits_ai/bits_security_analyst/investigate_signals#user-outreach
[8]: /ko/integrations/slack/?tab=datadogforslack
[10]: /ko/account_management/rbac/permissions#cloud-security-platform
[12]: https://entra.microsoft.com
---
aliases:
- /ko/data_streams/kafka/data_collection
description: Kafka Console을 설정합니다(필수 구성 요소, Agent 구성, 메시지 읽기, 토픽 생성 및 토픽 삭제에 필요한 추가
  단계 포함).
further_reading:
- link: https://www.datadoghq.com/blog/kafka-console/
  tag: 블로그
  text: Kafka 콘솔을 사용하여 스택의 모든 계층에서 발생하는 Kafka 문제 해결하기
title: Kafka 콘솔 설정
---
이 페이지에서는 Kafka 콘솔에 대한 필수 구성 요소와 설정 단계를 다룹니다.

## 전제 조건 {#prerequisites}

### Datadog Agent 버전 {#datadog-agent-version}

Datadog Agent 버전 7.78 이상이 필요합니다.

### ACL 권한 {#acl-permissions}

Kafka 클러스터에서 ACL을 사용하는 경우 Datadog Agent 사용자에게는 다음과 같은 최소 권한이 필요합니다.

| 리소스 이름 | 리소스 유형 | 작업        |
|---------------|---------------|------------------|
| `kafka-cluster` | `CLUSTER`   | `Describe`       |
| `kafka-cluster` | `CLUSTER`   | `DescribeConfigs` |
| `*`           | `TOPIC`       | `Describe`       |
| `*`           | `TOPIC`       | `DescribeConfigs` |
| `*`           | `GROUP`       | `Describe`       |

## 설정 {#setup}

[Kafka Consumer][12] 통합에서 `enable_cluster_monitoring: true` 값을 설정하여 Kafka Console을 활성화하세요.

통합 구성에 대한 환경별 추가 지침은 [Kafka Console 설정 페이지][1]로 이동하여 {{< ui >}}Get Started{{< / ui >}}를 클릭하세요. 그런 다음 환경을 선택하고 지침을 따르세요.

{{< img src="data_streams/kafka_setup-2.png" alt="환경 선택, 보안 프로토콜, 스키마 레지스트리 옵션 및 Kubernetes 구성 지침을 보여주는 Kafka 콘솔 설정 대화 상자" >}}

{{< ui >}}Copy for AI{{< /ui >}}를 사용하여 설정 지침을 AI 에이전트에 직접 복사할 수 있습니다.

## Kafka 작업 활성화 {#enable-kafka-actions}

Kafka 작업을 사용하면 Kafka Console에서 메시지를 읽고, 토픽을 생성하고, 토픽을 삭제할 수 있습니다. 이 섹션은 이러한 작업을 사용하려는 경우에만 적용됩니다. 모니터링만 필요한 경우 이 섹션을 건너뛰세요.

### Remote Configuration {#remote-configuration}

[Remote Configuration][3]은 다음 세 가지 수준에서 활성화되어야 합니다.

1. [조직 수준][5]
2. [Agent 수준][10]
3. [API 키 수준][11]

### 추가 ACL 권한 {#additional-acl-permissions}

Datadog Agent는 Kafka 클러스터에서 각 작업을 실행합니다. [필수 구성 요소](#acl-permissions)에 나열된 ACL 권한 외에도, 사용하려는 각 작업에 대해 Agent 사용자에게 다음 ACL을 부여하세요.

| 작업         | 리소스 이름 | 리소스 유형 | 작업 |
|----------------|---------------|---------------|-----------|
| 메시지 읽기  | `*`           | `TOPIC`       | `Read`    |
| 토픽 생성 | `*`           | `TOPIC`       | `Create`  |
| 토픽 삭제 | `*`           | `TOPIC`       | `Delete`  |

`*` 리소스 이름은 모든 토픽에 작업을 적용합니다. 작업을 특정 토픽으로 제한하려면 `*`을 해당 토픽 이름으로 바꾸세요.

### 사용자 권한 {#user-permissions}

각 작업에는 사용자 권한이 필요합니다.

| 작업         | 권한                                   |
|----------------|----------------------------------------------|
| 메시지 읽기 | `Data Streams Monitoring Capture Messages`   |
| 토픽 생성 | `Data Streams Monitoring Kafka Create Topic` |
| 토픽 삭제 | `Data Streams Monitoring Kafka Delete Topic` |

Datadog은 Data Streams Monitoring 범주 아래의 [Audit Trail][13]에 각 Kafka 작업을 기록합니다. 각 항목에는 사용자, 토픽 및 클러스터가 포함됩니다.

<div class="alert alert-warning">토픽을 삭제하면 토픽과 해당 토픽의 모든 메시지가 영구적으로 제거됩니다. 해당 <code>Data Streams Monitoring Kafka Delete Topic</code> 권한은 Kafka 토픽을 관리하는 사용자에게만 부여하세요.</div>

[{{< ui >}}Profile{{< /ui >}} 페이지][7]에서 현재 권한을 확인할 수 있습니다. 권한을 활성화하려면 [{{< ui >}}Roles{{< /ui >}} 페이지][8]에서 기존 역할을 편집하거나 역할을 생성하세요. 역할을 수정할 권한이 없는 경우 조직 관리자에게 문의하세요.

{{% collapse-content title="역할 생성 및 사용자 할당" level="h4" expanded=false %}}

#### 1. 역할 생성 {#1-create-a-role}

1. Datadog의 [{{< ui >}}Roles{{< /ui >}} 페이지][8]로 이동합니다.
2. 오른쪽 상단 모서리에 있는 {{< ui >}}\+ New Role{{< /ui >}}을 클릭합니다.
   <div class="alert alert-info">
   '+ New Role' 버튼 대신 'Read Only'가 표시되면 역할을 생성할 권한이 없습니다. 도움이 필요하면 Datadog 관리자에게 문의하세요.
   </div>
3. 역할에 대한 설명이 포함된 이름을 입력합니다(예: 'Kafka Actions Access').
4. {{< ui >}}Search Permissions{{< /ui >}} 필드에 [사용자 권한](#user-permissions) 표에 있는 권한 이름을 입력합니다(예: `Data Streams Monitoring Capture Messages`).
5. 검색 결과에서 권한을 선택하여 이 역할에 대해 활성화합니다. 역할에 부여하려는 각 권한에 대해 반복합니다.
6. {{< ui >}}Save{{< /ui >}}를 클릭합니다.
7. 역할 목록에서 역할을 검색하여 성공적으로 생성되었는지 확인합니다.

#### 2. 사용자에게 역할 할당 {#2-assign-the-role-to-users}

1. Datadog의 [{{< ui >}}Users{{< /ui >}} 페이지][9]로 이동합니다.
2. 역할을 할당할 사용자를 찾아 클릭합니다.
3. 사용자 세부 정보 패널에서 이름 옆의 {{< ui >}}Edit{{< /ui >}}를 클릭합니다.
   <div class="alert alert-info">
   {{< ui >}}Edit{{< /ui >}} 버튼이 보이지 않으면 사용자 역할을 수정할 수 있는 관리자 권한이 필요합니다. Datadog 관리자에게 문의하세요.
   </div>
4. 열리는 모달에서 {{< ui >}}Roles{{< /ui >}} 섹션을 찾습니다.
5. 새로 생성한 역할을 사용자에게 추가합니다.
6. {{< ui >}}Save{{< /ui >}}를 클릭합니다.
7. {{< ui >}}User updated{{< /ui >}} 확인 메시지가 나타나는지 확인하여 변경 사항이 성공적으로 적용되었는지 확인합니다.

{{% /collapse-content %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/data-streams/kafka/setup
[3]: /ko/remote_configuration/
[5]: https://app.datadoghq.com/organization-settings/remote-config
[7]: https://app.datadoghq.com/personal-settings/profile
[8]: https://app.datadoghq.com/organization-settings/roles
[9]: https://app.datadoghq.com/organization-settings/users
[10]: /ko/remote_configuration/#enable-remote-configuration
[11]: /ko/account_management/api-app-keys/
[12]: /ko/integrations/kafka-consumer/?tab=containerized
[13]: /ko/account_management/audit_trail/
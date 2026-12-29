---
title: Amazon DocumentDB용 Database Monitoring 설정
---
Database Monitoring은 중요한 메트릭, 작업 샘플, 실행 계획 및 복제 상태 변경에 대한 액세스를 제공하여 Amazon DocumentDB(MongoDB 호환) 데이터베이스에 대한 포괄적인 인사이트를 제공합니다. Amazon DocumentDB용 Database Monitoring을 활용하려면 Datadog Agent가 설치되어 있고 Amazon DocumentDB 인스턴스에 연결하도록 구성되어 있는지 확인하세요. 이 가이드는 Amazon DocumentDB에 대한 Database Monitoring을 설정하는 단계를 설명합니다.

## 시작하기 전에 {#before-you-begin}

지원되는 Amazon DocumentDB 주요 버전
: 4.0.0(Agent 7.84.x 이하만 해당), 5.0.0<br /><br />
**참고**: Agent 7.85.0 이상은 Amazon DocumentDB 5.0.0 이상이 필요합니다. 4.0.0 클러스터를 모니터링하려면 Agent 7.84.x를 사용하세요.

지원되는 Amazon DocumentDB 클러스터 유형
: 인스턴스 기반 클러스터.<br /><br />
**참고**: Amazon DocumentDB Elastic 클러스터는 지원되지 않습니다.

{{% dbm-documentdb-before-you-begin %}}

## 설정 {#setup}

데이터베이스에서 Database Monitoring을 활성화하려면 다음 단계를 따르세요.

1. [Agent에 Amazon DocumentDB 인스턴스에 대한 액세스 권한 부여](#grant-the-agent-access-to-your-amazon-documentdb-instances)
2. [Agent를 설치 및 구성합니다.](#install-and-configure-the-agent)
3. [(선택 사항) Amazon DocumentDB 통합 설치](#install-the-amazon-documentdb-integration)

### Agent에 Amazon DocumentDB 인스턴스에 대한 액세스 권한 부여 {#grant-the-agent-access-to-your-amazon-documentdb-instances}

Datadog Agent가 통계와 쿼리를 수집하려면 Amazon DocumentDB 인스턴스에 대한 읽기 전용 액세스 권한이 필요합니다.

Mongo 셸에서 복제본 세트의 기본 노드를 인증하고, `admin` 데이터베이스에서 Datadog Agent용 읽기 전용 사용자를 생성한 다음, 필요한 권한을 부여합니다.

{{< code-block lang="shell" >}}

# Authenticate as the admin user.

use admin
db.auth("admin", "<YOUR_AMAZON_DOCUMENTDB_ADMIN_PASSWORD>")

# Create the user for the Datadog Agent.

db.createUser({
"user": "datadog",
"pwd": "<UNIQUE_PASSWORD>",
"roles": [
{ role: "read", db: "admin" },
{ role: "read", db: "local" },
{ role: "clusterMonitor", db: "admin" }
]
})
{{< /code-block >}}

모니터링하려는 데이터베이스의 `datadog` 사용자에게 추가 권한을 부여합니다.

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
{ role: "read", db: "mydatabase" },
{ role: "read", db: "myotherdatabase" }
])
{{< /code-block >}}

또는 모든 데이터베이스를 모니터링하기 위해 `admin` 데이터베이스의 `datadog` 사용자에게 `readAnyDatabase` 역할을 부여할 수 있습니다.

{{< code-block lang="shell" >}}
db.grantRolesToUser("datadog", [
{ role: "readAnyDatabase", db: "admin" }
])
{{< /code-block >}}

### 비밀번호 안전하게 저장 {#securely-store-your-password}

{{% dbm-secret %}}

### Agent 설치 및 구성 {#install-and-configure-the-agent}

Amazon DocumentDB 클러스터를 모니터링하려면 Amazon DocumentDB 클러스터에 [원격으로 액세스][1]할 수 있는 호스트에 Datadog Agent를 설치하고 구성해야 합니다. 이 호스트는 Linux 호스트, Docker 컨테이너 또는 Kubernetes 포드일 수 있습니다.

#### 구성 파일 생성 {#create-the-configuration-file}

{{% dbm-amazon-documentdb-agent-config-replica-set %}}

인스턴스를 보강하기 위해 [Amazon DocumentDB 통합][3]을 설치한 경우
Amazon DocumentDB 통합 텔레메트리를 사용하도록 구성에 이 섹션을 추가하세요.

```yaml
## @param aws - mapping - optional
## This block defines the configuration for Amazon DocumentDB instances.
## These values are only applied when `dbm: true` option is set.
#
aws:
    ## @param instance_endpoint - string - optional
    ## Equal to the Endpoint.Address of the instance the Agent is connecting to.
    ## This value is optional if the value of `host` is already configured to the instance endpoint.
    ##
    ## For more information on instance endpoints,
    ## see the AWS docs https://docs.aws.amazon.com/documentdb/latest/developerguide/API_Endpoint.html
    #
    instance_endpoint: <AMAZON_DOCUMENTDB_ENDPOINT>
    ## @param cluster_identifier - string - optional
    ## Equal to the cluster identifier of the instance the Agent is connecting to.
    ## This value is optional if the value of `cluster_name` is already configured to the cluster identifier.
    ##
    ## For more information on cluster identifiers,
    ## see the AWS docs https://docs.aws.amazon.com/documentdb/latest/developerguide/API_DBCluster.html
    #
    cluster_identifier: <AMAZON_DOCUMENTDB_CLUSTER_IDENTIFIER>
```

#### Agent 설정 {#set-up-the-agent}

{{< tabs >}}
{{% tab "Linux 호스트" %}}
{{% dbm-mongodb-agent-setup-linux %}}
{{% /tab %}}
{{% tab "Docker" %}}
{{% dbm-mongodb-agent-setup-docker %}}
{{% /tab %}}
{{% tab "Kubernetes" %}}
{{% dbm-mongodb-agent-setup-kubernetes %}}
{{% /tab %}}
{{< /tabs >}}

### Amazon DocumentDB 통합 설치 {#install-the-amazon-documentdb-integration}

Amazon DocumentDB에서 더 포괄적인 데이터베이스 메트릭을 수집하려면 [Amazon DocumentDB 통합][3]을 설치하세요(선택 사항).

## 수집되는 데이터 {#data-collected}

### Metrics {#metrics}

통합에서 수집하는 메트릭의 전체 목록은 [통합 문서][2]를 참조하세요.

{{% dbm-amazon-documentdb-agent-data-collected %}}

[1]: /ko/account_management/api-app-keys/
[2]: /ko/integrations/mongo/?tab=replicaset#metrics
[3]: /ko/integrations/amazon_documentdb/
[4]: /ko/integrations/amazon_documentdb/#metrics
---
description: 자체 호스팅 IBM Db2에 대한 Database Monitoring을 설치하고 구성하세요.
further_reading:
- link: /integrations/ibm-db2/
  tag: 설명서
  text: IBM Db2 통합
- link: /database_monitoring/
  tag: 설명서
  text: Database Monitoring
- link: /database_monitoring/guide/database_identifier/
  tag: 설명서
  text: 데이터베이스 식별자 지정
title: 자체 호스팅 IBM Db2에 대한 Database Monitoring 설정
---
<div class="alert alert-info">
이 기능은 미리 보기로 제공되고 있으며, Datadog Agent v7.86 이상이 필요합니다. Datadog Database Monitoring for IBM Db2 미리 보기에 참여하는 고객은 미리 보기 기간 동안 발생한 사용량에 대해 <strong>요금이 청구되지 않습니다</strong>. 액세스를 요청하려면 Datadog 계정 팀에 문의하세요.
</div>

Datadog Database Monitoring(DBM) for IBM Db2는 데이터베이스 인스턴스 메타데이터, 쿼리 성능 메트릭, 난독화된 SQL을 수집하여 데이터베이스 성능을 조사할 수 있도록 지원합니다.

이 가이드는 Amazon EC2와 같은 클라우드 가상 머신에서 실행되는 데이터베이스를 포함하여 자체 호스팅 Db2 데이터베이스에 사용하세요.

## 시작하기 전에 {#before-you-begin}

지원되는 IBM Db2 버전
: 11.1, 11.5 및 12.1.

지원되는 Agent 버전
: 7.86 이상이 필요합니다. Agent는 `ibm_db` Python 드라이버를 번들로 제공하지 않습니다. [3단계](#step-3-install-the-agent-and-the-ibm_db-driver)에 설명된 대로 드라이버를 설치하세요.

지원되는 플랫폼
: Linux, UNIX 및 Windows용 IBM Db2(Db2 LUW).

네트워크 액세스
: Agent가 Db2 서비스 포트(기본값 `50000`)를 통해 각 Db2 서버의 직접 주소에 연결할 수 있도록 허용하세요. [Datadog][23]에 대한 아웃바운드 HTTPS 연결을 허용하세요. Amazon EC2에서는 Agent 호스트에서 Db2 서버로 연결할 수 있도록 보안 그룹 및 VPC 라우팅을 구성하세요.

## 수집되는 데이터 {#data-collected}

Database Monitoring은 IBM Db2에서 다음 데이터를 수집합니다.

**데이터베이스 인스턴스**
: 데이터베이스 버전, 호스트 이름, 포트를 포함한 인스턴스 정보(5분마다 수집). 사용자 지정 태그는 필터링 및 그룹화를 지원합니다.

**쿼리 메트릭**
: 기본적으로 10초마다 Db2 패키지 캐시에서 수집되는 정규화된 쿼리에 대한 집계된 성능 메트릭입니다. 메트릭에는 실행 횟수, 실행 시간, CPU 시간, 읽은 행 수, 반환된 행 수, 잠금 대기 및 잠금 대기 시간이 포함됩니다.

**전체 쿼리 텍스트**
: 쿼리 서명별로 쿼리 메트릭에 연결된 난독화된 SQL 텍스트입니다.

## 설정 {#setup}

### 1단계: 모니터링 활성화 {#step-1-enable-monitoring}

Db2 인스턴스 관리자로서 IBM Db2 통합의 [모니터링 활성화 지침][1]에 설명된 모니터 스위치를 활성화합니다.

고가용성 재해 복구(HADR) 대기 서버를 포함하여 각 서버에서 모니터링하는 각 데이터베이스의 활동 및 요청 메트릭 설정을 확인합니다. `<DB_NAME>` 자리에 모니터링하려는 데이터베이스 이름을 입력합니다.

```shell
db2 get db cfg for <DB_NAME> | grep -i MON_
```

`MON_ACT_METRICS` 및 `MON_REQ_METRICS`의 값은 `BASE` 또는 `EXTENDED`이어야 합니다. Db2 기본값은 `BASE`입니다. 두 설정 중 하나라도 `NONE`인 경우 관리자 권한으로 데이터베이스에 연결하여 값을 `BASE`로 설정합니다.

```shell
db2 connect to <DB_NAME>
db2 UPDATE DB CFG FOR <DB_NAME> USING <PARAMETER> BASE
```

이 연결을 통해 구성 업데이트가 온라인 상태에서 적용될 수 있습니다. 쿼리 메트릭은 활동 메트릭을 통해 기록된 코디네이터 실행 횟수에 의존하므로 `MON_ACT_METRICS` 설정을 활성화해야 합니다.

자세한 내용은 IBM의 [UPDATE DATABASE CONFIGURATION 명령][2], [활동 메트릭 매개변수][3] 및 [요청 메트릭 매개변수][4]를 참조합니다.

### 2단계: Datadog 사용자 생성 및 액세스 권한 부여 {#step-2-create-the-datadog-user-and-grant-access}

Db2에서 사용하는 운영 체제 또는 인증 공급자에 전용 `datadog` 사용자를 생성합니다. 모니터링하려는 각 데이터베이스에 `ACCESSCTRL` 또는 `SECADM` 권한이 있는 사용자로 연결하고 모니터링 함수에 대한 액세스 권한을 부여합니다.

```sql
GRANT CONNECT ON DATABASE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_INSTANCE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_DATABASE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_BUFFERPOOL TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_TABLESPACE TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_TRANSACTION_LOG TO USER datadog;
GRANT EXECUTE ON FUNCTION SYSPROC.MON_GET_PKG_CACHE_STMT TO USER datadog;
```

이 권한 부여에는 테이블에 대한 읽기 액세스 권한이 포함되지 않습니다. 자세한 내용은 [데이터베이스 권한][5]을 참조합니다.

#### 비밀번호의 안전한 저장 {#securely-store-your-password}

{{% dbm-secret %}}

### 3단계: Agent 및 `ibm_db` 드라이버 설치 {#step-3-install-the-agent-and-the-ibm-db-driver}

Db2 서버 또는 각 데이터베이스 서버의 직접 주소에 네트워크로 액세스할 수 있는 별도의 호스트에 Agent를 설치합니다. 호스트에 설치된 Agent는 Docker 또는 Kubernetes에서 실행 중인 Db2도 모니터링할 수 있습니다.

Agent의 배포 방법을 선택합니다.

{{< tabs >}}
{{% tab "호스트" %}}

1. [Datadog Agent 설치][6] 지침에 따라 버전 7.86 이상을 설치합니다.
2. Linux에서는 Agent의 내장 Python 패키지 설치 프로그램을 사용하여 IBM 드라이버를 설치합니다.

   ```shell
   sudo -Hu dd-agent /opt/datadog-agent/embedded/bin/pip install ibm_db==3.2.6
   ```

   컴파일러 및 라이브러리 요구 사항은 [종속성][7]을 참조합니다. 제한된 네트워크의 경우 [오프라인으로 `ibm_db` 클라이언트 라이브러리 설치][8]를 참조합니다.

   Windows의 경우 IBM Db2 통합의 [Windows 드라이버 설치 지침][13]을 따릅니다.

[6]: /ko/agent/
[7]: /ko/integrations/ibm-db2/#dependencies
[8]: /ko/integrations/ibm-db2/#installing-ibm_db-client-library-offline
[13]: /ko/integrations/ibm-db2/#windows

{{% /tab %}}
{{% tab "Docker" %}}

호스트 운영 체제에 대한 지침을 사용하여 Docker를 설치합니다. Amazon Linux의 경우 [AWS Docker 설치 지침][24]을 따르고, Docker 그룹 멤버십 변경 사항을 적용하기 위해 다시 연결합니다.

Agent 컨테이너 이미지에는 `ibm_db` 드라이버가 포함되어 있지 않습니다. 드라이버가 포함된 사용자 지정 이미지를 빌드합니다.

```dockerfile
FROM registry.datadoghq.com/agent:<AGENT_VERSION>
RUN /opt/datadog-agent/embedded/bin/pip install ibm_db==3.2.6
```

`<AGENT_VERSION>`를 `7.86.0` 이상으로 바꿉니다. Dockerfile을 저장하고 동일한 디렉터리에서 이미지를 빌드합니다.

```shell
docker build -t dd-agent-db2:<AGENT_VERSION> .
```

`ibm_db`를 설치하면 IBM CLI 드라이버가 다운로드되므로 이미지 빌드 시 IBM에 대한 네트워크 액세스가 필요합니다. 네트워크 액세스가 제한된 환경의 경우 [오프라인으로 `ibm_db` 클라이언트 라이브러리 설치][8]를 참조하십시오.

[4단계](#step-4-configure-the-agent)에서 공통 체크 및 드라이버 구성을 마친 다음, [Agent 컨테이너를 실행](#run-the-agent-in-docker)합니다. 기타 Docker Agent 옵션은 [Docker Agent 설명서][21]를 참조하십시오. 마운트된 구성 파일 대신 컨테이너 레이블로 체크를 구성하려면 [Docker Autodiscovery 지침][9]을 따르고 통합 이름으로 `ibm_db2` 값을 지정합니다.

[8]: /ko/integrations/ibm-db2/#installing-ibm_db-client-library-offline
[9]: /ko/containers/docker/integrations/
[21]: /ko/containers/docker/
[24]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/create-container-image.html#create-container-image-install-docker

{{% /tab %}}
{{% tab "Kubernetes" %}}

**Docker** 탭의 Dockerfile을 사용하여 사용자 지정 Agent 이미지를 빌드하고 클러스터에서 액세스할 수 있는 레지스트리로 푸시합니다. 이 이미지를 사용하도록 [Kubernetes Agent][22]를 구성합니다.

통합 구성을 위해 [Kubernetes Autodiscovery][12] 또는 [클러스터 체크 지침][11]을 따릅니다. 통합 이름으로 `ibm_db2` 값을 지정하고 [4단계](#step-4-configure-the-agent)에 표시된 데이터베이스 연결 설정을 사용합니다.

체크를 실행하는 Agent에서 [시크릿 백엔드][10]를 설정합니다. 클러스터 체크의 경우, 이는 사용자 지정 이미지와 [자동 클라이언트 재라우팅(ACR) 구성](#disable-automatic-client-reroute)도 필요한 Cluster Checks Runner입니다.

[10]: /ko/agent/configuration/secrets-management/
[11]: /ko/containers/cluster_agent/clusterchecks/
[12]: /ko/containers/kubernetes/integrations/
[22]: /ko/containers/kubernetes/

{{% /tab %}}
{{< /tabs >}}

### 4단계: Agent 구성 {#step-4-configure-the-agent}

Linux 호스트 또는 [Docker Agent](#run-the-agent-in-docker)의 경우, Agent 호스트의 `/etc/datadog-agent/conf.d/ibm_db2.d/conf.yaml`에 이 구성을 저장합니다. 디렉터리가 존재하지 않으면 생성합니다. 다른 호스트 플랫폼의 경우 [Agent 구성 디렉터리][20]를 참조하십시오. Kubernetes의 경우, 3단계에서 선택한 구성 방법을 사용하여 인스턴스 설정을 적용합니다.

각 서버의 데이터베이스마다 체크 인스턴스를 하나씩 구성합니다. Database Monitoring을 사용하려면 `host` 및 `port` 모두 필요합니다. 이 예제는 서로 다른 고정 주소를 가진 두 서버에서 동일한 데이터베이스 이름을 모니터링합니다.

```yaml
init_config: {}
instances:
  - dbm: true
    host: db2-a.example.com
    port: 50000
    db: <DB_NAME>
    username: datadog
    password: "ENC[datadog_user_database_password]"
    service: <SERVICE>
    database_identifier:
      template: "$resolved_hostname:$port"
    tags:
      - env:<ENV>

  - dbm: true
    host: db2-b.example.com
    port: 50000
    db: <DB_NAME>
    username: datadog
    password: "ENC[datadog_user_database_password]"
    service: <SERVICE>
    database_identifier:
      template: "$resolved_hostname:$port"
    tags:
      - env:<ENV>
```

각 서버가 자체 Agent를 실행하는 경우 해당 서버의 구성에는 그 서버의 항목만 포함합니다. 추가 데이터베이스마다 항목을 추가합니다.

- 각 서버의 직접 주소를 사용합니다. 가상 IP, 로드 밸런서 또는 장애 조치 DNS 이름을 사용하지 않습니다. [고정 서버에 연결][14]을 참조합니다.
- Agent의 IBM 드라이버에 대해 ACR을 비활성화합니다. [자동 클라이언트 재라우팅 비활성화](#disable-automatic-client-reroute)를 참조합니다.
- 기본 및 대기 역할이 변경되어도 각 서버의 식별자를 안정적으로 유지하세요. 서버 간에 클러스터 식별자를 공유하지 마세요. [HADR 구성][16]을 참조하세요.
- 동일한 서버에서 동일한 데이터베이스를 수집하도록 두 개의 Agent나 중복 체크 인스턴스를 구성하지 마세요.

#### 자동 클라이언트 경로 재지정 비활성화 {#disable-automatic-client-reroute}

Agent의 IBM 드라이버에서 자동 클라이언트 경로 재지정을 비활성화하여 HADR 테이크오버 후에도 각 수집기가 구성된 서버에 연결된 상태를 유지하도록 하세요. 직접 주소만으로는 드라이버가 다른 서버로 경로를 재지정하는 것을 방지할 수 없습니다. 경로 재지정은 두 서버의 워크로드를 하나의 식별자 아래에 혼합합니다.

1. Agent 드라이버용 `db2dsdriver.cfg` 파일을 생성하세요(예: `/etc/datadog-agent/db2dsdriver.cfg`). 구성된 각 데이터베이스, 호스트 및 포트에 대해 `enableAcr`와 `enableAlternateServerListFirstConnect`을 모두 `false`로 설정하세요. 전체 예제는 [자동 클라이언트 경로 재지정 비활성화][15]를 참조하세요.
2. Agent 서비스 환경의 `DB2DSDRIVER_CFG_PATH` 환경 변수를 파일의 절대 경로로 설정하세요. 셸에서 변수를 설정해도 Agent 서비스에는 영향을 주지 않습니다.
   - **Linux (systemd)**: `sudo systemctl edit datadog-agent`을 실행하고 다음을 추가하세요.

     ```ini
     [Service]
     Environment="DB2DSDRIVER_CFG_PATH=/etc/datadog-agent/db2dsdriver.cfg"
     ```

   - **Windows**: `HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Services\datadogagent` 레지스트리 키의 `Environment` 다중 문자열 값에 `DB2DSDRIVER_CFG_PATH=<PATH>`을 추가하세요.
   - **Containers**: `db2dsdriver.cfg`을 이미지에 복사하거나 컨테이너에 마운트하세요. `DB2DSDRIVER_CFG_PATH`을 컨테이너 내부 파일의 절대 경로로 설정하세요.

이 설정을 애플리케이션의 드라이버 구성이 아닌 Agent의 드라이버 구성에 적용하세요.

호스트에 설치된 Agent의 경우, 체크, 드라이버 및 시크릿 백엔드를 구성한 후 [Agent를 다시 시작][17]하세요. Kubernetes의 경우, 업데이트된 구성을 체크를 실행하는 Agent에 적용하세요.

#### Docker에서 Agent 실행 {#run-the-agent-in-docker}

체크 구성 및 `db2dsdriver.cfg`을 준비한 후 다음 명령을 실행하세요. `<DATADOG_API_KEY>`를 Datadog API 키로, `<DATADOG_SITE>`를 사용자의 {{< region-param key=dd_site code="true" >}}, 그리고 `<AGENT_VERSION>`을 3단계에서 빌드한 태그로 바꿉니다.

```shell
docker run -d --name dd-agent \
  --restart unless-stopped \
  --cgroupns host \
  --pid host \
  -e DD_API_KEY="<DATADOG_API_KEY>" \
  -e DD_SITE="<DATADOG_SITE>" \
  -e DB2DSDRIVER_CFG_PATH=/etc/datadog-agent/db2dsdriver.cfg \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -v /proc/:/host/proc/:ro \
  -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
  -v /etc/datadog-agent/conf.d/ibm_db2.d:/etc/datadog-agent/conf.d/ibm_db2.d:ro \
  -v /etc/datadog-agent/db2dsdriver.cfg:/etc/datadog-agent/db2dsdriver.cfg:ro \
  dd-agent-db2:<AGENT_VERSION>
```

이 명령은 체크 구성과 드라이버 구성을 컨테이너에 마운트하고 Agent 프로세스에서 `DB2DSDRIVER_CFG_PATH`을 설정합니다. 호스트 셸 또는 `datadog.yaml`의 설정은 컨테이너로 자동으로 전파되지 않습니다.

`datadog` 사용자의 비밀번호가 일반 텍스트로 노출되지 않도록 하려면 Agent의 [시크릿 관리 패키지][10]를 사용하고 `ENC[]` 구문을 사용하여 비밀번호를 선언하세요. 또는 [Autodiscovery 템플릿 변수 설명서][25]를 참조하여 환경 변수로 비밀번호를 제공할 수 있습니다.

### 5단계: 유효성 검사 {#step-5-validate}

체크를 실행하는 Agent에 대해 상태 명령을 실행합니다.

{{< tabs >}}
{{% tab "호스트" %}}

```shell
datadog-agent status
```

{{% /tab %}}
{{% tab "Docker" %}}

```shell
docker exec dd-agent agent status
```

{{% /tab %}}
{{% tab "Kubernetes" %}}

[Kubernetes Agent 상태 지침][26]을 따르세요. 클러스터 체크의 경우, Db2 체크를 실행하는 Cluster Checks Runner의 상태를 확인하세요.

[26]: /ko/agent/configuration/agent-commands/#agent-information

{{% /tab %}}
{{< /tabs >}}

**Checks** 아래에서 `ibm_db2`을 찾아 체크에 오류가 없는지 확인하세요. Datadog에서 **Database Monitoring > Databases**를 열어 인스턴스를 찾으세요. **Database Monitoring > Queries**를 열고 **IBM Db2**를 선택하여 쿼리 메트릭을 확인하세요.

## 데이터베이스 식별자 사용자 지정 {#customize-the-database-identifier}

`database_identifier.template` 옵션은 인스턴스가 DBM에 표시되는 방식을 제어합니다. 서버와 한 호스트의 여러 Db2 인스턴스를 구분하려면 이를 `$resolved_hostname:$port` 값으로 명시적으로 설정하세요. 템플릿 변수에는 `$resolved_hostname`, `$host`, `$port` 및 설정된 태그 키(예: `$env`)가 포함됩니다.

`host: db2-a.example.com`, `port: 50000` 및 태그 `env:production`의 경우:

| 템플릿 | 결과 |
| -------- | ------ |
| `$resolved_hostname:$port` | `db2-a.example.com:50000` |
| `$env-$resolved_hostname:$port` | `production-db2-a.example.com:50000` |

HADR 쌍의 두 멤버를 포함하여 서로 다른 서버에는 서로 다른 식별자를 사용하세요. [데이터베이스 식별자 지정][18]을 참조하세요.

## 구성 참조 {#configuration-reference}

모든 통합 옵션은 [샘플 구성][19]을 참조하세요.

### Database Monitoring 설정 {#database-monitoring-settings}

| 필드 | 유형 | 기본값 | 설명 |
| ----- | ---- | ------- | ----------- |
| `dbm` | 불리언 | `false` | Database Monitoring을 활성화합니다. 쿼리 메트릭 및 전체 쿼리 텍스트 수집에 필요합니다. |

### 데이터베이스 식별자 {#database-identifier}

| 필드 | 유형 | 기본값 | 설명 |
| ----- | ---- | ------- | ----------- |
| `database_identifier.template` | 문자열 | `$resolved_hostname` | 데이터베이스 식별자 템플릿 `$resolved_hostname`, `$host`, `$port` 및 구성된 태그 키를 지원합니다. 직접 연결의 경우 `$resolved_hostname:$port`으로 명시적으로 설정하세요. |

### 쿼리 메트릭 {#query-metrics}

| 필드 | 유형 | 기본값 | 설명 |
| ----- | ---- | ------- | ----------- |
| `query_metrics.enabled` | 불리언 | `true` | 쿼리 메트릭 및 전체 쿼리 텍스트 수집을 활성화합니다. `dbm: true`가 필요합니다. |
| `query_metrics.collection_interval` | 숫자 | `10` | 쿼리 메트릭 수집 간격(초) 0보다 커야 합니다. |
| `query_metrics.query_timeout` | 정수 | `10` | 각 카운터 스캔 또는 문장 텍스트 조회의 제한 시간(초) 전체 수집 기간을 제한하거나 다른 수집기에 영향을 주지 않습니다. 0보다 커야 합니다. |

## 제한 사항 {#limitations}

- 쿼리 메트릭은 누적 패키지 캐시 카운터 간의 차이입니다. 새 캐시 항목은 후속 실행이 메트릭에 나타나기 전에 기준선을 설정합니다. 수집 사이에 패키지 캐시에서 제거된 문장의 실행은 누락될 수 있습니다.
- HADR 대기 서버에서 쿼리 메트릭을 수집하려면 대기 서버에서 읽기를 활성화하세요. 각 서버는 자체 쿼리 워크로드를 보고합니다. [고가용성 재해 복구(HADR)][16]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/ibm-db2/#enable-monitoring
[2]: https://www.ibm.com/docs/en/db2/12.1.x?topic=commands-update-database-configuration
[3]: https://www.ibm.com/docs/en/db2/12.1.x?topic=parameters-mon-act-metrics-monitoring-activity-metrics
[4]: https://www.ibm.com/docs/en/db2/12.1.x?topic=parameters-mon-req-metrics-monitoring-request-metrics
[5]: /ko/integrations/ibm-db2/#database-permissions
[10]: /ko/agent/configuration/secrets-management/
[14]: /ko/integrations/ibm-db2/#connect-to-a-fixed-server
[15]: /ko/integrations/ibm-db2/#disable-automatic-client-reroute
[16]: /ko/integrations/ibm-db2/#high-availability-disaster-recovery-hadr
[17]: /ko/agent/configuration/agent-commands/#restart-the-agent
[18]: /ko/database_monitoring/guide/database_identifier/
[19]: https://github.com/DataDog/integrations-core/blob/master/ibm_db2/datadog_checks/ibm_db2/data/conf.yaml.example
[20]: /ko/agent/configuration/agent-configuration-files/#agent-configuration-directory
[23]: /ko/agent/configuration/network/#destinations
[25]: /ko/containers/guide/template_variables/
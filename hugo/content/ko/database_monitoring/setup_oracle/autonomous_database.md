---
description: Oracle Autonomous Database용 Database Monitoring 설치 및 구성
further_reading:
- link: /integrations/oracle/
  tag: 설명서
  text: 기본 Oracle 통합
title: Oracle Autonomous Database용 Database Monitoring 설정
---
{{% dbm-oracle-definition %}}

Agent는 읽기 전용 사용자로 로그인하여 데이터베이스에서 직접 텔레메트리를 수집합니다.

## 시작하기 전에 {#before-you-begin}

{{% dbm-supported-oracle-versions-adb %}}

{{% dbm-supported-oracle-agent-version %}}

성능 영향
: Database Monitoring을 위한 기본 Agent 구성은 보수적이지만, 수집 간격 및 쿼리 샘플링 비율과 같은 구성을 조정하여 환경에 맞게 최적화할 수 있습니다. 대부분의 워크로드에서 Agent는 데이터베이스 쿼리 실행 시간의 1% 미만, CPU 사용량의 1% 미만을 차지합니다. <br/><br/>
Database Monitoring은 기본 Agent 위에서 실행되는 통합 기능입니다([벤치마크 참조][1]).

프록시, 로드 밸런서 및 연결 풀러
: Agent는 모니터링 대상 호스트에 직접 연결되어야 합니다. Agent는 프록시, 로드 밸런서, 연결 풀러를 통해 데이터베이스에 연결해서는 안 됩니다. 각 Agent는 기본 호스트 이름을 알고 있어야 하며, 장애 조치(failover) 시에도 실행되는 동안 동일한 호스트에만 연결되어야 합니다. Datadog Agent가 실행 중에 다른 호스트에 연결되면 메트릭 값이 올바르지 않게 됩니다.

데이터 보안 고려사항
: Agent가 데이터베이스에서 수집하는 데이터와 이를 안전하게 보호하는 방법에 대해서는 [민감한 정보][2]를 참조하세요.

## 설정 {#setup}

Oracle 데이터베이스에서 Database Monitoring을 활성화하려면 다음을 완료합니다.

1. [Datadog 사용자 생성](#create-the-datadog-user)
1. [사용자에게 데이터베이스 액세스 권한 부여](#grant-the-user-access-to-the-database)
1. [Agent 설치](#install-the-agent)
1. [Agent 구성](#configure-the-agent)
1. [Oracle 통합 설치 또는 확인](#install-or-verify-the-oracle-integration)
1. [설정 확인](#validate-the-setup)

### Datadog 사용자 생성 {#create-the-datadog-user}

{{% dbm-create-oracle-user %}}

### 사용자에게 데이터베이스 액세스 권한 부여 {#grant-the-user-access-to-the-database}

```SQL
grant create session to datadog ;
grant select on v$session to datadog ;
grant select on v$database to datadog ;
grant select on v$containers to datadog;
grant select on v$sqlstats to datadog ;
grant select on v$instance to datadog ;
grant select on dba_feature_usage_statistics to datadog ;
grant select on V$SQL_PLAN_STATISTICS_ALL to datadog ;
grant select on V$PROCESS to datadog ;
grant select on V$SESSION to datadog ;
grant select on V$CON_SYSMETRIC to datadog ;
grant select on CDB_TABLESPACE_USAGE_METRICS to datadog ;
grant select on CDB_TABLESPACES to datadog ;
grant select on V$SQLCOMMAND to datadog ;
grant select on V$DATAFILE to datadog ;
grant select on V$SYSMETRIC to datadog ;
grant select on V$SGAINFO to datadog ;
grant select on V$PDBS to datadog ;
grant select on CDB_SERVICES to datadog ;
grant select on V$OSSTAT to datadog ;
grant select on V$PARAMETER to datadog ;
grant select on V$SQLSTATS to datadog ;
grant select on V$CONTAINERS to datadog ;
grant select on V$SQL_PLAN_STATISTICS_ALL to datadog ;
grant select on V$SQL to datadog ;
grant select on V$PGASTAT to datadog ;
grant select on v$asm_diskgroup to datadog ;
grant select on v$rsrcmgrmetric to datadog ;
grant select on v$dataguard_config to datadog ;
grant select on v$dataguard_stats to datadog ;
grant select on v$transaction to datadog;
grant select on v$locked_object to datadog;
grant select on v$lock to datadog ;
grant select on gv$lock to datadog ;
grant select on dba_objects to datadog;
grant select on cdb_data_files to datadog;
grant select on dba_data_files to datadog;
```

### 비밀번호 안전하게 저장 {#securely-store-your-password}
{{% dbm-secret %}}

### Agent 설치 {#install-the-agent}

Agent 설치 위치를 확인하려면 [DBM 설정 아키텍처][12] 문서를 참조하세요. Agent는 외부 Oracle 클라이언트를 필요로 하지 않습니다.

설치 단계는 [Agent 설치 지침][8]을 참조하세요.

### Agent 구성 {#configure-the-agent}

Oracle Cloud에서 월렛 zip 파일을 다운로드하고 압축을 풉니다.

Oracle Agent conf 파일 `/etc/datadog-agent/conf.d/oracle.d/conf.yaml`을 생성합니다. 사용 가능한 모든 구성 옵션은 [샘플 conf 파일][11]을 참조하세요.

**참고:** `7.50.1`부터 `7.53.0`까지의 Agent 릴리스에서 구성 하위 디렉터리는 `oracle-dbm.d`입니다. 자세한 내용은 [Agent 7.50.1+에서 Oracle 통합 구성][13]을 참조하세요.

`protocol` 및 `wallet` 구성 매개변수를 설정합니다.

```yaml
init_config:
instances:
  - server: '<HOST_1>:<PORT>'
    service_name: "<SERVICE_NAME>" # The Oracle CDB service name
    username: 'datadog'
    password: 'ENC[datadog_user_database_password]'
    protocol: TCPS
    wallet: <YOUR_WALLET_DIRECTORY>
    dbm: true
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
  - server: '<HOST_2>:<PORT>'
    service_name: "<SERVICE_NAME>" # The Oracle CDB service name
    username: 'datadog'
    password: 'ENC[datadog_user_database_password]'
    protocol: TCPS
    wallet: <YOUR_WALLET_DIRECTORY>
    dbm: true
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
```

모든 Agent 구성이 완료되었으면 [Datadog Agent를 재시작][4]합니다.

### 설정 확인 {#validate-the-setup}

[Agent의 상태 하위 명령을 실행][5]하고 **Checks** 섹션에서 `oracle`를 찾습니다. 시작하려면 Datadog의 [DBM Oracle Database Overview][7] 대시보드와 [Databases][6] 페이지로 이동하세요.

## 사용자 지정 쿼리 {#custom-queries}

Database Monitoring은 Oracle 데이터베이스에 대한 사용자 지정 쿼리를 지원합니다. 사용 가능한 구성 옵션에 대해 자세히 알아보려면 [conf.yaml.example][12]을 참조하세요.

<div class="alert alert-danger">사용자 지정 쿼리를 실행하면 Oracle에서 부과하는 추가 비용이나 수수료가 발생할 수 있습니다.</div>

[1]: /ko/database_monitoring/agent_integration_overhead/?tab=oracle
[2]: /ko/database_monitoring/data_collected/#sensitive-information
[3]: /ko/getting_started/tagging/unified_service_tagging
[4]: /ko/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[5]: /ko/agent/configuration/agent-commands/#agent-status-and-information
[6]: https://app.datadoghq.com/databases
[7]: https://app.datadoghq.com/dash/integration/30990/dbm-oracle-database-overview
[8]: https://app.datadoghq.com/account/settings/agent/latest
[9]: https://app.datadoghq.com/integrations/oracle
[11]: https://github.com/DataDog/datadog-agent/blob/main/cmd/agent/dist/conf.d/oracle.d/conf.yaml.example
[12]: /ko/database_monitoring/architecture/
[13]: /ko/integrations/guide/oracle-check-upgrade-7.50.1/

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
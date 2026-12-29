---
description: RDS Oracle용 Database Monitoring 설치 및 구성
further_reading:
- link: /integrations/oracle/
  tag: 설명서
  text: 기본 Oracle 통합
title: RDS Oracle용 Database Monitoring 설정
---
{{% dbm-oracle-definition %}}

Agent는 읽기 전용 사용자로 로그인하여 데이터베이스에서 직접 텔레메트리를 수집합니다.

## 시작하기 전에 {#before-you-begin}

{{% dbm-supported-oracle-versions-rds %}}

{{% dbm-supported-oracle-agent-version %}}

성능 영향
: Database Monitoring을 위한 기본 Agent 구성은 보수적이지만, 수집 간격 및 쿼리 샘플링 비율과 같은 구성을 조정하여 환경에 맞게 최적화할 수 있습니다. 대부분의 워크로드에서 Agent는 데이터베이스 쿼리 실행 시간의 1% 미만, CPU 사용량의 1% 미만을 차지합니다. <br/><br/>
Database Monitoring은 기본 Agent 위에서 실행되는 통합 기능입니다([벤치마크 참조][1]).

프록시, 로드 밸런서 및 연결 풀러
: Agent는 모니터링 대상 호스트에 직접 연결되어야 합니다. Agent는 프록시, 로드 밸런서, 연결 풀러를 통해 데이터베이스에 연결해서는 안 됩니다. 각 Agent는 실제 호스트 이름을 알고 있어야 하며, 장애 조치 시에도 실행되는 동안 동일한 호스트에만 연결되어야 합니다. Datadog Agent가 실행 중에 다른 호스트에 연결되면 메트릭 값이 부정확해집니다.

데이터 보안 고려사항
: Agent가 데이터베이스에서 수집하는 데이터와 이를 안전하게 보호하는 방법에 대해서는 [민감한 정보][6]를 참조하세요.

## 설정 {#setup}

Oracle 데이터베이스에서 Database Monitoring을 활성화하려면 다음 단계를 완료하세요.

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
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SESSION','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$DATABASE','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$CONTAINERS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQLSTATS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQL','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$INSTANCE','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQL_PLAN_STATISTICS_ALL','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('DBA_FEATURE_USAGE_STATISTICS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$PROCESS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$CON_SYSMETRIC','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('CDB_TABLESPACE_USAGE_METRICS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('CDB_TABLESPACES','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQLCOMMAND','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$DATAFILE','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SGAINFO','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SYSMETRIC','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$PDBS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('CDB_SERVICES','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$OSSTAT','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$PARAMETER','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$SQL','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$PGASTAT','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$ASM_DISKGROUP','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$RSRCMGRMETRIC','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$DATAGUARD_CONFIG','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$DATAGUARD_STATS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$TRANSACTION','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$LOCKED_OBJECT','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('V_$LOCK','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('GV_$LOCK','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('DBA_OBJECTS','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('CDB_DATA_FILES','DATADOG','SELECT',p_grant_option => false);
exec rdsadmin.rdsadmin_util.grant_sys_object('DBA_DATA_FILES','DATADOG','SELECT',p_grant_option => false);
```
### 비밀번호 안전하게 저장 {#securely-store-your-password}
{{% dbm-secret %}}

### Agent 설치 {#install-the-agent}

Agent를 설치할 위치를 결정하려면 [DBM 설정 아키텍처][10] 문서를 참조하세요. Agent는 외부 Oracle 클라이언트를 필요로 하지 않습니다.

설치 단계는 [Agent 설치 지침][8]을 참조하세요.

### Agent 구성 {#configure-the-agent}

Oracle Agent conf 파일 `/etc/datadog-agent/conf.d/oracle.d/conf.yaml`을 생성하세요. 사용 가능한 모든 구성 옵션은 [샘플 conf 파일][9]을 참조하세요.

**참고:** `7.50.1`부터 `7.53.0`까지의 Agent 릴리스에서 구성 하위 디렉터리는 `oracle-dbm.d`입니다. 자세한 내용은 [Agent 7.50.1+에서 Oracle 통합 구성][11]을 참조하세요.

```yaml
init_config:
instances:
  - server: '<RDS_INSTANCE_ENDPOINT_1>:<PORT>'
    service_name: "<SERVICE_NAME>" # The Oracle CDB service name
    username: 'datadog'
    password: 'ENC[datadog_user_database_password]'
    dbm: true
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
  - server: '<RDS_INSTANCE_ENDPOINT_2>:<PORT>'
    service_name: "<SERVICE_NAME>" # The Oracle CDB service name
    username: 'datadog'
    password: 'ENC[datadog_user_database_password]'
    dbm: true
    tags:  # Optional
      - 'service:<CUSTOM_SERVICE>'
      - 'env:<CUSTOM_ENV>'
```

모든 Agent 구성이 완료되었으면 [Datadog Agent를 재시작][2]합니다.

### 설정 확인 {#validate-the-setup}

[Agent의 status 하위 명령을 실행][3]하고 **Checks** 섹션에서 `oracle`를 찾습니다. Datadog의 [Dashboard][5] 및 [Databases][4] 페이지로 이동하여 시작합니다.

## 사용자 지정 쿼리 {#custom-queries}

Database Monitoring은 Oracle 데이터베이스에 대한 사용자 지정 쿼리를 지원합니다. 사용 가능한 구성 옵션에 대해 자세히 알아보려면 [conf.yaml.example][9]을 참조하세요.

<div class="alert alert-danger">사용자 지정 쿼리를 실행하면 Oracle에서 부과하는 추가 비용이나 수수료가 발생할 수 있습니다.</div>

[1]: /ko/database_monitoring/agent_integration_overhead/?tab=oracle
[2]: /ko/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[3]: /ko/agent/configuration/agent-commands/#agent-status-and-information
[4]: https://app.datadoghq.com/databases
[5]: https://app.datadoghq.com/dash/integration/30990/dbm-oracle-database-overview
[6]: /ko/database_monitoring/data_collected/#sensitive-information
[7]: https://app.datadoghq.com/integrations/oracle
[8]: https://app.datadoghq.com/account/settings/agent/latest
[9]: https://github.com/DataDog/datadog-agent/blob/main/cmd/agent/dist/conf.d/oracle.d/conf.yaml.example
[10]: /ko/database_monitoring/architecture/
[11]: /ko/integrations/guide/oracle-check-upgrade-7.50.1/

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
---
description: Database Monitoring을 위해 실행 중인 Datadog Agent를 사용하여 Data Security로 PostgreSQL
  표의 민감한 데이터를 스캔하세요.
disable_toc: false
further_reading:
- link: /database_monitoring/setup_postgres/
  tag: 설명서
  text: PostgreSQL용 Database Monitoring 설정
- link: /agent/fleet_automation/
  tag: 설명서
  text: Fleet Automation
- link: /security/data_security/findings/
  tag: 설명서
  text: Data Security 결과 조사
title: PostgreSQL용 Data Security 설정
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="미리 보기에 참여하세요!">}}
Data Security는 미리 보기 상태입니다. 액세스를 요청하려면 양식을 작성하세요.
{{< /callout >}}

## Overview {#overview}

Data Security는 Database Monitoring에 사용되는 Datadog Agent를 사용하여 PostgreSQL 표를 스캔합니다. Datadog은 [Remote Configuration][1]을 통해 스캔할 표 목록을 Agent로 보냅니다.

Agent는 환경 내 각 표에서 행 샘플을 읽으며 한 번에 몇 개의 표를 지속적으로 스캔합니다. 일치 항목의 메타데이터만 Datadog으로 전송합니다. 스캔된 데이터는 환경을 벗어나지 않습니다.

## 전제 조건 {#prerequisites}

- PostgreSQL 호스트에 [Database Monitoring][2]이 설정되어 있습니다.
- 호스트를 모니터링하는 Agent가 Datadog Agent 7.86.0 이상을 실행 중입니다.
- 호스트의 Database Monitoring 구성에서 [Schema collection][8]이 활성화되어 있습니다. Schema collection은 Agent 7.80.0 이상에서 기본적으로 활성화되어 있습니다. `collect_schemas.enabled`을 `false`로 설정하지 마세요.
- 사용자의 Datadog 역할에 스캔을 켤 수 있는 Integrations Manage 권한이 있습니다.
- 조직에서 [Remote Configuration][1]이 활성화되어 있고 Agent에 연결되어 있습니다.
- 선택 사항: Fleet Automation을 사용하여 사이드 패널에서 Agent를 업그레이드하거나 구성하려면, 사용자 역할에 [Fleet Automation permissions][7]도 필요합니다. Fleet Automation 없이도 스캔을 활성화할 수 있습니다.

## Agent 구성 {#configure-the-agent}

[Data Security 구성 페이지][3]로 이동하여 {{< ui >}}Postgres{{< /ui >}} 탭을 클릭한 다음, 호스트를 클릭하여 사이드 패널을 엽니다. 사이드 패널은 각 요구 사항을 확인하고 다음 각 단계에 대한 상태를 표시합니다.

### Agent 업그레이드 {#upgrade-the-agent}

Agent 버전이 7.86.0보다 이전 버전인 경우 업그레이드합니다.

- Agent에서 [Remote Agent Management][4]가 활성화된 경우, Fleet Automation을 사용하여 사이드 패널에서 업그레이드합니다. 지원되는 Agent 버전은 [원격 업그레이드 필수 조건][9]을 참조하세요.
- 그렇지 않은 경우, [Agent 업그레이드 지침][5]을 따릅니다.

### Agent 구성 업데이트 {#update-the-agent-configuration}

Agent에서 [Remote Agent Management][4]가 활성화된 경우, 사이드 패널에서 다음 설정을 푸시합니다. 그렇지 않은 경우, Agent의 `datadog.yaml` 파일에 추가합니다.

```yaml
data_security:
  enabled: true
shared_library_check:
  enabled: true
remote_configuration:
  enabled: true
```

선택 사항: `postgres` 통합 인스턴스에서 TLS가 필요하지 않을 때 스캔 시 TLS를 사용하도록 하려면 `enforce_ssl`을 `true`로 설정합니다.

```yaml
data_security:
  enabled: true
  enforce_ssl: true
```

`enforce_ssl: true`을 사용하면, 모드가 설정되지 않았거나 `disable`, `allow`, `prefer`인 경우 Agent가 스캔을 위해 통합 인스턴스의 `ssl` 모드를 `require`로 변경합니다. Agent는 더 엄격한 모드인 `require`, `verify-ca`, `verify-full`을 유지합니다. Agent는 UNIX 소켓을 통해 연결되는 호스트는 스캔하지 않습니다.

`datadog.yaml`을 편집한 후 [Agent를 재시작][6]하여 설정을 적용합니다.

## 표에 대한 읽기 권한 부여 {#grant-read-access-to-the-tables}

Data Security는 Database Monitoring에서 사용하는 `datadog` 데이터베이스 사용자로 연결합니다. `datadog` 사용자에게 스캔하려는 표에 대한 `SELECT` 권한을 부여합니다. 예를 들어, 스키마의 모든 표에 권한을 부여하려면 다음과 같이 합니다.

```sql
GRANT USAGE ON SCHEMA <SCHEMA_NAME> TO datadog;
GRANT SELECT ON ALL TABLES IN SCHEMA <SCHEMA_NAME> TO datadog;
ALTER DEFAULT PRIVILEGES IN SCHEMA <SCHEMA_NAME> GRANT SELECT ON TABLES TO datadog;
```

`ALTER DEFAULT PRIVILEGES`은 명령을 실행하는 사용자가 나중에 생성하는 표에만 적용됩니다. 다른 역할이 스키마에 표를 생성하는 경우, 해당 역할에 대해 명령을 실행하고 `<TABLE_OWNER>`을 표를 소유한 역할로 바꿉니다.

```sql
ALTER DEFAULT PRIVILEGES FOR ROLE <TABLE_OWNER> IN SCHEMA <SCHEMA_NAME> GRANT SELECT ON TABLES TO datadog;
```

이 명령을 실행하려면 `<TABLE_OWNER>` 역할의 구성원이거나 슈퍼유저여야 합니다.

### 모든 스키마에 대한 읽기 권한 부여 {#grant-read-access-to-all-schemas}

모든 스키마에 한 번에 읽기 권한을 부여하려면 다음 방법 중 하나를 사용합니다.

PostgreSQL 14 이상에서는 미리 정의된 `pg_read_all_data` 역할을 `datadog` 사용자에게 부여합니다. 그러면 사용자는 나중에 생성된 표를 포함하여 인스턴스의 모든 스키마와 데이터베이스에 있는 모든 표를 읽을 수 있습니다.

```sql
GRANT pg_read_all_data TO datadog;
```

모든 버전에서 스캔하려면 각 데이터베이스에서 다음 블록을 실행합니다. 시스템 스키마를 제외한 각 스키마에 대해 위의 명령을 실행합니다.

```sql
DO $$
DECLARE
  schema_name text;
BEGIN
  FOR schema_name IN
    SELECT nspname FROM pg_namespace
    WHERE nspname NOT LIKE 'pg\_%' AND nspname <> 'information_schema'
  LOOP
    EXECUTE format('GRANT USAGE ON SCHEMA %I TO datadog', schema_name);
    EXECUTE format('GRANT SELECT ON ALL TABLES IN SCHEMA %I TO datadog', schema_name);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA %I GRANT SELECT ON TABLES TO datadog', schema_name);
  END LOOP;
END $$;
```

이 블록은 실행 시점에 존재하는 스키마에 적용됩니다. 나중에 생성된 스키마의 경우 해당 스키마에 대해 명령을 실행합니다. 슈퍼유저 또는 스키마와 해당 표의 소유자로 블록을 실행합니다. 다른 역할이 나중에 생성하는 표의 경우, 해당 역할에 대해서도 `FOR ROLE` 명령을 실행합니다.

`datadog` 사용자가 데이터베이스의 표를 읽을 수 없는 경우, 해당 데이터베이스가 사이드 패널의 설정 문제 아래에 나타납니다.

## 스캔 활성화 {#enable-scanning}

1. [Data Security 구성 페이지][3]로 이동하여 {{< ui >}}Postgres{{< /ui >}} 탭을 클릭합니다.
1. 스캔할 호스트의 행에서 {{< ui >}}Scanning{{< /ui >}} 토글을 켜고 확인합니다.

스캔은 각 호스트에 개별적으로 적용됩니다.

## 설정 검증 {#verify-the-setup}

사이드 패널에는 호스트를 모니터링하는 Agent가 {{< ui >}}Agent name{{< /ui >}}, {{< ui >}}Version{{< /ui >}}, {{< ui >}}Remote Agent Management{{< /ui >}} 상태 및 {{< ui >}}Remote config status{{< /ui >}}와 함께 나열됩니다.

첫 번째 스캔 후 사이드 패널에서 {{< ui >}}Setup issues{{< /ui >}}을 확인합니다. 누락된 읽기 권한은 데이터베이스별로 그룹화됩니다. 예를 들면 `The database user lacks the privileges to read tables in 1 database. Grant it read access to scan this database.` 영향을 받는 데이터베이스를 나열하려면 {{< ui >}}See databases{{< /ui >}}을 클릭합니다. 이 문제를 해결하려면 해당 데이터베이스 각각에서 `datadog` 사용자에게 [읽기 권한을 부여](#grant-read-access-to-all-schemas)합니다.

## 스캔 비활성화 {#disable-scanning}

1. [Data Security 구성 페이지][3]로 이동하여 {{< ui >}}Postgres{{< /ui >}} 탭을 클릭합니다.
1. 호스트 행에서 {{< ui >}}Scanning{{< /ui >}} 토글을 끄고 확인합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/remote_configuration/
[2]: /ko/database_monitoring/setup_postgres/
[3]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security/postgres
[4]: /ko/agent/guide/setup_remote_config/#enable-remote-agent-management
[5]: /ko/agent/fleet_automation/upgrade_agents/
[6]: /ko/agent/configuration/agent-commands/#restart-the-agent
[7]: /ko/agent/fleet_automation/#control-access-to-fleet-automation
[8]: /ko/database_monitoring/schema_explorer/?tab=postgres#tuning-schema-collection
[9]: /ko/agent/fleet_automation/upgrade_agents/#prerequisites
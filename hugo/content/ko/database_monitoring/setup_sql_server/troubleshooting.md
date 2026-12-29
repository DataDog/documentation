---
description: SQL Server용 Database Monitoring 설정 문제 해결
title: SQL Server용 DBM 설정 문제 해결
---
이 페이지에서는 SQL Server로 Database Monitoring을 설정하고 사용하는 과정에서 발생하는 일반적인 문제와 해결 방법을 자세히 설명합니다. Datadog은 Agent 버전 릴리스에 따라 변경될 수 있으므로, 안정적인 최신 Agent 버전을 유지하고 최신 [설정 설명서][1]를 따를 것을 권장합니다.

## Agent 진단 명령으로 설정 확인 {#agent-diagnose}

Agent v7.81.0부터 SQL Server 통합은 Agent [진단 명령][15]을 통해 설정을 확인합니다. 구성된 각 인스턴스에 대해 이 명령은 다음을 확인합니다:

- Agent가 SQL Server에 연결할 수 있는지 여부
- 구성된 ODBC 드라이버가 설치되어 있는지 여부
- SQL Server 버전이 지원되는지 여부
- Agent에 Database Monitoring에 필요한 권한이 있는지 확인합니다. 여기에는 `VIEW SERVER STATE`, `CONNECT ANY DATABASE`, `VIEW ANY DEFINITION`, 각 모니터링 대상 데이터베이스에 대한 액세스 권한, `msdb`에 대한 `SELECT` 권한이 포함됩니다.

`check-datadog` 진단 모음을 실행하세요.

{{< tabs >}}
{{% tab "Windows" %}}

관리자 권한 PowerShell 프롬프트에서:

```powershell
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" diagnose --include check-datadog
```

{{% /tab %}}
{{% tab "Linux" %}}

```shell
sudo datadog-agent diagnose --include check-datadog
```

{{% /tab %}}
{{< /tabs >}}

기본적으로 이 명령은 실행 중인 Agent 서비스 내부에서 Agent의 서비스 계정으로 진단을 실행합니다. `agent.exe check sqlserver` 명령은 대신 로그인한 사용자로 연결하므로, Windows 인증을 테스트하는 데는 진단 명령을 사용하는 것이 좋습니다. Windows 인증 설정에 대해서는 [Login Failed for user](#login-failed-for-user) 섹션을 참조하세요.

**참고**: 명령이 Agent 서비스에 연결할 수 없는 경우 `Error running diagnose in Agent process` 메시지를 출력하고 현재 사용자로 진단을 실행합니다. `--local` 플래그를 사용해도 현재 사용자로 실행됩니다. 두 경우 모두 결과에는 Agent 서비스 계정의 액세스 권한이 반영되지 않습니다.

## 일반적인 연결 문제 진단 {#common-connection-issues}

### SQL Server에 연결할 수 없음 'Login Failed for user' {#login-failed-for-user}

Agent가 SQL Server 인스턴스에 연결하는 방법에는 두 가지가 있습니다:

1. [Windows 인증][2] (Windows 호스트에서만 사용 가능)

2. [SQL Server Authentication][3]

Windows 인증은 기본 인증 모드이며 SQL Server 인증보다 더 안전합니다. Windows 인증을 사용하면 도메인 수준에서 Windows 그룹을 생성할 수 있으며, 전체 그룹에 대해 SQL Server에서 로그인을 생성할 수 있습니다. Windows 인증을 사용하려면 다음을 수행해야 합니다:

1. [Agent 설치][4] 시 생성된 서비스 계정을 사용하고, 이 계정에 SQL Server에 대한 적절한 액세스 권한이 있는지 확인하세요.

2. `connection_string: "Trusted_Connection=yes"` 설정을 적용하고 `username` 및 `password` 필드는 생략하세요. `Trusted_Connection=yes` 연결 속성은 OLE DB Driver for SQL Server에 로그인 유효성 검사를 위해 Windows 인증을 사용하도록 지시합니다.

SQL Server 인증은 Windows 사용자 계정을 기반으로 하지 않습니다. 대신 로그인 계정이 인스턴스에 생성되어 SQL Server 자체에 저장됩니다. SQL 인증을 사용하여 연결하려면 SQL Server 인스턴스 구성에서 `username` 및 `password` 필드를 설정해야 합니다.

연결 시 로그인 오류가 발생하는 경우, 먼저 Datadog Agent 사용자로 인스턴스에 로그인할 수 있는지 확인하는 것이 중요합니다. 이를 확인하는 쉬운 방법은 `sqlcmd`과 같은 명령줄 유틸리티를 사용하는 것입니다.

예를 들면 다음과 같습니다.

```bash
# this example uses SQL Authentication
sqlcmd -S <INSTANCE_ENDPOINT> -U datadog -P <DATADOG_PASSWORD> -d master

# this example uses Windows Authentication
# Run this command in powershell via selecting the `run as user...` option to run as the ddagentuser
sqlcmd -S <INSTANCE_ENDPOINT> -d master -E
```

`datadog` 사용자가 SQL Server 인스턴스에 로그인할 수 없는 경우, 해당 사용자가 존재하는지 확인하세요. 그런 다음 [설정 문서][1]에 나열된 권한이 있는지 확인하세요. Agent 서비스 계정으로 연결 및 권한을 테스트하려면 [Agent 진단 명령으로 설정 확인](#agent-diagnose) 섹션에 설명된 Agent 진단 명령을 실행하세요. Windows 인증은 Agent가 Agent와 동일한 호스트에서 실행 중인 SQL Server 인스턴스에 연결할 때 지원됩니다.

Microsoft는 이러한 유형의 오류를 해결하는 데 도움이 되는 문서를 제공하며, [여기에서 확인할 수 있습니다][5].

### SQL Server TCP 연결 오류 {#tcp-connection-error}

TCP 연결 문제는 Agent 설정이 잘못 구성되었을 때 흔히 발생합니다. 드라이버에서 제공하는 오류 메시지가 항상 명확한 것은 아닙니다.

예를 들어, 다음 오류는 TCP 연결에 실패했기 때문에 발생합니다:

```bash
TCP-connection(ERROR: getaddrinfo failed). Exception: unable to connect: could not open database requested by login
```

일반적인 오류는 다음과 같습니다:

**"login failed for user"**: 이는 Agent가 호스트에 대한 연결을 성공적으로 설정했지만 어떤 이유로 로그인이 거부되었음을 의미합니다.

문제 해결 방법:

1. Agent의 로그인 자격 증명을 확인하세요.

2. sqlcmd를 사용하여 해당 자격 증명으로 수동 로그인을 시도하세요. 예: `sqlcmd -S localhost -U datadog -P ${SQL_PASSWORD} -d master`

**"could not open database requested for login"**: 이 오류는 네트워크 문제나 알 수 없는 데이터베이스로 인해 발생합니다.

문제 해결 방법:

1. Agent에서 데이터베이스로의 네트워크 연결이 있는지 확인하려면 `telnet {host} {port}` 명령을 실행하여 Agent에서 호스트로의 TCP 연결을 확인하세요.

2. sqlcmd를 사용하여 수동으로 로그인을 시도하고 구성된 데이터베이스에 문제가 있는지 확인하세요. 예: `sqlcmd -S localhost -U datadog -P ${SQL_PASSWORD} -d master`

####  "Invalid connection string attribute"로 인해 {#due-to-invalid-connection-string-attribute}

Windows에서는 다음 ADO 공급자가 지원됩니다: `SQLOLEDB`, `MSOLEDBSQL`, `MSOLEDBSQL19`, `SQLNCLI11`.

`SQLOLEDB` 및 `SQLNCLI11` 공급자는 여러 문제로 인해 `Invalid connection string attribute` 오류 메시지를 표시할 수 있습니다. 예를 들면 다음과 같습니다.

```
datadog_checks.sqlserver.connection.SQLConnectionError:
Unable to connect to SQL Server for instance foo.com,1433 - master:
OperationalError(com_error(-2147352567, 'Exception occurred.',
(0, 'Microsoft OLE DB Provider for SQL Server',
'Invalid connection string attribute', None, 0, -2147467259), None),
'Error opening connection to "ConnectRetryCount=2;Provider=SQLOLEDB;Data Source=foo.com,1433;Initial Catalog=master;User ID=datadog;Password=******;"')
```

이 동일한 오류는 실패 원인(예: 알 수 없는 호스트 이름, TCP 연결이 설정되지 않음, 잘못된 로그인 자격 증명 또는 알 수 없는 데이터베이스 등)과 관계없이 표시됩니다.

오류 메시지에서 HResult 오류 코드를 확인하세요. 다음은 알려진 코드의 예입니다.

`-2147217843` **"login failed for user"**: 이는 Agent가 호스트에 성공적으로 연결했지만 어떤 이유로 로그인이 거부되었음을 의미합니다.

`-2147467259` **"could not open database requested for login"**: 이 오류는 네트워크 문제나 알 수 없는 데이터베이스로 인해 발생합니다.

어떤 단계로도 문제가 해결되지 않거나 표시되는 오류 코드가 나열되어 있지 않은 경우, Datadog에서는 `MSOLEDBSQL` 드라이버 또는 `Microsoft ODBC Driver for SQL Server` 사용을 권장합니다. 드라이버는 더 자세한 오류 메시지를 제공하므로 연결이 실패하는 원인을 파악하고 문제를 해결하는 데 도움이 될 수 있습니다.

### SQL Server 'Unable to connect: Adaptive Server is unavailable or does not exist' {#adaptive-server-unavailable}

이 오류는 때때로 `host` 필드를 올바르게 설정하지 않아 발생할 수 있습니다. 통합을 위해 다음 구문을 사용하여 `host` 필드를 설정하세요. `host:server,port`.

예를 들어, `host` 값을 다음과 같이 설정한 경우:

```
host: sqlserver-foo.cfxxae8cilce.us-east-1.rds.amazonaws.com
```
포트를 추가하고 대신 다음과 같이 설정해야 합니다:

```
host: sqlserver-foo.cfxxae8cilce.us-east-1.rds.amazonaws.com,1433
```

### SSL Provider: The certificate chain was issued by an authority that is not trusted {#certificate-verify-fail}

#### Microsoft OLE DB Driver 2019 {#microsoft-ole-db-driver-2019}

이 오류는 도입된 [호환성을 깨뜨리는 변경 사항][7]으로 인해 [`MSOLEDBSQL` 2019][6] 드라이버로 업그레이드한 후 흔히 발생합니다. 최신 버전의 드라이버에서는 SQL 인스턴스에 대한 모든 연결이 기본적으로 암호화됩니다.

최신 버전의 Microsoft OLE DB Driver for SQL Server를 사용 중이며 암호화된 연결이 필요한 SQL Server 인스턴스에 연결하려는 경우, 다음 해결 방법 중 하나를 사용할 수 있습니다:

1. 자체 서명된 인증서와 서버의 Force Encryption 설정(AWS의 경우 `rds.force_ssl=1`)을 사용하여 클라이언트가 암호화된 연결을 사용하도록 하는 경우:

   - 클라이언트의 신뢰 체인에 포함된 신뢰할 수 있는 인증서로 변경하세요.
   - 자체 서명된 인증서를 클라이언트의 신뢰할 수 있는 인증서로 추가하세요.
   - `Trust Server Certificate=True;` 설정을 연결 문자열에 추가하세요.

이에 대한 자세한 내용은 [Microsoft 문서][7]에 설명되어 있습니다.

2. SQL Server 인스턴스가 연결에 암호화를 요구하지 않는 경우(AWS의 경우 `rds.force_ssl=0`), 연결 문자열을 업데이트하여 `Use Encryption for Data=False;` 항목을 포함하세요. 예를 들면 다음과 같습니다.

  ```yaml
  instances:
    - host: <INSTANCE_ENDPOINT>,<PORT>
      connection_string: "Trust Server Certificate=True;Use Encryption for Data=False;"
      connector: adodbapi
      adoprovider: MSOLEDBSQL19
  ```

3. 기본적으로 암호화를 사용하지 않는 [MSOLEDBSQL 드라이버 2018 버전][8]을 설치하세요. 드라이버를 설치한 후 `adoprovider` 값을 `MSOLEDBSQL` 값으로 업데이트하세요. 예를 들면 다음과 같습니다.

  ```yaml
  instances:
    - host: <INSTANCE_ENDPOINT>,<PORT>
      connection_string: "Trusted_Connection=yes;"
      connector: adodbapi
      adoprovider: MSOLEDBSQL
  ```

#### 기타 Microsoft OLE DB 및 ODBC 드라이버 버전 {#other-microsoft-ole-db-and-odbc-driver-versions}

`MSOLEDBSQL` 2019 이외의 OLE DB 드라이버나 ODBC 드라이버를 사용하는 경우, 연결 문자열에 `TrustServerCertificate=yes` 설정을 적용하여 이 오류를 해결할 수 있습니다. 예를 들어, `ODBC` 드라이버의 경우:

  ```yaml
  # this example uses SQL Server authentication
  instances:
    - host: <INSTANCE_ENDPOINT>,<PORT>
      username: datadog
      password: <DD_AGENT_PASSWORD>
      connection_string: "TrustServerCertificate=yes;"
      connector: odbc
      driver: '{ODBC Driver 18 for SQL Server}'
  ```

### SQL Server 연결 불가 'SSL Security error (18)' {#ssl-security-error}

이는 이전 버전의 SQL Server ODBC 드라이버에서 알려진 문제입니다. 오류 메시지의 연결 문자열을 확인하여 Agent가 어떤 버전의 드라이버를 사용 중인지 확인할 수 있습니다.

예를 들어, 오류 메시지의 연결 문자열에서 `Provider=SQL Server`가 보이면 ODBC 드라이버를 더 새로운 버전으로 업그레이드하여 오류를 해결할 수 있습니다.

이 문제는 이 [Microsoft 블로그 게시물][9]에 더 자세히 설명되어 있습니다.

### 연결 문자열이 비어 있음 {#empty-connection-string}

Datadog의 SQL Server 체크는 `adodbapi` Python 라이브러리에 의존하며, 이 라이브러리는 SQL Server 연결 문자열을 생성할 때 사용할 수 있는 문자에 몇 가지 제한이 있습니다. Agent가 SQL Server에 연결하는 데 문제가 발생하고 Agent의 collector.logs에서 다음과 유사한 오류가 발견되면, `sqlserver.yaml`에 `adodbapi`와 관련된 문제를 일으키는 문자가 포함되어 있을 수 있습니다.

```text
OperationalError: (KeyError('Python string format error in connection string->',), 'Error opening connection to ""')
```

현재 이 특정 연결 문제를 일으키는 것으로 알려진 유일한 문자는 `%` 문자입니다. `sqlserver.yaml` 파일에서 `%` 문자를 사용해야 하는 경우(예: Datadog SQL Server 사용자 비밀번호에 `%`가 포함된 경우), 각 `%` 대신 `%%`를 두 번 입력하여 해당 문자를 이스케이프 처리해야 합니다.

## 일반적인 SQL Server 드라이버 문제 진단 {#common-driver-issues}

### 데이터 원본 이름을 찾을 수 없고 기본 드라이버가 지정되지 않음 {#data-source-name-not-found}

이는 Linux에서 ODBC 드라이버의 기본 설정을 사용할 때 흔히 발생하는 오류입니다. 이는 `/etc/odbcinst.ini` 파일에 드라이버용으로 설정된 [DSN][10]이 Agent 구성에 설정된 드라이버 이름과 일치하지 않기 때문에 발생할 수 있습니다.

예를 들어, Agent용 기본 ODBC 드라이버(`{ODBC Driver 18 for SQL Server}`)를 사용하려는 경우 인스턴스 구성에 다음 내용이 포함되어야 합니다.

```yaml
  connector: odbc
```

Agent가 시작되어 SQL Server 인스턴스에 연결을 시도할 때, `/etc/odbcinst.ini` 파일을 찾아 드라이버 바이너리 경로를 확인합니다.

예를 들어, 이 `/etc/odbcinst.ini` 파일은 드라이버를 다음과 같이 설정합니다.

    

```text
    $ cat /etc/odbcinst.ini
    [ODBC Driver 18 for SQL Server]
    Description=Microsoft ODBC Driver 18 for SQL Server
    Driver=/opt/microsoft/msodbcsql/lib64/libmsodbcsql-13.1.so.7.0
    UsageCount=1
    ```

위 예시의 DSN은 `[ODBC Driver 18 for SQL Server]`이며, 이는 Agent가 사용하는 기본 드라이버 이름과 일치합니다. 드라이버의 DSN이 Agent가 사용하는 드라이버 이름과 일치하지 않으면 `Data source not found` 오류가 발생합니다.

인스턴스 구성의 `dsn` 값을 `/etc/odbcinst.ini` 파일에 설정된 값과 일치하도록 설정할 수 있습니다. 예를 들면 다음과 같습니다.

    

```text
    $ cat /etc/odbcinst.ini
    [Custom]
    Description=Microsoft ODBC Driver 18 for SQL Server
    Driver=/opt/microsoft/msodbcsql/lib64/libmsodbcsql-13.1.so.7.0
    UsageCount=1
    ```

인스턴스 구성에서 `dsn` 필드를 다음과 같이 설정합니다:

```yaml
  connector: odbc
  dsn: "Custom"
```

### 공급자 또는 드라이버를 찾을 수 없음 {#provider-not-found}

이 오류 메시지는 드라이버마다 문구가 다를 수 있지만, 일반적으로 `ODBC`의 경우 다음과 같이 표시됩니다:

1. `Can't open lib .* file not found`
2. `Data source name not found.* and no default driver specified`

그리고 `MSOLEDBSQL` 공급자의 경우 오류 메시지는 다음과 같습니다:

  ```text
  Provider cannot be found. It may not be properly installed.
  ```

이는 Agent가 실행 중인 호스트에 드라이버나 공급자가 제대로 설치되지 않았음을 의미합니다. 사용하기로 선택한 드라이버에 대한 모든 설치 지침을 따랐는지 확인해야 합니다.

Agent가 드라이버를 찾지 못할 가능성이 있습니다. 이는 Linux의 ODBC 드라이버에서 더 흔하게 발생합니다. Linux에 ODBC 드라이버를 설치하는 방법에 대한 자세한 지침은 [Linux 호스트에서 SQL Server에 연결](#connecting-to-sql-server-on-a-linux-host) 섹션을 참조하세요.

드라이버 선택에 대한 도움말은 Agent와 함께 드라이버를 올바르게 구성하는 방법을 설명하는 [SQL Server 드라이버 선택 섹션](#picking-a-sql-server-driver)을 참조하세요.

### Linux 호스트에서 SQL Server에 연결 {#connecting-to-sql-server-on-a-linux-host}

SQL Server(Linux 또는 Windows에서 호스팅됨)를 Linux 호스트에 연결하려면:

1. Linux 배포판용 [Microsoft ODBC Driver][11]를 설치하세요.
   사용할 드라이버 이름을 확실히 알 수 없는 경우 `/etc/odbcinst.ini` 상단에 괄호로 묶인 이름을 찾을 수 있습니다.

    ```text
    $ cat /etc/odbcinst.ini
    [ODBC Driver 13 for SQL Server]
    Description=Microsoft ODBC Driver 13 for SQL Server
    Driver=/opt/microsoft/msodbcsql/lib64/libmsodbcsql-13.1.so.7.0
    UsageCount=1
    ```
2. `odbc.ini` 및 `odbcinst.ini` 파일을 `/opt/datadog-agent/embedded/etc` 폴더에 복사하세요.
3. 필요한 경우 pyodbc 모듈을 설치하세요. Agent의 Python 환경에서 pip install pyodbc를 실행하면 됩니다. 예를 들면 다음과 같습니다.

    ```shell
    $ sudo /opt/datadog-agent/embedded/bin/pip install pyodbc
    ```
3. SQL Server `conf.yaml`를 구성하여 odbc 커넥터를 사용하고 `odbcinst.ini` 파일에 표시된 대로 올바른 드라이버를 지정하세요.

    ```yaml
    init_config:

    instances:
      - host: <HOST>,<PORT>
        # enable the odbc connector
        connector: odbc
        # enable the ODBC driver
        driver: '{ODBC Driver 13 for SQL Server}'
        username: <USERNAME>
        password: <PASSWORD>
    ```

### SQL Server 드라이버 선택 {#picking-a-driver}

Agent가 SQL Server 인스턴스에 연결하려면 [Microsoft ODBC 드라이버][12] 또는 [OLE DB 드라이버][13] 중 하나를 설치해야 합니다.

선택한 드라이버에 따라 인스턴스 구성의 [connector][14] 필드에 설정할 값이 결정됩니다.

예를 들어 [Microsoft ODBC 드라이버][12]의 경우:

  ```yaml
  connector: odbc
  driver: '{ODBC Driver 18 for SQL Server}'
  ```

[OLE DB 드라이버][13]의 경우:

  ```yaml
  connector: adodbapi
  adoprovider: MSOLEDBSQL
  ```

이 값들은 연결 문자열의 `Provider` 부분에 매핑됩니다.

예를 들어 `adoprovider: MSOLEDBSQL`를 설정하면 연결 문자열에 `Provider=MSOLEDBSQL`이 포함됩니다. 이는 설치한 드라이버 버전의 이름과 일치해야 합니다.

최신 버전의 [Microsoft OLE DB 드라이버][13]에서는 드라이버 이름이 `MSOLEDBSQL`에서 `MSOLEDBSQL19`로 변경되었으므로 인스턴스 구성에 다음과 같이 표시되어야 합니다.

  ```yaml
  connector: adodbapi
  adoprovider: MSOLEDBSQL19
  ```

선택한 드라이버의 최신 사용 가능 버전을 유지하는 것이 좋습니다.

## 기타 일반적인 문제 {#other-common-issues}

### Query Metrics 및 Plan Samples에서 SQL Server 사용자 태그가 누락됨 {#sql-server-user-tag-is-missing-on-the-query-metrics-and-plan-samples}

SQL Server의 기술적 제약으로 쿼리를 실행하는 사용자를 정확히 식별할 수 없으므로 Query Metrics 및 Plan Samples에서는 `user` 태그가 더 이상 지원되지 않습니다.

`user` 태그는 Query Activity 이벤트 및 Database Load 메트릭에 사용할 수 있습니다.

### "CREATE PROCEDURE" 쿼리가 너무 많은 이유는 무엇입니까? {#why-are-there-so-many-create-procedure-queries}

7.40.0 이전 버전의 Agent에는 `PROCEDURE` 통계가 과다 집계되는 버그가 있습니다. 이로 인해 데이터베이스 모니터링 Query Metrics UI에서 `CREATE PROCEDURE...`의 실행이 많이 표시됩니다. 이 문제를 해결하려면 최신 버전의 Datadog Agent로 업그레이드하세요.

### SQL Server Agent Jobs가 "The SELECT permission was denied on the object 'sysjobs'" 오류로 인해 수집되지 않음 {#sql-server-agent-jobs-are-not-being-collected-with-error-the-select-permission-was-denied-on-the-object-sysjobs}

SQL Server Agent Jobs 검사에는 `msdb` 데이터베이스에 대한 `SELECT` 권한이 필요합니다. `The SELECT permission was denied on the object 'sysjobs'` 오류가 표시되면 Agent가 SQL Server 인스턴스에 연결하는 데 사용하는 사용자에게 `SELECT` 권한을 부여해야 합니다.

```SQL
USE msdb;
CREATE USER datadog FOR LOGIN datadog;
GRANT SELECT to datadog;
```

### 'The datadog_query_plans XE session doesn't exist or isn't running' 경고와 함께 실제 실행 계획 누락 {#real-execution-plans-are-missing-with-the-warning-the-datadog-query-plans-xe-session-doesnt-exist-or-isnt-running}

실제 실행 계획 수집(`collect_xe.query_plans`)은 사용자가 생성하고 시작하는 `datadog_query_plans` 확장 이벤트 세션을 읽습니다. Agent는 이를 생성하거나 시작하지 않습니다. 세션이 누락되었거나 중지된 경우, Agent는 이 경고를 기록하고 `query_plans_xe_session_missing` 상태 이벤트를 보고합니다. Agent의 `diagnose` 명령에 대한 `query-plans-xe-session` 결과도 경고를 보고합니다.

배포 환경에 맞는 스크립트로 세션을 생성하거나 세션을 시작합니다.

```SQL
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
```

스크립트와 이 세션에 관한 다른 경고는 [SQL Server에서 실제 실행 계획 수집][16]을 참조하세요.

## 알려진 제한 사항 {#known-limitations}

### SQL Server 2012 {#sql-server-2012}

SQL Server 2012에서는 다음 메트릭을 사용할 수 없습니다:

- `sqlserver.files.read_io_stall_queued`
- `sqlserver.files.write_io_stall_queued`
- `sqlserver.ao.quorum_type`
- `sqlserver.ao.quorum_state`
- `sqlserver.ao.member.type`
- `sqlserver.ao.member.state`
- `sqlserver.ao.member.number_of_quorum_votes`
- `sqlserver.ao.log_send_queue_size`
- `sqlserver.ao.log_send_rate`
- `sqlserver.ao.redo_queue_size`
- `sqlserver.ao.redo_rate`
- `sqlserver.ao.low_water_mark_for_ghosts`
- `sqlserver.ao.filestream_send_rate`
- `sqlserver.ao.replica_status`
- `sqlserver.ao.secondary_lag_seconds`
- `sqlserver.fci.status`
- `sqlserver.fci.is_current_owner`
- `sqlserver.latches.latch_wait_time`

SQL Server 2012에서는 교착 상태 수집(`collect_deadlocks: enabled: true`)이 지원되지 않습니다. 수집 쿼리는 SQL Server 2016에서 도입된 T-SQL 연산자인 `AT TIME ZONE`를 사용합니다. SQL Server 2012에서 이 기능을 활성화하면 모든 검사 실행 시 쿼리 구문 오류(`Incorrect syntax near 'AT'`)가 발생합니다. 이 오류를 방지하려면 인스턴스 구성에서 `collect_deadlocks: enabled: false` 항목을 설정하세요.

### SQL Server 2014 {#sql-server-2014}

SQL Server 2014에서는 다음 메트릭을 사용할 수 없습니다:

- `sqlserver.ao.secondary_lag_seconds`
- `sqlserver.latches.latch_wait_time`

SQL Server 2014에서는 교착 상태 수집(`collect_deadlocks: enabled: true`)이 지원되지 않습니다. 수집 쿼리는 SQL Server 2016에서 도입된 T-SQL 연산자인 `AT TIME ZONE`를 사용합니다. SQL Server 2014에서 이 기능을 활성화하면 모든 검사 실행 시 쿼리 구문 오류(`Incorrect syntax near 'AT'`)가 발생합니다. 이 오류를 방지하려면 인스턴스 구성에서 `collect_deadlocks: enabled: false` 항목을 설정하세요.

[1]: /ko/database_monitoring/setup_sql_server/
[2]: https://learn.microsoft.com/en-us/sql/relational-databases/security/choose-an-authentication-mode?view=sql-server-ver16#connecting-through-windows-authentication
[3]: https://learn.microsoft.com/en-us/sql/relational-databases/security/choose-an-authentication-mode?view=sql-server-ver16#connecting-through-sql-server-authentication
[4]: https://docs.datadoghq.com/ko/agent/guide/windows-agent-ddagent-user/#installation
[5]: https://learn.microsoft.com/en-us/troubleshoot/sql/connect/login-failed-for-user
[6]: https://learn.microsoft.com/en-us/sql/connect/oledb/oledb-driver-for-sql-server?view=sql-server-ver16#3-microsoft-ole-db-driver-for-sql-server-msoledbsql
[7]: https://techcommunity.microsoft.com/t5/sql-server-blog/ole-db-driver-19-0-for-sql-server-released/ba-p/3170362
[8]: https://learn.microsoft.com/en-us/sql/connect/oledb/release-notes-for-oledb-driver-for-sql-server?view=sql-server-ver16#1863
[9]: https://community.hostek.com/t/ssl-security-error-for-microsoft-sql-driver/348
[10]: https://learn.microsoft.com/en-us/sql/integration-services/import-export-data/connect-to-an-odbc-data-source-sql-server-import-and-export-wizard?view=sql-server-ver16
[11]: https://docs.microsoft.com/en-us/sql/connect/odbc/linux/installing-the-microsoft-odbc-driver-for-sql-server-on-linux
[12]: https://learn.microsoft.com/en-us/sql/connect/odbc/download-odbc-driver-for-sql-server?view=sql-server-ver16
[13]: https://learn.microsoft.com/en-us/sql/connect/oledb/oledb-driver-for-sql-server?view=sql-server-ver16
[14]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L201-L208
[15]: /ko/agent/configuration/agent-commands/#other-commands
[16]: /ko/database_monitoring/guide/sql_real_execution_plans/#troubleshooting
---
description: Datadog MCP Server를 통해 Agent Restricted Shell(rshell)이 호스트에서 안전한 읽기 전용
  명령을 실행하는 방법을 알아보세요.
further_reading:
- link: mcp_server/tools/#remote-actions
  tag: 설명서
  text: Remote Actions 도구 세트
- link: mcp_server/setup
  tag: 설명서
  text: Datadog MCP Server 설정
- link: actions/private_actions
  tag: 설명서
  text: Private Action Runner
- link: https://www.datadoghq.com/blog/investigate-hosts-without-ssh-datadog-agent-mcp/
  tag: 블로그
  text: Datadog Agent MCP를 사용하여 SSH 없이 호스트 조사하기
title: Agent 제한된 셸(rshell)
---
## 개요 {#overview}

Agent Restricted Shell(rshell)은 Datadog MCP Server의 [`remote-actions` 도구 세트][1]를 지원하는 명령 실행 계층입니다. AI 시스템이나 개발자 CLI가 [`datadog_remote_action_restricted_shell_run_command`][1]를 호출하면 호스트에서 rshell이 실행됩니다.

rshell은 Go로 작성되어 Private Action Runner(PAR) 프로세스에 내장된 오픈 소스 POSIX 호환 셸 인터프리터입니다. 실제 호스트 셸이 아닙니다. `bash`, `sh` 또는 `zsh` 프로세스가 생성되지 않습니다. 모든 명령은 명시적인 안전 제약 조건이 있는 특수 목적의 Go 구현입니다. [GitHub][2]에서 소스 코드를 확인할 수 있습니다.

## 작동 방식 {#how-it-works}

명령이 호출되면 다음과 같이 처리됩니다.

1. Datadog 백엔드가 MCP 클라이언트로부터 요청을 수신합니다.
2. 요청이 대상 호스트에서 실행 중인 PAR로 전달됩니다.
3. PAR 프로세스에 내장된 rshell이 Go 내장 명령으로 명령을 실행합니다.
4. 출력이 백엔드로 반환되어 MCP 클라이언트에 표시됩니다.

PAR은 고객이 설치하는 프로세스입니다. 이 프로세스는 Datadog 백엔드와 호스트 간의 보안 채널을 처리합니다. rshell은 그 내부에서 실행되며 호스트에서 별도의 셸 프로세스를 절대 열지 않습니다.

## 안전한 이유 {#why-it-is-safe}

rshell은 설계상 다음과 같은 제약 조건을 적용합니다.

- **쓰기 권한 없음** rshell에는 파일 시스템에 쓰는 명령이 없습니다. 허용되는 유일한 출력 리디렉션은 `>/dev/null`입니다. 파일을 생성, 수정 또는 삭제할 수 없습니다.
- **외부 바이너리 실행 없음** rshell은 호스트에서 바이너리를 호출할 수 없습니다. 모든 명령은 PAR 프로세스 내부의 Go 내장 명령입니다. 명시적인 ExecHandler가 구성되지 않은 경우 외부 명령은 차단됩니다.
- **네트워크 송신 없음** 네트워크 진단 명령(`ping`, `ss`, `ip`)은 읽기 전용입니다. `ping`은 플러드 모드, 브로드캐스트 및 멀티캐스트 주소를 차단합니다. 백그라운드 실행(`cmd &`)은 지원되지 않습니다.
- **경로 허용 목록** 모든 파일 액세스는 `AllowedPaths`에 구성된 디렉터리로 제한됩니다. Agent 구성에서 이를 추가로 제한할 수 있습니다.
- **백엔드에서 제어하는 명령 허용 목록** 허용된 명령 세트는 `rshell:` 네임스페이스 접두사(예: `rshell:cat`)를 사용하여 Datadog 백엔드에서 Agent 버전별로 제어됩니다. 개별 명령에는 보안 문제가 발견될 경우 즉시 비활성화할 수 있는 킬스위치가 있습니다.
- **기본적으로 비어 있는 환경** 상위 환경 변수는 상속되지 않습니다. 호출자가 변수를 명시적으로 전달하지 않는 한 rshell은 빈 환경으로 시작합니다.

## 지원되는 명령어 {#supported-commands}

Agent 7.86 기준으로 다음 명령어 및 셸 기능을 사용할 수 있습니다.

### 파일 검사 {#file-inspection}

| 명령 | 설명 |
|---------|-------------|
| `cat` | 줄 번호 매기기와 인쇄 불가능한 문자 표시를 지원하며 파일 내용을 출력합니다. |
| `ls` | 디렉터리 내용을 나열하며 `--offset` 및 `--limit` |를 사용한 페이지 매김을 지원합니다.
| `head` | 파일의 처음 N줄 또는 바이트를 출력합니다(기본값: 10줄). |
| `tail` | 파일의 마지막 N줄 또는 바이트를 출력하고(기본값: 10줄), `+N` 오프셋 모드를 지원하지만 `-f`는 차단됩니다. |
| `find` | 이름, 유형, 크기, 권한 및 수정 시간을 기준으로 파일을 검색하며, `-exec` 및 `-execdir`은 허용된 rshell 명령만 실행하고 `-delete` 및 `-regex`은 차단됩니다. |
| `strings` | 파일 내 인쇄 가능한 문자 시퀀스를 출력합니다(기본 최소 길이: 4). |
| `stat -f` | 경로에 대한 파일 시스템 상태(유형, 블록 크기, 여유 및 사용 가능한 블록, inode)를 보고합니다. |
| `du` | 파일 공간 사용량을 추정하며 `--exclude`, `--exclude-from` 및 `--files0-from`는 차단됩니다. |
| `sha256sum` | 파일의 SHA-256 다이제스트를 계산하거나 `-c` |를 사용하여 체크섬 파일을 확인합니다. 

### 텍스트 처리 {#text-processing}

| 명령 | 설명 |
|---------|-------------|
| `grep` | RE2 정규식 엔진(선형 시간, 백트래킹 없음)을 사용하여 패턴을 검색합니다. |
| `awk` | POSIX 지향 awk 프로그램으로 텍스트를 처리하며, `system()`, `getline`, 명령 파이프 및 파일 출력은 차단됩니다. |
| `jq` | jq 1.8의 하위 집합(필드, 인덱스, 반복, 파이프, `select`, `map` 등)을 사용하여 JSON을 필터링하고 변환합니다. |
| `sed` | RE2 정규식 엔진을 사용하여 텍스트를 필터링하고 변환하며, `-i`(제자리 편집) 및 `-f`(스크립트 파일)은 차단됩니다. |
| `cut` | 행에서 필드 또는 바이트 범위를 추출합니다. |
| `tr` | 문자를 변환, 압축 또는 삭제합니다. |
| `sort` | 숫자순, 사람이 읽기 쉬운 숫자 형식 기준 및 역순으로 행을 정렬할 수 있으며, `-o`(파일로 출력)은 차단됩니다. |
| `uniq` | 중복 행을 필터링하거나 보고합니다. |
| `wc` | 행, 단어, 바이트, 문자 수 또는 최대 행 길이를 계산합니다. |
| `printf` | 데이터의 형식을 지정하여 표준 출력으로 출력합니다. |

### 프로세스 및 시스템 검사 {#process-and-system-inspection}

| 명령 | 설명 |
|---------|-------------|
| `ps` | 프로세스 상태를 보고하며, `-e`/`-A`는 모든 프로세스를 표시하고, `-f`는 UID, PPID 및 시작 시간을 추가하며, `-p`은 PID로 프로세스를 선택하고, `-o` 및 `--sort`은 출력 필드를 선택하고 정렬하며, 프로세스 인수와 환경은 읽지 않습니다. |
| `uname` | 시스템 정보를 출력합니다(Linux 전용). |
| `uptime` | 시스템이 실행된 시간과 부하 평균을 표시합니다. |
| `free` | 메모리 및 스왑 사용량을 보고합니다(Linux 전용). |
| `vmstat` | 가상 메모리, 스왑, I/O 및 CPU 통계를 보고합니다(Linux 및 macOS). |
| `df` | 파일 시스템 디스크 공간 사용량을 보고합니다(Linux 및 macOS). |
| `lsof` | 삭제 후에도 열려 있는 파일을 포함하여 열린 파일 목록을 표시하며(Linux 전용), 허용된 경로 밖의 경로는 `(restricted)` |로 표시됩니다.
| `pmap` | 프로세스의 메모리 매핑을 보고합니다. |

### 네트워크 진단(읽기 전용) {#network-diagnostics-read-only}

| 명령 | 설명 |
|---------|-------------|
| `ss` | 네트워크 소켓 통계를 표시하며, `-p`(프로세스 정보 공개) 및 `-K`(종료)는 차단됩니다. |
| `ip addr` / `ip link` | 네트워크 인터페이스 주소 및 링크 계층 정보를 표시합니다. |
| `ip route` | IPv4 라우팅 테이블을 표시하거나 지정된 주소에 대한 경로를 확인합니다(Linux 전용). |

### 셸 유틸리티 {#shell-utilities}

| 명령 | 설명 |
|---------|-------------|
| `echo` | 인수를 표준 출력으로 쓰기 |
| `cd` / `pwd` | 작업 디렉터리 변경 또는 출력(대상은 허용된 경로 내에 있어야 함) |
| `read` | stdin에서 셸 변수로 한 줄 읽기 |
| `xargs` | stdin에서 명령 생성 및 실행(허용된 rshell 명령만 실행) |
| `test` / `[ ]` | 조건식 평가(파일 테스트, 문자열 및 정수 비교, 논리 연산자) |
| `help` | 지원되는 기능 및 사용 가능한 명령 표시 |
| `true` / `false` | 종료 코드 0 또는 1 반환 |
| `exit` | 지정된 상태 코드로 셸 종료 |

## 지원되는 셸 기능 {#supported-shell-features}

### 제어 흐름 {#control-flow}

- `for VAR in WORDS; do CMDS; done`
- `if` / `elif` / `else`
- `break` 및 `continue` 루프 제어용
- `&&` 및 `||` 단락 평가 목록
- `!` 부정
- `{ CMDS; }` 중괄호 그룹
- `( CMDS )` 서브셸(변수 변경 사항은 부모 셸에 전파되지 않음)

### 파이프 및 리디렉션 {#pipes-and-redirections}

- `|` 명령 간 stdout 파이프
- `<` 입력 리디렉션(읽기 전용, `AllowedPaths` 내)
- `>/dev/null`, `2>/dev/null`, `&>/dev/null` 출력 버리기
- `2>&1`, `>&2` stdout과 stderr 간 파일 디스크립터 복제
- `<<DELIM` 및 `<<-DELIM` 히어독

`/dev/null` 이외의 대상으로 향하는 쓰기 리디렉션은 차단됩니다.

### 변수 및 확장 {#variables-and-expansion}

- 변수 할당: `VAR=value`
- 변수 확장: `$VAR`, `${VAR}`
- `$?` 마지막 종료 코드
- 인라인 할당: `VAR=value command` (해당 명령에만 적용)
- 명령 대체: `$(cmd)` 및 `` `cmd` ``; 출력은 1 MiB로 제한됨
- 작은따옴표 및 큰따옴표
- Globbing: `*`, `?`, `[abc]`, `[a-z]`, `[!a]`
- 줄 연속: 줄 끝에 `\`
- 주석: `# text`

산술 확장 `$(( ))`, 배열 할당, 추가 할당(`+=`) 및 `${var:-default}`과 같은 매개변수 확장 작업은 지원되지 않습니다.

## 파일 액세스 제한 {#restrict-file-access}

기본적으로 파일 읽기 명령은 Datadog 백엔드에서 관리되는 경로 허용 목록에 의해 제어됩니다. Agent 구성에서 rshell이 액세스할 수 있는 경로와 명령을 추가로 제한할 수 있습니다.

```yaml
# datadog.yaml
private_action_runner:
  restricted_shell:
    allowed_paths:
      - /etc/datadog-agent/
      - /var/log/datadog/
    allowed_commands:
      - rshell:cat
      - rshell:grep
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/mcp_server/tools/#remote-actions
[2]: https://github.com/DataDog/datadog-agent/tree/main/pkg/rshell
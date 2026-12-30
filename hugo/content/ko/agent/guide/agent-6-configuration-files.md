---
disable_toc: false
private: true
title: Agent 6 구성 파일
---
## Agent의 주 구성 파일 {#agent-main-configuration-file}

Agent 검사 및 통합에 대한 구성 파일은 `conf.d` 디렉터리에 저장됩니다.

Agent v6 구성 파일은 **YAML**을 사용하여 복잡한 구성을 더 잘 지원하고, Checks도 YAML 구성 파일을 사용하므로 일관된 구성 환경을 제공합니다. 따라서 `datadog.conf` (v5)는 사용이 중단되고 `datadog.yaml` (v6)로 대체되었습니다.

`conf.d` 디렉터리의 위치는 운영 체제에 따라 다릅니다.

| 플랫폼                             | 명령                              |
|:-------------------------------------|:-------------------------------------|
| Linux                                | `/etc/datadog-agent/datadog.yaml`    |
| macOS                                | `~/.datadog-agent/datadog.yaml`      |
| Windows                              | `%ProgramData%\Datadog\datadog.yaml` |

## Agent 구성 디렉터리 {#agent-configuration-directory}

이전 Datadog Agent 릴리스는 구성 파일을 `/dd-agent/conf.d/`에 저장했습니다. 6.0 릴리스부터 구성 파일은 `conf.d` 디렉터리에 저장됩니다. 이 디렉터리의 위치는 운영 체제에 따라 다릅니다.

| 플랫폼                             | 명령                        |
|:-------------------------------------|:-------------------------------|
| Linux                                | `/etc/datadog-agent/conf.d/`   |
| CentOS                               | `/etc/datadog-agent/conf.d/`   |
| Debian                               | `/etc/datadog-agent/conf.d/`   |
| Fedora                               | `/etc/datadog-agent/conf.d/`   |
| macOS                                | `~/.datadog-agent/conf.d/`     |
| RedHat                               | `/etc/datadog-agent/conf.d/`   |
| Source                               | `/etc/datadog-agent/conf.d/`   |
| SUSE                                 | `/etc/datadog-agent/conf.d/`   |
| Ubuntu                               | `/etc/datadog-agent/conf.d/`   |
| Windows                              | `%ProgramData%\Datadog\conf.d` |

### 검사 구성 파일 {#check-configuration-files}

각 Agent 검사 구성 파일의 예제는 해당 `<CHECK_NAME>.d/` 폴더의 `conf.yaml.example` 파일에 있습니다. 연관된 검사를 활성화하려면 이 파일의 이름을 `conf.yaml`로 변경합니다. **참고**: Agent는 `/etc/datadog-agent/conf.d/<CHECK_NAME>.d/` 폴더에 포함된 유효한 YAML 파일을 로드합니다. 이를 통해 복잡한 구성을 여러 파일로 분리할 수 있습니다. 예를 들어 `http_check`에 대한 구성은 다음과 같을 수 있습니다.

```text
/etc/datadog-agent/conf.d/http_check.d/
├── backend.yaml
└── frontend.yaml
```

접미사가 `.default`인 YAML 파일은 특별한 경우입니다. 이러한 파일은 기본적으로 Agent에 의해 로드되며, 항상 활성화되는 핵심 검사(CPU, 메모리, 가동 시간 등)를 정의하는 데 사용됩니다. 특정 검사에 대해 다른 구성이 발견되면 이러한 파일은 무시되므로 안전하게 무시할 수 있습니다. 기본 검사 중 하나를 비활성화하려면 해당 파일을 제거하세요. 이러한 검사를 구성할 때는 `conf.yaml.example`를 기본 템플릿으로 사용해야 합니다.

Autodiscovery 템플릿 파일은 구성 폴더에 `auto_conf.yaml` 파일로 저장됩니다. 예를 들어 Redis 검사에 대한 `redisdb.d/` 구성은 다음과 같습니다.

```text
/etc/datadog-agent/conf.d/redisdb.d/
├── auto_conf.yaml
└── conf.yaml.example
```

로그 수집의 경우 중복 로그가 Datadog으로 전송되는 것을 방지하기 위해 Agent는 동일한 로그 소스를 가리키는 여러 YAML 파일을 허용하지 않습니다. 동일한 로그 소스를 가리키는 YAML 파일이 둘 이상인 경우 Agent는 파일을 알파벳 순으로 검토하고 첫 번째 파일을 사용합니다.

이전 버전과의 호환성을 유지하기 위해 Agent는 여전히 `/etc/dd-agent/conf.d/<CHECK_NAME>.yaml` 형식의 구성 파일을 인식하지만, 새 레이아웃으로 마이그레이션하는 것을 강력히 권장합니다.

## JMX 구성 파일 {#jmx-configuration-file}

JMX Agent 검사에는 해당 구성 폴더에 추가로 `metrics.yaml` 파일이 있습니다. 이 파일에는 Datadog Agent가 기본적으로 수집하는 모든 Bean 목록이 포함되어 있습니다. 따라서 [Docker 레이블 또는 Kubernetes 주석][2]을 통해 검사를 구성할 때 모든 Bean을 수동으로 나열할 필요가 없습니다.

[2]: /ko/agent/kubernetes/integrations/#configuration
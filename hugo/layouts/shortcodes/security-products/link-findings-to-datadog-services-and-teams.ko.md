Datadog은 코드 및 라이브러리 스캔에서 발견된 항목을 Datadog 서비스 및 팀과 연결하여 적절한 소유자에게 자동으로 라우팅합니다. 이를 통해 서비스 수준 가시성, 소유권 기반 워크플로우 및 더 빠른 수정이 가능합니다. 정적 코드 분석, Software Composition Analysis, Secret Scanning 및 IaC Security 발견 항목의 경우 매핑된 서비스는 [런타임 컨텍스트](/security/code_security/runtime_context/)도 제공합니다.

발견 항목이 속한 서비스를 결정하기 위해 Datadog은 여러 매핑 소스의 결과를 결합합니다. 각 소스는 발견 항목을 하나 이상의 서비스에 매핑할 수 있으며, Datadog은 단일 소스나 서비스를 선택하는 대신 모든 유효한 매핑을 유지합니다:

- **Software Catalog 코드 위치(권장)**: 서비스 정의의 `codeLocations` 필드입니다. [Software Catalog를 사용한 매핑](#mapping-using-the-software-catalog-recommended)을 참조하세요.
- **서비스의 런타임 데이터**: [Dynamic Instrumentation 자동 완성 및 검색](/tracing/trace_collection/dynamic_instrumentation/symdb/)이 활성화되었을 때 Datadog 트레이서가 보고하는, 서비스가 코드를 로드하는 디렉터리입니다. Java, Python 및 .NET 서비스에서 사용할 수 있습니다.
- **저장소 분석**: Datadog은 서비스에 연결된 저장소를 분석하여 각 서비스의 진입점과 종속성을 감지합니다. 또한 Datadog은 Dockerfile 및 YAML 매니페스트와 같이 서비스를 참조하는 배포 파일을 읽습니다.
- **Error Tracking**: 지난 30일 동안 Error Tracking이 서비스에서 수집한 스택 트레이스의 파일 경로입니다. 스택 트레이스의 파일과 동일한 디렉터리에 있는 파일은 오류를 보고한 서비스에 매핑됩니다.
- **파일 경로 또는 저장소 이름에서 서비스 추론**: 다른 소스에서 매핑을 반환하지 않는 경우에만 사용됩니다. [파일 경로 또는 저장소 이름에서 서비스 추론](#service-inference-from-file-paths-or-repository-names)을 참조하세요.

매핑은 결과의 파일이 서비스와 관련되어 있음을 의미합니다. 파일이 서비스의 배포된 버전의 일부임을 확인하는 것은 아닙니다. 매핑은 디렉터리 수준에서 적용되므로 동일한 디렉터리에 있는 파일은 동일한 서비스에 매핑됩니다. Datadog이 포크로 식별하는 저장소의 경우 Datadog은 Software Catalog 코드 위치만 사용합니다.

<div class="alert alert-danger">
Software Catalog의 코드 위치를 포함하는 서비스 정의를 사용하는 것이 발견 항목이 서비스에 매핑되는 방식을 명시적으로 제어하는 유일한 방법입니다. 코드 위치는 매핑을 추가하며, 다른 소스의 매핑을 제거하지 않습니다. 다른 소스는 사용자가 구성할 수 없으며 APM 및 Source Code Integration과 같은 다른 Datadog 제품의 데이터에 의존합니다.
</div>

### Software Catalog를 사용한 매핑(권장) {#mapping-using-the-software-catalog-recommended}

Software Catalog의 서비스는 `codeLocations` 필드를 사용하여 코드베이스 콘텐츠를 식별합니다. 이 필드는 **Software Catalog [스키마 버전 `v3`][101]**에서 사용할 수 있으며 서비스가 다음을 지정할 수 있도록 합니다:

* 리포지토리 URL

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
```

* 해당 리포지토리 내의 하나 이상의 코드 경로

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
      paths:
        - path/to/service/code/**
```

리포지토리의 모든 파일을 서비스와 연결하려면 다음과 같이 glob `**`을 사용할 수 있습니다:

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
      paths:
        - path/to/service/code/**
    - repositoryURL: https://github.com/org/billing-service.git
      paths:
        - "**"
```

이 필드에 대한 스키마는 [Software Catalog 엔티티 모델][102]에 설명되어 있습니다.

Datadog은 모든 Software Catalog 정의를 검토하여 발견 항목의 파일 경로가 일치하는지 확인합니다. 발견 항목이 `codeLocations`을 통해 서비스에 매핑되려면 파일 경로가 포함되어야 합니다. 

일부 발견 항목에는 파일 경로가 포함되지 않을 수 있습니다. 이러한 경우 Datadog은 해당 발견 항목에 대해 `codeLocations`을 평가할 수 없으므로 이 메커니즘을 건너뜁니다.

<div class="alert alert-danger">
Software Catalog 스키마 v2.x로 정의된 서비스는 codeLocations를 지원하지 않습니다. 기존 정의는 Software Catalog에서 v3 스키마로 업그레이드할 수 있습니다. 마이그레이션이 완료된 후 변경 사항이 발견 항목에 적용되기까지 최대 24시간이 소요될 수 있습니다. v3로 업그레이드할 수 없는 경우, Datadog은 이 섹션에 설명된 다른 소스를 사용하여 발견 항목을 매핑합니다. 이러한 소스는 덜 정밀한 휴리스틱에 의존하므로, Code Security 제품 및 다른 Datadog 기능 사용 여부에 따라 정확도가 달라질 수 있습니다.
</div>

#### 예시(v3 스키마) {#example-v3-schema}

```yaml
apiVersion: v3
kind: service
metadata:
  name: billing-service
  owner: billing-team
datadog:
  codeLocations:
    - repositoryURL: https://github.com/org/myrepo.git
      paths:
        - path/to/service/code/**
    - repositoryURL: https://github.com/org/billing-service.git
      paths:
        - "**"
```

#### SAST 발견 항목 {#sast-finding}

`/src/billing/models/payment.py`의 `github.com/org/myrepo`에서 취약점이 발견되면, Datadog은 `billing-service`의 `codeLocations`을 사용하여 `billing-service`을 소유 서비스로 추가합니다. 서비스가 `owner`을 정의하는 경우(위 참조), Datadog은 해당 팀도 발견 항목에 연결합니다. 이 경우 발견 항목은 `billing-team`에 연결됩니다.

#### SCA 발견 항목 {#sca-finding}

라이브러리가 `github.com/org/myrepo`의 `/go.mod`에 선언된 경우 Datadog은 코드 위치를 통해 이를 `billing-service`에 일치시키지 않습니다.

대신 `github.com/org/billing-service`의 `/go.mod`에 선언된 경우 Datadog은 `“**”` 포괄 글로브로 인해 이를 `billing-service`에 일치시킵니다. 결과적으로 Datadog은 발견 항목을 `billing-team`에 연결합니다.

<div class="alert alert-info">
Datadog은 코드 위치가 발견 항목의 파일 경로와 일치하는 모든 서비스에 발견 항목을 매핑합니다.
</div>

### 파일 경로 또는 리포지토리 이름에서 서비스 추론 {#service-inference-from-file-paths-or-repository-names}

다른 매핑 소스에서 서비스를 반환하지 않으면 Datadog은 리포지토리 및 파일 경로의 명명 패턴을 검사합니다.

Datadog은 다음을 평가합니다.

  - 파일 경로에 알려진 서비스와 일치하는 식별자가 포함되어 있는지 확인합니다.
  - 리포지토리 이름이 서비스 이름과 일치하는지 확인합니다.

발견 항목의 파일 경로를 사용할 때 Datadog은 일치하는 서비스를 찾거나 모든 옵션을 소진할 때까지 각 경로 세그먼트에 대해 역방향 검색을 수행합니다. 

예를 들어 `github.com/org/checkout-service`의 `/foo/bar/baz/main.go`에서 발견 항목이 발생하면 Datadog은 마지막 경로 세그먼트인 `main`을 가져와 Software Catalog 서비스 중 해당 이름을 사용하는 서비스가 있는지 확인합니다. 일치하는 항목이 있으면 해당 발견 항목은 해당 서비스에 귀속됩니다. 일치하는 항목이 없으면 프로세스는 `baz`, `bar` 순으로 계속됩니다.

모든 옵션을 시도한 후 Datadog은 리포지토리 이름인 `checkout-service`이 Software Catalog 서비스 이름과 일치하는지 확인합니다. 일치하는 항목이 없으면 Datadog은 Software Catalog를 사용하여 발견 항목을 연결하지 못합니다.

이 메커니즘은 다른 매핑 소스가 적용되지 않을 때 발견 항목을 서비스에 귀속하는 데 도움이 됩니다.

### Code Owners를 통해 발견 항목을 팀에 연결 {#link-findings-to-teams-through-code-owners}

Datadog이 발견 항목을 서비스에 연결하면, 해당 서비스를 소유한 팀(정의된 경우)이 그 발견 항목에 자동으로 연결됩니다. 

Datadog이 발견 항목을 서비스(및 Datadog 팀)에 성공적으로 연결하는지 여부와 관계없이, Datadog은 발견 항목의 저장소에 있는 `CODEOWNERS` 정보를 사용하여 Datadog 및 GitHub 팀을 발견 항목에 연결합니다.

<div class="alert alert-info">
팀 귀속 기능이 제대로 작동하려면 Git 공급자 팀을 <a href="https://docs.datadoghq.com/account_management/teams/">Datadog Teams</a>에 정확하게 매핑해야 합니다.
</div>


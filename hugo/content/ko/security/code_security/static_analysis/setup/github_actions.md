---
aliases:
- /ko/continuous_integration/static_analysis/github_actions
- /ko/static_analysis/github_actions
- /ko/security/code_security/static_analysis/github_actions
description: Datadog과 GitHub를 사용하여 CI 파이프라인에서 정적 코드 분석 작업을 실행하세요.
title: 정적 코드 분석 및 GitHub Actions
---
## 개요 {#overview}

GitHub Action 워크플로에서 [Datadog 정적 코드 분석][1] 작업을 액션으로 실행하세요. 이 액션은 [Datadog 정적 분석기][8]를 래핑하고,
코드베이스에 대해 호출하며, 결과를 Datadog에 업로드합니다.

## 워크플로 {#workflow}

`.github/workflows`에 파일을 생성하여 Datadog 정적 코드 분석 작업을 실행하세요.

다음은 워크플로 파일 샘플입니다.

```yaml
name: Datadog Static Code Analysis
on: [push]

permissions:
  contents: read

jobs:
  static-analysis:
    runs-on: ubuntu-latest
    name: Datadog Static Analyzer
    steps:
      - name: Checkout
        uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
      - name: Check code meets quality and security standards
        id: datadog-static-analysis
        uses: DataDog/datadog-static-analyzer-github-action@8340f18875fcefca86844b5f947ce2431387e552 # v3.0.0
        with:
          dd_app_key: ${{ secrets.DD_APP_KEY }}
          dd_api_key: ${{ secrets.DD_API_KEY }}
          dd_site: "datadoghq.com"
          cpu_count: 2
          enable_performance_statistics: false
```

Datadog API 키와 애플리케이션 키는 조직 또는 리포지토리 수준에서 **반드시** [GitHub 리포지토리의 시크릿][4]으로 설정해야 합니다. Datadog 애플리케이션 키에 `code_analysis_read` 범위를 추가했는지 확인하세요. 자세한 내용은 [API 및 애플리케이션 키][2]를 참조하세요.

`dd_site`를 [사용 중인 Datadog 사이트][3]로 바꾸세요.

<div id="unsupported-trigger" class="alert alert-danger">
Datadog 정적 코드 분석 작업을 액션으로 실행할 때 지원되는 것은 <code>push</code> 이벤트 트리거뿐입니다. 기타 이벤트 트리거(<code>pull_request</code>등)는 지원되지 않습니다.
</div>

## 입력 사항 {#inputs}

정적 코드 분석을 위한 다음 매개변수를 설정할 수 있습니다.

| 이름         | 설명                                                                                                                                             | 필수 | 기본값         |
|--------------|---------------------------------------------------------------------------------------------------------------------------------------------------------|----------|-----------------|
| `dd_api_key` | Datadog API 키입니다. 이 키는 [Datadog 조직][2]에서 생성되며 [시크릿][2]으로 저장해야 합니다.                                      | 예     |                 |
| `dd_app_key` | Datadog 애플리케이션 키입니다. 이 키는 [Datadog 조직][2]에서 생성되며 [시크릿][4]으로 저장해야 합니다.                              | 예     |                 |
| `dd_site`    | 정보를 전송할 [Datadog 사이트][3]입니다.                                                                                                           | No      | `datadoghq.com` |
| `cpu_count`  | 분석기가 사용하는 CPU 수를 설정합니다.                                                                                                         | No      | `2`             |
| `enable_performance_statistics` | 분석된 파일의 실행 시간 통계를 가져옵니다.                                                                                                   | 아니요      | `false`         |
| `debug`      | 분석기가 디버깅에 유용한 추가 로그를 출력하도록 합니다. 활성화하려면 `yes`로 설정하세요.                                                                  | 아니요      | `no`            |
| `subdirectory` | 분석을 제한할 하위 디렉터리 패턴 또는 glob(또는 공백으로 구분된 하위 디렉터리 패턴)입니다. 예: 'src' 또는 'src packages'. | `false` |                 |
| `diff_aware` | [diff-aware 스캔 모드][5]를 활성화합니다.                                                                                                                   | No      | `true`          |

### 참고 사항 {#notes}

1. Diff-aware 스캔은 기능 브랜치를 분석할 때 커밋에 의해 수정된 파일만 스캔합니다. Diff-aware는 기본적으로 활성화되어 있습니다. Diff-aware 스캔을 비활성화하려면 GitHub 액션의 `diff_aware` 매개변수를 `false`로 설정하세요.

## 규칙 사용자 지정 {#customizing-rules}

기본적으로 [Datadog Static Analyzer][8]는 코드베이스의 언어를 감지하고 기본 규칙 세트를 사용하여
코드베이스를 분석합니다.

사용할 규칙 세트를 정의하려면 저장소의 루트 디렉토리에 `code-security.datadog.yaml` 파일을 추가하세요. 예를 들면 다음과 같습니다.

```yaml
schema-version: v1.0
sast:
  use-default-rulesets: false
  use-rulesets:
    - <ruleset-name>
    - <ruleset-name>
```

규칙 세트의 전체 목록은 [Datadog 문서][6]를 참조하세요.

저장소 구성은 Datadog 호스팅 스캔에서도 사용됩니다. `use-default-rulesets: false`을 설정하면 기본 AI 네이티브 SAST 규칙 세트와 기존 SAST 규칙 세트가 모두 비활성화됩니다. AI 네이티브 SAST를 계속 사용하려면 기본 규칙 세트를 유지하거나 `use-rulesets` 아래에 해당 `<language>-ai_sast` 규칙 세트를 포함하세요. 자세한 내용은 [AI 네이티브 SAST 구성][9]을 참조하세요.

### Python 예시 {#example-for-python}

다음은 Python 기반 저장소의 예시입니다.

```yaml
schema-version: v1.0
sast:
  use-default-rulesets: false
  use-rulesets:
    - python-code-style
    - python-best-practices
    - python-inclusive
```


## 기타 유용한 GitHub Actions {#other-useful-github-actions}

Datadog Software Composition Analysis(SCA)는 종속성을 스캔하는 기능도 제공하며
취약점과 라이선스도 감지합니다. 이 제품은 [`datadog-sca-github-action`][7]과 함께 사용할 수 있습니다.


<!-- ## Further Reading

Additional helpful documentation, links, and articles:

- [Learn about Code Security][1] -->

[1]: /ko/security/code_security/
[2]: https://docs.datadoghq.com/ko/account_management/api-app-keys/
[3]: https://docs.datadoghq.com/ko/getting_started/site/
[4]: https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository
[5]: https://github.com/DataDog/datadog-static-analyzer/blob/main/README.md#diff-aware-scanning
[6]: /ko/security/code_security/static_analysis/static_analysis_rules/
[7]: https://github.com/DataDog/datadog-sca-github-action
[8]: https://github.com/DataDog/datadog-static-analyzer
[9]: /ko/security/code_security/static_analysis/configuration/#configure-ai-native-sast
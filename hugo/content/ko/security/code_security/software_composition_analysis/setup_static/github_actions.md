---
description: GitHub Actions와 함께 Datadog Software Composition Analysis를 사용하여 오픈 소스
  라이브러리의 취약점을 탐지하세요.
title: GitHub Actions로 SCA 설정
---
GitHub Actions 워크플로에서 Datadog Software Composition Analysis(SCA) 작업을 실행합니다. 이 액션은 코드베이스에서 Datadog 권장 SBOM 도구인 [Datadog SBOM Generator][1]를 호출하고 결과를 Datadog에 업로드합니다.

<div class="alert alert-danger">
Datadog Software Composition Analysis CI 작업은 다음에서만 지원됩니다 <code>push</code> 이벤트 트리거. 기타 이벤트 트리거(예: <code>pull_request</code>)는 지원되지 않으며 제품 관련 문제를 일으킬 수 있습니다.
</div>

## 입력 사항 {#inputs}

Software Composition Analysis에 대해 다음 매개변수를 설정할 수 있습니다.

| 이름         | 설명                                                                                                                                        | 필수 | 기본값         |
|--------------|----------------------------------------------------------------------------------------------------------------------------------------------------|----------|-----------------|
| `dd_api_key` | Datadog API 키입니다. 이 키는 [Datadog 조직][5]에서 생성되며 [시크릿][6]으로 저장해야 합니다.                                 | 예      |                 |
| `dd_app_key` | Datadog 애플리케이션 키입니다. 이 키는 [Datadog 조직][5]에서 생성하며, `code_analysis_read` 범위를 포함하고 [시크릿][6]으로 저장해야 합니다. | 예      |                 |
| `dd_site`    | 정보를 전송할 [Datadog 사이트][2]입니다.                                                                                                      | 아니요       | `datadoghq.com` |

## 워크플로 설정 {#set-up-the-workflow}

다음 내용을 사용하여 `.github/workflows/datadog-sca.yml`에 파일을 생성합니다. `dd_site` 속성을 사용 중인 [Datadog 사이트][2]로 바꿉니다.

{{< code-block lang="yaml" filename="datadog-sca.yml" collapsible="true" >}}
name: Datadog Software Composition Analysis
on: [push]

permissions:
  contents: read

jobs:
  software-composition-analysis:
    runs-on: ubuntu-latest
    name: Datadog SBOM Generation and Upload
    steps:
    - name: Checkout
      uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
    - name: Check imported libraries are secure and compliant
      id: datadog-software-composition-analysis
      uses: DataDog/datadog-sca-github-action@37d973e751cff3de3d5dd4fc46160262688e1fa7 # v4.5.0
      with:
        dd_api_key: ${{ secrets.DD_API_KEY }}
        dd_app_key: ${{ secrets.DD_APP_KEY }}
        dd_site: "datadoghq.com"
{{< /code-block >}}


## 관련 GitHub Actions {#related-github-actions}

퍼스트 파티 코드를 분석하려면 [`datadog-static-analyzer-github-action`][4]와 함께 [Datadog Static Code Analysis (SAST)][3]를 사용하세요.

[1]: https://github.com/DataDog/datadog-sbom-generator
[2]: /ko/getting_started/site/
[3]: /ko/getting_started/code_security/?tab=datadoghosted#linking-services-to-code-violations-and-libraries
[4]: https://github.com/DataDog/datadog-static-analyzer-github-action
[5]: /ko/account_management/api-app-keys/
[6]: https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository
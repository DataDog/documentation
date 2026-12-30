---
description: Datadog과 GitHub Actions를 사용하여 CI 파이프라인에서 IaC Security 스캔을 실행하세요.
further_reading:
- link: /security/code_security/iac_security/
  tag: 설명서
  text: IaC Security
- link: /security/code_security/iac_security/setup
  tag: 설명서
  text: IaC Security 설정
- link: /security/code_security/iac_security/iac_rules/
  tag: 설명서
  text: IaC Security 규칙
- link: https://www.datadoghq.com/blog/github-actions-iac-security/
  tag: 블로그
  text: '봇보다 먼저 CI/CD 구성 오류 찾아내기: Datadog IaC Security로 GitHub Actions 보안 강화'
title: IaC Security 및 GitHub Actions
---
{{% site-region region="gov,gov2" %}}
<div class="alert alert-danger">GitHub Actions를 사용하는 IaC Security는 다음 항목에 대해 지원되지 않습니다. {{< region-param key=dd_site code="true" >}} 사이트에서 지원되지 않습니다.</div>
{{% /site-region %}}

[`datadog-iac-scanner-github-action`][2]는 푸시할 때마다 GitHub Action 워크플로에서 [Datadog IaC Scanner][7]를 실행합니다. Infrastructure as Code 파일의 잘못된 구성을 감지한 다음 결과를 [IaC Security][1]에 업로드합니다.

## 지원 플랫폼 {#supported-platforms}

| OS      | Architecture    |
|---------|-----------------|
| Linux   | x86_64, arm64   |
| macOS   | x86_64, arm64   |
| Windows | x86_64          |

## 전제 조건 {#prerequisites}

시작하기 전에 다음 사항을 확인하세요.

- [GitHub 리포지토리의 보안 비밀][4]로 저장된 [Datadog API 키 및 애플리케이션 키][5](`DD_API_KEY` 및 `DD_APP_KEY`).
- [Datadog 사이트][6] (예: `datadoghq.com` 또는 `datadoghq.eu`).

## 설정 {#setup}

GitHub Actions 워크플로에 IaC 스캔을 추가하려면 리포지토리에 다음 내용이 포함된 `.github/workflows/datadog-iac-scanning.yml` 파일을 만드세요.

```yaml
name: Datadog Infrastructure as Code Security
on: [push]

permissions:
  contents: read

jobs:
  iac-scanning:
    runs-on: ubuntu-latest
    name: Datadog IaC Scanner
    steps:
    - name: Checkout
      uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803 # v6.1.0
    - name: Check infrastructure code for security misconfigurations
      id: datadog-iac-scanning
      uses: DataDog/datadog-iac-scanner-github-action@69c436fe0c600efcffbad684ad032cbd0ce80aa9 # v1.0.2
      with:
        dd_api_key: ${{ secrets.DD_API_KEY }}
        dd_app_key: ${{ secrets.DD_APP_KEY }}
        dd_site: datadoghq.com
```

### 선택적 입력 {#optional-inputs}

필수 `dd_api_key`, `dd_app_key`, `dd_site` 입력 외에도 워크플로 파일에서 다음 선택적 매개변수를 설정할 수 있습니다.

| 이름         | 설명                                                                                                  | 기본값         |
|--------------|--------------------------------------------------------------------------------------------------------------|-----------------|
| `paths`      | 스캔할 디렉터리와 파일을 쉼표로 구분한 목록입니다.                                                       | `.`             |
| `extra_args` | IaC 스캐너에 전달되는 추가 인수입니다.                                                              |                 |
| `datadog_ci_extra_args` | `datadog-ci` 업로드 명령에 전달되는 추가 인수입니다.                                     |                 |

## 예시 {#examples}

### 특정 디렉터리 및 파일 스캔 {#scan-specific-directories-and-files}

```yaml
- uses: DataDog/datadog-iac-scanner-github-action@69c436fe0c600efcffbad684ad032cbd0ce80aa9 # v1.0.2
  with:
    paths: prepare,deploy,configs/config1.yaml
    dd_api_key: ${{ secrets.DD_API_KEY }}
    dd_app_key: ${{ secrets.DD_APP_KEY }}
```

### 다른 Datadog 사이트로 결과 업로드 {#upload-results-to-a-different-datadog-site}

```yaml
- uses: DataDog/datadog-iac-scanner-github-action@69c436fe0c600efcffbad684ad032cbd0ce80aa9 # v1.0.2
  with:
    dd_site: datadoghq.eu
    dd_api_key: ${{ secrets.DD_API_KEY }}
    dd_app_key: ${{ secrets.DD_APP_KEY }}
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/code_security/iac_security/
[2]: https://github.com/DataDog/datadog-iac-scanner-github-action
[3]: https://github.com/DataDog/datadog-ci
[4]: https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository
[5]: /ko/account_management/api-app-keys/
[6]: /ko/getting_started/site/
[7]: https://github.com/DataDog/datadog-iac-scanner
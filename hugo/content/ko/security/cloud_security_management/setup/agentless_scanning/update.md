---
further_reading:
- link: /security/cloud_security_management/setup/agentless_scanning/enable
  tag: 설명서
  text: Agentless Scanning 활성화
- link: /security/cloud_security_management/agentless_scanning
  tag: 설명서
  text: Cloud Security Agentless Scanning
title: Agentless Scanning 업데이트
---
이 페이지의 단계는 자체 호스팅 스캐너에 적용됩니다. Datadog 호스팅 스캔을 사용하는 경우 Datadog이 스캐너를 자동으로 업데이트하므로 별도의 조치를 취할 필요가 없습니다. 자세한 내용은 [스캐너 실행 위치 선택][4]을 참조하세요.

스캐너 인스턴스는 24시간마다 교체되며 배포 시 고정된 스캐너 버전의 최신 패치 릴리스를 설치합니다. 새 스캐너 버전, 권한 변경 사항 및 인프라 수정 사항을 적용하려면 배포를 업데이트하세요.

<div class="alert alert-warning">배포에서 스캐너 버전을 재정의하지 마세요( <code>ScannerVersion</code> CloudFormation 매개변수,  <code>scanner_version</code> Terraform 변수 또는  <code>DD_AGENTLESS_VERSION</code> 사용자 지정 cloud-init 스크립트에서). 각 템플릿 및 모듈 릴리스는 권장 스캐너 버전을 설정합니다. 버전을 고정하면 템플릿이나 모듈을 업데이트한 후에도 스캐너가 업데이트를 받지 못합니다. 이미 설정한 경우 제거하여 기본값이 적용되도록 하세요.</div>

## CloudFormation 스택 업데이트 {#update-the-cloudformation-stack}

새로운 기능과 버그 수정 사항이 출시될 때 이를 이용할 수 있도록 CloudFormation 스택을 정기적으로 업데이트하는 것이 좋습니다.

1. AWS 콘솔에 로그인하고 CloudFormation Stacks 페이지로 이동합니다.
1. 상위 {{< ui >}}DatadogIntegration{{< /ui >}} 스택을 확장하여 중첩된 하위 스택을 표시합니다. {{< ui >}}DatadogIntegration-DatadogAgentlessScanning-...{{< /ui >}} 하위 스택을 선택하고 {{< ui >}}Update{{< /ui >}}를 클릭한 다음 {{< ui >}}Update nested stack{{< /ui >}}을 클릭합니다.
1. {{< ui >}}Replace existing template{{< /ui >}}을 클릭합니다.
1. 다음 S3 URL `https://datadog-cloudformation-template-quickstart.s3.amazonaws.com/aws/<VERSION>/datadog_agentless_scanning.yaml`에서 `<VERSION>`을 [aws_quickstart/version.txt][1]에 있는 버전으로 바꿉니다. 해당 URL을 {{< ui >}}Amazon S3 URL{{< /ui >}} 필드에 붙여넣습니다.
1. {{< ui >}}Next{{< /ui >}}를 클릭하여 다음 몇 페이지를 수정하지 않고 넘어간 다음 양식을 제출합니다.

## Terraform 모듈 업데이트 {#update-the-terraform-module}

Agentless Scanner 모듈에 대한 `source` 참조를 최신 릴리스로 업데이트하세요. 최신 버전은 [GitHub 릴리스][2]에서 찾을 수 있습니다.

사용 예시는 [GitHub 리포지토리][3]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/cloudformation-template/blob/master/aws_quickstart/version.txt
[2]: https://github.com/DataDog/terraform-module-datadog-agentless-scanner/releases
[3]: https://github.com/DataDog/terraform-module-datadog-agentless-scanner/tree/main/examples
[4]: /ko/security/cloud_security_management/setup/agentless_scanning#choose-where-scanners-run
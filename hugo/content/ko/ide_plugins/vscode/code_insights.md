---
further_reading:
- link: /security/code_security/
  tag: 설명서
  text: Code Security에 대해 자세히 알아보기
- link: /tests/explorer/
  tag: 설명서
  text: Test Optimization에 대해 더 알아보기
title: Code Insights
type: documentation
---
## 개요 {#overview}

**Code Insights**는 [Code Security][2]에서 보고한 코드베이스와 관련된 코드 및 라이브러리 취약점에 대한 정보를 제공합니다.

이 확장 프로그램은 코드의 취약점을 색상이 있는 물결선으로 식별하며, 해당 줄 위로 마우스를 가져가면 자세한 내용을 볼 수 있습니다.

{{< img src="/ide_plugins/vscode/code-insights-inline-hover.mp4" alt="인라인 코드 인사이트 위로 마우스 가져가기" style="width:100%" video=true >}}

Datadog 사이드바의 **Code Insights** 뷰에는 리포지토리에서 발견된 모든 문제가 나열됩니다. 항목을 선택하여 전체 인사이트를 확인하세요. 링크를 사용하여 관련 소스 코드나 Datadog의 인사이트를 여세요.

코드 인사이트를 종류, 파일, 우선순위 또는 서비스별로 그룹화할 수 있습니다. 개별 코드 인사이트를 무시하고 필터를 설정하여 가장 관심 있는 인사이트만 볼 수도 있습니다.

{{< img src="/ide_plugins/vscode/code-insights-2.png" alt="Code insights 보기." style="width:100%;" >}}

현재 편집기에서 열려 있는 파일에 대한 특정 인사이트를 보려면 IDE의 파일 탐색기에서 **File Insights** 뷰를 확인하세요. 이 뷰에는 [Code Security][4]가 파일 내에서 발견한 문제도 나열됩니다.

{{< img src="/ide_plugins/vscode/file_insights_view.mp4" alt="File Insights 뷰" style="width:100%" video=true >}}

Code Insights는 [Test Optimization][3]에서 감지한 불안정한 테스트도 보여줍니다. 이 인사이트 유형은 제한적으로 지원됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /ko/security/code_security/
[3]: /ko/tests/explorer/
[4]: /ko/ide_plugins/vscode/code_security/
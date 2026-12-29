---
cascade:
  site_support_id: rum_cpp
description: C 및 C++ 애플리케이션에서 RUM 및 Error Tracking 데이터를 수집하세요.
further_reading:
- link: /real_user_monitoring/application_monitoring/cpp/advanced_configuration
  tag: 설명서
  text: RUM C / C++ 고급 구성
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: 소스 코드
  text: dd-sdk-cpp의 소스 코드
- link: /real_user_monitoring
  tag: 설명서
  text: Datadog RUM 탐색하기
title: C / C++ 모니터링
---
## 개요 {#overview}

Datadog Real User Monitoring(RUM)을 사용하면 애플리케이션의 개별 사용자에 대한 실시간 성능과 사용자 활동을 시각화하고 분석할 수 있습니다.

## C / C++ 애플리케이션 모니터링 시작 {#start-monitoring-c-c-applications}

C / C++용 RUM을 시작하려면 애플리케이션을 생성하고 C++ SDK를 구성하세요.

{{< whatsnext desc="이 섹션에는 다음 주제가 포함되어 있습니다.">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=cpp">}}<u>설정</u>: C++ SDK를 설정하고 Datadog으로 데이터를 전송하는 방법을 알아보세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/cpp/error_tracking">}}<u>크래시 리포팅</u>: 크래시 리포팅을 추가하고 난독화가 해제된 스택 추적을 확인하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp">}}<u>고급 구성</u>: 추적 동의, 사용자 지정 속성, 샘플링 및 이벤트 저장소를 구성하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/data_collected/?platform=cpp">}}<u>수집된 데이터</u>: RUM C++ SDK에서 수집한 데이터를 검토하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration">}}<u>고급 빌드 구성</u>: CMake가 아닌 프로젝트용 SDK를 빌드하고 빌드 옵션을 구성하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=cpp">}}<u>문제 해결</u>: 일반적인 빌드, 링크 및 런타임 문제.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/cpp/supported_versions">}}<u>지원되는 버전</u>: 지원되는 컴파일러, 운영 체제 및 아키텍처.{{< /nextlink >}}
{{< /whatsnext >}}
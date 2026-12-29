---
description: Electron 애플리케이션에 Error Tracking을 설정하여 메인 프로세스 및 렌더러 오류에 대한 읽기 쉬운 스택 추적을
  확인하세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: 설명서
  text: Error Tracking 시작하기
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: 설명서
  text: 탐색기에서 Error Tracking 데이터 시각화
- link: /real_user_monitoring/guide/upload-javascript-source-maps/
  tag: 설명서
  text: JavaScript 소스 맵 업로드
- link: https://github.com/DataDog/datadog-ci
  tag: 소스 코드
  text: datadog-ci
- link: https://github.com/DataDog/electron-sdk
  tag: 소스 코드
  text: electron-sdk용 소스 코드
title: Electron 충돌 보고 및 Error Tracking
---
## 개요 {#overview}

Electron 애플리케이션에서 Error Tracking을 활성화하여 [Error Tracking][1]에서 오류와 충돌을 찾아내고, 분류하고, 디버깅하세요. 오류는 중복이 제거되고 이슈로 그룹화되어 가장 영향력이 큰 문제를 우선적으로 해결하는 데 도움이 됩니다.

Electron SDK는 다음을 수집합니다.

- 메인 프로세스의 포착되지 않은 오류.
- 네이티브 충돌. SDK는 충돌 보고서를 로컬에 저장하고 애플리케이션이 다음에 실행될 때 전송합니다.
- `addError`을 사용하여 수동으로 보고하는 오류.

Browser SDK는 렌더러 프로세스에서 오류를 수집합니다.

## 설정 {#setup}

아직 RUM Electron SDK를 설정하지 않았다면 [설정 지침][2]을 따르세요. 오류 및 충돌 수집은 메인 프로세스에서 SDK가 초기화된 후 활성화됩니다.

처리된 오류를 보고하고 읽기 쉬운 스택 추적을 위해 소스 맵을 업로드하려면 [오류 및 충돌 추적][3]을 참조하세요.

## 제한 사항 {#limitations}

네이티브 확장(네이티브 Node.js 모듈 및 애드온)의 심볼은 지원되지 않으므로, 이러한 모듈의 프레임은 네이티브 충돌 보고서에서 심볼화되지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[2]: /ko/real_user_monitoring/setup/install/?platform=electron
[3]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron
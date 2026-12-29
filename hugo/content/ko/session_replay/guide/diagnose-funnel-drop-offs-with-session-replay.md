---
description: Product Analytics와 Session Replay를 함께 사용하여 사용자가 전환 퍼널에서 이탈하는 이유를 파악하고
  수정 사항을 확인하세요.
further_reading:
- link: https://docs.datadoghq.com/real_user_monitoring/session_replay/
  tag: 설명서
  text: Session Replay
- link: https://docs.datadoghq.com/product_analytics/
  tag: 설명서
  text: Product Analytics
title: Session Replay로 퍼널 이탈 진단
---
## 개요 {#overview}

전환 퍼널은 사용자가 어디에서 이탈하는지 보여주지만, 항상 그 이유를 알려주지는 않습니다. 근본 원인은 레이아웃 문제, 타사 오버레이 또는 특정 장치에서의 렌더링 문제일 수 있습니다. 이러한 문제는 오류 로그에 나타나지 않으며 정확한 조건을 일치시키지 않으면 재현하기 어렵습니다.

이 가이드는 [Product Analytics][1]와 [Session Replay][2]를 결합하여 퍼널 이탈을 진단하는 워크플로를 안내합니다. Product Analytics는 누가 이탈하는지 좁혀주고, Session Replay는 그들이 정확히 무엇을 경험했는지 보여줍니다.

## Product Analytics에서 이탈 지점 포착 {#spot-the-drop-in-product-analytics}

이 예시에서 Product Analytics의 퍼널은 캠페인 랜딩 페이지의 각 단계(랜딩 페이지, CTA 클릭, 흐름 완료, 전환)를 추적합니다.

{{< img src="real_user_monitoring/session_replay/guides/spot-the-drop.png" alt="랜딩 페이지 단계에서 5일 동안 전환율이 약 60%에서 35%로 떨어지는 것을 보여주는 Product Analytics의 퍼널 차트" style="width:100%;" >}}

지난 5일 동안 랜딩 페이지에서 CTA 단계로의 전환율이 약 60%에서 35%로 떨어졌습니다. 후속 단계는 안정적이므로 문제를 특정할 수 있습니다. 즉, 사용자가 버튼을 클릭하지 않고 랜딩 페이지를 떠납니다.

## 세그먼트로 영향을 받는 사용자 집단 특정 {#segment-to-isolate-the-affected-population}

퍼널을 장치 유형 및 지역별로 세그먼트화하여 패턴을 파악하세요.

{{< img src="real_user_monitoring/session_replay/guides/shopist-dropoffs.png" alt="랜딩 페이지 단계에서 데스크톱 전환은 안정적이지만 모바일 및 태블릿 사용자에게서 상당한 이탈이 발생하는 것을 보여주는 장치 유형별 세그먼트화된 퍼널 차트" style="width:100%;" >}}

데스크톱 전환은 변함이 없습니다. 이탈은 특정 EU 지역의 모바일 및 태블릿 사용자에게 집중되어 있습니다. 이것으로 범위가 잘 지정된 코호트가 정의되지만, 퍼널만으로는 해당 사용자가 페이지에서 무엇을 경험했는지 설명할 수 없습니다.

## Session Replay에서 영향을 받는 세션 시청 {#watch-the-affected-sessions-in-session-replay}

퍼널에서 영향을 받는 코호트로 필터링된 Session Replay로 직접 이동하세요. 리플레이를 시청하기 전에 데드 클릭 및 레이지 클릭 [불편 신호][3]가 감지된 세션을 확인하여 사용자가 어디에서 불편을 겪는지 파악하세요.

{{< img src="real_user_monitoring/session_replay/guides/affected-sessions.png" alt="가구 소매업체의 랜딩 페이지를 보여주는 모바일 장치의 Session Replay로, 쿠키 동의 배너가 주요 클릭 유도 버튼을 가리고 있습니다." style="width:100%;" >}}

이 예시에서 리플레이는 지역 개인정보 보호 규정에 의해 트리거된 쿠키 동의 배너 아래에 숨겨진 CTA 버튼을 보여줍니다. 사용자는 페이지를 읽고 배너를 닫지 않으며, 명확한 다음 단계를 보지 못하고 떠납니다. 몇 개의 추가 리플레이를 통해 패턴을 확인했으며, 오류나 성능 문제는 나타나지 않았습니다. 이는 순전히 시각적인 문제로, 텔레메트리로는 보이지 않으며 정확한 장치 및 지역 조건을 일치시키지 않으면 재현이 불가능합니다.

근본 원인이 즉각적으로 명확하지 않은 긴 세션의 경우, AI가 생성한 리플레이 요약을 통해 전체 리플레이를 시청하지 않고도 주요 마찰 지점을 파악할 수 있습니다.

## 증거 공유 및 수정 사항 확인 {#share-the-evidence-and-verify-the-fix}

배너가 CTA를 가리는 정확한 시점으로 타임스탬프가 지정된 리플레이 링크를 공유하세요. 이렇게 하면 엔지니어링 팀에 모호한 전환율 하락 대신 구체적이고 재현 가능한 보고서를 제공할 수 있습니다.

수정 사항이 배포된 후 동일한 퍼널을 모니터링하여 영향을 받은 코호트의 클릭률이 기준치로 돌아오는지 확인하세요.

## 퍼널 진단을 위한 반복 가능한 워크플로 {#repeatable-workflow-for-funnel-diagnosis}

퍼널 지표가 변동하고 원인이 즉시 명확하지 않을 때마다 이 워크플로를 사용하세요.

1. Product Analytics에서 하락을 감지하고 영향을 받은 단계를 파악합니다.
2. 장치, 지역, 브라우저 또는 기타 속성별로 퍼널을 세분화하여 영향을 받는 사용자를 특정합니다.
3. 영향을 받은 코호트의 Session Replay를 시청합니다.
4. 세션에서 관찰한 내용을 바탕으로 근본 원인을 파악합니다.
5. 수정을 담당하는 팀과 리플레이를 공유한 다음 동일한 퍼널에서 복구 여부를 확인합니다.

이 접근 방식은 다양한 퍼널 유형에 적용됩니다.

- **온보딩**: 사용자가 '첫 번째 통합 연결' 단계에서 이탈합니다. 리플레이를 보면 사용자가 이해하지 못하는 권한 모달이 나타나면 액세스 권한을 부여하는 대신 탭을 닫는 것으로 확인됩니다.
- **결제**: 특정 브라우저에서 완료율이 떨어집니다. 리플레이를 보면 결제 제공업체의 iframe이 로드되지 않아 오류 메시지 없이 빈 양식만 표시되는 것으로 확인됩니다.
- **기능 도입**: 새로운 기능이 출시 후 정체됩니다. 리플레이를 보면 사용자가 이를 열었다가 안내가 없는 빈 화면을 보고 즉시 닫는 것으로 확인됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/product_analytics/
[2]: /ko/session_replay/
[3]: /ko/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=browser
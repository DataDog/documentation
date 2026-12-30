## 뷰 자동 추적 {% #automatically-track-views %}

C++ SDK는 뷰를 자동으로 추적하지 않습니다. 다음 섹션에 설명된 대로 뷰를 수동으로 추적하세요.

## 뷰 수동 추적 {% #manually-track-views %}

RUM 세션은 뷰로 구성되며, 각 뷰는 애플리케이션에서 사용자에게 표시되는 별도의 화면, 장면 또는 상태를 나타냅니다. 모든 작업, 리소스 및 오류는 현재 뷰와 연결됩니다.

각 뷰에는 애플리케이션 내에서 해당 뷰를 고유하게 식별하는 문자열 `key`이 있습니다. 선택 사항인 `name` 항목은 Datadog UI에서 사람이 읽을 수 있는 레이블을 제공하며, 생략하면 `name`의 기본값은 `key`의 값으로 설정됩니다. 한 번에 하나의 뷰만 활성화되며, `StartView`을 실행하면 이전 뷰가 암시적으로 중지됩니다.

{% tabs %}
{% tab label="C++" %}

```cpp
// Begin tracking the main menu
rum->StartView("main_menu", "Main Menu");

// Transition to a gameplay view — implicitly stops "main_menu"
rum->StartView("gameplay_level1", "Level 1");

// Explicitly stop a view
rum->StopView("gameplay_level1");
```

{% /tab %}
{% tab label="C" %}

```c
/* Begin tracking the main menu */
dd_rum_start_view(rum, "main_menu", "Main Menu", NULL);

/* Transition to a gameplay view — implicitly stops "main_menu" */
dd_rum_start_view(rum, "gameplay_level1", "Level 1", NULL);

/* Explicitly stop a view */
dd_rum_stop_view(rum, "gameplay_level1", NULL);
```

{% /tab %}
{% /tabs %}

수집된 속성에 대한 자세한 내용은 [수집된 데이터][1]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=cpp#view

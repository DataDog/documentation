## 긴 작업 추적 {% #track-long-tasks %}

C++ SDK는 UI 지연 시간을 자동으로 측정하지 않습니다. 애플리케이션의 메인 스레드가 차단되어 있던 시간을 보고하려면 작업의 지속 시간을 지정하여 `AddLongTask` 호출하세요. 긴 작업은 현재 뷰의 컨텍스트에 기록됩니다.

```cpp
#include <chrono>

auto start = std::chrono::steady_clock::now();
// ... work that blocks the main thread
auto duration = std::chrono::steady_clock::now() - start;

if (duration > std::chrono::milliseconds(100)) {
    rum->AddLongTask(std::chrono::duration_cast<std::chrono::nanoseconds>(duration));
}
```

`AddLongTask`에 전달하는 지속 시간은 `std::chrono::nanoseconds` 형식이어야 하며 양수여야 합니다. 두 번째 인수로 사용자 지정 속성을 전달할 수도 있습니다.

뷰 로딩 시간, Time to Network Settled, Interaction to Next View 및 모바일 바이탈은 C++ SDK에서 사용할 수 없습니다.

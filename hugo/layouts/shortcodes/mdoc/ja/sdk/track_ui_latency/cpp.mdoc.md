## ロングタスクを追跡する {% #track-long-tasks %}

C++ SDK は UI の遅延を自動的に測定しません。アプリケーションのメインスレッドがブロックされた期間を報告するには、タスクの継続時間を指定して `AddLongTask` を呼び出します。ロングタスクは、現在のビューのコンテキストで記録されます。

```cpp
#include <chrono>

auto start = std::chrono::steady_clock::now();
// ... work that blocks the main thread
auto duration = std::chrono::steady_clock::now() - start;

if (duration > std::chrono::milliseconds(100)) {
    rum->AddLongTask(std::chrono::duration_cast<std::chrono::nanoseconds>(duration));
}
```

`AddLongTask` は継続時間を `std::chrono::nanoseconds` として受け取り、その値は正である必要があります。第 2 引数としてカスタム属性を渡すこともできます。

View loading time、Time to Network Settled、Interaction to Next View、mobile vitals は C++ SDK では利用できません。

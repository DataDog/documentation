## 수동 추적 {% #manual-tracking %}

C++ SDK는 애플리케이션 시작을 자동으로 측정하지 않습니다. 두 시점을 모두 직접 보고합니다. 이 API들은 C++ SDK 버전 0.6.0 이상이 필요합니다.

- 애플리케이션이 처음으로 상호작용 가능한 프레임을 표시할 때 `ReportAppDisplayInitialized()`를 호출합니다. SDK는 프로세스 시작부터 이 호출까지의 시간을 초기 표시 시간(TTID)으로 보고합니다.
- 애플리케이션이 완전히 로드되어 상호작용할 수 있게 되면 `ReportAppFullyDisplayed()`를 호출합니다. SDK는 프로세스 시작부터 이 호출까지의 시간을 전체 표시 시간(TTFD)으로 보고합니다.

```cpp
// After the first interactive frame is presented
rum->ReportAppDisplayInitialized();

// After the application is fully loaded and interactive
rum->ReportAppFullyDisplayed();
```

각 메서드를 최대 한 번만 호출합니다. 이후 호출은 무시됩니다.

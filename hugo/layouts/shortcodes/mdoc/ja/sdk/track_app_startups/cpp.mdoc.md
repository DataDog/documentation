## 手動トラッキング {% #manual-tracking %}

C++ SDK は、アプリケーションの起動を自動的に測定しません。両方のマイルストーンを報告します。これらの API には、C++ SDK バージョン 0.6.0 以降が必要です。

- アプリケーションが最初のインタラクティブなフレームを表示したときに、`ReportAppDisplayInitialized()` を呼び出します。SDK は、プロセス起動からこの呼び出しまでの時間を、初期表示時間 (TTID) として報告します。
- アプリケーションの読み込みが完了し、操作可能になったときに、`ReportAppFullyDisplayed()` を呼び出します。SDK は、プロセス起動からこの呼び出しまでの時間を、完全表示時間 (TTFD) として報告します。

```cpp
// After the first interactive frame is presented
rum->ReportAppDisplayInitialized();

// After the application is fully loaded and interactive
rum->ReportAppFullyDisplayed();
```

各メソッドは最大 1 回だけ呼び出します。それ以降の呼び出しは無視されます。

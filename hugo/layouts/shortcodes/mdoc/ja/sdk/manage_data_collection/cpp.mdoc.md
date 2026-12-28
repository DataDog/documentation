トラッキングの同意を設定するには、[Datadog SDK のインストール][1] の **トラッキングの同意を設定する（GDPR 準拠）** ステップを参照してください。

### 現在のセッションを停止する{% #stop-the-current-session %}

現在の RUM (リアルユーザーモニタリング) セッションを明示的に終了するには、`StopSession` を呼び出します。`StartView()`、`StartAction()`、または `AddAction()` を次に呼び出すと、新しいセッションが自動的に開始されます。新しいセッションがアクションによってトリガーされた場合、前のセッションの最後にアクティブだったビューが新しいセッションで再開されます。

{% tabs %}
{% tab label="C++" %}

```cpp
rum->StopSession();
```

{% /tab %}
{% tab label="C" %}

```c
dd_rum_stop_session(rum);
```

{% /tab %}
{% /tabs %}

### SDK の停止{% #stop-the-sdk %}

{% tabs %}
{% tab label="C++" %}

C++ では、`Core` と `Rum` は `std::shared_ptr` 参照として管理されます。SDK はコアへの最後の参照が解放されると自動的に停止するため、一般的な使用において明示的なクリーンアップは不要です。

スコープ外になる前に SDK を停止するには、`Stop()` を明示的に呼び出します:

```cpp
core->Stop();
```

{% /tab %}
{% tab label="C" %}

C API では、明示的なリソース管理が必要です。C API を通じて作成されたすべてのオブジェクトに対して、対応する破棄関数を呼び出します。`dd_core_stop` を呼び出してすべてのバックグラウンドアクティビティを停止し、各機能を解放してから、コアを解放します:

```c
dd_core_stop(core);
dd_rum_destroy(rum);
dd_core_destroy(core);
```

{% /tab %}
{% /tabs %}

[1]: /ja/real_user_monitoring/setup/install/?platform=cpp

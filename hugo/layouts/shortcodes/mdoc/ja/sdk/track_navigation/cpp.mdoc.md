## ビューを自動的に追跡する {% #automatically-track-views %}

C++ SDK (ソフトウェア開発キット) はビューを自動的に追跡しません。次のセクションで説明するように、ビューを手動で追跡します。

## ビューを手動で追跡する {% #manually-track-views %}

RUM (リアルユーザーモニタリング) セッションはビュー単位で構成され、各ビューはアプリケーション内のユーザーに表示される個別の画面、シーン、または状態を表します。すべてのアクション、リソース、およびエラーは、現在のビューに関連付けられます。

各ビューには、そのビューをアプリケーション内で一意に識別する文字列 `key` があります。オプションの `name` は Datadog UI で人が読めるラベルを提供し、省略すると `name` はデフォルトで `key` の値になります。一度にアクティブになるビューは 1 つだけで、`StartView` は前のビューを暗黙的に停止します。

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

収集される属性については、[収集データ][1] を参照します。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=cpp#view

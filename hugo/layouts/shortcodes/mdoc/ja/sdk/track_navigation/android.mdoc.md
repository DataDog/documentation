## ビューを自動的に追跡する {% #automatically-track-views %}

{% alert level="info" %}
アプリケーションで Jetpack Compose を使用している場合、Compose で構築されたビューには専用の Compose ライブラリが必要です。[Jetpack Compose](/real_user_monitoring/setup/additional_plugins/?platform=android#jetpack-compose)を参照します。
{% /alert %}

ビュー（アクティビティやフラグメントなど）を自動的に追跡するには、初期化時に追跡戦略を提供します。アプリケーションのアーキテクチャに応じて、以下のいずれかの戦略を選択できます。

`ActivityViewTrackingStrategy`
: アプリケーション内のすべてのアクティビティが、個別のビューと見なされます。

`FragmentViewTrackingStrategy`
: アプリケーション内のすべてのフラグメントが、個別のビューと見なされます。

`MixedViewTrackingStrategy`
: アプリケーション内のすべてのアクティビティまたはフラグメントが、個別のビューと見なされます。

`NavigationViewTrackingStrategy`
: Android Jetpack Navigation ライブラリのユーザーに推奨されます。各ナビゲーション先は、個別のビューと見なされます。

例えば、各フラグメントを個別のビューとして設定するには、[RUM を有効にする][1]際に以下の設定を使用します。

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  .useViewTrackingStrategy(FragmentViewTrackingStrategy(...))
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
 .useViewTrackingStrategy(new FragmentViewTrackingStrategy(...))
 .build();
```

{% /tab %}
{% /tabs %}


`ActivityViewTrackingStrategy`、`FragmentViewTrackingStrategy`、または`MixedViewTrackingStrategy`の場合、コンストラクターで`ComponentPredicate`の実装を提供することで、どの`Fragment`または`Activity`を RUM ビューとして追跡するかをフィルタリングできます。

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  .useViewTrackingStrategy(
    ActivityViewTrackingStrategy(
      trackExtras = true,
      componentPredicate = object : ComponentPredicate<Activity> {
        override fun accept(component: Activity): Boolean {
            return true
        }

        override fun getViewName(component: Activity): String? = null
      })
    )
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .useViewTrackingStrategy(new ActivityViewTrackingStrategy(
        true,
        new ComponentPredicate<Activity>() {
            @Override
            public boolean accept(Activity component) {
                return true;
            }

            @Override
            public String getViewName(Activity component) {
                return null;
            }
        }
    ))
    .build();
```

{% /tab %}
{% /tabs %}

**注**: デフォルトでは、ライブラリは`ActivityViewTrackingStrategy`を使用します。ビューを手動でのみ追跡するには、`.useViewTrackingStrategy(null)`で自動追跡を無効にしてから、`startView`メソッドと`stopView`メソッドを自分で呼び出してビューを送信します。`.useViewTrackingStrategy(null)`を省略した場合、デフォルトのアクティビティ追跡は有効なままになります。

## ビューを手動で追跡する {% #manually-track-views %}

[ビューの自動追跡](#automatically-track-views)に加えて、`onResume()`ライフサイクルにおいて特定のビュー（アクティビティやフラグメントなど）が表示され、対話可能になったときに、それらを個別に追跡することもできます。ビューが表示されなくなったら、追跡を停止します。多くの場合、このメソッドは最前面の`Activity`または`Fragment`で呼び出す必要があります: 

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
fun onResume() {
    GlobalRumMonitor.get().startView(viewKey, viewName, viewAttributes)
}

fun onPause() {
    GlobalRumMonitor.get().stopView(viewKey, viewAttributes)
}
```

{% /tab %}
{% tab label="Java" %}

```java
public void onResume() {
    GlobalRumMonitor.get().startView(viewKey, viewName, viewAttributes);
}

public void onPause() {
    GlobalRumMonitor.get().stopView(viewKey, viewAttributes);
}
```

{% /tab %}
{% /tabs %}

収集される属性については、[収集されるデータ][2]を参照します。

## ビューのインストルメンテーションとアプリのライフサイクル {% #views-instrumentation-versus-app-life-cycle %}

Android RUM SDK は、アクティビティ、フラグメント、ナビゲーション先などの [ビューを自動的に追跡する](#automatically-track-views)ためのさまざまな戦略を提供します。RUM API を直接呼び出すことで、手動でビューを追跡することもできます。ビューが開始または停止する正確なタイミングは、選択した追跡戦略または手動インストルメンテーションによって異なります: 

- アクティビティ (`ActivityViewTrackingStrategy`): この戦略を使用する場合、SDK はアクティビティがフォアグラウンドに入ったとき (`onResume`) に RUM ビューを自動的に開始し、アクティビティがフォアグラウンドから離れたとき (`onPause`) に停止します。
- フラグメント (`FragmentViewTrackingStrategy`): アプリケーション内の各 `Fragment` は、個別の RUM ビューとして追跡されます。SDK は、フラグメントの `onResume` ライフサイクルメソッドでビューを開始し、`onPause` で停止します。
- 混合 (`MixedViewTrackingStrategy`): アクティビティとフラグメントは、それぞれのライフサイクルイベント (`onResume` および `onPause`) に基づいて、個別の RUM ビューになります。
- ナビゲーション (`NavigationViewTrackingStrategy`): 各ナビゲーション先は個別の RUM ビューとして扱われるため、ビューの境界はグラフ内のナビゲーションイベントと一致します。
- 手動ビュー追跡: [ビューを手動で追跡する](#manually-track-views)際に`GlobalRumMonitor` API を使用すると、ビューは `startView(...)` メソッドを呼び出した瞬間に開始され、`stopView()` メソッドを呼び出したときに停止します。

アプリケーションがバックグラウンドに移行すると(ユーザーがホームボタンを押したり、アプリを切り替えたりした場合など)、RUM は自動的に現在のビューを停止します。その結果、アプリがバックグラウンドにある間はアクティブなビューは存在しません。RUM のデータモデルではイベントを関連付けてキャプチャするためにアクティブなビューが必要となるため、バックグラウンドで生成されたイベントはデフォルトでスキップされます。これらのイベントをキャプチャするには、[バックグラウンドイベントの追跡](/real_user_monitoring/setup/enable_rum/track_background_events/?platform=android)ページを参照します。

**注**: ビューを手動で追跡している場合は、アプリがフォアグラウンドから離れたときにビューを停止するかどうかを設定する必要があります。

[1]: /ja/real_user_monitoring/setup/enable_rum/?platform=android
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=android#view-attributes

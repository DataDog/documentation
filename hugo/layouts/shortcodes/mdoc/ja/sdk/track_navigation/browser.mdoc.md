## ビューを自動的に追跡する {% #automatically-track-views %}

デフォルトでは、Browser SDK はページ URL パスが変更されるたびに新しいビューを追跡します。ほとんどのサイトでは、設定不要で各ページの読み込みが自動的に追跡されます。

RUM Browser SDK は、ユーザーがアクセスする新しいページごと、またはページ URL が変更されるたびに(シングルページアプリケーションの場合)、[ビューイベント][1] を生成します。ビュー名は現在のページ URL から生成され、可変 ID は自動的に除外されます。少なくとも 1 つの数字を含むパスセグメントは、可変 ID と見なされます。たとえば、`/dashboard/1234` と `/dashboard/9a` は `/dashboard/?` になります。

## ビューを手動で追跡する {% #manually-track-views %}

画面間で URL が常に変更されるわけではないシングルページアプリケーションの場合、または独自のビュー名を使用したい場合は、ビューを手動で追跡します。[バージョン 2.17.0][2] 以降、デフォルトの RUM ビュー名を上書きし、チームが所有する専用サービスにビューを割り当てることができます。

1.  RUM Browser SDK の初期化時に、`trackViewsManually` を `true` に設定します。

   {% tabs %}
   {% tab label="NPM" %}

   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.init({
         ...,
         trackViewsManually: true,
         ...
   });
   ```

   {% /tab %}
   {% tab label="CDN 非同期" %}

   ```javascript
   window.DD_RUM.onReady(function() {
         window.DD_RUM.init({
            ...,
            trackViewsManually: true,
            ...
         })
   })
   ```

   {% /tab %}
   {% tab label="CDN sync" %}

   ```javascript
   window.DD_RUM &&
         window.DD_RUM.init({
            ...,
            trackViewsManually: true,
            ...
         });
   ```

   {% /tab %}
   {% /tabs %}

2.  新しいページへの移動やルートの変更のたびに、`startView()` を使用してビューを開始します。RUM データは、ビューの開始時に収集されます。

   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.startView('checkout')
   ```

React、Angular、Vue、またはその他のフロントエンドフレームワークを使用している場合、Datadog では、ビューがルートの変更と一致するように、フレームワークのルーターから `startView()` を呼び出すことを推奨しています。

### ビューのサービス、バージョン、コンテキストを定義する {% #define-the-view-service-version-and-context %}

[バージョン 4.13.0][3] 以降、`startView()` にオブジェクトを渡すことで、ビュー名、および必要に応じて関連するサービスとバージョンを定義できます: 

- **ビュー名**: デフォルトはページURLパスです。
- **サービス**: デフォルトは、RUM アプリケーションの作成時に指定されたデフォルトサービスです。
- **バージョン**: デフォルトは、RUM アプリケーションの作成時に指定されたデフォルトバージョンです。

```javascript
datadogRum.startView({
  name: 'checkout',
  service: 'purchase',
  version: '1.2.3'
})
```

[バージョン 5.28.0][4] 以降、`context` オブジェクトを `startView()` に渡すこともできます。コンテキストは、ビューとその子イベント(アクション、エラー、タイミングなど)に追加されます。ビューの開始後にビューコンテキストを追加または置換するには、[ビュー属性の追加][5] を参照してください。

収集される属性については、[収集されるデータ](/real_user_monitoring/setup/data_collected/?platform=browser#view-timing-attributes)を参照してください。

[1]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v2170
[3]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v4130
[4]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v5280
[5]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-view-attributes

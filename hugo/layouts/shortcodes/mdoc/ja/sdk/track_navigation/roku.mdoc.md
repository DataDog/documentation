## ビューを自動的に追跡する {% #automatically-track-views %}

Roku SDK はビューを自動的に追跡しません。次のセクションで説明するように、ビューを手動で追跡します。

## ビューを手動で追跡する {% #manually-track-views %}

[ユーザーセッション][1] を論理的なステップに分割するには、次のコードを使用してビューを開始します。チャンネル内の新しい画面への移動はすべて、新しいビューに対応させる必要があります。

```vb.net
    viewName = "VideoDetails"
    viewUrl = "components/screens/VideoDetails.xml"
    m.global.datadogRumAgent.callfunc("startView", viewName, viewUrl)
```

収集される属性については、[収集されるデータ][2] を参照します。

[1]: /ja/real_user_monitoring/rum_terms_and_concepts/
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=roku#view-attributes

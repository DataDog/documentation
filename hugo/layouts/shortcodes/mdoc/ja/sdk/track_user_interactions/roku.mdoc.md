## ユーザーの操作を自動的に追跡 {% #automatically-track-user-interactions %}

Roku SDK は、ユーザーの操作を自動的には追跡しません。次のセクションで説明するように、アクションを手動で追跡します。

## アクションを手動で追跡し、カスタムイベントを送信 {% #manually-track-actions-and-send-custom-events %}

RUM(リアルユーザーモニタリング) アクションは、ユーザーがチャンネルに対して行う操作を表します。アクションを Datadog に転送するには、次のようにします。

```vb.net
    targetName = "playButton" ' the name of the SG Node the user interacted with
    actionType = "click" ' the type of interaction, should be one of "click", "back", or "custom"
    m.global.datadogRumAgent.callfunc("addAction", { target: targetName, type: actionType})
```

収集される属性については、[収集されるデータ][1] を参照してください。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=roku#action-timing-attributes

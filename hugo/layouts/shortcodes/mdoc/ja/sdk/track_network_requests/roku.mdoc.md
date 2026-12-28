## 自動リソース収集 {% #automated-resource-collection %}

`roUrlTransfer` ノードで行われる同期リクエストには、Datadog の `datadogroku_DdUrlTransfer` ラッパーを使用してリソースを自動的に追跡します。このラッパーは`roUrlTransfer`コンポーネントのほとんどの機能をサポートしていますが、非同期ネットワーク呼び出しはサポートしていません。

```text
ddUrlTransfer = datadogroku_DdUrlTransfer(m.global.datadogRumAgent)
ddUrlTransfer.SetUrl(url)
ddUrlTransfer.EnablePeerVerification(false)
ddUrlTransfer.EnableHostVerification(false)
result = ddUrlTransfer.GetToString()
```

## 手動リソース収集 {% #manual-resource-collection %}

非同期の`roUrlTransfer`リクエストは自動的に計測されません。`roUrlEvent` を `addResource` に転送して、リソースを手動で追跡します: 

```text
sub performRequest()
    m.port = CreateObject("roMessagePort")
    request = CreateObject("roUrlTransfer")
    ' setup the node url, headers, …

    timer = CreateObject("roTimespan")
    timer.Mark()
    request.AsyncGetToString()

    while (true)
        msg = wait(1000, m.port)
        if (msg <> invalid)
            if (type(msg) = "roUrlEvent")
                if (msg.GetInt() = 1) ' transfer complete
                    durationMs& = timer.TotalMilliseconds()
                    transferTime# = datadogroku_millisToSec(durationMs&)
                    httpCode = msg.GetResponseCode()
                    status = "ok"
                    if (httpCode < 0)
                        status = msg.GetFailureReason()
                    end if
                    resource = {
                        url: requestUrl
                        method: "GET"
                        transferTime: transferTime#
                        httpCode: httpCode
                        status: status
                    }
                    m.global.datadogRumAgent.callfunc("addResource", resource)
                end if
            end if
        end if
    end while
end sub
```

メディアストリーミングの場合は、`Video` または `Audio` ノードの `roSystemLog` から `roSystemLogEvent` を同じ方法で転送します: 

```text
sysLog = CreateObject("roSystemLog")
sysLog.setMessagePort(m.port)
sysLog.enableType("http.error")
sysLog.enableType("http.complete")

while(true)
    msg = wait(0, m.port)
    if (type(msg) = "roSystemLogEvent")
        m.global.datadogRumAgent.callfunc("addResource", msg.getInfo())
    end if
end while
```

収集される属性については、[収集されるデータ][1]を参照します。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=roku#resource-attributes

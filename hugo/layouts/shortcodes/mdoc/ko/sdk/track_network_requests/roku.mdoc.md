## 자동화된 리소스 수집 {% #automated-resource-collection %}

`roUrlTransfer` 노드를 사용한 동기식 요청의 경우, Datadog의 `datadogroku_DdUrlTransfer` 래퍼를 사용하여 리소스를 자동으로 추적하세요. 이 래퍼는 `roUrlTransfer` 구성 요소의 대부분 기능을 지원하지만, 비동기 네트워크 호출은 지원하지 않습니다.

```text
ddUrlTransfer = datadogroku_DdUrlTransfer(m.global.datadogRumAgent)
ddUrlTransfer.SetUrl(url)
ddUrlTransfer.EnablePeerVerification(false)
ddUrlTransfer.EnableHostVerification(false)
result = ddUrlTransfer.GetToString()
```

## 수동 리소스 수집 {% #manual-resource-collection %}

비동기 `roUrlTransfer` 요청은 자동으로 계측되지 않습니다. `roUrlEvent`을 `addResource`로 전달하여 리소스를 수동으로 추적하세요.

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

미디어 스트리밍의 경우, `Video` 또는 `Audio` 노드의 `roSystemLog`에서 `roSystemLogEvent`을 같은 방식으로 전달하세요.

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

수집된 속성에 대한 내용은 [수집된 데이터][1]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=roku#resource-attributes

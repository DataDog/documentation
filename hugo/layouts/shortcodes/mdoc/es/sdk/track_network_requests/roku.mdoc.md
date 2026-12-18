## Recopilación automatizada de recursos {% #automated-resource-collection %}

Para solicitudes síncronas realizadas con un nodo `roUrlTransfer`, utilice el wrapper `datadogroku_DdUrlTransfer` de Datadog para realizar el seguimiento del recurso automáticamente. Este wrapper admite la mayoría de las funciones del componente `roUrlTransfer`, pero no admite llamadas de red asíncronas.

```text
ddUrlTransfer = datadogroku_DdUrlTransfer(m.global.datadogRumAgent)
ddUrlTransfer.SetUrl(url)
ddUrlTransfer.EnablePeerVerification(false)
ddUrlTransfer.EnableHostVerification(false)
result = ddUrlTransfer.GetToString()
```

## Recopilación manual de recursos {% #manual-resource-collection %}

Las solicitudes `roUrlTransfer` asíncronas no se instrumentan automáticamente. Realice el seguimiento del recurso manualmente enviando el `roUrlEvent` a `addResource`:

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

Para el streaming de medios, envíe el `roSystemLogEvent` desde el `roSystemLog` de un nodo `Video` o `Audio` de la misma manera:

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

Para conocer los atributos recopilados, consulte [Datos recopilados][1].

[1]: /es/real_user_monitoring/setup/data_collected/?platform=roku#resource-attributes

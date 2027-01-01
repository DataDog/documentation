## Collecte automatisée des ressources {% #automated-resource-collection %}

Pour les requêtes synchrones effectuées avec un nœud `roUrlTransfer`, utilisez le wrapper `datadogroku_DdUrlTransfer` de Datadog pour suivre automatiquement la ressource. Ce wrapper prend en charge la plupart des fonctionnalités du composant `roUrlTransfer`, mais ne prend pas en charge les appels réseau asynchrones.

```text
ddUrlTransfer = datadogroku_DdUrlTransfer(m.global.datadogRumAgent)
ddUrlTransfer.SetUrl(url)
ddUrlTransfer.EnablePeerVerification(false)
ddUrlTransfer.EnableHostVerification(false)
result = ddUrlTransfer.GetToString()
```

## Collecte manuelle des ressources {% #manual-resource-collection %}

Les requêtes `roUrlTransfer` asynchrones ne sont pas instrumentées automatiquement. Suivez la ressource manuellement en transmettant le `roUrlEvent` à `addResource` :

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

Pour la diffusion multimédia en continu, transmettez `roSystemLogEvent` depuis le `roSystemLog` d'un nœud `Video` ou `Audio` de la même manière :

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

Pour les attributs collectés, consultez [Données collectées][1].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=roku#resource-attributes

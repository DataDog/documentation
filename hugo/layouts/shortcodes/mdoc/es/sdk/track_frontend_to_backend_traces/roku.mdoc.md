### Configuración {% #setup %}

**Nota**: La configuración de RUM y Traces utiliza datos de pago de APM en RUM, lo cual puede afectar su facturación de APM.

{% site-region region="gov,gov2" %}
{% alert level="danger" %}
RUM para Roku no está disponible en el {% region-param key="dd_datacenter" /%} sitio de Datadog.
{% /alert %}
{% /site-region %}

1. Configure [Monitoreo de RUM para Roku][1].

2. Utilice el componente `datadogroku_DdUrlTransfer` para realizar sus solicitudes de red.
    ```text
        ddUrlTransfer = datadogroku_DdUrlTransfer(m.global.datadogRumAgent)
        ddUrlTransfer.SetUrl(url)
        ddUrlTransfer.EnablePeerVerification(false)
        ddUrlTransfer.EnableHostVerification(false)
        result = ddUrlTransfer.GetToString()
    ```

[1]: /es/real_user_monitoring/setup/install/?platform=roku

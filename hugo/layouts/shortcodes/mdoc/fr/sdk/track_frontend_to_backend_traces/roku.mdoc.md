### Configuration {% #setup %}

**Remarque** : La configuration de RUM et des Traces utilise des données APM payantes dans RUM, ce qui peut avoir une incidence sur votre facturation APM.

{% site-region region="gov,gov2" %}
{% alert level="danger" %}
RUM pour Roku n'est pas disponible sur le site Datadog {% region-param key="dd_datacenter" /%}.
{% /alert %}
{% /site-region %}

1. Configurez la [surveillance RUM de Roku][1].

2. Utilisez le composant `datadogroku_DdUrlTransfer` pour effectuer vos requêtes réseau.
    ```text
        ddUrlTransfer = datadogroku_DdUrlTransfer(m.global.datadogRumAgent)
        ddUrlTransfer.SetUrl(url)
        ddUrlTransfer.EnablePeerVerification(false)
        ddUrlTransfer.EnableHostVerification(false)
        result = ddUrlTransfer.GetToString()
    ```

[1]: /fr/real_user_monitoring/setup/install/?platform=roku

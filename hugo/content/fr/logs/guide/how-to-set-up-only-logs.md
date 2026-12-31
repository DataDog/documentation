---
aliases:
- /fr/logs/faq/how-to-set-up-only-logs
further_reading:
- link: /containers/docker/log/?tab=containerinstallation
  tag: Documentation
  text: Log Collection Docker
- link: /containers/kubernetes/log/
  tag: Documentation
  text: Log Collection Kubernetes
title: Utiliser le Datadog Agent uniquement pour la Log Collection
---
<div class="alert alert-warning">La désactivation des charges utiles empêche l'envoi de toutes les métriques du host, y compris les métriques d'exécution APM et les Custom Metrics. Si ce host envoie également des données APM, suivez les conseils correspondant à votre plan APM :
<ul>
<li><strong>APM acheté avec Infrastructure Monitoring</strong> : Ne désactivez pas les charges utiles. Infrastructure Monitoring est un prérequis pour l'APM.</li>
<li><strong>APM acheté sans Infrastructure Monitoring</strong> : Au lieu de désactiver les charges utiles, définissez le <a href="/agent/configuration/infrastructure-modes/#none">mode infrastructure</a> de l'Agent sur <code>none</code> (Agent v7.77.0+). L'Agent continue d'envoyer des traces APM, des métriques d'exécution et des Custom Metrics.</li>
</ul>
Si vous n'êtes pas sûr du plan dont vous disposez, ne désactivez pas les charges utiles. Contactez votre chargé de compte ou <a href="mailto:success@datadoghq.com">success@datadoghq.com</a>.</div>

Pour désactiver les charges utiles, vous devez exécuter l'Agent v6.4+. Cela désactive l'envoi de métriques (y compris les Custom Metrics), de sorte que les hosts n'apparaissent plus dans Datadog. Suivez ces étapes :

{{< tabs >}}
{{% tab "Host " %}}

1. Ouvrez le [fichier de configuration datadog.yaml][1].
2. Ajoutez `enable_payloads` en tant qu'attribut de premier niveau n'importe où dans le fichier de configuration avec les paramètres suivants :

    ```yaml
    enable_payloads:
        series: false
        events: false
        service_checks: false
        sketches: false
    ```

3. [Configurez l'Agent pour collecter des logs][2].
4. [Redémarrez l'Agent][3].

[1]: /fr/agent/configuration/agent-configuration-files/
[2]: /fr/logs/log_collection/
[3]: /fr/agent/configuration/agent-commands/#restart-the-agent
{{% /tab %}}
{{% tab "Docker" %}}

Si vous utilisez l'Agent dans un conteneur Docker, définissez les variables d'environnement suivantes sur `false` :
- `DD_ENABLE_PAYLOADS_EVENTS`
- `DD_ENABLE_PAYLOADS_SERIES`
- `DD_ENABLE_PAYLOADS_SERVICE_CHECKS`
- `DD_ENABLE_PAYLOADS_SKETCHES`

Voici un exemple montrant comment inclure ces paramètres dans votre commande docker run :

```shell
docker run -d --name datadog-agent \
           --cgroupns host \
           --pid host \
           -e DD_API_KEY=<DATADOG_API_KEY> \
           -e DD_LOGS_ENABLED=true \
           -e DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true \
           -e DD_CONTAINER_EXCLUDE="name:datadog-agent" \
           -e DD_ENABLE_PAYLOADS_EVENTS=false \
           -e DD_ENABLE_PAYLOADS_SERIES=false \
           -e DD_ENABLE_PAYLOADS_SERVICE_CHECKS=false \
           -e DD_ENABLE_PAYLOADS_SKETCHES=false \
           -e DD_PROCESS_AGENT_ENABLED=false \
           -e DD_PROCESS_CONFIG_CONTAINER_COLLECTION_ENABLED=false \
           -v /var/run/docker.sock:/var/run/docker.sock:ro \
           -v /proc/:/host/proc/:ro \
           -v /opt/datadog-agent/run:/opt/datadog-agent/run:rw \
           -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
           registry.datadoghq.com/agent:latest
```

{{% /tab %}}
{{% tab "Kubernetes" %}}

Si vous déployez l'Agent dans Kubernetes, apportez les modifications suivantes dans votre chart Helm en plus de votre configuration d'Agent :

```yaml
 ## Send logs only
clusterAgent:
  enabled: false
datadog:
[...]
  processAgent:
    enabled: false
    containerCollection: false
[...]
  env:
    - name: DD_ENABLE_PAYLOADS_EVENTS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERIES
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERVICE_CHECKS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SKETCHES
      value: "false"
```

{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
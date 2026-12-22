---
aliases:
- /fr/tests/network/
further_reading:
- link: /tests/setup/
  tag: Documentation
  text: Configurer Test Optimization pour votre langage
- link: /tests/containers/
  tag: Documentation
  text: Transmettre des variables d'environnement pour des tests dans Containers
- link: /tests/troubleshooting/
  tag: Documentation
  text: Dépannage Test Optimization
title: Paramètres réseau
---
<div class="alert alert-danger">
Les traceurs sont toujours à l'origine du trafic vers Datadog. Datadog n'initie jamais de session vers les SDK.
</div>

## Destinations {#destinations}

Les endpoints réseau auxquels accèdent les traceurs dépendent du site Datadog.
Pour afficher les destinations correspondant à votre [site Datadog][1], cliquez sur le sélecteur `DATADOG SITE` à droite.

Les endpoints HTTP suivants doivent être accessibles depuis le host sur lequel vos tests sont exécutés :

- `api.`{{< region-param key="dd_site" code="true" >}}
- `citestcycle-intake.`{{< region-param key="dd_site" code="true" >}}
- `citestcov-intake.`{{< region-param key="dd_site" code="true" >}}
- `http-intake.logs.`{{< region-param key="dd_site" code="true" >}}
- `instrumentation-telemetry-intake.`{{< region-param key="dd_site" code="true" >}}
- `webhook-intake.`{{< region-param key="dd_site" code="true" >}}

### Adresses IP statiques {#static-ip-addresses}

Certains de ces domaines sont des enregistrements **CNAME** qui pointent vers un ensemble d'adresses IP statiques. Ces adresses se trouvent sur `https://ip-ranges.`{{< region-param key="dd_site" code="true" >}}.

Les informations sont structurées au format JSON selon le schéma suivant :

{{< code-block lang="text" disable_copy="true" >}}
{
  "version": 1,                          // <-- incremented every time this information is changed
  "modified": "YYYY-MM-DD-HH-MM-SS",     // <-- timestamp of the last modification
  "<SECTION-NAME>": {                    // <-- the section for a specific service
      "prefixes_ipv4": [                 // <-- list of IPv4 CIDR blocks
        "a.b.c.d/x",
        ...
      ],
      "prefixes_ipv6": [                 // <-- list of IPv6 CIDR blocks
        ...
      ]
  },
  ...
}
{{< /code-block >}}

Chaque section possède un endpoint dédié, par exemple `https://ip-ranges.{{< region-param key="dd_site" >}}/api.json`.

### Inclusion {#inclusion}

Ajoutez tous les `ip-ranges` à votre liste d'inclusion. Bien qu'un sous-ensemble seulement soit actif à un moment donné, des variations se produisent au fil du temps au sein de l'ensemble complet en raison du fonctionnement normal du réseau et de la maintenance.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/getting_started/site/
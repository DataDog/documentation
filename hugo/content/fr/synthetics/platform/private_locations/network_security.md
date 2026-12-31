---
description: Restreignez l'accès réseau de vos emplacements privés Synthetic Monitoring
  avec des listes d'autorisation et de blocage de sortie.
further_reading:
- link: synthetics/platform/private_locations/configuration
  tag: Documentation
  text: Configuration des emplacements privés
- link: synthetics/platform/private_locations/dimensioning
  tag: Documentation
  text: Dimensionner vos emplacements privés
title: Renforcement de la Security réseau des emplacements privés
---
## Présentation {#overview}

<div class="alert alert-warning"><strong>Action requise</strong> : si vous effectuez une mise à niveau vers la version 1.76.0 du worker ou une version ultérieure sans définir explicitement <code>enableDefaultBlockedIpRanges</code>, les tests ciblant des adresses IP privées ou réservées échouent. Pour éviter que ces tests n'échouent, ajoutez les adresses à <code>allowedIPRanges</code>. Pour les tests ciblant des infrastructures critiques, consultez <a href="#critical-infrastructure-blocking">le blocage des infrastructures critiques</a>.</div>

Un worker d'emplacement privé peut atteindre n'importe quel endpoint que son host sous-jacent peut atteindre, à moins que sa configuration ne restreigne l'accès réseau sortant (egress). Sans restrictions, tout utilisateur pouvant créer un test sur l'emplacement privé peut pointer ce test vers n'importe quelle adresse accessible.

Pour réduire ce risque :

- [Restreignez la sortie avec des listes d'autorisation et de blocage](#restrict-egress-with-allow-and-block-lists) dans la configuration du worker. Ces listes s'appliquent à tous les types de tests exécutés sur l'emplacement privé.
- Gardez [le blocage des infrastructures critiques](#critical-infrastructure-blocking) activé.
- [Appliquez les paramètres par défaut recommandés](#recommended-defaults).
- [Configurez les paramètres de proxy](#proxy-settings).

## Restreindre le trafic sortant avec des listes d'autorisation et de blocage {#restrict-egress-with-allow-and-block-lists}

Le worker prend en charge cinq options pour contrôler les adresses et les noms de host que les tests peuvent atteindre. Pour la référence complète, consultez [Toutes les options de configuration][1].

| Option | Type | Par défaut | Effet |
|--------|------|---------|--------|
| [`enableDefaultBlockedIpRanges`][1] | Booléen | `true` (à partir de la version 1.76.0 du worker ; `false` dans les versions antérieures) | Bloque les plages IP réservées et privées (voir [Plages bloquées par défaut](#default-blocked-ranges)). |
| [`blockedIPRanges`][1] | Tableau de chaînes, par famille IP | aucun | Bloque des adresses IP ou des plages CIDR supplémentaires. |
| [`allowedIPRanges`][1] | Tableau de chaînes, par famille IP | aucun | Autorise des adresses IP ou des plages CIDR qu'une liste de blocage bloque par ailleurs. |
| [`blockedDomainNames`][1] | Tableau de chaînes | aucun | Bloque les noms de host. Accepte les caractères génériques tels que `*.example.com`. |
| [`allowedDomainNames`][1] | Tableau de chaînes | aucun | Autorise les noms de host qu'une liste de blocage bloque par ailleurs. Accepte les caractères génériques. |

Le worker évalue les listes dans cet ordre :

1. Avant la recherche DNS, le worker vérifie le nom de host. Un nom de host qui correspond à `allowedDomainNames` est autorisé, et le worker ignore les vérifications IP pour cette requête. Un nom de host qui correspond à `blockedDomainNames` est bloqué.
2. Après la recherche DNS, le worker vérifie l'adresse IP résolue. Une adresse dans `allowedIPRanges` est autorisée. Une adresse dans `blockedIPRanges`, ou dans les plages bloquées par défaut lorsque `enableDefaultBlockedIpRanges` est `true`, est bloquée.

Les listes d'autorisation prévalent sur les listes de blocage. `allowedIPRanges` n'a aucun effet si aucune plage IP n'est bloquée. Dans ce cas, le worker consigne un avertissement au démarrage.

<div class="alert alert-warning">Un nom de host dans <code>allowedDomainNames</code> contourne toutes les vérifications IP. Si un nom de host autorisé se résout en une adresse privée ou de métadonnées, les tests peuvent atteindre cette adresse.</div>

### Plages bloquées par défaut {#default-blocked-ranges}

L'option `enableDefaultBlockedIpRanges` bloque les plages IP réservées et privées. Sa valeur par défaut dépend de la version du worker :

- **1.76.0 et versions ultérieures** : `true` (par défaut), sauf si vous définissez l'option vous-même.
- **Antérieur à 1.76.0** : `false`.

<div class="alert alert-info">Vous pouvez définir <code>enableDefaultBlockedIpRanges</code> dans le fichier de configuration, avec la <code>DATADOG_ENABLE_DEFAULT_BLOCKED_IP_RANGES</code> variable d'environnement, ou avec l' <code>--enableDefaultBlockedIpRanges</code> option de ligne de commande. Si vous le définissez sur <code>false</code> dans l'un de ces emplacements, la nouvelle valeur par défaut ne s'applique pas et le worker ne bloque pas ces plages.</div>

Lorsque `enableDefaultBlockedIpRanges` est `true`, le worker bloque les plages IPv4 suivantes :

- `0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10`, `127.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`, `192.168.0.0/16`
- `192.0.0.0/24`, `192.0.2.0/24`, `192.31.196.0/24`, `192.52.193.0/24`, `192.88.99.0/24`, `192.175.48.0/24`, `198.18.0.0/15`, `198.51.100.0/24`, `203.0.113.0/24`
- `224.0.0.0/4`, `240.0.0.0/4`, `255.255.255.255/32`

Il bloque également les plages IPv6 à usage spécial, notamment `::1/128`, `fc00::/7`, `fe80::/10`, `::ffff:0:0/96` et `2002::/16`. Ces plages proviennent des registres d'adresses à usage spécial [IPv4][2] et [IPv6][3] de l'IANA.

**Remarque** : La liste par défaut inclut les plages privées `10.0.0.0/8`, `172.16.0.0/12` et `192.168.0.0/16`. Si votre emplacement privé teste des applications internes, ajoutez leurs plages d'adresses à `allowedIPRanges`.

## Blocage des infrastructures critiques {#critical-infrastructure-blocking}

Dans la version 1.76.0 du worker et les versions ultérieures, le worker bloque par défaut les requêtes vers les infrastructures critiques. Ce blocage s'applique aux services suivants :

- HashiCorp Vault
- HashiCorp Consul
- HashiCorp Nomad
- L'API Kubernetes
- kubelet
- etcd
- Docker Engine

Le worker identifie ces requêtes de deux manières :

- **Chemin de requête et en-têtes** : Dans les tests HTTP, multistep, WebSocket et de navigateur, le worker bloque les requêtes qui correspondent à la signature d'un service. Par exemple, il bloque un en-tête `X-Vault-Token` ou un chemin `/v1/kv/data/`.
- **Adresse de l'API Kubernetes** : Lorsque l'emplacement privé s'exécute dans Kubernetes, le worker bloque également l'adresse de l'API Kubernetes du cluster. Ce blocage s'applique à tous les types de tests et aux noms de host `kubernetes.default`.

Ce blocage prévaut sur `allowedIPRanges` et `allowedDomainNames`, de sorte qu'une entrée de liste d'autorisation ne permet pas aux tests d'atteindre ces services. Une requête bloquée fait échouer le test avec une erreur qui nomme le service :

```text
Request denied because it matches a <SERVICE_NAME> signature (<SIGNATURE>). A private location administrator can allow it with the allowCriticalInfraRequests option.
```

Pour permettre aux tests d'atteindre ces services, définissez [`allowCriticalInfraRequests`][1] sur `true` à l'un des emplacements suivants :

- Le fichier de configuration : `"allowCriticalInfraRequests": true`
- Depuis la ligne de commande : `--allowCriticalInfraRequests`
- L'environnement : `DATADOG_ALLOW_CRITICAL_INFRA_REQUESTS=true`

## Valeurs par défaut recommandées {#recommended-defaults}

Datadog recommande la configuration suivante :

- Maintenez `enableDefaultBlockedIpRanges` défini sur `true`. Dans la version 1.76.0 du worker et les versions ultérieures, le worker utilise `true` si aucun fichier de configuration, variable d'environnement ou option de ligne de commande ne le définit. Pour les versions antérieures du worker, définissez-le sur `true`.
- Maintenez `allowCriticalInfraRequests` défini sur `false` sauf si vos tests doivent atteindre les services listés dans [Blocage des infrastructures critiques](#critical-infrastructure-blocking).
- Ajoutez uniquement les plages dont vos tests ont besoin pour `allowedIPRanges`. Utilisez la plus petite plage possible, et utilisez `/32` (IPv4) ou `/128` (IPv6) pour les hosts individuels.
- Utilisez `allowedDomainNames` uniquement pour les noms de host dont vous contrôlez les enregistrements DNS.
- Si vous le souhaitez, pour restreindre les tests à un ensemble connu de noms de host, définissez `blockedDomainNames` sur `*` et listez les noms de host dont les tests ont besoin dans `allowedDomainNames`. Une entrée `*` correspond à chaque nom de host ; le worker bloque donc tous les noms de host qui ne sont pas explicitement autorisés.

Les exemples suivants bloquent les plages par défaut et autorisent un sous-réseau d'application interne et un nom de host :

{{< tabs >}}
{{% tab "Configuration JSON" %}}

```json
{
  "enableDefaultBlockedIpRanges": true,
  "allowedIPRanges": {
    "4": ["10.20.30.0/24"]
  },
  "allowedDomainNames": ["app.internal.example.com"]
}
```

{{% /tab %}}
{{% tab "Docker" %}}

```shell
docker run --rm --cap-add=NET_ADMIN -v $PWD/worker-config.json:/etc/datadog/synthetics-check-runner.json \
  datadog/synthetics-private-location-worker \
  --enableDefaultBlockedIpRanges \
  --allowedIPRanges.4="10.20.30.0/24" \
  --allowedDomainNames="app.internal.example.com"
```

{{% /tab %}}
{{% tab "Helm" %}}

Fusionnez les options dans la configuration JSON que vous transmettez dans `configFile` :

```yaml
configFile: |-
  {
    "enableDefaultBlockedIpRanges": true,
    "allowedIPRanges": {
      "4": ["10.20.30.0/24"]
    },
    "allowedDomainNames": ["app.internal.example.com"]
  }
```

Si vous gérez la configuration dans votre propre secret avec `configSecret`, ajoutez les mêmes options à ce secret.

{{% /tab %}}
{{< /tabs >}}

## Paramètres de proxy {#proxy-settings}

Les listes d'autorisation et de blocage s'appliquent au trafic de test. Le tableau suivant indique quels contrôles s'appliquent à chaque paramètre de proxy.

| Proxy | Trafic | Contrôles applicables |
|-------|---------|-------------------|
| [`proxyDatadog`][4] | Requêtes du worker vers Datadog | Les listes d'autorisation et de blocage ne s'appliquent pas à ce trafic. |
| {{< ui >}}Proxy URL{{< /ui >}} sur les tests HTTP (`request.proxy.url`) | Requêtes de test | L'URL du proxy et l'URL cible. |
| [`proxyTestRequests`][4] sur les tests HTTP | Requêtes de test provenant de tests HTTP qui ne définissent pas de {{< ui >}}Proxy URL{{< /ui >}} | L'URL du proxy et l'URL cible. |

### Trafic du worker vers Datadog {#worker-traffic-to-datadog}

`blockedIPRanges`, `allowedIPRanges`, `blockedDomainNames`, `allowedDomainNames` et les [plages bloquées par défaut](#default-blocked-ranges) s'appliquent au trafic de test. Elles ne s'appliquent pas aux requêtes que le worker envoie à Datadog, y compris les requêtes envoyées via le proxy que vous avez défini dans [`proxyDatadog`][4]. Pour contrôler ce trafic, utilisez des règles de sortie sur votre réseau ou sur le proxy.

### Requêtes de test via un proxy {#test-requests-through-a-proxy}

Les tests HTTP peuvent envoyer des requêtes via un proxy avec l'option avancée [{{< ui >}}Proxy URL{{< /ui >}}][5] (`request.proxy.url`). Les tests HTTP qui ne définissent pas de {{< ui >}}Proxy URL{{< /ui >}} utilisent le proxy défini dans [`proxyTestRequests`][4], sauf si la cible correspond à `proxyTestRequestsBypassList`. Pour les deux sources de proxy, le worker applique les listes d'autorisation et de blocage à l'URL cible et à l'URL du proxy avant la requête. Avec un proxy HTTP ou HTTPS, le proxy résout le nom de host cible. Les listes de domaines s'appliquent au nom de host cible. Les listes d'adresses IP s'appliquent à l'adresse du proxy, et non à l'adresse que le proxy résout pour la cible.

Pour une URL de proxy qui utilise une adresse IP, telle que `http://203.0.113.10:3128`, le worker applique les listes d'adresses IP. Les listes de domaines, y compris une entrée `*` dans `blockedDomainNames`, s'appliquent uniquement aux noms de host. Pour une URL `proxyTestRequests` qui utilise une adresse IP, les listes d'adresses IP s'appliquent dans la version 1.76.0 du worker et les versions ultérieures. Les versions antérieures appliquent les listes uniquement aux noms de host HTTP et HTTPS `proxyTestRequests`, via la recherche DNS.

Si votre proxy HTTP ou HTTPS se trouve dans une plage bloquée par défaut, telle que `10.0.0.0/8`, ajoutez son adresse à `allowedIPRanges` ou son nom de host à `allowedDomainNames`. Les tests HTTP via proxy ont besoin de cette entrée pour se connecter au proxy.

### Paramètres de proxy recommandés {#recommended-proxy-settings}

Pour l'option {{< ui >}}Proxy URL{{< /ui >}} :

- Pour que les tests sur l'emplacement privé n'utilisent pas de proxy, ajoutez le nom de host du proxy à `blockedDomainNames`. Pour une URL de proxy qui utilise une adresse IP, ajoutez l'adresse à `blockedIPRanges`.
- Pour limiter les tests à un ensemble connu de noms de host, définissez `blockedDomainNames` sur `*` et listez les noms de host dont les tests ont besoin dans `allowedDomainNames`, comme décrit dans [Paramètres par défaut recommandés](#recommended-defaults). Incluez les noms de host des proxys que les tests utilisent.
- Restreignez les destinations autorisées par le proxy.

Pour `proxyTestRequests` :

- Restreignez les destinations autorisées par le proxy aux hôtes dont vos tests ont besoin. Chaque test HTTP qui ne définit pas de {{< ui >}}Proxy URL{{< /ui >}} utilise ce proxy ; les règles du proxy contrôlent donc ce trafic.
- Ajoutez les noms de host que les tests ne doivent pas atteindre à `blockedDomainNames`. Le worker applique les listes de domaines au nom de host cible avant d'envoyer la requête au proxy.
- Si vous définissez `blockedDomainNames` sur `*`, ajoutez le nom de host `proxyTestRequests` à `allowedDomainNames`. Les listes de domaines s'appliquent également au nom de host du proxy ; les tests qui utilisent le proxy ont donc besoin de cette entrée.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/synthetics/platform/private_locations/configuration/#all-configuration-options
[2]: https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml
[3]: https://www.iana.org/assignments/iana-ipv6-special-registry/iana-ipv6-special-registry.xhtml
[4]: /fr/synthetics/platform/private_locations/configuration/#proxy-configuration
[5]: /fr/synthetics/api_tests/http_tests/#advanced-options
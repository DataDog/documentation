---
description: Apprenez à configurer Continuous Testing dans un environnement privé.
further_reading:
- link: https://www.datadoghq.com/blog/datadog-synthetic-ci-cd-testing/
  tag: Blog
  text: Intégrez les tests Datadog Continuous Testing dans votre pipeline CI/CD
- link: https://www.datadoghq.com/blog/internal-application-testing-with-datadog/
  tag: Blog
  text: Testez des applications internes avec le tunnel de test et les emplacements
    privés de Datadog
- link: /continuous_testing/cicd_integrations
  tag: Documentation
  text: En savoir plus sur Continuous Testing et CI/CD
title: Tests avec des proxys, des pare-feux ou des VPN
---
## Présentation {#overview}

La majeure partie du cycle de développement se déroule au sein de réseaux privés, qui sont généralement inaccessibles aux tests Synthetic. Avec l'aide de [`datadog-ci`][2], vous pouvez établir un tunnel Continuous Testing qui permet aux Synthetics Workers d'accéder aux environnements dans lesquels votre application est déployée pendant le cycle de développement, comme votre ordinateur portable de développement, un job CI ou un environnement de préproduction privé.

Datadog recommande d'utiliser le tunnel de test si vous devez lancer des tests Continuous Testing sur des versions locales de votre application sans déployer un système de sondes dédié et permanent, tel qu'un [emplacement privé][1]. Vous pouvez également utiliser le tunnel de test pour déclencher des tests sur des environnements cloud éphémères.

## Qu'est-ce que le tunnel de test ? {#what-is-the-testing-tunnel}

Le tunnel de test est une fonctionnalité incluse dans le package NPM [@datadog/datadog-ci][2], qui est l'une des méthodes fournies par Datadog pour intégrer vos tests Synthetic dans vos pipelines CI/CD.

Le tunnel de test crée des connexions sécurisées éphémères entre vos environnements internes et l'infrastructure Datadog, vous permettant de déclencher rapidement des tests Synthetic HTTP et Browser sur vos applications privées. Cela permet à Datadog d'accéder à vos applications internes et de les tester.

{{< img src="continuous_testing/testing_tunnel.png" alt="Le tunnel Continuous Testing permet au Synthetics Worker d'accéder à vos applications privées" width="100%" >}}

Tout d'abord, `datadog-ci` obtient une URL pré-signée de Datadog pour l'authentification. Ensuite, il ouvre une connexion WebSocket sécurisée (WSS) vers les emplacements gérés par Datadog en utilisant l'URL pré-signée. En utilisant des connexions SSH via la connexion WebSocket, les tests sont déclenchés par `datadog-ci` et exécutés via les emplacements gérés par Datadog.

Comme la résolution DNS est effectuée via le tunnel de test, vous pouvez tester des applications avec des domaines internes ou même sur le `localhost` de la machine exécutant `datadog-ci`.

Lorsque vous utilisez le tunnel de test, les emplacements de vos tests sont remplacés par un emplacement qui dépend de la région de votre compte Datadog.

## Comment utiliser le tunnel de test {#how-to-use-the-testing-tunnel}

Comme mentionné ci-dessus, le tunnel de test est fourni avec le package NPM [`@datadog/datadog-ci`][2] et est disponible dans les versions `>=v0.11.0` du package. Pour commencer, consultez [Continuous Testing and CI/CD][3].

Une fois que vous avez configuré votre client sur votre machine locale ou votre serveur CI, vous pouvez lancer vos tests HTTP et de navigateur avec le tunnel de test en ajoutant `--tunnel` à la commande utilisée pour lancer les tests.

Par exemple, si vous utilisez un fichier de configuration global, vous pouvez utiliser ce qui suit :

```sh
datadog-ci synthetics run-tests --config <GLOBAL_CONFIG_FILE>.json --tunnel
```

### Exigences du pare-feu {#firewall-requirements}

Autorisez les **connexions sortantes** pour les endpoints Datadog suivants :

{{< site-region region="us" >}}

| Port | Endpoint                                                                                             | Description                                                                                                                             |
| ---- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 443 | {{< region-param key="synthetics_tunnel_endpoint" code="true" >}}   | Requis pour ouvrir la connexion WSS du client `datadog-ci` vers le service de tunnel. |
| 443 | `intake.synthetics.datadoghq.com` | Requis pour obtenir l'URL présignée et pour déclencher les tests Synthetic. |
| 443 | {{< region-param key="api_endpoint" code="true" >}} | Requis pour rechercher des tests Synthetic, les récupérer et interroger leurs résultats. |

{{< /site-region >}}
{{< site-region region="us3,us5,eu,ap1,ap2,uk1" >}}

| Port | Endpoint                                                                                             | Description                                                                                                                             |
| ---- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 443 | {{< region-param key="synthetics_tunnel_endpoint" code="true" >}}   | Requis pour ouvrir la connexion WSS du client `datadog-ci` vers le service de tunnel. |
| 443 | {{< region-param key="api_endpoint" code="true" >}} | Requis pour obtenir l'URL présignée, rechercher des tests Synthetic, les récupérer, les déclencher et interroger leurs résultats. |

{{< /site-region >}}
{{< site-region region="eu" >}}

**Remarque** : Bien que le domaine de premier niveau du service de tunnel soit `.com` (et non `.eu`), l'endpoint est situé dans l'UE (Francfort AWS).

{{< /site-region >}}

### Hosts de tunnel autorisés {#allowed-tunnel-hosts}

Le tunnel de test se connecte aux hosts que la machine exécutant `datadog-ci` peut atteindre. Pour limiter le tunnel à des hosts spécifiques, listez-les dans l'option [`tunnelAllowedDomains`][5], disponible dans `datadog-ci` v5.29.0 et versions ultérieures. Avec cette option définie, le tunnel se connecte uniquement aux hosts listés, et `datadog-ci` enregistre un message pour chaque autre host demandé par un test. Lorsqu'aucune liste n'est définie, `datadog-ci` affiche un avertissement au démarrage du tunnel.

Vous pouvez définir l'option à trois endroits. Le paramètre CLI prévaut sur la variable d'environnement, qui prévaut sur le fichier de configuration global.

- **Fichier de configuration global** : le tableau `tunnelAllowedDomains`
- **Variable d'environnement** : `DATADOG_SYNTHETICS_TUNNEL_ALLOWED_DOMAINS`, avec des entrées séparées par `;`
- **Paramètre CLI** : `--tunnelAllowedDomains`, répété pour chaque entrée

Les entrées suivent ces règles de correspondance :

- `example.com` correspond uniquement au host `example.com`. La correspondance ignore la casse et un point final.
- `*.example.com` correspond à n'importe quel sous-domaine, tel que `api.example.com`, mais pas `example.com`. Pour autoriser les deux, listez les deux entrées.
- Une adresse IP ne correspond que lorsque vous listez cette adresse IP.

Chaque entrée doit être un nom de host, un caractère générique `*.` ou une adresse IP. Les URL telles que `https://example.com`, les chemins d'accès et un `*` ailleurs qu'au préfixe `*.` sont invalides. Si une entrée est invalide, `datadog-ci` se termine avec une erreur `INVALID_CONFIG` avant d'exécuter tout test.

Par exemple, pour autoriser une application locale et les hosts d'un environnement de préproduction interne, ajoutez ce qui suit à votre fichier de configuration global :

```json
{
  "tunnel": true,
  "tunnelAllowedDomains": ["localhost", "staging.example.com", "*.staging.example.com"]
}
```

Vous pouvez définir la même liste avec la variable d'environnement :

```sh
DATADOG_SYNTHETICS_TUNNEL_ALLOWED_DOMAINS="localhost;staging.example.com;*.staging.example.com"
```

Ou avec le paramètre CLI :

```sh
datadog-ci synthetics run-tests --config <GLOBAL_CONFIG_FILE>.json --tunnel \
  --tunnelAllowedDomains localhost \
  --tunnelAllowedDomains staging.example.com \
  --tunnelAllowedDomains "*.staging.example.com"
```

Lorsque vous utilisez `datadog-ci synthetics build-and-test`, le tunnel autorise toujours le host du serveur de développement local. Si vous ne définissez pas `tunnelAllowedDomains`, le tunnel autorise uniquement le host du serveur de développement.

## Utilisation du tunnel de test avec plusieurs environnements {#using-the-testing-tunnel-with-multiple-environments}

Le tunnel de test peut être configuré pour fonctionner avec plusieurs environnements, y compris `localhost`, en utilisant les champs `startUrl`, `startUrlSubstitutionRegex` et `resourceUrlSubstitutionRegexes`. Ces champs vous permettent de remplacer des parties de l'URL de départ et des URL de ressources en fonction des expressions régulières fournies, ce qui permet de rediriger les requêtes vers différents environnements pendant l'exécution des tests.

Par exemple, vous pouvez réutiliser le test planifié en production pour l'exécuter sur votre environnement de développement avec `startUrl` et `startUrlSubstitutionRegex`. Vous pouvez également rediriger les requêtes pour les ressources frontend vers un environnement de développement local tout en conservant la page principale et les appels API servis par l'environnement de production. Ceci est utile pour tester les modifications de manière isolée sans avoir besoin de déployer l'application entière.

Pour utiliser ces options, spécifiez les valeurs appropriées dans les champs `startUrl`, `startUrlSubstitutionRegex` et `resourceUrlSubstitutionRegexes`. Les champs `startUrl` et `startUrlSubstitutionRegex` vous permettent de modifier l'URL de départ, tandis que le champ `resourceUrlSubstitutionRegexes` vous permet de modifier les URL de toutes les requêtes de ressources ultérieures.

Pour `resourceUrlSubstitutionRegexes`, spécifiez un tableau de chaînes, chacune contenant deux parties séparées par un caractère pipe `|` : `<regex>|<rewriting rule>`. La première partie est l'expression régulière à appliquer à l'URL de la ressource, et la seconde est l'expression permettant de réécrire l'URL.

Par exemple :

```text
https://prod.my-app.com/assets/(.*)|http://localhost:3000/assets/$1
```

Cette expression régulière capture le chemin de l'URL de la ressource et le réécrit pour pointer vers l'environnement de développement local. Avec l'URL `https://prod.my-app.com/assets/js/chunk-123.js`, elle la réécrirait en `http://localhost:3000/assets/js/chunk-123.js`.

Cette fonctionnalité vous permet de tester des parties spécifiques de votre application dans différents environnements, y compris `localhost`, garantissant que les modifications sont correctement validées avant d'être déployées en production.

Vous pouvez en apprendre davantage sur ces options dans [Tester plusieurs environnements][4].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/synthetics/private_locations
[2]: https://www.npmjs.com/package/@datadog/datadog-ci
[3]: /fr/continuous_testing/cicd_integrations#use-the-cli
[4]: /fr/continuous_testing/environments/multiple_env
[5]: /fr/continuous_testing/cicd_integrations/configuration/?tab=npm#tunnelalloweddomains
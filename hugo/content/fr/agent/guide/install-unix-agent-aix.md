---
algolia:
  tags:
  - uninstall
  - uninstalling
description: Installez et gérez l'Agent UNIX Datadog sur les systèmes IBM AIX pour
  la surveillance de l'infrastructure et la collecte de métriques personnalisées.
further_reading:
- link: /agent/architecture/#agent-architecture
  tag: Documentation
  text: En savoir plus sur l'architecture de l'Agent
- link: /agent/configuration/network#configure-ports
  tag: Documentation
  text: Configurer les ports entrants
- link: https://www.datadoghq.com/blog/announcing-ibm-aix-agent/
  tag: Blog
  text: Surveiller AIX avec l'Agent UNIX Datadog
title: Agent UNIX Datadog pour AIX
---
Cette page concerne l'Agent UNIX Datadog hérité. Datadog recommande d'installer ou de mettre à niveau vers [l'Agent 7 sur AIX][12] pour bénéficier des dernières fonctionnalités et d'un support continu. Consultez [Plateformes prises en charge][5] pour connaître les versions d'AIX prises en charge par l'Agent 7.

## Présentation {#overview}
L'[Agent UNIX Datadog][4] permet de surveiller les hosts sous IBM AIX (PowerPC 8+) afin que vous puissiez visualiser les métriques système, activer des produits Datadog supplémentaires et dépanner les services qui s'exécutent toujours sur site.

L'Agent UNIX prend en charge Infrastructure Monitoring et Custom Metrics via [DogStatsD][11]. D'autres produits, tels qu'APM, Live Process Monitoring, Cloud Network Monitoring et Log Management, ne sont pas pris en charge par l'Agent UNIX. Consultez [Plateformes prises en charge][5] pour obtenir la liste complète des versions d'AIX prises en charge.

Cette page explique comment installer, utiliser et supprimer l'Agent UNIX Datadog sur AIX.

## Installation {#installation}

### Prérequis {#prerequisites}
- Privilèges root (ou sudo) sur chaque host
- HTTPS sortant (443) vers `.datadoghq.com`
- curl ou ksh (fourni par défaut sur AIX)
- Vérifiez que votre host exécute une [version d'AIX prise en charge][5]

### Installer l'Agent {#install-the-agent}

Pour installer l'Agent sur AIX, exécutez la commande suivante, en remplaçant `<DATADOG_API_KEY>` par votre [clé d'API Datadog][8] :

```shell
DD_API_KEY=<DATADOG_API_KEY> DD_SITE="{{< region-param key="dd_site" >}}" ksh -c "$(curl -L https://raw.githubusercontent.com/DataDog/datadog-unix-agent/master/scripts/install_script.sh)"
```

### Fichiers de logs d'installation {#installation-log-files}

Vous trouverez le log d'installation de l'Agent dans le fichier `dd-aix-install.log`. Pour désactiver cette journalisation, supprimez le paramètre `-e dd-aix-install.log` dans la commande d'installation.

## Commandes{#commands}

| Description   | Commande (en tant que root)           |
|---------------|-----------------------------|
| Démarrer l'Agent   | `startsrc -s datadog-agent` |
| Arrêter l'Agent    | `stopsrc -s datadog-agent`  |
| Statut du service de l'Agent | `lssrc -s datadog-agent`|
| Page de statut de l'Agent | `datadog-agent status`      |
| Envoyer un flare | `datadog-agent flare` |
| Afficher toutes les commandes | `datadog-agent --help`  |


## Configurez l'Agent {#configure-the-agent}

Le [fichier de configuration du Datadog Agent][7] se trouve dans `/etc/datadog-agent/datadog.yaml`. e fichier YAML contient les détails de connexion à l'échelle du host utilisés pour envoyer des données à Datadog, notamment :
- `api_key`: La [clé d'API Datadog][8] de votre organisation
- `site`: Région Datadog cible (voir [Sites Datadog][1])
- `proxy`: Points de terminaison des proxys HTTP/HTTPS pour le trafic sortant (voir [Configuration du proxy du Datadog Agent][9])
- Tags par défaut, niveau de log et configurations Datadog

Un fichier de référence entièrement commenté, situé dans `/etc/datadog-agent/datadog.yaml.example`, répertorie toutes les options disponibles pour comparaison ou pour copier-coller.

Sinon, consultez le [fichier datadog.yaml.example][10] pour connaître toutes les options de configuration disponibles.


### Fichiers d'intégration {#integration-files}

Les fichiers de configuration pour les intégrations se trouvent dans `/etc/datadog-agent/conf.d/`.
Chaque intégration possède son propre sous-répertoire, `<INTEGRATION>.d/`, qui contient :
- `conf.yaml`: La configuration active contrôlant la manière dont l'intégration collecte les métriques et les logs
- `conf.yaml.example`: Un exemple illustrant les clés prises en charge et les valeurs par défaut


## Intégrations disponibles {#available-integrations}

Intégrations prêtes à l'emploi
: `cpu`
: `filesystem`
: `iostat`
: `load`
: `memory`
: `uptime`
: `disk`
: `network`

Intégrations supplémentaires
: `process`
: `lparstats`
: `ibm_was` (WebSphere Application Server)


**Remarque :** La couverture des métriques peut différer de celle des intégrations UNIX, Linux, Windows et macOS.


## Surveiller la durée de fonctionnement de l'Agent {#monitor-agent-uptime}

Vous pouvez utiliser la métrique `datadog.agent.running` pour surveiller la durée de fonctionnement d'un Agent. La métrique émet une valeur de `1` si l'Agent envoie des données à Datadog.

## Désinstalle l'Agent {#uninstall-the-agent}

Pour supprimer un Agent installé, exécutez la commande `installp` suivante :

{{< code-block lang="shell" >}}
installp -e dd-aix-uninstall.log -uv datadog-unix-agent
{{< /code-block >}}

**Remarque :** Les logs de désinstallation de l'Agent se trouvent dans le fichier `dd-aix-uninstall.log`. Pour désactiver cette journalisation, supprimez le paramètre `-e` dans la commande de désinstallation.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/getting_started/site/#access-the-datadog-site
[4]: https://github.com/DataDog/datadog-unix-agent/blob/master/README.md
[5]: /fr/agent/supported_platforms/?tab=aix
[7]: /fr/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[8]: https://app.datadoghq.com/organization-settings/api-keys
[9]: /fr/agent/configuration/proxy/
[10]: https://github.com/DataDog/datadog-unix-agent/blob/master/docs/datadog.yaml.example
[11]: /fr/extend/dogstatsd/?tab=hostagent
[12]: /fr/agent/supported_platforms/aix/
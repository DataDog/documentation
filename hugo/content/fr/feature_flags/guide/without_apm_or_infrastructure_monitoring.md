---
description: Utilisez les Feature Flags côté serveur avec le traçage APM et Infrastructure
  Monitoring désactivés.
further_reading:
- link: /feature_flags/server/
  tag: Documentation
  text: Feature Flags côté serveur
- link: /agent/configuration/infrastructure-modes/
  tag: Documentation
  text: Modes d'infrastructure de l'Agent
- link: /remote_configuration/
  tag: Documentation
  text: Remote Configuration
title: Configurer les Feature Flags avec la distribution par l'Agent sans traçage
  APM ni Infrastructure Monitoring
---
## Présentation {#overview}

Pour un nouveau déploiement, utilisez les [guides de démarrage de la distribution sans agent][5]. Ils ne nécessitent pas de Datadog Agent. Ce guide couvre les déploiements qui conservent la distribution par l'Agent.

Les Feature Flags côté serveur peuvent être déployés à l'aide du SDK Datadog et du Datadog Agent. Par défaut, cette configuration envoie également des traces [APM][1] et des données d'[Infrastructure Monitoring][2]. Pour évaluer uniquement les indicateurs de fonctionnalité, désactivez les deux.

Avec le traçage APM activé, vous pouvez comparer les taux d'erreur et la latence pour chaque variante d'indicateur lors d'un déploiement canary, ce qui vous aide à détecter les problèmes avant une version complète.

Ce guide explique comment désactiver le traçage APM et Infrastructure Monitoring.

## Prérequis {#prerequisites}

- **Datadog Agent** : [Installez l'Agent][3]. La désactivation d'Infrastructure Monitoring nécessite la version 7.77.0 ou ultérieure de l'Agent.
- **Remote Configuration** : La configuration des indicateurs atteint votre service via [Remote Configuration][4]. Elle doit être activée pour votre organisation et pour la clé d'API utilisée par l'Agent.
- **SDK pris en charge** : Configurez votre service pour les [Feature Flags côté serveur][5]. Le traçage est désactivé via la [configuration du SDK Datadog][6], comme décrit dans les étapes suivantes.

## Configuration {#setup}

La configuration nécessite deux modifications : une sur le Datadog Agent et une sur votre service.

### Désactiver Infrastructure Monitoring sur le Datadog Agent {#disable-infrastructure-monitoring-on-the-datadog-agent}

Utilisez la même installation de l'Agent que celle que vous utilisez pour l'APM. Définissez le mode d'infrastructure sur `none` avec l'une de ces options :

- Variable d'environnement : `DD_INFRASTRUCTURE_MODE=none`
Paramètre - `datadog.yaml` : `infrastructure_mode: none`

Dans ce mode, l'Agent n'exécute pas de vérifications d'infrastructure et n'envoie pas de métriques système. Pour plus d'informations, consultez [Modes d'infrastructure de l'Agent][7].

<div class="alert alert-warning">Ne désactivez pas l'APM sur l'Agent (<code>DD_APM_ENABLED=false</code>). Votre service obtient la configuration des indicateurs via le port de trace de l'Agent (<code>8126</code> par défaut). Si l'APM est désactivé sur l'Agent, ce port se ferme et chaque évaluation d'indicateur renvoie sa valeur par défaut. Votre service n'envoie aucune trace, car vous désactivez le traçage dans la section suivante.</div>

### Désactiver le traçage et activer les indicateurs de fonctionnalité sur le service {#disable-tracing-and-enable-feature-flags-on-the-service}

Définissez ces variables d'environnement sur le service :

{{< code-block lang="bash" >}}
DD_TRACE_ENABLED=false
DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
DD_ENV=<YOUR_ENVIRONMENT>

# Required only if the Agent runs on a different host than the service
DD_AGENT_HOST=<AGENT_ADDRESS>
{{< /code-block >}}

`DD_TRACE_ENABLED=false` désactive le traçage, de sorte que le service n'envoie aucune trace. Le SDK reçoit toujours la configuration des indicateurs via Remote Configuration, donc l'évaluation des indicateurs continue de fonctionner.

`DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` indique au SDK d'obtenir la configuration des indicateurs auprès de l'Agent. Sans cela, les SDK pris en charge utilisent par défaut la distribution sans agent, qui n'utilise pas l'Agent.

`DD_ENV` doit correspondre à l'un des environnements configurés pour vos indicateurs dans Datadog. S'il ne correspond pas, les indicateurs renvoient leurs valeurs par défaut.

Pour un déploiement existant avec des paramètres d'activation hérités, suivez [Migrate an existing Remote Configuration setup][10].

## Vérifiez la configuration {#verify-the-setup}

Après avoir redémarré l'Agent et le service, confirmez les points suivants :

1. **Les indicateurs sont évalués comme prévu** : Évaluez un indicateur dont une variante autre que celle par défaut cible l'environnement du service. Le service renvoie la variante ciblée, et non la valeur par défaut.
2. **Le service n'envoie aucune trace** : Dans la vue Live Search de l'[Trace Explorer][9], filtrez par nom de service et par environnement. Aucun nouveau span n'apparaît pour le service.
3. **L'Agent n'envoie aucune métrique d'infrastructure** : Dans l'[Infrastructure List][8], le host ne rapporte pas de métriques système telles que le CPU ou la mémoire.

Si chaque indicateur renvoie sa valeur par défaut, confirmez que l'APM est activé sur l'Agent, que `DD_ENV` correspond à un environnement d'indicateurs et que le service peut atteindre l'Agent sur le port `8126`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/
[2]: /fr/infrastructure/
[3]: /fr/agent/
[4]: /fr/remote_configuration/
[5]: /fr/feature_flags/server/
[6]: /fr/tracing/trace_collection/library_config/
[7]: /fr/agent/configuration/infrastructure-modes/
[8]: https://app.datadoghq.com/infrastructure/hosts
[9]: https://app.datadoghq.com/apm/traces

[10]: /fr/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
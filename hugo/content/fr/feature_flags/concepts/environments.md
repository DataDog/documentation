---
description: Découvrez comment les environnements de Feature Flags de Datadog isolent
  la configuration des flags selon les étapes de déploiement.
further_reading:
- link: /getting_started/feature_flags/
  tag: Documentation
  text: Prise en main de Feature Flags
- link: /feature_flags/concepts/variants_and_flag_types
  tag: Documentation
  text: Variantes et types de Feature Flags
- link: /feature_flags/concepts/targeting_rules
  tag: Documentation
  text: Règles de ciblage et filtres
- link: /feature_flags/concepts/permissions/#environment-permissions
  tag: Documentation
  text: Autorisations d'environnement
title: Environnements
---
## Présentation {#overview}

Les environnements représentent différentes étapes ou modes de déploiement dans le cycle de vie de livraison de vos logiciels, tels que Development, Staging et Production. La configuration des flags est isolée par environnement. Un flag peut être activé, désactivé, surchargé ou doté de règles de ciblage dans un environnement sans affecter les autres environnements.

## Gérer les environnements {#manage-environments}

Gérez les environnements depuis **Feature Flags > Settings > Environments** :

{{< img src="feature_flags/concepts/environments-list-2.png" alt="Liste des environnements dans les paramètres de Feature Flags." style="width:100%;" >}}

### Ajouter un environnement {#add-an-environment}

1. Accédez à [**Feature Flags > Settings > Environments**][1].
2. Cliquez sur **Create Environment**.
3. Configurez le nom de l'environnement, les requêtes et indiquez s'il s'agit d'un environnement de production.

### Modifier un environnement {#edit-an-environment}

1. Accédez à [**Feature Flags > Settings > Environments**][1].
2. Cliquez sur l'environnement que vous souhaitez modifier.
3. Mettez à jour les paramètres de l'environnement et enregistrez.

### Supprimer un environnement {#delete-an-environment}

1. Accédez à [**Feature Flags > Settings > Environments**][1].
2. Survolez l'environnement que vous souhaitez supprimer, puis cliquez sur l'icône de corbeille.

La suppression d'un environnement supprime également ses [autorisations d'environnement][2].

## Autorisations d'environnement {#environment-permissions}

Utilisez les [autorisations d'environnement][2] pour contrôler qui peut modifier des flags dans un environnement, et qui peut modifier ou supprimer l'environnement lui-même. Si un environnement dispose d'autorisations d'environnement, sa modification ou sa suppression nécessite un accès Editor à cet environnement.

## Environnements par défaut {#default-environments}

Par défaut, Datadog crée trois environnements pour votre organisation :

- **Development**
- **Staging**
- **Production**

Vous pouvez modifier ces environnements ou en ajouter pour les adapter à la façon dont votre équipe déploie le code.

## Environnements de production {#production-environments}

Marquez un environnement comme **production** pour indiquer que les modifications apportées dans cet environnement peuvent affecter les clients. Les environnements de production prennent en charge des contrôles de gouvernance supplémentaires, tels que les approbations de modification requises.

## Requêtes d'environnement {#environment-queries}

Chaque environnement est configuré avec un **nom** et un ensemble de **requêtes**. Les requêtes sont les chaînes `env` ou `DD_ENV` que vos applications envoient au moment de l'exécution.

Plusieurs requêtes par environnement vous permettent de conserver une valeur `env` cohérente avec l'environnement que vous transmettez à RUM, APM ou StatsD. Par exemple, vous pouvez avoir `staging-eu` et `staging-us` comme valeurs `env` distinctes dans votre télémétrie, mais associer les deux à un seul environnement **Staging** dans Feature Flags. Ainsi, vous n'avez pas besoin de dupliquer la configuration des flags dans plusieurs environnements Staging lorsque vous souhaitez activer un flag dans tout Staging.

## Connecter des environnements dans le SDK {#connect-environments-in-the-sdk}

La valeur `env` que vous utilisez doit correspondre à une requête configurée pour l'environnement Feature Flags souhaité, telle que `staging-us` ou `production`. Si vous avez déjà défini `env` ou `DD_ENV` pour RUM, APM ou le tracing, utilisez la *même valeur* pour Feature Flags.

### Applications côté client {#client-side-applications}

Définissez `env` lors de l'initialisation du fournisseur OpenFeature Datadog (même valeur que pour RUM) :

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  clientToken: '<CLIENT_TOKEN>',
  applicationId: '<APPLICATION_ID>',
  site: 'datadoghq.com',
  env: 'staging-us', // Must match an environment query in Feature Flags
  service: '<SERVICE_NAME>',
  version: '1.0.0',
});

await OpenFeature.setProviderAndWait(provider);
```

### Applications côté serveur {#server-side-applications}

Définissez `DD_ENV` dans votre environnement de déploiement (shell, conteneur ou orchestrateur), et non dans le code de l'application :

{{< code-block lang="bash" >}}
export DD_ENV=staging-us  # Must match an environment query in Feature Flags
export DD_API_KEY='<DATADOG_API_KEY>'
# Required only for PHP
# export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=agentless
{{< /code-block >}}

Ces paramètres s'appliquent à tous les SDK serveur. PHP nécessite également une sélection explicite de la source. Si votre organisation utilise un site autre que `datadoghq.com`, définissez `DD_SITE`. Consultez [Server-Side Feature Flags](/feature_flags/server/) pour une configuration spécifique au langage.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/feature-flags/settings/environments
[2]: /fr/feature_flags/concepts/permissions/#environment-permissions
---
description: Découvrez comment collecter des logs à partir de Splunk Heavy ou Universal
  Forwarders via TCP en utilisant l'Observability Pipelines Worker.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Source Splunk Heavy ou Universal Forwarders (TCP)
---
{{< product-availability >}}

## Présentation {#overview}

Utilisez la source Splunk Heavy et Universal Forwarders (TCP) d'Observability Pipelines pour recevoir les logs envoyés à vos Forwarders Splunk.

## Prérequis {#prerequisites}

{{% observability_pipelines/prerequisites/splunk_tcp %}}

## Configuration {#setup}

<div class="alert alert-danger">Pour la gestion des secrets : saisissez uniquement les identifiants de l'adresse Splunk TCP et, le cas échéant, du mot de passe de la clé TLS. Ne <b>saisissez pas</b> les valeurs réelles.</div>

Configurez cette source lorsque vous [configurez un pipeline][1]. Vous pouvez configurer un pipeline dans l'[UI][2], en utilisant l'[API][3], ou avec [Terraform][4]. Les instructions de cette section concernent la configuration de la source dans l'UI.

Après avoir sélectionné la source Splunk TCP dans la pipeline UI, saisissez l'identifiant de votre adresse Splunk TCP. Si vous le laissez vide, le [default](#secret-defaults) est utilisé.

{{% observability_pipelines/secrets_env_var_note %}}

### Paramètres facultatifs {#optional-settings}

#### Durée maximale de connexion {#maximum-connection-duration}

Saisissez le nombre maximal de secondes pour maintenir une connexion ouverte. Si ce champ n'est pas défini, les connexions peuvent rester ouvertes indéfiniment.

#### Activer TLS {#enable-tls}

{{% observability_pipelines/tls_settings %}}

{{% observability_pipelines/tls_settings_mtls %}}

### Paramètres configurés avec des variables d'environnement {#settings-configured-with-environment-variables}

#### Limite de connexion {#connection-limit}

Par défaut, la source Splunk TCP ne limite pas le nombre de connexions. Pour définir un nombre maximal de connexions, définissez la variable d'environnement `DD_OP_SPLUNK_TCP_CONNECTION_LIMIT`. Si la variable n'est pas définie ou est définie sur `0`, il n'y a aucune limite.

#### Longueur maximale de trame {#maximum-frame-length}

Par défaut, la source Splunk TCP ne limite pas la taille d'un événement. Pour éviter une consommation de mémoire illimitée, par exemple due à des connexions mal formées ou à des connexions qui restent ouvertes indéfiniment, définissez la variable d'environnement `DD_OP_SPLUNK_TCP_MAX_FRAME_LENGTH` sur la longueur maximale de trame en octets.

#### Keepalive TCP {#tcp-keepalive}

Le keepalive TCP est activé par défaut avec un temps d'inactivité de 60 secondes. Cela permet de détecter les connexions mortes lorsque les clients se déconnectent sans fermer la connexion. Pour modifier le temps d'inactivité, définissez la variable d'environnement `DD_OP_SPLUNK_TCP_KEEPALIVE_TIME_SECS` sur le nombre de secondes.

## Valeurs par défaut des secrets {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestion des secrets" %}}

- Identifiant de l'adresse Splunk TCP :
	- Désigne l'adresse de socket, telle que `0.0.0.0:9997`, sur laquelle l'Observability Pipelines Worker écoute pour recevoir les logs du Splunk Forwarder.
	- L'identifiant par défaut est `SOURCE_SPLUNK_TCP_ADDRESS`.
- Identifiant de la phrase secrète TLS de Splunk TCP (lorsque TLS est activé) :
	- L'identifiant par défaut est `SOURCE_SPLUNK_TCP_KEY_PASS`.

{{% /tab %}}

{{% tab "Variables d'environnement" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_tcp %}}

{{% /tab %}}
{{< /tabs >}}

{{% observability_pipelines/log_source_configuration/splunk_tcp %}}

[1]: /fr/observability_pipelines/configuration/set_up_pipelines/
[2]: https://app.datadoghq.com/observability-pipelines
[3]: /fr/api/latest/observability-pipelines/
[4]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
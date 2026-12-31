---
description: Apprenez à collecter les logs envoyés à rsyslog ou syslog-ng à l'aide
  de l'Observability Pipelines Worker.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Source Syslog
---
{{< product-availability >}}

## Présentation {#overview}

Utilisez rsyslog ou syslog-ng d'Observability Pipelines pour recevoir les logs envoyés à rsyslog or syslog-ng.

Vous pouvez également [transférer des logs tiers vers syslog](#forward-third-party-logs-to-syslog) puis les envoyer à l'Observability Pipelines Worker.

Si vos logs utilisent un format que la source Syslog ne prend pas en charge, consultez [Parsing](#parsing).

## Prérequis {#prerequisites}

{{% observability_pipelines/prerequisites/syslog %}}

## Configuration {#setup}

<div class="alert alert-danger">Pour la gestion des secrets : saisissez uniquement les identifiants de l'adresse syslog et, le cas échéant, la phrase secrète de la clé TLS. Ne <b>saisissez pas</b> les valeurs réelles.</div>

Configurez cette source lorsque vous [configurez un pipeline][1]. Vous pouvez configurer un pipeline dans l'[UI][7], en utilisant l'[API][8] ou avec [Terraform][9]. Les instructions de cette section concernent la configuration de la source dans l'UI.

Après avoir sélectionné la source Syslog dans l'interface utilisateur du pipeline :

1. Saisissez l'identifiant de votre adresse syslog. Si vous le laissez vide, le [default](#secret-defaults) est utilisé.
1. Dans le menu déroulant {{< ui >}}Socket Type{{< /ui >}}, sélectionnez le protocole de communication que vous souhaitez utiliser : {{< ui >}}TCP{{< /ui >}} ou {{< ui >}}UDP{{< /ui >}}.

{{% observability_pipelines/secrets_env_var_note %}}

### Paramètres TLS optionnels {#optional-tls-settings}

{{% observability_pipelines/tls_settings %}}

{{% observability_pipelines/tls_settings_mtls %}}

## Parsing {#parsing}

L'Observability Pipelines Worker s'efforce d'analyser les formats syslog suivants :

- [RFC 6587][10]
- [RFC 5424][11]
- [RFC 3164][12]
- Autres variantes courantes, telles que le style syslog NGINX

Si le Worker ne peut pas analyser un log, une erreur est enregistrée.

### Analyser les formats syslog non pris en charge {#parse-unsupported-syslog-formats}

Si vos logs utilisent un format que la source Syslog ne prend pas en charge, ou si le parsing échoue souvent :

1. Utilisez la [source Socket][13] au lieu de la source Syslog pour recevoir les logs.
1. Ajoutez un [processeur personnalisé][14] au pipeline pour analyser les logs avec VRL. Par exemple :
    - Utilisez `parse_regex` pour écrire vos propres règles de parsing.
    - Utilisez `parse_syslog` et gérez vous-même les erreurs de parsing. Par exemple, le script suivant conserve les logs qui ne parviennent pas à être analysés et ajoute l'erreur à un champ `parse_error` :
        ```
        parsed, err = parse_syslog(string!(.message))
        if err == null {
          . = merge(., parsed)
        } else {
          .parse_error = err
        }
        ```

## Valeurs par défaut des secrets {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Gestion des secrets" %}}

- Identifiant de l'adresse rsyslog ou syslog-ng :
	- Référence l'adresse de liaison, telle que `0.0.0.0:9997`, sur laquelle l'Observability Pipelines Worker écoute pour recevoir les logs du Syslog forwarder.
	- L'identifiant par défaut est `SOURCE_SYSLOG_ADDRESS`.
- Identifiant de la phrase secrète TLS rsyslog ou syslog-ng (lorsque TLS est activé) :
	- L'identifiant par défaut est `SOURCE_SYSLOG_KEY_PASS`.

{{% /tab %}}

{{% tab "Variables d'environnement" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/syslog %}}

{{% /tab %}}
{{< /tabs >}}

## Envoyez des logs à l'Observability Pipelines Worker via syslog{#send-logs-to-the-observability-pipelines-worker-over-syslog}

{{% observability_pipelines/log_source_configuration/syslog %}}

## Transférez des logs tiers à l'Observability Pipelines Worker {#forward-third-party-logs-to-the-observability-pipelines-worker}

Syslog est un protocole de journalisation largement utilisé pour envoyer des logs réseau à un serveur central. De nombreux périphériques réseau prennent en charge la sortie syslog, vous pouvez donc transférer des logs tiers vers la source syslog d'Observability Pipelines pour traitement et routage. Voici des exemples de ces services tiers :

### Fortinet {#fortinet}
- [Configurez le transfert de logs][2]
- [Configuration des paramètres syslog][3]

#### Analyser les logs FortiAnalyzer avec des horodatages non standard {#parse-fortianalyzer-logs-with-nonstandard-timestamps}

Certaines versions de FortiAnalyzer 7.6 qui transfèrent les logs au format RFC 5424 envoient un horodatage d'en-tête avec un deux-points avant les millisecondes, tel que `2026-11-18T11:36:36:000Z`. Ce format d'horodatage apparaît lorsque `fwd-syslog-transparent` est défini sur `disable`. La source Syslog ne peut pas analyser cet horodatage et ignore donc ces logs.

Pour analyser ces logs, utilisez la [source Socket][13] au lieu de la source Syslog, et ajoutez un [Custom Processor][14] qui corrige l'horodatage avant le parsing du log :

```
fixed = replace(string!(.message), r'^(?P<h><\d+>1 \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}):(?P<ms>\d{3})', "$h.$ms")
parsed, err = parse_syslog(fixed)
if err == null {
  . = merge(., parsed)
} else {
  .parse_error = err
}
```

### Palo Alto Networks {#palo-alto-networks}
- [Configurez le transfert de logs][4]
- [Transférez les logs de trafic vers un serveur syslog][5]

[1]: /fr/observability_pipelines/configuration/set_up_pipelines/
[2]: https://help.fortinet.com/fa/faz50hlp/56/5-6-1/FMG-FAZ/2400_System_Settings/1600_Log%20Forwarding/0400_Configuring.htm
[3]: https://help.fortinet.com/fadc/4-5-1/olh/Content/FortiADC/handbook/log_remote.htm
[4]: https://docs.paloaltonetworks.com/pan-os/10-1/pan-os-admin/monitoring/configure-log-forwarding
[5]: https://knowledgebase.paloaltonetworks.com/KCSArticleDetail?id=kA10g000000ClRxCAK
[7]: https://app.datadoghq.com/observability-pipelines
[8]: /fr/api/latest/observability-pipelines/
[9]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[10]: https://datatracker.ietf.org/doc/html/rfc6587
[11]: https://datatracker.ietf.org/doc/html/rfc5424
[12]: https://datatracker.ietf.org/doc/html/rfc3164
[13]: /fr/observability_pipelines/sources/socket/
[14]: /fr/observability_pipelines/processors/custom_processor/
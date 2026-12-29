---
description: Analyser vos logs à l'aide du processeur Grok
further_reading:
- link: /logs/log_configuration/pipelines
  tag: Documentation
  text: Découvrir Datadog Pipelines
- link: /logs/log_configuration/parsing
  tag: Documentation
  text: En savoir plus sur le parsing
- link: https://www.datadoghq.com/blog/detect-http2-abuse-apache-web-server-logs/
  tag: Blog
  text: 'Comment détecter les abus HTTP/2 dans les logs du serveur web Apache :'
- link: https://www.datadoghq.com/blog/tap-to-parse-logs/
  tag: Blog
  text: Trouvez plus rapidement des réponses dans vos logs grâce à la fonctionnalité
    Tap to Parse de Datadog
processor_type: grok-parser
title: Parser Grok
---
## Présentation {#overview}

Créez des règles grok personnalisées pour parser le message complet ou un attribut spécifique de votre événement brut. Limitez votre parseur grok à 10 règles de parsing. Pour plus d'informations sur la syntaxe Grok et les règles de parsing, consultez [Parsing][1].

{{< img src="/logs/processing/processors/ai-grok-rules.png" alt="Configuration du parser Grok" style="width:90%;" >}}

## Cas d'utilisation {#use-cases}

Le parser grok est principalement utilisé pour parser des attributs à partir du message de votre log. Par exemple, les logs NGINX contiennent un message composé de plusieurs informations que vous pourriez vouloir extraire.

Après avoir créé une règle grok, le parser peut écrire l'adresse IP, l'utilisateur, l'horodatage de la requête, la méthode de requête, l'URL, la version, le code de statut et les octets.


## Configuration {#setup}

Définissez le processeur Grok sur la [{{< ui >}}Pipelines{{< /ui >}} page][2]. Pour configurer les règles de parsing Grok :

1. Développez un pipeline et cliquez sur {{< ui >}}Add...{{< /ui >}} > {{< ui >}}Grok Parser{{< /ui >}}.
1. Saisissez un nom dans {{< ui >}}Name the processor{{< /ui >}}.
1. Sous {{< ui >}}Define parsing rules{{< /ui >}} > {{< ui >}}Log samples{{< /ui >}}, examinez les exemples de logs ou cliquez sur {{< ui >}}Add a new sample{{< /ui >}} pour ajouter les vôtres (jusqu'à 10 au total, 5 000 caractères chacun).

    **Remarque** : Datadog extrait les exemples de logs des cinq modèles de logs ayant le volume le plus élevé correspondant à votre filtre de pipeline.
1. Sous {{< ui >}}Define parsing rules{{< /ui >}} > {{< ui >}}Parsing rules{{< /ui >}}, cliquez sur {{< ui >}}Tap to Parse{{< /ui >}} pour générer des règles correspondant à vos exemples. Vous pouvez également écrire vos propres règles. Pour la syntaxe Grok, consultez [Parsing][1].
   <div class="alert alert-info">Tap to Parse ne consomme pas de <a href="/account_management/billing/ai_credits/">AI Credits</a>.</div>
   {{< site-region region="gov,gov2" >}}
   <div class="alert alert-info">Tap to Parse n'est pas disponible pour votre <a href="/getting_started/site">site Datadog</a> sélectionné ({{< region-param key="dd_site_name" >}}).</div>
   {{< /site-region >}}
1. (Facultatif) Développez {{< ui >}}Advanced Settings{{< /ui >}} pour parser un attribut spécifique au lieu de l'attribut `message` par défaut, ou définissez des règles d'assistance. Consultez [Paramètres avancés][4].
1. Sélectionnez un exemple pour l'évaluer par rapport à vos règles de parsing et afficher le résultat dans le panneau {{< ui >}}Preview parsing{{< /ui >}}. 

   Chaque exemple affiche l'un des résultats suivants :

   - {{< ui >}}Match{{< /ui >}} : une règle correspond à l'exemple et extrait des champs.
   - {{< ui >}}Match{{< /ui >}} avec un avertissement : une règle correspond à l'exemple mais n'extrait aucun champ.
   - {{< ui >}}No Match{{< /ui >}} : aucune règle ne correspond à l'exemple. 
   
1. Cliquez sur {{< ui >}}Create{{< /ui >}}.


## État des logs avant et après {#before-and-after-state-of-logs}

{{% collapse-content title="Exemple : parsing des logs d'accès nginx" level="h3" %}}

**Avant (log brut) :**

```text
192.168.1.1 - john [10/Oct/2023:13:55:36 +0000] "GET /api/users HTTP/1.1" 200 1234
```

**Règle de parsing Grok :**

```text
access.common %{ipOrHost:network.client.ip} %{notSpace:http.ident} %{notSpace:http.auth} \[%{httpdate:date}\] "(?>%{word:http.method} |)%{notSpace:http.url}(?: HTTP/%{number:http.version}|)" %{number:http.status_code} (?>%{number:network.bytes_written}|-)
```

**Après traitement :**

```json
{
 "network": {
   "client": {
     "ip": "192.168.1.1"
   },
   "bytes_written": 1234
 },
 "http": {
   "ident": "-",
   "auth": "john",
   "method": "GET",
   "url": "/api/users",
   "version": "1.1",
   "status_code": 200
 },
 "date": 1696945536000
}
```

Le parser Grok transforme les messages de log non structurés en attributs JSON structurés qui peuvent être interrogés, filtrés et analysés dans le Log Explorer.

{{% /collapse-content %}}

## API {#api}

Utilisez l'[endpoint de la Datadog Log Pipeline API][3] avec la charge utile JSON du parser Grok suivante :

```json
{
  "type": "grok-parser",
  "name": "Parsing Log message",
  "is_enabled": true,
  "source": "message",
  "samples": ["sample log 1", "sample log 2"],
  "grok": {"support_rules": "<SUPPORT_RULES>", "match_rules": "<MATCH_RULES>"}
}
```

| Paramètre            | Type             | Requis | Description                                             |
|----------------------|------------------|----------|---------------------------------------------------------|
| `type`               | Chaîne           | Oui      | Type du processeur.                                  |
| `name`               | Chaîne           | Non       | Nom du processeur.                                  |
| `is_enabled`         | Booléen          | Non       | Si le processeur est activé ou non. Par défaut : `false`.  |
| `source`             | Chaîne           | Oui      | Nom de l'attribut de log à soumettre au parsing. Par défaut : `message`. |
| `samples`            | Tableau de chaînes | Non       | Liste de logs d'exemple (5 maximum) pour ce parser grok.     |
| `grok.support_rules` | Chaîne           | Oui      | Liste des règles de support pour votre parser grok.             |
| `grok.match_rules`   | Chaîne           | Oui      | Liste des règles de correspondance pour votre parser grok.               |



## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/logs/log_configuration/parsing/?tab=matchers
[2]: https://app.datadoghq.com/logs/pipelines
[3]: /fr/api/v1/logs-pipelines/
[4]: /fr/logs/log_configuration/parsing/#advanced-settings
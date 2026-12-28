---
algolia:
  tags:
  - advanced log filter
  - log rotation
  - file fingerprinting
  - duplicate logs
  - unreliable mount
  - azure files
description: Utilisez le Datadog Agent pour recueillir vos logs et envoyez-les à Datadog
further_reading:
- link: /logs/guide/getting-started-lwl/
  tag: Documentation
  text: Bien démarrer avec Logging without Limits™
- link: /logs/guide/how-to-set-up-only-logs/
  tag: Documentation
  text: Utiliser le Datadog Agent uniquement pour la Log Collection
- link: /logs/log_configuration/processors
  tag: Documentation
  text: Découvrez comment traiter vos logs
- link: /logs/log_configuration/parsing
  tag: Documentation
  text: En savoir plus sur le parsing
- link: /logs/live_tail/
  tag: Documentation
  text: Fonctionnalité de suivi en direct de Datadog
- link: /logs/explorer/
  tag: Documentation
  text: Découvrir comment explorer vos logs
- link: /glossary/#tail
  tag: Glossaire
  text: Entrée de glossaire pour « suivi »
title: Configurations avancées de la Log Collection
---
Une fois la [Log Collection][1] configurée, vous pouvez personnaliser votre configuration de collecte :
- [Filtrer les logs](#filter-logs)
  - [Exclure en cas de correspondance](#exclude-at-match)
  - [Inclure en cas de correspondance](#include-at-match)
  - [Exclure les logs tronqués](#exclude-truncated)
- [Masquer les données sensibles dans vos logs](#scrub-sensitive-data-from-your-logs)
- [Agrégation multiligne](#manually-aggregate-multi-line-logs)
- [Agrégation automatique des logs multilignes](#automatically-aggregate-multi-line-logs)
- [Règles de traitement de logs courantes](#commonly-used-log-processing-rules)
- [Effectuer le suivi des répertoires à l'aide de caractères génériques](#tail-directories-using-wildcards)
  - [Prioriser les fichiers suivis selon leur date de modification](#prioritize-tailed-files-by-modification-time)
- [Encodages des fichiers de logs](#log-file-encodings)
- [Détecter la rotation des logs à l'aide de l'empreinte des fichiers](#detect-log-rotation-with-file-fingerprinting)
  - [Collecter des logs à partir de montages SMB/CIFS et Azure Files](#collect-logs-from-smbcifs-and-azure-files-mounts)
- [Règles de traitement globales](#global-processing-rules)
- [Pour aller plus loin](#further-reading)

Pour appliquer une règle de traitement à tous les logs collectés par un Datadog Agent, consultez la section [Règles de traitement globales](#global-processing-rules).

**Remarques** :
- Si vous configurez plusieurs règles de traitement, elles sont appliquées séquentiellement et chaque règle est appliquée au résultat de la précédente.
- Les motifs des règles de traitement doivent être conformes à la [syntaxe regexp Golang][2].
- Le paramètre `log_processing_rules` est utilisé dans les configurations d'intégration pour personnaliser votre configuration de collecte de logs. Dans la [configuration principale][5] du Datadog Agent, en revanche, le paramètre `processing_rules` sert à définir des règles de traitement globales.

## Filtrer les logs {#filter-logs}

Pour n'envoyer qu'un sous-ensemble spécifique de logs à Datadog, utilisez le paramètre `log_processing_rules` dans votre fichier de configuration avec le type `exclude_at_match` ou `include_at_match`.

### Exclure en cas de correspondance {#exclude-at-match}

| Paramètre          | Description                                                                                        |
|--------------------|----------------------------------------------------------------------------------------------------|
| `exclude_at_match` | Si le motif spécifié est contenu dans le message, le log est exclu et n'est pas envoyé à Datadog. |

Par exemple, pour **exclure** les logs qui contiennent une adresse e-mail Datadog, utilisez le `log_processing_rules` suivant :

{{< tabs >}}
{{% tab "Fichier de configuration" %}}

```yaml
logs:
  - type: file
    path: /my/test/file.log
    service: cardpayment
    source: java
    log_processing_rules:
    - type: exclude_at_match
      name: exclude_datadoghq_users
      ## Regexp can be anything
      pattern: \w+@datadoghq.com
```

{{% /tab %}}
{{% tab "Docker" %}}

<div class="alert alert-info">
Pour plus d'informations sur la configuration de l'Agent, consultez <a href="/containers/guide/container-discovery-management/?tab=datadogoperator#agent-configuration">Gestion de la découverte des conteneurs</a>.
</div>

Dans un environnement Docker, utilisez l'étiquette `com.datadoghq.ad.logs` sur le **conteneur envoyant les logs que vous souhaitez filtrer** afin de spécifier le `log_processing_rules`, par exemple :

```yaml
 labels:
    com.datadoghq.ad.logs: >-
      [{
        "source": "java",
        "service": "cardpayment",
        "log_processing_rules": [{
          "type": "exclude_at_match",
          "name": "exclude_datadoghq_users",
          "pattern" : "\\w+@datadoghq.com"
        }]
      }]
```

**Note** :
- Échappez les caractères regex dans vos motifs lorsque vous utilisez des étiquettes. Par exemple, `\d` devient `\\d`, `\w` devient `\\w`.
- La valeur de l'étiquette doit respecter la syntaxe JSON, ce qui signifie que vous ne devez inclure aucune virgule finale ni aucun commentaire.

{{% /tab %}}
{{% tab "CRD DatadogInstrumentation" %}}

Une fois la [`DatadogInstrumentation` configuration][10] terminée, appliquez la ressource suivante au `cardpayment` Deployment :

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: cardpayment-logs
  namespace: <WORKLOAD_NAMESPACE>
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: cardpayment
  config:
    logs:
      - containerName: <CONTAINER_NAME>
        source: java
        service: cardpayment
        log_processing_rules:
          - type: exclude_at_match
            name: exclude_datadoghq_users
            pattern: '\w+@datadoghq.com'
```

[10]: /fr/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd/

{{% /tab %}}
{{% tab "Annotations" %}}

<div class="alert alert-info">
Pour plus d'informations sur la configuration de l'Agent, consultez <a href="/containers/guide/container-discovery-management/?tab=datadogoperator#agent-configuration">Gestion de la découverte des conteneurs</a>.
</div>

Pour configurer l'utilisation de l'Autodiscovery afin de collecter les logs de conteneur sur un conteneur donné (avec le nom `CONTAINER_NAME`) au sein de votre pod, ajoutez les annotations suivantes au `log_processing_rules` de votre pod :

```yaml
apiVersion: apps/v1
metadata:
  name: cardpayment
spec:
  selector:
    matchLabels:
      app: cardpayment
  template:
    metadata:
      annotations:
        ad.datadoghq.com/<CONTAINER_NAME>.logs: >-
          [{
            "source": "java",
            "service": "cardpayment",
            "log_processing_rules": [{
              "type": "exclude_at_match",
              "name": "exclude_datadoghq_users",
              "pattern" : "\\w+@datadoghq.com"
            }]
          }]
      labels:
        app: cardpayment
      name: cardpayment
    spec:
      containers:
        - name: '<CONTAINER_NAME>'
          image: cardpayment:latest
```

**Note** :
- Échappez les caractères regex dans vos motifs lorsque vous utilisez des annotations de pod. Par exemple, `\d` devient `\\d`, `\w` devient `\\w`.
- La valeur de l'annotation doit respecter la syntaxe JSON, ce qui signifie que vous ne devez inclure aucune virgule finale ni aucun commentaire.

{{% /tab %}}
{{< /tabs >}}

### Inclure en cas de correspondance {#include-at-match}

| Paramètre          | Description                                                                       |
|--------------------|-----------------------------------------------------------------------------------|
| `include_at_match` | Seuls les logs dont le message inclut le motif spécifié sont envoyés à Datadog. Si plusieurs règles `include_at_match` sont définies, les motifs de toutes les règles doivent correspondre pour que le log soit inclus. |


Par exemple, utilisez la configuration `log_processing_rules` suivante pour **inclure** les logs contenant une adresse e-mail Datadog :

{{< tabs >}}
{{% tab "Fichier de configuration" %}}

```yaml
logs:
  - type: file
    path: /my/test/file.log
    service: cardpayment
    source: java
    log_processing_rules:
    - type: include_at_match
      name: include_datadoghq_users
      ## Regexp can be anything
      pattern: \w+@datadoghq.com
```

Si vous souhaitez faire correspondre un ou plusieurs motifs, vous devez les définir dans une seule expression :

```yaml
logs:
  - type: file
    path: /my/test/file.log
    service: cardpayment
    source: java
    log_processing_rules:
    - type: include_at_match
      name: include_datadoghq_users
      pattern: abc|123
```

Si les motifs sont trop longs pour tenir lisiblement sur une seule ligne, vous pouvez les diviser en plusieurs lignes :

```yaml
logs:
  - type: file
    path: /my/test/file.log
    service: cardpayment
    source: java
    log_processing_rules:
    - type: include_at_match
      name: include_datadoghq_users
      pattern: "abc\
|123\
|\\w+@datadoghq.com"
```

{{% /tab %}}
{{% tab "Docker" %}}

Dans un environnement Docker, utilisez l'étiquette `com.datadoghq.ad.logs` sur le conteneur qui envoie les logs que vous souhaitez filtrer pour spécifier le `log_processing_rules`. Par exemple :

```yaml
 labels:
    com.datadoghq.ad.logs: >-
      [{
        "source": "java",
        "service": "cardpayment",
        "log_processing_rules": [{
          "type": "include_at_match",
          "name": "include_datadoghq_users",
          "pattern" : "\\w+@datadoghq.com"
        }]
      }]
```

**Note** :
- Échappez les caractères regex dans vos motifs lorsque vous utilisez des étiquettes. Par exemple, `\d` devient `\\d`, `\w` devient `\\w`.
- La valeur de l'étiquette doit respecter la syntaxe JSON, ce qui signifie que vous ne devez inclure aucune virgule finale ni aucun commentaire.

{{% /tab %}}
{{% tab "CRD DatadogInstrumentation" %}}

Une fois la [`DatadogInstrumentation` configuration][10] terminée, appliquez la ressource suivante au `cardpayment` Deployment :

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: cardpayment-logs
  namespace: <WORKLOAD_NAMESPACE>
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: cardpayment
  config:
    logs:
      - containerName: <CONTAINER_NAME>
        source: java
        service: cardpayment
        log_processing_rules:
          - type: include_at_match
            name: include_datadoghq_users
            pattern: '\w+@datadoghq.com'
```

[10]: /fr/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd/

{{% /tab %}}
{{% tab "Annotations" %}}

Dans un environnement Kubernetes, utilisez l'annotation de pod `ad.datadoghq.com` sur votre pod pour spécifier le `log_processing_rules`. Par exemple :

```yaml
apiVersion: apps/v1
metadata:
  name: cardpayment
spec:
  selector:
    matchLabels:
      app: cardpayment
  template:
    metadata:
      annotations:
        ad.datadoghq.com/<CONTAINER_NAME>.logs: >-
          [{
            "source": "java",
            "service": "cardpayment",
            "log_processing_rules": [{
              "type": "include_at_match",
              "name": "include_datadoghq_users",
              "pattern" : "\\w+@datadoghq.com"
            }]
          }]
      labels:
        app: cardpayment
      name: cardpayment
    spec:
      containers:
        - name: '<CONTAINER_NAME>'
          image: cardpayment:latest
```

**Note** :
- Échappez les caractères regex dans vos motifs lors de l'utilisation d'annotations de pod. Par exemple, `\d` devient `\\d`, `\w` devient `\\w`.
- La valeur de l'annotation doit respecter la syntaxe JSON, ce qui signifie que vous ne devez inclure aucune virgule finale ni aucun commentaire.

{{% /tab %}}
{{< /tabs >}}

### Exclure les logs tronqués {#exclude-truncated}

| Paramètre           | Description                                                        |
|---------------------|--------------------------------------------------------------------|
| `exclude_truncated` | Lorsqu'il est présent, il exclut les logs tronqués et ne les envoie pas à Datadog. La règle `exclude_truncated` est disponible à partir de l'Agent v7.69. |

Par exemple, pour **exclure** les logs tronqués :

{{< tabs >}}
{{% tab "Fichier de configuration" %}}

```yaml
logs:
  - type: file
    path: /my/test/file.log
    service: cardpayment
    source: java
    log_processing_rules:
    - type: exclude_truncated
```

{{% /tab %}}
{{% tab "Docker" %}}

Dans un environnement Docker, utilisez l'étiquette `com.datadoghq.ad.logs` sur le conteneur qui envoie les logs que vous souhaitez filtrer pour spécifier le `log_processing_rules`. Par exemple :

```yaml
 labels:
    com.datadoghq.ad.logs: >-
      [{
        "source": "java",
        "service": "cardpayment",
        "log_processing_rules": [{
          "type": "exclude_truncated"
        }]
      }]
```

**Note** : La valeur de l'étiquette doit respecter la syntaxe JSON, ce qui signifie que vous ne devez inclure aucune virgule finale ni aucun commentaire.

{{% /tab %}}
{{% tab "CRD DatadogInstrumentation" %}}

Une fois la [`DatadogInstrumentation` configuration][10] terminée, appliquez la ressource suivante au `cardpayment` Deployment :

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: cardpayment-logs
  namespace: <WORKLOAD_NAMESPACE>
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: cardpayment
  config:
    logs:
      - containerName: <CONTAINER_NAME>
        source: java
        service: cardpayment
        log_processing_rules:
          - type: exclude_truncated
```

[10]: /fr/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd/

{{% /tab %}}
{{% tab "Annotations" %}}

Dans un environnement Kubernetes, utilisez l'annotation de pod `ad.datadoghq.com` sur votre pod pour spécifier le `log_processing_rules`. Par exemple :

```yaml
apiVersion: apps/v1
metadata:
  name: cardpayment
spec:
  selector:
    matchLabels:
      app: cardpayment
  template:
    metadata:
      annotations:
        ad.datadoghq.com/<CONTAINER_NAME>.logs: >-
          [{
            "source": "java",
            "service": "cardpayment",
            "log_processing_rules": [{
              "type": "exclude_truncated"
            }]
          }]
      labels:
        app: cardpayment
      name: cardpayment
    spec:
      containers:
        - name: '<CONTAINER_NAME>'
          image: cardpayment:latest
```

**Note** : La valeur de l'annotation doit respecter la syntaxe JSON, ce qui signifie que vous ne devez inclure aucune virgule finale ni aucun commentaire.

{{% /tab %}}
{{< /tabs >}}

## Masquer les données sensibles dans vos logs {#scrub-sensitive-data-from-your-logs}

Si vos logs contiennent des informations sensibles qui doivent être expurgées, configurez le Datadog Agent pour masquer les séquences sensibles en utilisant le paramètre `log_processing_rules` dans votre fichier de configuration avec le type `mask_sequences`.

Ceci remplace tous les groupes correspondants par la valeur du paramètre `replace_placeholder`.

Par exemple, pour masquer les numéros de carte de crédit :

{{< tabs >}}
{{% tab "Fichier de configuration" %}}

```yaml
logs:
 - type: file
   path: /my/test/file.log
   service: cardpayment
   source: java
   log_processing_rules:
      - type: mask_sequences
        name: mask_credit_cards
        replace_placeholder: "[masked_credit_card]"
        ##One pattern that contains capture groups
        pattern: (?:4[0-9]{12}(?:[0-9]{3})?|[25][1-7][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|(?:2131|1800|35\d{3})\d{11})
```

{{% /tab %}}
{{% tab "Docker" %}}

Dans un environnement Docker, utilisez l'étiquette `com.datadoghq.ad.logs` sur votre conteneur pour spécifier le `log_processing_rules`. Par exemple :

```yaml
 labels:
    com.datadoghq.ad.logs: >-
      [{
        "source": "java",
        "service": "cardpayment",
        "log_processing_rules": [{
          "type": "mask_sequences",
          "name": "mask_credit_cards",
          "replace_placeholder": "[masked_credit_card]",
          "pattern" : "(?:4[0-9]{12}(?:[0-9]{3})?|[25][1-7][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|(?:2131|1800|35\\d{3})\\d{11})"
        }]
      }]
```

**Note** :
- Échappez les caractères spéciaux des expressions régulières dans vos motifs lorsque vous utilisez des étiquettes. Par exemple, `\d` devient `\\d`, `\w` devient `\\w`.
- La valeur du label doit respecter la syntaxe JSON, ce qui signifie que vous ne devez inclure aucune virgule finale ni aucun commentaire.

{{% /tab %}}
{{% tab "CRD DatadogInstrumentation" %}}

Une fois la [`DatadogInstrumentation` configuration][10] terminée, appliquez la ressource suivante au déploiement `cardpayment` :

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: cardpayment-logs
  namespace: <WORKLOAD_NAMESPACE>
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: cardpayment
  config:
    logs:
      - containerName: <CONTAINER_NAME>
        source: java
        service: cardpayment
        log_processing_rules:
          - type: mask_sequences
            name: mask_credit_cards
            replace_placeholder: "[masked_credit_card]"
            pattern: '(?:4[0-9]{12}(?:[0-9]{3})?|[25][1-7][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|(?:2131|1800|35\d{3})\d{11})'
```

[10]: /fr/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd/

{{% /tab %}}
{{% tab "Annotations" %}}

Dans un environnement Kubernetes, utilisez l'annotation de pod `ad.datadoghq.com` sur votre pod pour spécifier le `log_processing_rules`. Par exemple :

```yaml
apiVersion: apps/v1
metadata:
  name: cardpayment
spec:
  selector:
    matchLabels:
      app: cardpayment
  template:
    metadata:
      annotations:
        ad.datadoghq.com/<CONTAINER_NAME>.logs: >-
          [{
            "source": "java",
            "service": "cardpayment",
            "log_processing_rules": [{
              "type": "mask_sequences",
              "name": "mask_credit_cards",
              "replace_placeholder": "[masked_credit_card]",
              "pattern" : "(?:4[0-9]{12}(?:[0-9]{3})?|[25][1-7][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|(?:2131|1800|35\\d{3})\\d{11})"
            }]
          }]
      labels:
        app: cardpayment
      name: cardpayment
    spec:
      containers:
        - name: '<CONTAINER_NAME>'
          image: cardpayment:latest
```

**Note** :
- Échappez les caractères spéciaux des expressions régulières dans vos motifs lorsque vous utilisez des annotations de pod. Par exemple, `\d` devient `\\d`, `\w` devient `\\w`.
- La valeur de l'annotation doit respecter la syntaxe JSON, ce qui signifie que vous ne devez inclure aucune virgule finale ni aucun commentaire.

{{% /tab %}}
{{< /tabs >}}

Avec la version 7.17+ de l'Agent, la chaîne `replace_placeholder` peut développer des références vers des groupes de capture tels que `$1`, `$2`, etc. Si vous souhaitez qu'une chaîne suive le groupe de capture sans espace entre les deux, utilisez le format `${<GROUP_NUMBER>}`.

Par exemple, pour nettoyer les informations utilisateur du log `User email: foo.bar@example.com`, utilisez :

* `pattern: "(User email: )[^@]*@(.*)"`
* `replace_placeholder: "$1 masked_user@${2}"`

Ceci envoie le log suivant à Datadog : `User email: masked_user@example.com`

## Agréger automatiquement les logs multilignes {#automatically-aggregate-multi-line-logs}

La détection automatique multiligne est utile lorsque vous avez de nombreuses sources de logs avec des formats complexes ou lorsque vous n'avez pas le temps de configurer chaque source individuellement. Cette fonctionnalité détecte et agrège automatiquement les logs multilignes sans que vous ayez à écrire de modèles regex personnalisés.

Consultez la documentation [Auto Multi-line Detection and Aggregation][7].

Pour la prise en charge héritée de la fonctionnalité, consultez la documentation [Automatic Multi-line Detection and Aggregation (Legacy)][8].

## Agréger manuellement les logs multilignes {#manually-aggregate-multi-line-logs}

Les règles multilignes manuelles vous offrent un contrôle précis sur l'agrégation des logs lorsque vous connaissez vos formats de logs. Cette approche est idéale pour garantir un traitement cohérent des logs avec des modèles regex personnalisés adaptés à votre structure de log spécifique.

Si vos logs ne sont pas envoyés au format JSON et que vous souhaitez agréger plusieurs lignes en une seule entrée, configurez le Datadog Agent pour détecter un nouveau log à l'aide d'un motif regex spécifique au lieu d'avoir un log par ligne. Utilisez le type `multi_line` dans le paramètre `log_processing_rules` pour agréger toutes les lignes en une seule entrée jusqu'à ce que le motif donné soit à nouveau détecté.

Par exemple, chaque ligne de log Java commence par un horodatage au format `yyyy-dd-mm`. Ces lignes incluent une trace de pile qui peut être envoyée sous forme de deux logs :

```text
2018-01-03T09:24:24.983Z UTC Exception in thread "main" java.lang.NullPointerException
        at com.example.myproject.Book.getTitle(Book.java:16)
        at com.example.myproject.Author.getBookTitles(Author.java:25)
        at com.example.myproject.Bootstrap.main(Bootstrap.java:14)
2018-01-03T09:26:24.365Z UTC starting upload of /my/file.gz
```

{{< tabs >}}
{{% tab "Fichier de configuration" %}}

Pour envoyer les exemples de logs ci-dessus avec un fichier de configuration, utilisez le `log_processing_rules` suivant :

```yaml
logs:
 - type: file
   path: /var/log/pg_log.log
   service: database
   source: postgresql
   log_processing_rules:
      - type: multi_line
        name: new_log_start_with_date
        pattern: \d{4}\-(0?[1-9]|1[012])\-(0?[1-9]|[12][0-9]|3[01])
```

{{% /tab %}}
{{% tab "Docker" %}}

Dans un environnement Docker, utilisez l'étiquette `com.datadoghq.ad.logs` sur votre conteneur pour spécifier le `log_processing_rules`. Par exemple :

```yaml
 labels:
    com.datadoghq.ad.logs: >-
      [{
        "source": "postgresql",
        "service": "database",
        "log_processing_rules": [{
          "type": "multi_line",
          "name": "log_start_with_date",
          "pattern" : "\\d{4}-(0?[1-9]|1[012])-(0?[1-9]|[12][0-9]|3[01])"
        }]
      }]
```

{{% /tab %}}
{{% tab "CRD DatadogInstrumentation" %}}

Une fois la [`DatadogInstrumentation`configuration ][10] terminée, appliquez la ressource suivante au déploiement `postgres` :

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: postgres-logs
  namespace: <WORKLOAD_NAMESPACE>
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: postgres
  config:
    logs:
      - containerName: <CONTAINER_NAME>
        source: postgresql
        service: database
        log_processing_rules:
          - type: multi_line
            name: log_start_with_date
            pattern: '\d{4}-(0?[1-9]|1[012])-(0?[1-9]|[12][0-9]|3[01])'
```

[10]: /fr/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd/

{{% /tab %}}
{{% tab "Annotations" %}}

Dans un environnement Kubernetes, utilisez l'annotation de pod `ad.datadoghq.com` sur votre pod pour spécifier le `log_processing_rules`. Par exemple :

```yaml
apiVersion: apps/v1
metadata:
  name: postgres
spec:
  selector:
    matchLabels:
      app: database
  template:
    metadata:
      annotations:
        ad.datadoghq.com/<CONTAINER_NAME>.logs: >-
          [{
            "source": "postgresql",
            "service": "database",
            "log_processing_rules": [{
              "type": "multi_line",
              "name": "log_start_with_date",
              "pattern" : "\\d{4}-(0?[1-9]|1[012])-(0?[1-9]|[12][0-9]|3[01])"
            }]
          }]
      labels:
        app: database
      name: postgres
    spec:
      containers:
        - name: '<CONTAINER_NAME>'
          image: postgres:latest
```

**Note** :
- Échappez les caractères regex dans vos motifs lors de l'agrégation multiligne avec des annotations de pod. Par exemple, `\d` devient `\\d`, `\w` devient `\\w`.
- La valeur de l'annotation doit respecter la syntaxe JSON, ce qui signifie que vous ne devez inclure aucune virgule finale ni aucun commentaire.

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-danger"><strong>Important !</strong> Les motifs regex pour les logs multilignes doivent commencer au <em>début</em> d'un log. Les motifs ne peuvent pas être mis en correspondance au milieu d'une ligne. <em>Un motif qui ne correspond jamais peut entraîner la perte de lignes de log.</em> <br><br>La collecte de logs fonctionne avec une précision allant jusqu'à la milliseconde. Les logs avec une précision supérieure ne sont pas envoyés, même s'ils correspondent au motif.</div>

Autres exemples :

| **Chaîne brute**           | **Motif**                                       |
|--------------------------|---------------------------------------------------|
| 14:20:15                 | `\d{2}:\d{2}:\d{2}`                               |
| 11/10/2014               | `\d{2}\/\d{2}\/\d{4}`                             |
| Thu Jun 16 08:29:03 2016 | `\w{3}\s+\w{3}\s+\d{2}\s\d{2}:\d{2}:\d{2}\s\d{4}` |
| 20180228                 | `\d{8}`                                           |
| 2020-10-27 05:10:49.657  | `\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}\.\d{3}`     |
| {"date": "2018-01-02"    | `\{"date": "\d{4}-\d{2}-\d{2}`                    |


## Règles de traitement de logs couramment utilisées {#commonly-used-log-processing-rules}

Consultez la FAQ dédiée sur les [règles de traitement de logs couramment utilisées][4] pour voir une liste d'exemples.

## Effectuer le suivi des répertoires à l'aide de caractères génériques {#tail-directories-using-wildcards}

Si vos fichiers de log sont étiquetés par date ou tous stockés dans le même répertoire, configurez votre Datadog Agent pour les surveiller tous et détecter automatiquement les nouveaux fichiers en utilisant des caractères génériques dans l'attribut `path`. Si vous souhaitez exclure certains fichiers correspondant au `path` choisi, listez-les dans l'attribut `exclude_paths`.

* L'utilisation de `path: /var/log/myapp/*.log` :
  * Correspond à tous les fichiers `.log` contenus dans le répertoire `/var/log/myapp/`.
  * Ne correspond pas à `/var/log/myapp/myapp.conf`.

* L'utilisation de `path: /var/log/myapp/*/*.log` :
  * Correspond à `/var/log/myapp/log/myfile.log`.
  * Correspond à `/var/log/myapp/errorLog/myerrorfile.log`
  * Ne correspond pas à `/var/log/myapp/mylogfile.log`.

Exemple de configuration pour Linux :

```yaml
logs:
  - type: file
    path: /var/log/myapp/log/*.log
    exclude_paths:
      - /var/log/myapp/log/debug.log
      - /var/log/myapp/log/trace.log
    service: mywebapp
    source: go
```

L'exemple ci-dessus correspond à `/var/log/myapp/log/myfile.log` et exclut `/var/log/myapp/log/debug.log` et `/var/log/myapp/log/trace.log`.

Exemple de configuration pour Windows :

```yaml
logs:
  - type: file
    path: C:\\MyApp\\*.log
    exclude_paths:
      - C:\\MyApp\\MyLog.*.log
    service: mywebapp
    source: csharp
```

L'exemple ci-dessus correspond à `C:\\MyApp\\MyLog.log` et exclut `C:\\MyApp\\MyLog.20230101.log` et `C:\\MyApp\\MyLog.20230102.log`.

**Note** :
- L'Agent nécessite des autorisations de lecture et d'exécution sur un répertoire pour lister tous les fichiers disponibles qu'il contient.
- Les valeurs path et exclude_paths sont sensibles à la casse.
- À partir de la version 7.76.0 de l'Agent, les globs récursifs (`**`) sont pris en charge dans `path` et `exclude_paths` lorsque vous définissez `logs_config.enable_recursive_glob: true` dans `datadog.yaml`. Cette fonctionnalité est désactivée par défaut.

### Prioriser les fichiers suivis par date de modification {#prioritize-tailed-files-by-modification-time}

Cette fonctionnalité nécessite la version 7.40.0 ou ultérieure de l'Agent.

L'Agent limite le nombre de fichiers qu'il peut suivre simultanément avec le paramètre `logs_config.open_files_limit`. Si le nombre de fichiers correspondant à vos sources de logs configurées (telles que les caractères génériques) est inférieur ou égal à la limite, l'Agent les suit tous. Si le nombre de fichiers correspondants dépasse la limite, l'Agent établit une priorité en triant les noms de fichiers par ordre lexicographique inverse, de sorte que les fichiers avec des horodatages plus récents ou des numéros plus élevés soient suivis en premier.

Si les noms de fichiers ne suivent pas de modèles séquentiels ou horodatés, l'ordre par défaut peut ne pas être idéal. Pour établir la priorité par date de modification, définissez `logs_config.file_wildcard_selection_mode` sur `by_modification_time`. Avec ce paramètre, l'Agent suit les fichiers modifiés le plus récemment en premier.

**Exemple** :
- `open_files_limit` = 500
- Votre motif avec caractères génériques correspond à 700 fichiers.
- Avec `by_name` : l'Agent suit les 500 fichiers ayant les noms les plus élevés par ordre lexicographique inverse (par exemple, de app.log.700 à app.log.201).
- Avec `by_modification_time` : l'Agent suit les 500 fichiers dans lesquels des données ont été écrites le plus récemment, quel que soit leur nom.

```yaml
logs_enabled: true
logs_config:
 [...]
  open_files_limit: 500

  ## @param file_wildcard_selection_mode - string - optional - default: by_name
  ## The strategy used to prioritize wildcard matches if they exceed open_files_limit.
  ## Choices:
  ##   - by_name: files are sorted in reverse lexicographic order (default).
  ##   - by_modification_time: files are sorted by modification time, with the most recent first.
  ## WARNING: by_modification_time is less performant and increases disk I/O.
  file_wildcard_selection_mode: by_modification_time
```

Pour restaurer le comportement par défaut, supprimez l'entrée `logs_config.file_wildcard_selection_mode` ou définissez-la explicitement sur `by_name`.

## Encodages des fichiers de log {#log-file-encodings}

Par défaut, le Datadog Agent suppose que les logs utilisent l'encodage UTF-8. Si les logs de votre application utilisent un encodage différent, spécifiez le paramètre `encoding` dans la configuration des logs.

La liste ci-dessous indique les valeurs d'encodage prises en charge. Si vous fournissez une valeur non prise en charge, l'Agent ignore la valeur et lit le fichier en UTF-8.
 * `utf-16-le` - UTF-16 little-endian (Datadog Agent **v6.23/v7.23**)
 * `utf-16-be` - UTF-16 big-endian (Datadog Agent **v6.23/v7.23**)
 * `shift-jis` - Shift-JIS (Datadog Agent **v6.34/v7.34**)

<div class="alert alert-warning">Si vous modifiez le <code>encoding</code> d'un fichier que l'Agent est <em>déjà en train de suivre</em>, cela peut produire des caractères corrompus (mojibake). L'Agent reprend à partir du décalage d'octet précédent, qui peut ne pas s'aligner sur les limites de caractères après un changement d'encodage. Pour corriger cela, effectuez une rotation du fichier de log, remplacez-le ou redémarrez le suivi depuis le début d'un fichier utilisant le nouvel encodage. Ces actions aident l'Agent à démarrer avec le bon encodage.</div>

Exemple de configuration :

```yaml
logs:
  - type: file
    path: /test/log/hello-world.log
    tags: key:value
    service: utf-16-logs
    source: mysql
    encoding: utf-16-be
```

**Remarque** : Le paramètre `encoding` n'est applicable que lorsque le paramètre `type` est défini sur `file`.

## Détecter la rotation des logs grâce à l'empreinte numérique des fichiers {#detect-log-rotation-with-file-fingerprinting}

L'empreinte numérique de fichier nécessite l'Agent v7.72.0 ou une version ultérieure.

Par défaut, l'Agent utilise les métadonnées du fichier pour détecter qu'un fichier de log a subi une rotation ou a été tronqué : l'inode du fichier (Linux et macOS) et sa taille. Sous Windows et sur les systèmes de fichiers réseau tels que NFS, SMB/CIFS et Azure Files, ces métadonnées peuvent être retardées, obsolètes ou réutilisées. Par conséquent, l'Agent peut manquer une rotation, détecter une rotation qui n'a pas eu lieu ou lire les mêmes logs plusieurs fois, ce qui entraîne des logs en double ou manquants.

Avec l'empreinte numérique de fichier, l'Agent identifie plutôt un fichier par son contenu. À chaque analyse de fichier, l'Agent calcule une somme de contrôle à partir des premières lignes ou des premiers octets du fichier. Si la somme de contrôle change, l'Agent considère que le fichier a subi une rotation : il termine la lecture du fichier précédent et lit le nouveau fichier depuis le début.

L'empreinte numérique de fichier est désactivée par défaut. Activez-la si vous constatez des logs en double ou manquants lors de la rotation de vos fichiers de log, en particulier sous Windows ou sur les systèmes de fichiers réseau.

| Paramètre              | Description                                                        |
|------------------------|--------------------------------------------------------------------|
| `fingerprint_strategy` | La stratégie d'empreinte numérique : `line_checksum`, `byte_checksum` ou `disabled`. La valeur par défaut est `disabled`. Datadog recommande `line_checksum` pour les logs texte délimités par des lignes. Utilisez `byte_checksum` si les limites de ligne ne sont pas fiables ou si les premières lignes peuvent être volumineuses. |
| `count`                | Le nombre de lignes (`line_checksum`) ou d'octets (`byte_checksum`) utilisés pour calculer l'empreinte numérique. Doit être supérieur à `0`. Dans la configuration globale, la valeur par défaut est `1` ligne ou `1024` octets. |
| `count_to_skip`        | Le nombre de lignes ou d'octets à ignorer avant de calculer l'empreinte numérique. La valeur par défaut est `0`. |
| `max_bytes`            | Le nombre maximal d'octets lus pour calculer une empreinte numérique `line_checksum`. La valeur par défaut est `100000`. Non utilisé par `byte_checksum`. |

### Activer l'empreinte numérique de fichier pour toutes les sources de fichiers {#enable-file-fingerprinting-for-all-file-sources}

Vous pouvez activer l'empreinte numérique de fichier globalement dans le [fichier de configuration principal][5] de l'Agent ou via une variable d'environnement.

{{< tabs >}}
{{% tab "Fichiers de configuration" %}}

Dans le fichier `datadog.yaml` :

```yaml
logs_config:
  fingerprint_config:
    fingerprint_strategy: line_checksum
    count: 1
```

{{% /tab %}}
{{% tab "Variable d'environnement" %}}

Utilisez les variables d'environnement `DD_LOGS_CONFIG_FINGERPRINT_CONFIG_FINGERPRINT_STRATEGY` et `DD_LOGS_CONFIG_FINGERPRINT_CONFIG_COUNT` pour configurer l'empreinte numérique de fichier, par exemple :

```shell
DD_LOGS_CONFIG_FINGERPRINT_CONFIG_FINGERPRINT_STRATEGY=line_checksum
DD_LOGS_CONFIG_FINGERPRINT_CONFIG_COUNT=1
```

{{% /tab %}}
{{% tab "Datadog Operator" %}}

Utilisez le paramètre `spec.override.[key].env` dans votre manifeste Datadog Operator pour définir les variables d'environnement `DD_LOGS_CONFIG_FINGERPRINT_CONFIG_FINGERPRINT_STRATEGY` et `DD_LOGS_CONFIG_FINGERPRINT_CONFIG_COUNT`, où `[key]` est `nodeAgent`. Par exemple :

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent:
      env:
        - name: DD_LOGS_CONFIG_FINGERPRINT_CONFIG_FINGERPRINT_STRATEGY
          value: "line_checksum"
        - name: DD_LOGS_CONFIG_FINGERPRINT_CONFIG_COUNT
          value: "1"
```

{{% /tab %}}
{{% tab "Helm" %}}

Utilisez le paramètre `datadog.env` dans le chart Helm pour définir les variables d'environnement `DD_LOGS_CONFIG_FINGERPRINT_CONFIG_FINGERPRINT_STRATEGY` et `DD_LOGS_CONFIG_FINGERPRINT_CONFIG_COUNT`. Par exemple :

```yaml
datadog:
  env:
    - name: DD_LOGS_CONFIG_FINGERPRINT_CONFIG_FINGERPRINT_STRATEGY
      value: "line_checksum"
    - name: DD_LOGS_CONFIG_FINGERPRINT_CONFIG_COUNT
      value: "1"
```

{{% /tab %}}
{{< /tabs >}}

[Redémarrez l'Agent][9] pour appliquer la configuration.

### Activer l'empreinte numérique de fichier pour une source unique {#enable-file-fingerprinting-for-a-single-source}

Un `fingerprint_config` défini sur une source de logs remplace la configuration globale pour cette source. Par exemple, pour activer l'empreinte numérique de fichier pour une source :

{{< tabs >}}
{{% tab "Fichier de configuration" %}}

```yaml
logs:
  - type: file
    path: /var/log/myapp/*.log
    service: myapp
    source: myapp
    fingerprint_config:
      fingerprint_strategy: line_checksum
      count: 1
      max_bytes: 100000
```

{{% /tab %}}
{{% tab "Docker" %}}

Dans un environnement Docker, utilisez l'étiquette `com.datadoghq.ad.logs` sur le conteneur qui envoie les logs pour spécifier `fingerprint_config`. Par exemple :

```yaml
 labels:
    com.datadoghq.ad.logs: >-
      [{
        "source": "myapp",
        "service": "myapp",
        "fingerprint_config": {
          "fingerprint_strategy": "line_checksum",
          "count": 1,
          "max_bytes": 100000
        }
      }]
```

**Remarque** : La valeur de l'étiquette doit respecter la syntaxe JSON, ce qui signifie que vous ne devez inclure aucune virgule finale ni aucun commentaire.

{{% /tab %}}
{{% tab "Kubernetes" %}}

Dans un environnement Kubernetes, utilisez l'annotation de pod `ad.datadoghq.com` sur votre pod pour spécifier le `fingerprint_config`. Par exemple :

```yaml
apiVersion: apps/v1
metadata:
  name: myapp
spec:
  selector:
    matchLabels:
      app: myapp
  template:
    metadata:
      annotations:
        ad.datadoghq.com/<CONTAINER_NAME>.logs: >-
          [{
            "source": "myapp",
            "service": "myapp",
            "fingerprint_config": {
              "fingerprint_strategy": "line_checksum",
              "count": 1,
              "max_bytes": 100000
            }
          }]
      labels:
        app: myapp
      name: myapp
    spec:
      containers:
        - name: '<CONTAINER_NAME>'
          image: myapp:latest
```

**Remarque** : La valeur de l'annotation doit respecter la syntaxe JSON, ce qui signifie que vous ne devez inclure aucune virgule finale ni aucun commentaire.

{{% /tab %}}
{{< /tabs >}}

**Remarques** :
- La `fingerprint_config` d'une source n'hérite pas des valeurs de la configuration globale. Définissez `count` et, pour `line_checksum`, `max_bytes`. Si une valeur requise est manquante, l'Agent ne collecte pas les logs de la source et signale `Invalid logs configuration` dans le log de l'Agent.
- Pour désactiver l'empreinte numérique de fichier pour une source lorsqu'elle est activée globalement, définissez `fingerprint_strategy: disabled` pour cette source.

### Choisir le contenu dont l'empreinte sera calculée {#choose-the-fingerprinted-content}

L'empreinte doit rester la même pendant que l'Agent assure le suivi d'un fichier et doit différer d'un fichier au suivant. Si chaque fichier commence par le même en-tête, comme un en-tête CSV ou une bannière, utilisez `count_to_skip` pour l'ignorer. Sinon, le nouveau fichier a la même empreinte que le fichier précédent et l'Agent ne détecte pas la rotation.

Par exemple, pour ignorer un en-tête de deux lignes et calculer l'empreinte de la ligne suivante :

```yaml
fingerprint_config:
  fingerprint_strategy: line_checksum
  count: 1
  count_to_skip: 2
  max_bytes: 100000
```

<div class="alert alert-warning">L'Agent n'assure pas le suivi d'un fichier tant qu'il ne contient pas au moins <code>count_to_skip</code> + <code>count</code> lignes ou octets. Les fichiers vides et les fichiers dont la taille est inférieure à ce seuil ne sont pas collectés tant qu'ils ne s'agrandissent pas. Gardez <code>count</code> et <code>count_to_skip</code> petit, ou désactivez l'empreinte numérique de fichier pour les sources dont les fichiers sont souvent plus petits que le seuil.</div>

### Vérifier l'empreinte numérique de fichier {#verify-file-fingerprinting}

Les détails de l'empreinte apparaissent dans la sortie de statut de l'Agent à partir de la version 7.74.0.

Exécutez la [sous-commande status][6] de l'Agent. Dans la section `Logs Agent`, chaque fichier suivi affiche une entrée `Fingerprint Config` avec `Strategy`, `Count`, `CountToSkip` actifs et, pour `line_checksum`, `MaxBytes`. `Source: per-source` indique que `fingerprint_config` de la source est utilisé.

À partir de la version 7.84.0 de l'Agent, le statut de l'Agent signale les fichiers qui correspondent à une source de logs, mais ne font pas l'objet d'un suivi en raison de leur empreinte. L'un des messages suivants apparaît sous cette source :

- `Not tailing <PATH>: too short to fingerprint (needs <N> lines)` : Le fichier est plus petit que le seuil d'empreinte. L'Agent le collecte depuis le début une fois que sa taille a augmenté. Si cela persiste, diminuez `count` ou `count_to_skip`.
- `Not tailing <PATH>: its fingerprint could not be computed (<ERROR>)` : L'Agent ne peut pas lire le début du fichier, par exemple en raison d'une erreur d'autorisation ou du système de fichiers.

### Collecter les logs à partir de montages SMB/CIFS et Azure Files {#collect-logs-from-smbcifs-and-azure-files-mounts}

Le profil `unreliable_mount` nécessite l'Agent v7.84.4 ou une version ultérieure et est destiné à Linux, où il lit les empreintes directement depuis le partage de fichiers. Sur les autres plateformes, il modifie tout de même les paramètres d'empreinte par défaut et le relais lors de la rotation, mais ne contourne pas le cache. Pour détecter la rotation par contenu sur Windows ou macOS, utilisez `fingerprint_config` à la place.

Sur Linux, le client SMB/CIFS peut renvoyer du contenu mis en cache pour un fichier après sa rotation sur le partage de fichiers. Sur ces montages, l'empreinte de fichier seule peut lire le contenu du fichier précédent, manquer la rotation et renvoyer les mêmes logs. Pour les fichiers de logs sur des montages SMB/CIFS, y compris Azure Files, activez le profil `unreliable_mount`.

| Paramètre                | Description                                                        |
|--------------------------|--------------------------------------------------------------------|
| `enabled`                | Lorsque `true`, applique le profil à toutes les sources de logs provenant de fichiers sur l'Agent. La valeur par défaut est `false`. |
| `rotation_drain_timeout` | Le nombre maximal de secondes pendant lesquelles l'Agent continue de lire un fichier ayant subi une rotation avant de le fermer. Utilisé à la place de `logs_config.close_timeout`. La valeur par défaut est `60`. |

{{< tabs >}}
{{% tab "Fichiers de configuration" %}}

Dans le fichier `datadog.yaml` :

```yaml
logs_config:
  unreliable_mount:
    enabled: true
```

{{% /tab %}}
{{% tab "Variable d'environnement" %}}

Utilisez la variable d'environnement `DD_LOGS_CONFIG_UNRELIABLE_MOUNT_ENABLED` pour activer le profil, par exemple :

```shell
DD_LOGS_CONFIG_UNRELIABLE_MOUNT_ENABLED=true
```

{{% /tab %}}
{{% tab "Datadog Operator" %}}

Utilisez le paramètre `spec.override.[key].env` dans votre manifeste Datadog Operator pour définir la variable d'environnement `DD_LOGS_CONFIG_UNRELIABLE_MOUNT_ENABLED`, où `[key]` est `nodeAgent`. Par exemple :

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent:
      env:
        - name: DD_LOGS_CONFIG_UNRELIABLE_MOUNT_ENABLED
          value: "true"
```

{{% /tab %}}
{{% tab "Helm" %}}

Utilisez le paramètre `datadog.env` dans le chart Helm pour définir la variable d'environnement `DD_LOGS_CONFIG_UNRELIABLE_MOUNT_ENABLED`. Par exemple :

```yaml
datadog:
  env:
    - name: DD_LOGS_CONFIG_UNRELIABLE_MOUNT_ENABLED
      value: "true"
```

{{% /tab %}}
{{< /tabs >}}

[Redémarrez l'Agent][9] pour appliquer la configuration.

Lorsque le profil est activé :
- Sur Linux, l'Agent lit les empreintes directement depuis le partage de fichiers, en contournant le cache. La collecte de logs utilise toujours les lectures en cache. Sur les autres plateformes, les lectures d'empreintes restent inchangées.
- Si `logs_config.fingerprint_config.fingerprint_strategy` n'est pas défini, l'Agent utilise `line_checksum` avec un `count` de `1` et un `max_bytes` de `4096`. Si vous définissez `fingerprint_strategy` explicitement, y compris sur `disabled`, l'Agent conserve votre paramètre.
- Après une rotation, l'Agent termine la lecture du fichier ayant subi la rotation avant d'ouvrir le nouveau fichier au même emplacement. Le fichier ayant subi la rotation est fermé après 30 secondes sans nouvelles données ou après `rotation_drain_timeout`, selon ce qui survient en premier. Le nouveau fichier est ensuite lu depuis le début.

Pour de meilleurs résultats sur les montages SMB/CIFS :
- Utilisez un caractère générique dans `path`, même pour un seul fichier. Par exemple, utilisez `/mnt/share/logs/*.log` ou `/mnt/share/logs/[a]pp.log` pour ne faire correspondre que `app.log`. Évitez les motifs tels que `app.log*` qui correspondent également aux fichiers ayant subi une rotation.
- Si votre charge de travail le permet, montez le partage de fichiers avec l'option `cache=none`. Les options de montage s'appliquent uniquement aux nouveaux montages. Sur Kubernetes, ajoutez l'option au champ `mountOptions` de la StorageClass ou du PersistentVolume, puis recréez les pods qui utilisent le volume.
- Assurez-vous que l'utilisateur de l'Agent peut lire directement les fichiers de log.

**Remarques** :
- Chaque rotation suspend la collecte du nouveau fichier pendant au moins 30 secondes. Si le nouveau fichier subit une rotation avant que l'Agent ait fini de lire le fichier précédent, l'Agent ne lit jamais le nouveau fichier.
- Les lectures d'empreintes de fichiers récupèrent jusqu'à `max_bytes` depuis le partage de fichiers à chaque analyse de fichier. Pour réduire les E/S, augmentez `logs_config.file_scan_period` (par défaut `1` seconde).
- Si une lecture d'empreinte échoue, l'Agent ne la relance pas via le cache. Un nouveau fichier n'est pas suivi tant qu'une lecture n'a pas réussi, et le statut de l'Agent affiche `its fingerprint could not be computed`. Un fichier qui est déjà suivi continue d'être collecté.
- Si des logs sont perdus après une rotation, le log de l'Agent contient `bytes remaining unread for file`. Si le message mentionne le délai d'expiration de fermeture après rotation, augmentez `logs_config.unreliable_mount.rotation_drain_timeout`. Pour plus d'informations, consultez [Résoudre les problèmes d'octets de log manquants][10].

## Règles globales de traitement {#global-processing-rules}

Pour Datadog Agent v6.10+, les règles de traitement `exclude_at_match`, `include_at_match` et `mask_sequences` peuvent être définies globalement dans le [fichier de configuration principal][5] de l'Agent ou via une variable d'environnement. La règle `exclude_truncated` est disponible à partir de l'Agent v7.69.

{{< tabs >}}
{{% tab "Fichiers de configuration" %}}

Dans le fichier `datadog.yaml` :

```yaml
logs_config:
  processing_rules:
    - type: exclude_at_match
      name: exclude_healthcheck
      pattern: healthcheck
    - type: mask_sequences
      name: mask_user_email
      pattern: \w+@datadoghq.com
      replace_placeholder: "MASKED_EMAIL"
```

{{% /tab %}}
{{% tab "Variable d'environnement" %}}

Utilisez la variable d'environnement `DD_LOGS_CONFIG_PROCESSING_RULES` pour configurer les règles globales de traitement, par exemple :

```shell
DD_LOGS_CONFIG_PROCESSING_RULES='[{"type": "mask_sequences", "name": "mask_user_email", "replace_placeholder": "MASKED_EMAIL", "pattern" : "\\w+@datadoghq.com"}]'
```

{{% /tab %}}
{{% tab "Datadog Operator" %}}

Utilisez le paramètre `spec.override.[key].env` dans votre manifeste Datadog Operator pour définir la variable d'environnement `DD_LOGS_CONFIG_PROCESSING_RULES` afin de configurer les règles globales de traitement, où `[key]` est `nodeAgent`, `clusterAgent` ou `clusterChecksRunner`. Par exemple :

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  override:
    nodeAgent:
      env:
        - name: DD_LOGS_CONFIG_PROCESSING_RULES
          value: '[{"type": "mask_sequences", "name": "mask_user_email", "replace_placeholder": "MASKED_EMAIL", "pattern" : "\\w+@datadoghq.com"}]'
```

{{% /tab %}}
{{% tab "Helm" %}}

Utilisez le paramètre `datadog.env` dans le chart Helm pour définir la variable d'environnement `DD_LOGS_CONFIG_PROCESSING_RULES` afin de configurer les règles globales de traitement. Par exemple :

```yaml
datadog:
  env:
    - name: DD_LOGS_CONFIG_PROCESSING_RULES
      value: '[{"type": "mask_sequences", "name": "mask_user_email", "replace_placeholder": "MASKED_EMAIL", "pattern" : "\\w+@datadoghq.com"}]'
```

{{% /tab %}}
{{< /tabs >}}
Tous les logs collectés par le Datadog Agent sont concernés par les règles globales de traitement.

**Remarque** : le Datadog Agent ne démarre pas le collecteur de logs s'il existe un problème de format dans les règles globales de traitement. Exécutez la [sous-commande status][6] de l'Agent pour résoudre tout problème.

## FAQ sur l'agrégation de logs multiligne {#multi-line-log-aggregation-faq}

**1. Quand faut-il utiliser des règles multiligne manuelles plutôt que la détection multiligne automatique ?**

Si vous connaissez le format de vos logs, utilisez de préférence des règles multiligne manuelles pour un contrôle précis.
Si vous envoyez un grand nombre de logs multiligne et que vous n'êtes pas sûr de leur format ou que vous ne pouvez pas configurer toutes les sources individuellement, utilisez de préférence la détection multiligne automatique.

**2. Que se passe-t-il lorsqu'un modèle multiligne ne correspond à aucun log ?**

Toutes les lignes de log non-JSON sont traitées individuellement comme des entrées de log distinctes.
Toutes les lignes de log au format JSON sont traitées comme une seule ligne de logs, et seul le premier format JSON valide est pris en compte ; les autres sont ignorés.

**3. Que se passe-t-il lorsqu'il existe à la fois des règles globales et des règles spécifiques à une intégration ?**
Les règles spécifiques à l'intégration remplacent complètement les règles globales pour l'intégration concernée.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>
*Logging without Limits est une marque déposée de Datadog, Inc.

[1]: /fr/agent/logs/
[2]: https://golang.org/pkg/regexp/syntax/
[3]: https://github.com/DataDog/datadog-agent/blob/a27c16c05da0cf7b09d5a5075ca568fdae1b4ee0/pkg/logs/internal/decoder/auto_multiline_handler.go#L187
[4]: /fr/agent/faq/commonly-used-log-processing-rules
[5]: /fr/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[6]: /fr/agent/configuration/agent-commands/#agent-information
[7]: /fr/agent/logs/auto_multiline_detection
[8]: /fr/agent/logs/auto_multiline_detection_legacy
[9]: /fr/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[10]: /fr/agent/troubleshooting/missing_log_bytes/
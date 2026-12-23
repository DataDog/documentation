<!--
This partial contains advanced configuration instructions for the C++ SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Si vous n'avez pas encore configuré le SDK C++, suivez les [instructions de configuration dans l'application][1] ou consultez la [documentation de configuration de RUM C++][2].

## Suivre les opérations {% #track-operations %}

Les opérations vous permettent de mesurer des flux de travail en plusieurs étapes (tels que la connexion, le paiement ou l'envoi de fichiers) qui peuvent s'étendre sur plusieurs vues. Le SDK émet des événements lorsqu'une opération commence et se termine ; Datadog les agrège en métriques de durée et de taux de réussite.

{% alert level="info" %}
L'API des opérations est en préversion et peut changer dans les futures versions.
{% /alert %}

{% tabs %}
{% tab label="C++" %}

```cpp
rum->StartOperation("user_login");

if (login_succeeded) {
    rum->SucceedOperation("user_login");
} else {
    rum->FailOperation("user_login", datadog::RumOperationFailureReason::Error);
}
```

{% /tab %}
{% tab label="C" %}

```c
dd_rum_start_operation(rum, "user_login", NULL, NULL);

if (login_succeeded) {
    dd_rum_succeed_operation(rum, "user_login", NULL, NULL);
} else {
    dd_rum_fail_operation(rum, "user_login", DD_RUM_FAILURE_REASON_ERROR, NULL, NULL);
}
```

{% /tab %}
{% /tabs %}

Pour plus de détails, consultez [Surveillance des opérations][3].

## Journalisation des diagnostics {% #diagnostic-logging %}

Par défaut, le SDK affiche les avertissements et les erreurs dans `stderr`. Le seuil et le gestionnaire sont tous deux configurables.

Le **seuil** contrôle les niveaux de gravité émis. Les niveaux inférieurs au seuil sont ignorés silencieusement :

{% tabs %}
{% tab label="C++" %}

```cpp
// Emit all messages (debug, status, warning, error)
config.SetDiagnosticThreshold(datadog::DiagnosticLevel::Debug);

// Emit only errors
config.SetDiagnosticThreshold(datadog::DiagnosticLevel::Error);
```

{% /tab %}
{% tab label="C" %}

```c
/* Emit all messages (debug, status, warning, error) */
dd_core_config_set_diagnostic_threshold(config, DD_DIAGNOSTIC_LEVEL_DEBUG);

/* Emit only errors */
dd_core_config_set_diagnostic_threshold(config, DD_DIAGNOSTIC_LEVEL_ERROR);
```

{% /tab %}
{% /tabs %}

Le **gestionnaire** contrôle ce qui se passe lorsqu'un message est émis. Fournissez un rappel pour acheminer les messages du SDK vers votre propre système de journalisation. Le champ `text` dans le message n'est valide que pendant l'appel du gestionnaire - copiez-le si vous devez le stocker de manière persistante.

{% tabs %}
{% tab label="C++" %}

```cpp
config.SetDiagnosticHandler([&](const datadog::DiagnosticMessage& message) {
    my_logger.write(message.text);
});

// Pass nullptr to suppress all diagnostic output
config.SetDiagnosticHandler(nullptr);
```

{% /tab %}
{% tab label="C" %}

```c
void my_handler(const dd_diagnostic_message_t* message, void* userdata) {
    my_logger_t* logger = (my_logger_t*)userdata;
    my_logger_write(logger, message->text);
}

/* Wire up the handler and supply a context pointer */
dd_core_config_set_diagnostic_handler(config, my_handler);
dd_core_config_set_diagnostic_handler_userdata(config, &my_logger);

/* Pass NULL to suppress all diagnostic output */
dd_core_config_set_diagnostic_handler(config, NULL);
```

{% /tab %}
{% /tabs %}

## Chemin de stockage de l'application {% #application-storage-path %}

{% alert level="warning" %}
Le chemin de stockage que vous configurez doit être un répertoire utilisé exclusivement par votre application. Le SDK prend possession du sous-répertoire `.datadog/` qu'il y crée et y crée et supprime librement des fichiers lors de son fonctionnement normal.
{% /alert %}

Si `SetApplicationStoragePath` n'est pas appelé, le SDK utilise par défaut le répertoire de travail actuel. Ceci n'est pas recommandé ; le SDK émet un avertissement de diagnostic au démarrage si aucun chemin n'est explicitement configuré.

Pour accepter le répertoire de travail actuel et supprimer l'avertissement, passez `"."` explicitement :

{% tabs %}
{% tab label="C++" %}

```cpp
// Recommended: use a dedicated directory owned by your application
config.SetApplicationStoragePath("/var/data/myapp");

// Accepted: explicitly use the current working directory
config.SetApplicationStoragePath(".");
```

{% /tab %}
{% tab label="C" %}

```c
/* Recommended: use a dedicated directory owned by your application */
dd_core_config_set_application_storage_path(config, "/var/data/myapp");

/* Accepted: explicitly use the current working directory */
dd_core_config_set_application_storage_path(config, ".");
```

{% /tab %}
{% /tabs %}

## Référence de configuration du SDK {% #sdk-configuration-reference %}

### Paramètres requis {% #required-parameters %}

Les paramètres suivants sont requis pour initialiser le SDK. Les trois premiers sont transmis à `CoreConfig` ; `application_id` est transmis à `RumConfig`.

| Paramètre | Description |
| --- | --- |
| `client_token` | Le jeton client associé à votre application RUM. |
| `service` | Nom de l'application ou du service, utilisé pour le marquage unifié des services. |
| `env` | Environnement de déploiement, tel que `prod` ou `staging`. |
| `application_id` | L'ID de votre application RUM. |

### Paramètres supplémentaires {% #additional-parameters %}

`CoreConfig` accepte ces paramètres optionnels :

| Paramètre | Description |
| --- | --- |
| `version` | Chaîne de version de l'application, utilisée pour filtrer les sessions par version et suivre les taux d'erreur entre les versions. Définissez-la avec `SetVersion()`. |
| `variant` | Variante de build ou configuration, telle que `free` ou `pro`. Ajoutée à tous les événements en tant que métadonnée. |
| `site` | Centre de données Datadog pour votre organisation. La valeur par défaut est `us1`. Consultez [Premiers pas avec les sites Datadog][4] pour connaître les valeurs disponibles. |

### Optimisation de l'envoi {% #upload-tuning %}

Ces paramètres contrôlent la manière dont le SDK traite par lots et envoie les données d'événement. Les valeurs par défaut conviennent à la plupart des applications ; ajustez-les pour les environnements aux ressources limitées ou pour optimiser la latence d'envoi.

| Paramètre | Options | Par défaut | Description |
| --- | --- | --- | --- |
| `batch_size` | `Small`, `Medium`, `Large` | `Medium` | Contrôle le délai au bout duquel un lot d'événements est considéré comme prêt à être envoyé. Les petits lots produisent des requêtes HTTP plus fréquentes et plus petites ; les grands lots produisent des requêtes moins fréquentes et plus volumineuses. |
| `upload_frequency` | `Frequent`, `Average`, `Rare` | `Average` | Contrôle la fréquence à laquelle les cycles d'envoi sont lancés. Un cycle plus fréquent réduit le délai entre l'enregistrement d'un événement et son envoi à Datadog. |
| `batch_processing_level` | `Low`, `Medium`, `High` | `Medium` | Nombre maximal de lots traités au cours d'un seul cycle d'envoi. Des valeurs plus élevées augmentent le débit mais peuvent entraîner des pics de requêtes HTTP. |

{% tabs %}
{% tab label="C++" %}

```cpp
config.SetBatchSize(datadog::BatchSize::Small);
config.SetUploadFrequency(datadog::UploadFrequency::Frequent);
config.SetBatchProcessingLevel(datadog::BatchProcessingLevel::High);
```

{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_batch_size(config, DD_BATCH_SIZE_SMALL);
dd_core_config_set_upload_frequency(config, DD_UPLOAD_FREQUENCY_FREQUENT);
dd_core_config_set_batch_processing_level(config, DD_BATCH_PROCESSING_LEVEL_HIGH);
```

{% /tab %}
{% /tabs %}

## Enrichir les données RUM {% #enrich-rum-data %}

Pour ajouter un contexte personnalisé, des informations utilisateur et plus encore à vos événements RUM, consultez [Enrichir les données RUM][5].

[1]: https://app.datadoghq.com/rum/application/create
[2]: /fr/real_user_monitoring/setup/install/?platform=cpp
[3]: /fr/real_user_monitoring/track_critical_operations/
[4]: /fr/getting_started/site/
[5]: /fr/real_user_monitoring/enrich_rum_data/

<!--
This partial contains instructions for enabling RUM with the C++ SDK.
-->

Une fois que vous avez [initialisé le SDK C++](/real_user_monitoring/setup/install/), enregistrez la fonctionnalité RUM et appelez `Start()` pour activer le module RUM et commencer à envoyer des données :

{% tabs %}
{% tab label="C++" %}

```cpp
// Configure and register RUM
datadog::RumConfig rum_config("<rum_application_id>");
auto rum = datadog::Rum::Register(core, rum_config);

// Start the core to begin collecting and uploading data
core->Start();
```
{% /tab %}
{% tab label="C" %}

```c
/* Configure and register RUM */
dd_rum_config_t* rum_config = dd_rum_config_create("<rum_application_id>");
dd_rum_t* rum = dd_rum_init(core, rum_config);

/* RUM keeps its own copy of the config, so destroy the config after registering RUM */
dd_rum_config_destroy(rum_config);

/* Start the core to begin collecting and uploading data */
dd_core_start(core);
```

**Remarque** : l'API C nécessite un nettoyage explicite :

```c
/* Free all resources when finished */
dd_rum_destroy(rum);
dd_core_destroy(core);
```
{% /tab %}
{% /tabs %}

Le SDK C++ n'instrumente pas votre application automatiquement. Une fois RUM enregistré, enregistrez les vues, actions, ressources et erreurs avec l'API RUM.

### Vérifier la sortie de diagnostic {% #check-diagnostic-output %}

Par défaut, le SDK consigne les avertissements et erreurs de diagnostic dans `stderr`. Pour confirmer que le SDK envoie bien des données, augmentez le niveau de verbosité de cette sortie dans votre `CoreConfig` :

{% tabs %}
{% tab label="C++" %}

```cpp
config.SetDiagnosticThreshold(datadog::DiagnosticLevel::Debug);
```
{% /tab %}
{% tab label="C" %}

```c
dd_core_config_set_diagnostic_threshold(config, DD_DIAGNOSTIC_LEVEL_DEBUG);
```
{% /tab %}
{% /tabs %}

Une fois le SDK correctement configuré et le consentement au suivi accordé, vous devriez voir des messages s'afficher périodiquement dans la console. Une sortie comme celle-ci indique que le SDK téléverse des données :

```
[DATADOG DEBUG] Initiating HTTP request
[DATADOG DEBUG] Batch upload OK; will delete and continue this upload cycle
[DATADOG STATUS] Upload cycle finished with all uploads successful
[DATADOG DEBUG] Scheduled next upload cycle for feature
```

**Remarque** : annulez la modification du seuil de diagnostic avant de compiler pour la version Release. Pour plus d'informations sur la journalisation des diagnostics, consultez [Configuration avancée][1].

[1]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp#diagnostic-logging

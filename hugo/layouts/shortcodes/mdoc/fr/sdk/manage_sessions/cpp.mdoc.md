## Configurer le taux d'échantillonnage de session {% #configure-the-session-sample-rate %}

Le taux d'échantillonnage de session contrôle le pourcentage de sessions RUM envoyées à Datadog. Sur le `RumConfig`, définissez le taux d'échantillonnage de session sur une valeur comprise entre 0,0 et 100,0. La valeur par défaut est 100,0, ce qui conserve toutes les sessions.

{% tabs %}
{% tab label="C++" %}

```cpp
datadog::RumConfig rum_config("<rum_application_id>");
rum_config.SetSessionSampleRate(100.0f);
```
{% /tab %}
{% tab label="C" %}

```c
dd_rum_config_t* rum_config = dd_rum_config_create("<rum_application_id>");
dd_rum_config_set_session_sample_rate(rum_config, 100.0f);
```
{% /tab %}
{% /tabs %}

Vous pouvez ajuster le taux d'échantillonnage de session, mais Datadog recommande d'utiliser des [filtres de rétention][1] pour contrôler le volume conservé.

## Récupérer l'ID de session {% #retrieve-the-session-id %}

La récupération de l'ID de session RUM peut être utile pour le dépannage. Par exemple, vous pouvez joindre l'ID de session aux demandes d'assistance, aux e-mails ou aux rapports de bug afin que votre équipe d'assistance puisse retrouver ultérieurement la session utilisateur dans Datadog.

Pour accéder à l'ID de session RUM au moment de l'exécution, enregistrez un récepteur de contexte lors de la configuration de RUM (nécessite le SDK C++ v0.8.0 ou version ultérieure). Le SDK appelle le récepteur une fois au démarrage avec l'état actuel, puis à chaque fois que la session, la vue ou l'ID utilisateur anonyme change. Le récepteur s'exécute sur un thread interne au SDK : il doit donc être sûr en environnement multithread et retourner rapidement.

L'ID de session est composé uniquement de zéros lorsqu'il n'y a pas de session active, ou lorsque la session active n'est pas échantillonnée.

{% tabs %}
{% tab label="C++" %}

```cpp
rum_config.SetContextReceiver([&](const datadog::RumContextMessage& msg) {
    // The current session ID is available in msg.session_id
});
```
{% /tab %}
{% tab label="C" %}

```c
static void on_rum_context(const dd_rum_context_message_t* msg, void* userdata) {
    // The current session ID is available in msg->session_id
}

dd_rum_config_set_context_receiver(rum_config, on_rum_context);
```
{% /tab %}
{% /tabs %}

[1]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/

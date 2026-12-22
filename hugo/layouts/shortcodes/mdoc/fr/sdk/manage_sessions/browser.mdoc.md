## Configurer le taux d'échantillonnage des sessions {% #configure-the-session-sample-rate %}

Par défaut, le SDK Browser collecte 100 % des sessions. Pour contrôler le nombre de sessions que le SDK envoie à Datadog, définissez le paramètre `sessionSampleRate` (un pourcentage) lors de l'initialisation de RUM :

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
    applicationId: '<DATADOG_APPLICATION_ID>',
    clientToken: '<DATADOG_CLIENT_TOKEN>',
    site: '<DATADOG_SITE>',
    sessionSampleRate: 100,
});
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        clientToken: '<CLIENT_TOKEN>',
        applicationId: '<APPLICATION_ID>',
        site: '<DATADOG_SITE>',
        sessionSampleRate: 100,
    })
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
        clientToken: '<CLIENT_TOKEN>',
        applicationId: '<APPLICATION_ID>',
        site: '<DATADOG_SITE>',
        sessionSampleRate: 100,
    });
```

{% /tab %}
{% /tabs %}

Lorsqu'une session est exclue de l'échantillonnage, le SDK ne collecte aucune vue de page ni aucune télémétrie associée pour cette session.

Vous pouvez ajuster le taux d'échantillonnage des sessions, mais Datadog recommande d'utiliser des [filtres de rétention][1] pour contrôler le volume conservé.

## Récupérer l'ID de session {% #retrieve-the-session-id %}

Pour obtenir l'ID de la session actuelle, lisez `session_id` à partir du contexte interne du SDK :

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

const sessionId = datadogRum.getInternalContext()?.session_id;
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    const sessionId = window.DD_RUM.getInternalContext()?.session_id;
})
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
const sessionId = window.DD_RUM && window.DD_RUM.getInternalContext()?.session_id;
```

{% /tab %}
{% /tabs %}

Pour les autres attributs disponibles dans le contexte interne, consultez [Accéder au contexte interne][2].

[1]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /fr/real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=browser#access-the-internal-context

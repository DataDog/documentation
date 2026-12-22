<!--
This partial contains setup instructions for the Browser SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Cette page décrit comment instrumenter vos applications web avec le SDK Browser de Datadog. Le SDK Browser prend en charge [Real User Monitoring (RUM)][1], [Error Tracking][2], [Session Replay][3] et [Product Analytics][4].

Le SDK Browser prend en charge tous les navigateurs de bureau et mobiles modernes.

Si votre application utilise React, Next.js, Angular, Vue, Nuxt, Salesforce Lightning Web Components ou Shopify, consultez [Intégrations de frameworks et de plateformes](/real_user_monitoring/setup/additional_plugins/?platform=browser#framework-and-platform-integrations) pour une configuration spécifique à l'intégration.

## Configuration {% #setup %}

{% collapse-content title="Option 1 : configuration manuelle côté client" level="h4" %}

Ajoutez le SDK directement à votre code frontend lorsque vous avez besoin d'un contrôle total sur l'initialisation et la configuration.

{% stepper level="h4" %}

{% step title="Ajouter les dépendances" %}
Choisissez la méthode d'installation pour le SDK Browser.

{% tabs %}
{% tab label="NPM" %}

L'installation via le registre Node Package Manager (npm) est recommandée pour les applications web modernes. Le Browser SDK est packagé avec le reste de votre code JavaScript frontend. Il n'a aucun impact sur les performances de chargement des pages. Cependant, le SDK peut manquer des erreurs, des ressources et des actions utilisateur déclenchées avant l'initialisation du SDK. Datadog recommande d'utiliser une version correspondante avec le SDK Browser Logs.

Ajoutez [`@datadog/browser-rum`][5] à votre fichier `package.json`, par exemple si vous utilisez l'interface de ligne de commande npm :

```shell
npm install --save @datadog/browser-rum
```

{% /tab %}
{% tab label="CDN async" %}

L'installation via CDN asynchrone est recommandée pour les applications web ayant des objectifs de performance. Le Browser SDK se charge depuis le CDN de Datadog de manière asynchrone, garantissant que le téléchargement du Browser SDK n'impacte pas les performances de chargement de la page. Cependant, le SDK peut manquer des erreurs, des ressources et des actions utilisateur déclenchées avant l'initialisation du SDK.

Ajoutez l'extrait de code généré dans le tag head de toutes les pages HTML que vous souhaitez surveiller dans votre application.

{% site-region region="us" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="eu" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/eu1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="ap1" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/ap1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="ap2" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/ap2/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="us3" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us3/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="us5" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/us5/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="uk1" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/uk1/v7/datadog-rum.js','DD_RUM')
</script>
```

{% /site-region %}
{% site-region region="gov,gov2" %}

```javascript
<script>
  (function(h,o,u,n,d) {
    h=h[d]=h[d]||{q:[],onReady:function(c){h.q.push(c)}}
    d=o.createElement(u);d.async=1;d.src=n,d.crossOrigin=''
    n=o.getElementsByTagName(u)[0];n.parentNode.insertBefore(d,n)
  })(window,document,'script','https://www.datadoghq-browser-agent.com/datadog-rum-v7.js','DD_RUM')
</script>
```

{% /site-region %}

{% /tab %}
{% tab label="CDN sync" %}

L'installation via CDN synchrone est recommandée pour collecter tous les événements. Le Browser SDK se charge depuis le CDN de Datadog de manière synchrone, garantissant que le Browser SDK se charge en premier et collecte toutes les erreurs, ressources et actions utilisateur. Cette méthode peut impacter les performances de chargement de la page.

Ajoutez l'extrait de code généré au tag head (avant tout autre tag script) de chaque page HTML que vous souhaitez surveiller dans votre application. Placer le tag script plus haut et la charger de manière synchrone garantit que Datadog RUM peut collecter toutes les données de performance et les erreurs.

{% site-region region="us" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="eu" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/eu1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="ap1" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/ap1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="ap2" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/ap2/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="us3" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us3/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="us5" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/us5/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="uk1" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/uk1/v7/datadog-rum.js"
    type="text/javascript"
    crossorigin>
</script>
```

{% /site-region %}
{% site-region region="gov,gov2" %}

```javascript
<script
    src="https://www.datadoghq-browser-agent.com/datadog-rum-v7.js"
    type="text/javascript">
</script>
```

{% /site-region %}

{% /tab %}
{% /tabs %}
{% /step %}

{% step title="Initialiser le SDK" %}
Le SDK doit être initialisé le plus tôt possible dans le cycle de vie de l'application. Cela garantit que toutes les mesures sont capturées correctement.

Dans l'extrait d'initialisation, définissez un nom d'environnement, un nom de service et un jeton client. Consultez la liste complète des [paramètres d'initialisation][6].

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
   applicationId: '<APP_ID>',
   clientToken: '<CLIENT_TOKEN>',
   // `site` refers to the Datadog site parameter of your organization
   // see https://docs.datadoghq.com/getting_started/site/
   site: '<DATADOG_SITE>',
  //  service: 'my-web-application',
  //  env: 'production',
  //  version: '1.0.0',
   remoteConfiguration: {
     id: '<REMOTE_CONFIGURATION_ID>',
   },
});

```

{% alert level="info" %}
Les types sont compatibles avec TypeScript >= 3.8.2. Pour les versions antérieures de TypeScript, importez les sources JavaScript et utilisez des variables globales pour éviter tout problème de compilation.
{% /alert %}

```javascript
import '@datadog/browser-rum/bundle/datadog-rum'

window.DD_RUM.init({
  ...
})
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
<script>
  window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APP_ID>',
      // `site` refers to the Datadog site parameter of your organization
      // see https://docs.datadoghq.com/getting_started/site/
      site: '<DATADOG_SITE>',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      remoteConfiguration: {
        id: '<REMOTE_CONFIGURATION_ID>',
      },
    });
  })
</script>
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
<script>
    window.DD_RUM && window.DD_RUM.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APP_ID>',
      // `site` refers to the Datadog site parameter of your organization
      // see https://docs.datadoghq.com/getting_started/site/
      site: '<DATADOG_SITE>',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      remoteConfiguration: {
        id: '<REMOTE_CONFIGURATION_ID>',
      },
    });
</script>
```

{% /tab %}
{% /tabs %}

Le paramètre `remoteConfiguration.id` est facultatif. Cela vous permet de gérer la configuration du SDK depuis Datadog sans redéployer votre application. Pour plus de détails, consultez [Remote Configuration][12].

Vous pouvez ajuster le taux d'échantillonnage des sessions avec le paramètre `sessionSampleRate`, mais Datadog recommande d'utiliser des [filtres de rétention][13] pour contrôler le volume conservé. Pour plus de détails, consultez [Gérer les sessions][14].

#### Configurer Content Security Policy (CSP) {% #configure-content-security-policy-csp %}

Si vous utilisez l'intégration Datadog Content Security Policy (CSP) sur votre site, consultez [la documentation CSP][8] pour les étapes de configuration supplémentaires.
{% /step %}

{% step title="Configurer le consentement au suivi (conformité RGPD)" %}
Pour être conforme au RGPD, au CCPA et aux réglementations similaires, le SDK RUM Browser vous permet de fournir la valeur de consentement au suivi lors de l'initialisation. Pour plus d'informations, consultez [Data Security][7].

Le paramètre d'initialisation `trackingConsent` peut prendre l'une des valeurs suivantes :

1. `"granted"` (par défaut) : le SDK RUM Browser commence à collecter des données et les envoie à Datadog.
2. `"not-granted"` : Le SDK RUM Browser ne collecte aucune donnée.

Pour modifier la valeur du consentement au suivi après l'initialisation du SDK RUM Browser, utilisez l'appel API `setTrackingConsent()`. Le SDK RUM Browser modifie son comportement en fonction de la nouvelle valeur :

- lorsque la valeur passe de `"granted"` à `"not-granted"`, la session RUM est arrêtée et les données ne sont plus envoyées à Datadog.
- lorsque la valeur passe de `"not-granted"` à `"granted"`, une nouvelle session RUM est créée si aucune session précédente n'est active, et la collecte de données reprend.

Cet état n'est ni synchronisé entre les onglets ni conservé entre les navigations. Il vous incombe de fournir la décision de l'utilisateur lors de l'initialisation du SDK RUM Browser ou en utilisant `setTrackingConsent()`.

Lorsque `setTrackingConsent()` est utilisé avant `init()`, la valeur fournie prévaut sur le paramètre d'initialisation.

{% tabs %}
{% tab label="NPM" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
    ...,
    trackingConsent: 'not-granted'
});

acceptCookieBannerButton.addEventListener('click', function() {
    datadogRum.setTrackingConsent('granted');
});
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        trackingConsent: 'not-granted'
    });
});

acceptCookieBannerButton.addEventListener('click', () => {
    window.DD_RUM.onReady(function() {
        window.DD_RUM.setTrackingConsent('granted');
    });
});
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
window.DD_RUM && window.DD_RUM.init({
  ...,
  trackingConsent: 'not-granted'
});

acceptCookieBannerButton.addEventListener('click', () => {
    window.DD_RUM && window.DD_RUM.setTrackingConsent('granted');
});
```

{% /tab %}
{% /tabs %}
{% /step %}

{% step title="Activer RUM pour commencer à envoyer des données" %}
Une fois le SDK initialisé, RUM commence à collecter des données. Pour choisir ce que RUM suit dans votre application, continuez vers [Activer le module Datadog RUM][15].
{% /step %}

{% /stepper %}

{% /collapse-content %}

{% collapse-content title="Option 2 : Agentic Onboarding" level="h4" %}

Utilisez un workflow assisté par IA pour configurer et déployer automatiquement le SDK avec un minimum d'étapes manuelles.

Utilisez la page [Agentic Onboarding][9] pour instrumenter votre application web à l'aide de la CLI Pup ou du Datadog MCP Server.

{% /collapse-content %}

{% collapse-content title="Option 3 : auto-instrumentation côté serveur (RUM et Session Replay uniquement)" level="h4" %}

Injectez le SDK via votre serveur web ou proxy lorsque vous ne pouvez pas modifier directement le code frontend.

{% site-region region="gov,gov2" %}
{% alert level="danger" %}
L'auto-instrumentation RUM n'est pas disponible pour le site sélectionné ({% region-param key="dd_site_name" /%}). Utilisez plutôt [l'instrumentation côté client][10].
{% /alert %}
{% /site-region %}

{% alert level="info" %}
L'auto-instrumentation côté serveur prend uniquement en charge RUM et Session Replay. Pour Error Tracking ou Product Analytics, utilisez la [configuration manuelle côté client][10].
{% /alert %}

L'auto-instrumentation RUM vous permet d'ajouter RUM JS au HTML de votre application web. Elle fonctionne en injectant le SDK RUM Browser dans les réponses HTML servies par un serveur web ou un proxy. Une fois l'auto-instrumentation configurée, vous pouvez gérer les configurations depuis l'interface utilisateur.

L'auto-instrumentation RUM nécessite Datadog Agent version 7.34+.

#### Mise en route {% #getting-started %}

Sélectionnez une plateforme pour commencer à collecter des données RUM sur votre application :

{% alert level="info" %}
Pour demander la prise en charge d'un serveur web non listé ici, [remplissez ce formulaire][11].
{% /alert %}

{% card-grid card_width=130 %}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/java" src="integrations_logos/java_servlet_large.svg" alt="Java Servlet" tooltip="Java Servlet" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/nginx" src="integrations_logos/nginx_large.svg" alt="NGINX" tooltip="NGINX" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/windows_iis" src="integrations_logos/windows_iis_large.svg" alt="Windows IIS" tooltip="Windows IIS" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/apache" src="integrations_logos/apache_large.svg" alt="Apache HTTP Server" tooltip="Apache HTTP Server" /%}
{% image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/ibm" src="integrations_logos/ibm_http_large.svg" alt="IBM HTTP Server" tooltip="IBM HTTP Server" /%}
{% /card-grid %}

{% partial file="rum-browser-auto-instrumentation-limitations.mdoc.md" /%}

{% /collapse-content %}

[1]: /fr/real_user_monitoring/
[2]: /fr/error_tracking/frontend/browser
[3]: /fr/session_replay/
[4]: /fr/product_analytics/
[5]: https://www.npmjs.com/package/@datadog/browser-rum
[6]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html
[7]: /fr/data_security/real_user_monitoring/#browser-rum-use-of-cookies
[8]: /fr/integrations/content_security_policy_logs/
[9]: /fr/agentic_onboarding/
[10]: /fr/real_user_monitoring/setup/install/?platform=browser
[11]: https://www.datadoghq.com/private-beta/rum-sdk-auto-injection/
[12]: /fr/real_user_monitoring/remote_configuration/
[13]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[14]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=browser
[15]: /fr/real_user_monitoring/setup/enable_rum/?platform=browser

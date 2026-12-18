---
algolia:
  tags:
  - csp-report
  - csp
  - report-uri
  - report-to
  - reporting-endpoints
  - Content-Security-Policy
  - violated-directive
  - blocked-uri
  - script-src
  - worker-src
  - connect-src
aliases:
- /fr/real_user_monitoring/faq/content_security_policy
categories:
- log collection
- security
custom_kind: integration
dependencies:
- https://github.com/DataDog/documentation/blob/master/content/en/integrations/content_security_policy_logs.md
description: Détectez et agrégez les violations de CSP avec Datadog
doc_link: /integrations/content_security_policy_logs/
further_reading:
- link: /getting_started/tagging/unified_service_tagging/
  tag: Documentation
  text: En savoir plus sur Unified Service Tagging
- link: https://www.datadoghq.com/blog/content-security-policy-reporting-with-datadog/
  tag: Blog
  text: Surveillez les violations de la Content Security Policy avec Datadog
has_logo: true
integration_id: content_security_policy_logs
integration_title: Content Security Policy
is_public: true
name: content_security_policy_logs
public_title: Datadog-Content Security Policy
short_description: Détecter les violations CSP
version: '1.0'
---
## Présentation {#overview}

L'intégration Datadog Content Security Policy (CSP) envoie des logs à Datadog depuis les navigateurs web lorsqu'ils interprètent votre CSP et détectent des violations. En utilisant l'intégration CSP, vous n'avez pas besoin d'héberger ou de gérer un endpoint dédié pour agréger vos données CSP.

Pour plus d'informations sur la CSP, consultez [Content-Security-Policy][1].

## Prérequis {#prerequisites}

Avant d'ajouter une directive à un en-tête CSP, [générez un jeton client dans votre compte Datadog][2].

<div class="alert alert-info">Pour des raisons de sécurité, vous devez utiliser un jeton client pour collecter les logs depuis les navigateurs web. Vous ne pouvez pas utiliser de clés d'API Datadog pour configurer le Datadog Browser Logs SDK, car elles seraient exposées côté client. Pour plus d'informations, consultez la <a href="https://docs.datadoghq.com/logs/log_collection/?tab=host#setup">documentation sur les jetons client pour plus de détails</a>.</div>

## Préparer une URL pour la CSP {#prepare-a-url-for-the-csp}

Vous avez besoin d'une URL vers laquelle les navigateurs peuvent envoyer des rapports de violation de politique. L'URL doit avoir le format suivant :

```
https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report
```

En option, ajoutez la clé `ddtags` (nom du service, environnement et version du service) à l'URL pour configurer [Unified Service Tagging][3] :
- `env` : l'environnement de votre application.
- `service` : le nom du service pour votre application.
- `version` : la version de votre application.

Pour formater les valeurs `ddtags`, vous devez :
- Groupez les clés et les valeurs avec deux-points (`:`)
- Concaténez les clés et les valeurs avec une virgule (`,`)
- Utilisez l'encodage URL

Par exemple, pour les paires clé-valeur `{"service": "billingService", "env": "production"}`, la chaîne encodée en URL ressemblerait à ceci :

```
service%3AbillingService%2Cenv%3Aproduction
```

Et l'URL finale avec les tags serait :

```
https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report&ddtags=service%3AbillingService%2Cenv%3Aproduction
```

## Ajouter l'URL à la CSP {#add-the-url-to-the-csp}

Vous pouvez soit intégrer l'URL dans un en-tête HTTP (recommandé), soit l'intégrer dans une balise HTML `<meta>`.

### Intégrer la politique dans un en-tête HTTP {#embed-the-policy-in-an-http-header}

Datadog recommande d'intégrer la Content Security Policy dans un en-tête HTTP. Vous pouvez utiliser soit la directive `report-uri`, soit la directive `reporting-endpoints`. La directive `reporting-endpoints` finira par remplacer `report-uri`, mais n'est pas encore prise en charge par tous les navigateurs.

- Si vous utilisez la directive `report-uri` :
  ```bash
  Content-Security-Policy: ...; report-uri https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report
  ```

- If you're using the `reporting-endpoints` directive:
  ```json
  Content-Security-Policy: ...; report-to browser-intake-datadoghq
  Reporting-Endpoints: browser-intake-datadoghq="https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report"
  ```

### Policy embedded in a `<meta>` HTML tag 

You can also embed the URL in a `<meta>` HTML tag.

```html
<meta http-equiv="Content-Security-Policy"
    content="...; report-uri 'https://{{< region-param key=browser_sdk_endpoint_domain >}}/api/v2/logs?dd-api-key=<client-token>&dd-evp-origin=content-security-policy&ddsource=csp-report'">
```
## Violation reports examples 

Each browser interprets the report format differently:

{{< tabs >}}
{{% tab "Firefox" %}}

```json
{
  'csp-report': {
    'blocked-uri': 'https://evil.com/malicious.js',
    'document-uri': 'http://localhost:8000/',
    'original-policy': 'script-src http://good.com; report-uri http://127.0.0.1:8000/csp_reports',
    referrer: '',
    'violated-directive': 'script-src'
  }
}
```
{{% /tab %}}

{{% tab "Chrome" %}}

```json
{
  'csp-report': {
    'document-uri': 'http://localhost:8000/',
    referrer: '',
    'violated-directive': 'script-src-elem',
    'effective-directive': 'script-src-elem',
    'original-policy': 'trusted-types toto; script-src good.com; report-uri http://127.0.0.1:8000/csp_reports',
    disposition: 'enforce',
    'blocked-uri': 'https://evil.com/malicious.js',
    'status-code': 200,
    'script-sample': ''
  }
}
```
{{% /tab %}}

{{% tab "Safari" %}}

```json
{
  'csp-report': {
    'document-uri': 'http://localhost:8000/',
    referrer: '',
    'violated-directive': 'script-src good.com',
    'effective-directive': 'script-src',
    'original-policy': 'trusted-types toto; script-src good.com; report-uri http://127.0.0.1:8000/csp_reports',
    'blocked-uri': 'https://evil.com',
    'status-code': 200
  }
}
```
{{% /tab %}}
{{< /tabs >}}

## Utiliser CSP avec Real User Monitoring et Session Replay {#use-csp-with-real-user-monitoring-and-session-replay}

Si vous utilisez CSP sur vos sites web, ajoutez les URL suivantes à vos [directives][15] existantes en fonction de votre cas d'utilisation.

### URL d'ingestion {#intake-urls}

Selon l'option `site` utilisée pour initialiser [Real User Monitoring][4] ou la [collecte de logs du navigateur][5], ajoutez l'entrée `connect-src` appropriée :

```txt
connect-src https://{{< region-param key="browser_sdk_endpoint_domain" >}}
```

### Web Worker {#web-worker}

Si vous utilisez Session Replay ou le [paramètre d'initialisation RUM `compressIntakeRequests`][4], assurez-vous d'autoriser les workers avec des schémas URI `blob:` en ajoutant l'entrée `worker-src` suivante :

```txt
worker-src blob:;
```

À partir de la [version 4.47.0][8], vous pouvez également héberger vous-même le fichier JavaScript du Datadog Browser SDK Worker et fournir l'option `workerUrl` pour initialiser le [RUM Browser SDK][8] de l'une des manières suivantes :

* Téléchargez-le depuis https://unpkg.com/@datadog/browser-worker et stockez-le avec les ressources de votre application web.
* Installez le [paquet NPM `@datadog/browser-worker`][9] et utilisez votre outil de build pour l'inclure dans les ressources générées (voir la documentation pour [Webpack 4][10], [Webpack 5][11], [Vite][12] et [Rollup][13]).

Exigences

* Assurez-vous que la version majeure du Worker correspond à la version du Browser SDK que vous utilisez.
* Hébergez le fichier sur la même origine que votre application web. En raison des [restrictions des navigateurs][14], il ne peut pas être hébergé sur un domaine distinct (par exemple, un host CDN tiers) ou avec un protocole différent.

### URL du bundle CDN {#cdn-bundle-url}

Si vous utilisez la configuration CDN async ou CDN sync pour [Real User Monitoring][6] ou la [collecte de logs du navigateur][7], ajoutez également l'entrée `script-src` suivante :

```txt
script-src https://www.datadoghq-browser-agent.com
```

[1]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy
[2]: https://app.datadoghq.com/organization-settings/client-tokens
[3]: /fr/getting_started/tagging/unified_service_tagging
[4]: /fr/real_user_monitoring/setup/install/?platform=browser
[5]: /fr/logs/log_collection/javascript/#initialization-parameters
[6]: /fr/real_user_monitoring/setup/install/?platform=browser
[7]: /fr/logs/log_collection/javascript/#cdn-async
[8]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v4470
[9]: https://www.npmjs.com/package/@datadog/browser-worker
[10]: https://v4.webpack.js.org/loaders/file-loader/
[11]: https://webpack.js.org/guides/asset-modules/#url-assets
[12]: https://vitejs.dev/guide/assets.html#new-url-url-import-meta-url
[13]: https://github.com/rollup/plugins/tree/master/packages/url/#readme
[14]: https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker
[15]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy#directives
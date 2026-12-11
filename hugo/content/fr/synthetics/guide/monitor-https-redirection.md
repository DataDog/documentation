---
further_reading:
- link: /synthetics/api_tests/http_tests
  tag: Documentation
  text: Créer un test HTTP
title: Surveiller la redirection de vos requêtes HTTP vers HTTPS
---
## Présentation {#overview}

La surveillance de la redirection de votre trafic HTTP vers HTTPS est essentielle pour garantir que les connexions de vos utilisateurs à vos points de terminaison d'API et à votre application sont chiffrées.

### Surveiller votre redirection vers HTTPS {#monitor-your-https-redirection}

Selon votre configuration, vous pouvez identifier la redirection vers HTTPS dans l'onglet {{< ui >}}Response Preview{{< /ui >}} généré sous Headers en tant que `location` ou dans le {{< ui >}}Body{{< /ui >}} en tant que `"https:"===window.location.protocol`.

Pour surveiller la redirection de votre trafic HTTP vers HTTPS :

1. Créez un test HTTP et [définissez la requête][1].
2. Cliquez sur {{< ui >}}Test URL{{< /ui >}}. L'aperçu de la réponse génère un {{< ui >}}Request Preview{{< /ui >}} et {{< ui >}}Response Preview{{< /ui >}}.
3. Ajoutez une assertion concernant la redirection vers HTTPS.
    - Définissez une assertion sur l'en-tête `location` en cliquant sur l'en-tête `location` dans l'aperçu de la réponse. Par exemple, sous {{< ui >}}Headers{{< /ui >}}, l'en-tête `location` pour `http://datadoghq.com` est `https://datadoghq.com`.
    
    {{< img src="synthetics/guide/monitor-https-redirections/location-header-https.png" alt="En-tête Location dans l'aperçu de la réponse" style="width:100%;" >}}
    - Alternatively, define an assertion on the response body by clicking {{< ui >}}\+ New Assertion{{< /ui >}}. Select {{< ui >}}body{{< /ui >}} {{< ui >}}contains{{< /ui >}} and paste `"https:"===window.location.protocol` in the text field. 
    {{< img src="synthetics/guide/monitor-https-redirections/https-assertion.png" alt="Définir votre assertion" style="width:100%;" >}}

Terminez les autres étapes du workflow de création du test et enregistrez votre test HTTP. 

Après avoir défini la notification, Datadog peut vous alerter lorsque votre trafic HTTP n'est pas correctement redirigé vers HTTPS.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/getting_started/synthetics/api_test/#define-request
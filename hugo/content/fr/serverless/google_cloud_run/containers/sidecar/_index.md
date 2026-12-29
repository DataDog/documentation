---
aliases:
- /fr/serverless/google_cloud_run/containers_sidecar/
further_reading:
- link: https://www.datadoghq.com/blog/pubsub-cloud-run-tracing
  tag: Blog
  text: Tracez les charges de travail Google Pub/Sub dans Cloud Run avec Datadog
title: Instrumentation par sidecar
type: multi-code-lang
---
Tout d'abord, configurez l'[intégration Datadog-Google Cloud][1] pour collecter les métriques et les logs des services Google Cloud. N'oubliez pas d'ajouter le rôle `cloud asset viewer` à votre compte de service et d'activer l'API Cloud Asset Inventory dans Google Cloud.

Ensuite, sélectionnez votre runtime ci-dessous pour obtenir des instructions sur la manière d'instrumenter votre application :

{{% container-languages path="google_cloud_run/containers/sidecar" %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/integrations/google-cloud-platform/
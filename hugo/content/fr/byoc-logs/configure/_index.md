---
aliases:
- /fr/cloudprem/configure/
description: Apprenez à configurer et à personnaliser votre déploiement BYOC for Logs
  pour des performances et une sécurité optimales
further_reading:
- link: /byoc-logs/install/
  tag: Documentation
  text: Installer BYOC for Logs
- link: /byoc-logs/operate/sizing/
  tag: Documentation
  text: Dimensionner votre cluster
title: Configurer BYOC for Logs
---
## Présentation {#overview}

Après avoir installé BYOC (Bring Your Own Cloud) for Logs, vous pouvez configurer votre déploiement pour répondre à vos exigences en matière d'environnement, de sécurité et de performances. Les principaux aspects de la configuration comprennent l'intégration du compte, la configuration des ressources cloud, le dimensionnement du cluster, le trafic entrant et les options de traitement. Ces paramètres vous permettent d'adapter BYOC à vos besoins spécifiques.

Si vous ne voyez pas l'entrée BYOC dans le menu Logs, cela signifie que BYOC n'est pas activé sur votre compte. Contactez l'équipe chargée de votre compte chez Datadog pour activer BYOC sur votre compte.

{{< whatsnext desc="Personnalisez votre déploiement BYOC :">}}
   {{< nextlink href="/byoc-logs/configure/indexes/" >}}Configurer les index{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/configure/ingress/" >}}Configurer Ingress{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/configure/lambda/" >}}Déchargement de la recherche Lambda{{< /nextlink >}}
   {{< nextlink href="/byoc-logs/configure/metastore_read_replicas/" >}}Réplicas de lecture du metastore{{< /nextlink >}}
{{< /whatsnext >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
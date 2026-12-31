---
aliases:
- /fr/real_user_monitoring/browser/setup/server
code_lang: server
code_lang_weight: 2
description: Injectez automatiquement le SDK RUM Browser dans les réponses HTML via
  la configuration du serveur Web ou du proxy.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentation
  text: En savoir plus sur le RUM Explorer
- link: /logs/log_collection/javascript/
  tag: Documentation
  text: Découvrir comment utiliser le SDK Browser Datadog pour les logs
site_support_id: rum_server_auto_instrumentation
title: Auto-instrumentation
type: multi-code-lang
---
## Présentation {#overview}

L'auto-instrumentation RUM vous permet d'ajouter RUM JS au HTML de votre application Web. Elle fonctionne en injectant le SDK RUM Browser dans les réponses HTML servies via un serveur Web ou un proxy. Une fois l'auto-instrumentation configurée, vous pouvez gérer les configurations depuis l'interface utilisateur.

L'auto-instrumentation RUM nécessite la version 7.34+ de Datadog Agent.

## Mise en route {#getting-started}

Sélectionnez une plateforme pour commencer à collecter des données RUM sur votre application :

<div class="alert alert-info">Pour demander la prise en charge d'un serveur Web non répertorié ici, <a href="https://www.datadoghq.com/private-beta/rum-sdk-auto-injection/">remplissez ce formulaire.</a></div>

<br>
{{< card-grid >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/java" src="integrations_logos/java_servlet_large.svg" alt="java_servlet" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/nginx" src="integrations_logos/nginx_large.svg" alt="nginx" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/windows_iis" src="integrations_logos/windows_iis_large.svg" alt="windowsiis" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/apache" src="integrations_logos/apache_large.svg" alt="apache" >}}
  {{< image-card href="/real_user_monitoring/application_monitoring/browser/setup/server/ibm" src="integrations_logos/ibm_http_large.svg" alt="ibm" >}}
{{< /card-grid >}}

{{% rum-browser-auto-instrumentation-limitations %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
---
aliases:
- /fr/security/security_monitoring/getting_started/
- /fr/getting_started/application_security
description: Configurez Datadog App and API Protection pour sécuriser vos applications
  web et vos API. Activez la détection des menaces, la sécurité du code et l'analyse
  des vulnérabilités pour la production.
further_reading:
- link: /security/application_security/terms
  tag: Documentation
  text: Termes et concepts d'App and API Protection
- link: /security/application_security/how-it-works
  tag: Documentation
  text: Fonctionnement d'App and API Protection
- link: https://dtdg.co/fe
  tag: Validation des bases
  text: Participer à une session interactive pour améliorer votre sécurité et optimiser
    la détection des menaces
- link: https://securitylabs.datadoghq.com/
  tag: Security Labs
  text: Recherche en matière de sécurité, rapports, conseils et vidéos de Datadog
- link: https://learn.datadoghq.com/courses/app-protection-block-attacks
  tag: Centre d'apprentissage
  text: Bloquez les attaques d'applications avec Application & API Protection
site_support_id: application_security_override
title: Démarrer avec App and API Protection
---
## Présentation {#overview}

Datadog App and API Protection (AAP) aide à sécuriser vos applications web et vos API en production.
- Grâce à la détection des menaces, Datadog offre une protection en temps réel contre les attaques et les attaquants ciblant les vulnérabilités au niveau du code.
- Avec [Code Security][28], Datadog détecte les vulnérabilités du code et des bibliothèques dans vos dépôts et vos services en cours d'exécution, offrant une visibilité de bout en bout du développement à la production.

Ce guide vous présente les meilleures pratiques pour permettre à votre équipe de démarrer avec AAP.

## Identifiez les services présentant un risque de sécurité {#identify-services-that-have-security-risk}

**Identifiez les services vulnérables ou exposés aux attaques** qui bénéficieraient d'AAP. Sur la page [{{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Security{{< /ui >}},][1] affichez et sélectionnez les services que vous souhaitez activer.

{{< img src="getting_started/appsec/ASM_activation_service_selection_v2.png" alt="Vue de la page AAP Services, affichant Vulnerabilities et triée selon la colonne Suspicious requests." style="width:100%;" >}}

Ces informations de sécurité sont détectées à partir des données rapportées par l'APM. Ces informations aident à prioriser vos efforts de sécurité. AAP identifie, priorise et aide à corriger tous les risques de sécurité sur vos services.

**Remarque** : si aucune vulnérabilité ou requête suspecte n'est signalée, assurez-vous que vos services utilisent une version récente du SDK Datadog. Depuis le [Security Catalog][2], ouvrez le panneau latéral de n'importe quel service et consultez son onglet {{< ui >}}Tracing Configuration{{< /ui >}}.

{{< img src="getting_started/appsec/ASM_Tracing_Configuration.png" alt="Vue de l'onglet Tracer Configuration sur la page APM Catalog. Mise en évidence des versions de Datadog Agent et du SDK Datadog utilisées par vos services." style="width:100%;" >}}


## Activer AAP {#enable-aap}

### Activer AAP avec les instructions dans l'application {#enable-aap-with-in-app-instructions}
- Pour activer App and API Protection dans l'application, accédez à [{{< ui >}}App and API Protection{{< /ui >}} > {{< ui >}}Setup{{< /ui >}}][29].
- Pour activer Code Security dans l'application, accédez à [{{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Setup{{< /ui >}}][29].


<!-- On the [AAP landing page,][18] follow the instructions to get started. This includes:
- Guided selection of services that would benefit from AAP.
- Configuring your Datadog SDKs with an environment variable.
- Restarting your services. </br>

1. Cliquez sur **Get Started with AAP**.
2. Sélectionnez **Get Started** pour détecter les vulnérabilités dans les bibliothèques open source (Software Composition Analysis), trouver et corriger les vulnérabilités au niveau du code (Runtime Code Analysis), et identifier les services sur lesquels activer la détection des menaces (App and API Protection).
3. Suivez les instructions pour commencer avec AAP.

   {{< img src="getting_started/appsec/asm_sca_setup.png" alt="Page de configuration de Software Composition Analysis." style="width:100%;" >}} -->


### Activer AAP avec Remote Configuration {#enable-aap-with-remote-configuration}
#### Prérequis : {#prerequisites}
- Versions 7.42.0 ou ultérieures de Datadog Agent installées sur vos hôtes ou conteneurs.
- Les versions du traceur Datadog sont [compatibles avec Remote Configuration][17].

#### Configurer Remote Configuration (si ce n'est pas déjà fait) {#setup-remote-configuration-if-not-enabled-already}
  Suivez les étapes pour activer [Remote Configuration][17] dans votre interface utilisateur Datadog. Ceci inclut :
  1. Activer la fonctionnalité Remote Configuration pour votre organisation.
  2. Ajoutez la fonctionnalité Remote Configuration à une clé d'API existante, ou créez-en une nouvelle.
  3. Mettez à jour la configuration de votre Datadog Agent pour utiliser la clé d'API dotée de la fonctionnalité Remote Configuration.

  Consultez [Configuration de Remote Configuration][15] pour plus d'informations.

### Tester AAP {#test-aap}
Une fois activé, AAP identifie immédiatement les vulnérabilités des applications et détecte les attaques et les attaquants ciblant vos services.

1. **Valider les vulnérabilités** : Accédez à [l'onglet {{< ui >}}Vulnerabilities{{< /ui >}}][14], évaluez et priorisez vos vulnérabilités, puis corrigez-les.
2. **Valider les attaques** : Envoyez des modèles d'attaque pour déclencher une règle de détection de test. Depuis votre terminal, exécutez le script suivant :

  {{< code-block lang="sh" >}}
  for ((i=1;i<=250;i++)); do
  # Target existing service's routes
  curl https://your-application-url/<EXISTING ROUTE> -A
  'dd-test-scanner-log';
  # Target non existing service's routes
  curl https://your-application-url/<NON-EXISTING ROUTE> -A
  'dd-test-scanner-log';
  done{{< /code-block >}}

3. Accédez à [Security Signals Explorer][6] pour voir le signal généré après quelques secondes.

## Désactiver AAP {#disable-aap}

Pour plus d'informations sur la désactivation d'AAP ou de ses fonctionnalités associées, consultez les éléments suivants :

- [Désactivation de la gestion et de la protection contre les menaces][24]
- [Désactivation de Code Security (SAST, SCA ou IAST)][27]

## Rapports et notifications {#reports-and-notifications}

{{% sec-hipaa-limits %}}

1. Configurez des [règles de notification][23] pour recevoir des alertes via Slack, Jira, e-mail et plus encore.
2. [Planifiez des rapports][22] sur les dashboards App and API Protection pour recevoir un résumé récurrent de vos menaces de sécurité les plus importantes. Pour remplacer le Weekly Security Digest obsolète, consultez [Migrer du Weekly Security Digest vers les rapports planifiés][31].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/services?&lens=Security
[2]: https://app.datadoghq.com/services?hostGroup=%2A&lens=Security
[3]: /fr/security/application_security/threats/library_configuration/#configuring-a-client-ip-header
[4]: /fr/security/application_security/how-it-works/
[5]: /fr/security/application_security/how-it-works/add-user-info/
[6]: https://app.datadoghq.com/security/appsec/signals?query=%40workflow.rule.type%3A%22Application%20Security%22&column=time&order=desc&view=signal&viz=stream&start=1674824351640&end=1675429151640&paused=false
[7]: https://app.datadoghq.com/security/appsec
[8]: https://app.datadoghq.com/security/appsec/traces
[9]: /fr/security/application_security/threats/library_configuration/#exclude-specific-parameters-from-triggering-detections
[10]: https://app.datadoghq.com/security/appsec/reports-configuration
[11]: https://app.datadoghq.com/security/configuration/notification-rules
[12]: /fr/security/notifications/rules/
[13]: /fr/security/application_security/risk_management
[14]: https://app.datadoghq.com/security/appsec/vm?&group=vulnerability
[15]: /fr/tracing/guide/remote_config
[17]: https://app.datadoghq.com/organization-settings/remote-config
[18]: https://app.datadoghq.com/security/appsec/landing
[20]: /fr/getting_started/application_security/#setup-asm
[22]: /fr/dashboards/sharing/scheduled_reports/
[23]: https://app.datadoghq.com/security/configuration/notification-rules
[24]: /fr/security/application_security/troubleshooting/#disabling-threat-management-and-protection
[25]: /fr/security/application_security/troubleshooting/#disabling-software-composition-analysis
[26]: /fr/security/application_security/troubleshooting/#disabling-code-security
[27]: /fr/security/code_security/troubleshooting/
[28]: /fr/security/code_security
[29]: https://app.datadoghq.com/security/configuration/asm/setup
[30]: https://app.datadoghq.com/security/configuration/code-security/setup
[31]: /fr/security/guide/weekly_digest_to_scheduled_reports/
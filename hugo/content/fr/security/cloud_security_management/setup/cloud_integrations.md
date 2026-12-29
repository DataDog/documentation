---
aliases:
- /fr/security/cloud_security_management/setup/csm_enterprise/cloud_accounts
- /fr/security/cloud_security_management/setup/csm_pro/cloud_accounts
- /fr/security/cloud_security_management/setup/cloud_accounts
title: Déploiement de Cloud Security à l'aide de Cloud Integrations
---
Les intégrations cloud sont une méthode de collecte Agentless pour les [erreurs de configuration][cloud-misconfigurations] et les [risques liés à l'identité][cloud-identity-risks]. Les erreurs de configuration prennent en charge AWS, Azure, Google Cloud et OCI. Les risques liés à l'identité prennent en charge AWS, Azure et Google Cloud.

Les intégrations cloud ne fournissent pas d'analyse de vulnérabilité. Pour une couverture des vulnérabilités sur AWS, Azure et Google Cloud, consultez [Analyse Agentless][agentless-vulnerabilities]. Pour plus d'informations, consultez [Couverture de Cloud Security et méthodes de collecte de données][cloud-coverage].

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Oracle Cloud Infrastructure (OCI) n'est pas pris en charge pour le site sélectionné ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Activer la gestion de la posture {#enable-posture-management}

Pour activer la gestion de la posture pour vos comptes cloud, vous devez d'abord configurer l'intégration, puis activer Cloud Security pour chaque compte AWS, Azure, Google Cloud Platform ou Oracle Cloud Infrastructure.

{{< partial name="security-platform/CSW-billing-note.html" >}}

{{< tabs >}}
{{% tab "AWS" %}}

### Configurer l'intégration Datadog AWS {#set-up-the-datadog-aws-integration}

Si ce n'est pas déjà fait, configurez l'[intégration Amazon Web Services][1]. Vous devez également [activer la collecte de ressources][2] en associant la politique SecurityAudit gérée par AWS au rôle IAM Datadog dans votre compte AWS.

### Activer Cloud Security pour vos comptes AWS {#enable-cloud-security-for-your-aws-accounts}

1. Sur la page [{{< ui >}}Cloud Security Setup{{< /ui >}}][3], cliquez sur {{< ui >}}Cloud Integrations{{< /ui >}}.
1. Développez la section {{< ui >}}AWS{{< /ui >}} et cliquez sur le compte pour lequel vous souhaitez activer Cloud Security. Un panneau latéral contenant les options de configuration de ce compte s'ouvre.
1. Sous {{< ui >}}Features{{< /ui >}}, à côté de chaque fonctionnalité que vous souhaitez activer, activez le commutateur {{< ui >}}Enable{{< /ui >}}.
1. En option, pour empêcher Cloud Security d'évaluer certaines ressources, créez un filtre d'évaluation des ressources. Pour obtenir des instructions, consultez [Utiliser des filtres pour exclure des ressources de l'évaluation][5].

[1]: /fr/integrations/amazon_web_services/
[2]: /fr/integrations/amazon_web_services/?tab=roledelegation#cloud-security-management
[3]: https://app.datadoghq.com/security/configuration/csm/setup
[5]: /fr/security/cloud_security_management/guide/resource_evaluation_filters

{{% /tab %}}

{{% tab "Azure" %}}

### Configurer l'intégration Datadog Azure {#set-up-the-datadog-azure-integration}

Si ce n'est pas déjà fait, configurez l'[intégration Microsoft Azure][1].

**Remarque** : pour accéder à l'ensemble complet des règles de conformité Azure, y compris les [risques liés à l'identité][5], vous devez activer les autorisations suivantes pour l'[API Microsoft Graph][2].

- `AuditLog.Read.All`
- `AdministrativeUnit.Read.All`
- `Application.Read.All`
- `Directory.Read.All`
- `Domain.Read.All`
- `Group.Read.All`
- `Policy.Read.All`
- `PrivilegedAssignmentSchedule.Read.AzureADGroup`
- `PrivilegedEligibilitySchedule.Read.AzureADGroup`
- `RoleManagement.Read.All`
- `User.Read.All`

### Activer Cloud Security pour vos comptes Azure {#enable-cloud-security-for-your-azure-accounts}

1. Sur la page [{{< ui >}}Cloud Security Setup{{< /ui >}}][3], cliquez sur {{< ui >}}Cloud Integrations{{< /ui >}}.
1. Développez la section {{< ui >}}Azure{{< /ui >}}.
2. Pour activer la gestion de la posture pour un compte, basculez le commutateur {{< ui >}}Posture Management{{< /ui >}} sur la position activée.
3. En option, pour empêcher Cloud Security d'évaluer certaines ressources, créez un filtre d'évaluation des ressources. Pour obtenir des instructions, consultez [Utiliser des filtres pour exclure des ressources de l'évaluation][4].

[1]: /fr/integrations/azure
[2]: /fr/integrations/guide/azure-graph-api-permissions/
[3]: https://app.datadoghq.com/security/configuration/csm/setup
[4]: /fr/security/cloud_security_management/guide/resource_evaluation_filters
[5]: /fr/security/cloud_security_management/identity_risks

{{% /tab %}}

{{% tab "Google Cloud" %}}

### Configurer l'intégration Datadog Google Cloud Platform {#set-up-the-datadog-google-cloud-platform-integration}

L'intégration Datadog Google Cloud Platform utilise des comptes de service pour créer une connexion API entre Google Cloud et Datadog. Pour activer la collecte de métriques, créez un compte de service, puis fournissez à Datadog les identifiants du compte de service pour commencer à effectuer des appels API en votre nom. Pour obtenir des instructions étape par étape, consultez [Créer votre compte de service Google Cloud][12].

**Remarque** : la [facturation Google Cloud][4], la [Cloud Monitoring API][5], la [Compute Engine API][6] et la [Cloud Asset API][7] doivent toutes être activées pour les projets que vous souhaitez surveiller.

#### Datadog {#datadog}

1. Dans Datadog, accédez à la page [{{< ui >}}Google Cloud Platform Integration{{< /ui >}}][9].
2. Sous l'onglet {{< ui >}}Configuration{{< /ui >}}, localisez le compte de service et sélectionnez {{< ui >}}Upload Private Key File{{< /ui >}} pour intégrer le projet à Datadog.
3. Importez le fichier JSON, puis cliquez sur {{< ui >}}Update Configuration{{< /ui >}}.
4. Pour surveiller plusieurs projets, utilisez l'une des méthodes suivantes :
    - Répétez le processus ci-dessus pour utiliser plusieurs comptes de service.
    - Utilisez le même compte de service en mettant à jour le `project_id` dans le fichier JSON téléchargé. Ensuite, importez le fichier dans Datadog comme décrit dans les étapes 1 à 3.

### Activer Cloud Security pour vos comptes Google Cloud {#enable-cloud-security-for-your-google-cloud-accounts}

1. Sur la page [{{< ui >}}Cloud Security Setup{{< /ui >}}][2], cliquez sur {{< ui >}}Cloud Integrations{{< /ui >}}.
1. Développez la section {{< ui >}}GCP{{< /ui >}}.
2. Pour activer la gestion de la posture pour un compte, basculez le commutateur {{< ui >}}Posture Management{{< /ui >}} sur la position activée.
3. En option, pour empêcher Cloud Security d'évaluer certaines ressources, créez un filtre d'évaluation des ressources. Pour obtenir des instructions, consultez [Utiliser des filtres pour exclure des ressources de l'évaluation][11].

[2]: https://app.datadoghq.com/security/configuration/csm/setup
[4]: https://support.google.com/cloud/answer/6293499?hl=en
[5]: https://console.cloud.google.com/apis/library/monitoring.googleapis.com
[6]: https://console.cloud.google.com/apis/library/compute.googleapis.com
[7]: https://console.cloud.google.com/apis/api/cloudasset.googleapis.com/overview
[9]: https://app.datadoghq.com/integrations/google-cloud-platform
[11]: /fr/security/cloud_security_management/guide/resource_evaluation_filters
[12]: /fr/integrations/google_cloud_platform/#1-create-your-google-cloud-service-account

{{% /tab %}}

{{% tab "Oracle Cloud" %}}
### Configurer l'intégration Datadog Oracle Cloud Infrastructure {#set-up-the-datadog-oracle-cloud-infrastructure-integration}
Si ce n'est pas déjà fait, configurez l'[intégration Oracle Cloud Infrastructure][1].

### Activer Cloud Security pour votre location OCI {#enable-cloud-security-for-your-oci-tenancy}
1. Sur la page [{{< ui >}}Cloud Security Setup{{< /ui >}}][2], cliquez sur {{< ui >}}Cloud Integrations{{< /ui >}}.
1. Développez la section {{< ui >}}OCI{{< /ui >}}.
1. Pour activer la gestion de la posture pour une location, basculez le commutateur {{< ui >}}Posture Management{{< /ui >}} sur la position activée.
1. En option, pour empêcher Cloud Security d'évaluer certaines ressources, créez un filtre d'évaluation des ressources. Pour obtenir des instructions, consultez [Utiliser des filtres pour exclure des ressources de l'évaluation][3].
1. Cliquez sur {{< ui >}}Done{{< /ui >}}.

[1]: /fr/integrations/oracle-cloud-infrastructure/
[2]: https://app.datadoghq.com/security/configuration/csm/setup
[3]: /fr/security/cloud_security_management/guide/resource_evaluation_filters

{{% /tab %}}

{{< /tabs >}}

## Désactiver la gestion de la posture {#disable-posture-management}

<div class="alert alert-info">Vous pouvez accéder aux résultats historiques des 15 derniers mois même si la gestion de la posture est désactivée.</div>

{{< tabs >}}
{{% tab "AWS" %}}

1. Sur la page [{{< ui >}}Cloud Security Setup{{< /ui >}}][1], cliquez sur {{< ui >}}Cloud Integrations{{< /ui >}} > {{< ui >}}AWS{{< /ui >}}.
1. Si nécessaire, utilisez des filtres pour trouver le compte pour lequel vous souhaitez désactiver la gestion de la posture. Cliquez sur le compte pour ouvrir le panneau latéral qui contient ses paramètres.
1. Sous l'onglet {{< ui >}}Features{{< /ui >}}, à côté de {{< ui >}}Posture Management{{< /ui >}}, basculez le commutateur {{< ui >}}Enable{{< /ui >}} sur la position désactivée.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Azure" %}}

1. Sur la page [{{< ui >}}Cloud Security Setup{{< /ui >}}][1], cliquez sur {{< ui >}}Cloud Integrations{{< /ui >}} > {{< ui >}}Azure{{< /ui >}}.
1. Pour arrêter la gestion de la posture pour un compte, basculez le commutateur {{< ui >}}Posture Management{{< /ui >}} sur la position désactivée.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Google Cloud" %}}

1. Sur la page [{{< ui >}}Cloud Security Setup{{< /ui >}}][1], cliquez sur {{< ui >}}Cloud Integrations{{< /ui >}} > {{< ui >}}GCP{{< /ui >}}.
1. Pour arrêter la gestion de la posture pour un compte, basculez le commutateur {{< ui >}}Posture Management{{< /ui >}} sur la position désactivée.

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Oracle Cloud" %}}
1. Sur la page [{{< ui >}}Cloud Security Setup{{< /ui >}}][1], cliquez sur {{< ui >}}Cloud Integrations{{< /ui >}} > {{< ui >}}OCI{{< /ui >}}.
1. Pour désactiver Posture Management pour une location, placez le commutateur {{< ui >}}Posture Management{{< /ui >}} en position désactivée.

[1]: https://app.datadoghq.com/security/configuration/csm/setup
{{% /tab %}}
{{< /tabs >}}

[cloud-misconfigurations]: /security/cloud_security_management/misconfigurations/
[cloud-identity-risks]: /security/cloud_security_management/identity_risks/
[agentless-vulnerabilities]: /security/cloud_security_management/setup/agentless_scanning/
[cloud-coverage]: /security/cloud_security_management/setup/coverage_data_collection_methods/
---
further_reading:
- link: /security/cloud_security_management/setup/agentless_scanning
  tag: Documentation
  text: Configuration de l'analyse Agentless
- link: /security/cloud_security_management/setup/agentless_scanning/deployment_methods
  tag: Documentation
  text: Déploiement de Agentless Scanning
title: Dépannage de l'analyse Agentless
---
## Présentation {#overview}

Si vous rencontrez des problèmes avec l'analyse Agentless, utilisez les directives de dépannage suivantes. Si vous avez besoin d'une assistance supplémentaire, contactez [Datadog Support][1].

## Aucun résultat après le déploiement {#no-results-after-deployment}

**S'applique à** : analyse hébergée par Datadog et auto-hébergée

Après le déploiement de l'analyse Agentless, les résultats n'apparaissent pas immédiatement. Les premiers résultats apparaissent généralement dans les 30 minutes suivant le déploiement. Dans de rares cas, tels que des problèmes de configuration IAM, cela peut prendre jusqu'à deux heures.

Si aucun résultat n'apparaît après deux heures :

- Vérifiez que l'intégration cloud est correctement configurée. Sur la page [{{< ui >}}Cloud Security Setup{{< /ui >}}][4], vérifiez que votre compte cloud apparaît avec l'analyse Agentless activée.
- Pour **l'analyse auto-hébergée**, vérifiez les points suivants :
  - L'infrastructure du scanner a été déployée. Dans la console de votre fournisseur cloud, vérifiez que les instances du scanner sont en cours d'exécution.
  - [Remote Configuration][3] est activée sur la clé d'API que vous avez utilisée pour configurer l'analyse Agentless. Les scanners reçoivent leurs instructions de scan via Remote Configuration.
- Pour **l'analyse hébergée par Datadog**, vérifiez les points suivants :
  - Le rôle d'intégration Datadog est configuré dans votre compte AWS, et Datadog collecte des données depuis le compte via l'[intégration AWS][13].
  - La politique IAM gérée pour l'analyse Agentless et la politique `SecurityAudit` gérée par AWS sont attachées au rôle d'intégration Datadog.
  - L'analyse est activée pour le compte :
    - Si vous avez configuré l'analyse à l'aide de CloudFormation, vérifiez les paramètres d'analyse Agentless du compte sur la page [{{< ui >}}Cloud Security Setup{{< /ui >}}][4], ou utilisez l'[API d'analyse Agentless][14].
    - Si vous avez configuré l'analyse à l'aide de Terraform, vérifiez la ressource [`datadog_agentless_scanning_aws_scan_options`][15] pour le compte.
  - Datadog a détecté des modifications récentes apportées au rôle ou à la politique IAM. La détection peut prendre un certain temps après que vous avez effectué une modification.

## Activer Remote Configuration sur la clé d'API {#enable-remote-configuration-on-the-api-key}

**S'applique à** : analyse auto-hébergée

Pour authentifier et autoriser les scanners Agentless à recevoir des instructions d'analyse, activez Remote Configuration sur la clé d'API concernée. Seuls les utilisateurs disposant de l'autorisation RBAC [`api_keys_write`][9] peuvent activer Remote Configuration sur la clé d'API.

**Remarque :** Si vous disposez de l'autorisation RBAC [`api_keys_write`][9], mais pas des autorisations Remote Configuration au niveau [Organization][10], vous ne pouvez pas activer Remote Configuration sur une clé d'API nouvelle ou existante. Vous avez uniquement l'autorisation de désactiver Remote Configuration sur une clé d'API existante. Pour afficher et gérer les clés d'API de votre organisation, consultez [API Keys][11] dans Datadog.

## Google Cloud : échec de la création du bucket d'état (storage.buckets.create 403) {#gcp-failed-to-create-state-bucket-storagebucketscreate-403}

**S'applique à** : analyse auto-hébergée sur Google Cloud

Si la configuration de Google Cloud Shell échoue à **"{{< ui >}}Setting up Terraform state storage{{< /ui >}}"** avec une erreur telle que :

```
Failed to create state bucket: datadog-agentless-tfstate-<project>
HTTPError 403: ... does not have storage.buckets.create access to the Google Cloud project.
```

l'identité exécutant le script n'a pas l'autorisation de créer ou de gérer des buckets GCS dans le projet du scanner.

**Correctif (choisissez-en un) :**

1. **Accordez les autorisations de stockage** sur le projet du scanner à l'utilisateur (ou au compte de service) exécutant le script. Par exemple, accordez **Storage Admin** (`roles/storage.admin`) sur ce projet, ou un rôle personnalisé qui inclut `storage.buckets.create`, `storage.buckets.get` et `storage.buckets.update`.
2. **Réutiliser un bucket existant :** Utilisez un bucket qui existe déjà (créez-le avec une identité disposant des autorisations de stockage si nécessaire), puis définissez `TF_STATE_BUCKET` sur ce nom de bucket lors de l'exécution du script. Le script utilisera le bucket existant pour l'état Terraform et n'essaiera pas d'en créer un.

## Le déploiement échoue en raison de restrictions de création de VPC {#deployment-fails-due-to-vpc-creation-restrictions}

**S'applique à** : analyse auto-hébergée

Ce problème s'applique aux scanners auto-hébergés. Si votre organisation utilise Terraform et des politiques de contrôle de service (SCP) qui restreignent la création de Virtual Private Cloud (VPC), le déploiement du scanner échoue car le scanner crée un nouveau VPC par défaut.

Pour corriger cela, utilisez l'option [**custom VPC**][8] lors de la configuration pour déployer le scanner dans un VPC existant au lieu d'en créer un nouveau.

## Les instances de scanner apparaissent comme des hosts vulnérables {#scanner-instances-appear-as-vulnerable-hosts}

**S'applique à** : analyse auto-hébergée

Les instances de scanner Agentless auto-hébergées sont des instances EC2 éphémères (ou équivalentes) déployées au sein de votre compte cloud pour effectuer des scans. Ce problème ne s'applique pas à l'analyse hébergée par Datadog, qui n'exécute aucune instance de scanner dans votre compte. Parce qu'elles exécutent une image de système d'exploitation standard (par exemple, la dernière version Ubuntu LTS), elles peuvent apparaître dans les résultats de vulnérabilités liés aux paquets du système d'exploitation.

Ces résultats reflètent des vulnérabilités identifiées dans l'image de système d'exploitation sous-jacente et n'indiquent pas une mauvaise configuration de votre environnement.

Les instances de scanner sont taguées `DatadogAgentlessScanner:true`. Pour les exclure de vos vues de vulnérabilités, filtrez ce tag dans le [{{< ui >}}Cloud Security Vulnerabilities Explorer{{< /ui >}}][2].

## Les hosts avec le Datadog Agent ne sont pas scannés {#hosts-with-the-datadog-agent-are-not-scanned}

**S'applique à** : analyse hébergée par Datadog et auto-hébergée

C'est un comportement attendu. Pour éviter les analyses en double, Agentless Scanning ignore les hosts sur lesquels le Datadog Agent s'exécute avec les fonctionnalités [Cloud Security Vulnerabilities][6] et Misconfigurations activées.

Si une seule de ces fonctionnalités est activée sur l'Agent, Agentless Scanning analyse tout de même le host pour l'autre.

## Coûts de scan inter-régions inattendus {#unexpected-cross-region-scanning-costs}

**S'applique à** : analyse auto-hébergée

Dans certains déploiements auto-hébergés, le transfert de données inter-régions peut contribuer aux coûts réseau du fournisseur cloud, selon la manière dont les scanners et les ressources sont répartis entre les régions.

Pour optimiser la localité du trafic, envisagez de déployer des scanners dans les régions qui contiennent un nombre important de hosts. En règle générale, Datadog recommande de déployer un scanner dans chaque région contenant plus de 150 hosts.

Consultez [Deploying Agentless Scanning][7] pour obtenir des conseils détaillés sur les topologies de déploiement recommandées.

## Non disponible pour GovCloud et FIPS {#unavailable-for-govcloud-and-fips}

**S'applique à** : analyse hébergée par Datadog et auto-hébergée

L'analyse Agentless n'est pas disponible dans GovCloud et n'est pas conforme FIPS. Ceci s'applique à la fois à l'analyse auto-hébergée et à l'analyse hébergée par Datadog.

## Les analyses sont effectuées dans une région différente de celle de vos ressources {#scans-run-in-a-different-region-than-your-resources}

**S'applique à** : analyse hébergée par Datadog

Avec l'analyse hébergée par Datadog, Datadog scanne vos ressources dans la région de votre site Datadog, et non dans la région où vos ressources sont situées. C'est un comportement attendu. Pour plus de détails, consultez [Résidence des données avec l'analyse hébergée par Datadog][12]. Si vos données doivent être traitées dans votre propre compte cloud ou votre propre région, utilisez l'analyse auto-hébergée pour ce compte.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/help/
[2]: https://app.datadoghq.com/security/csm/vm
[3]: /fr/remote_configuration
[4]: https://app.datadoghq.com/security/configuration/csm/setup
[5]: /fr/security/cloud_security_management/setup/agentless_scanning/deployment_methods?agentless_scanner_hosting=self_hosted#enterprise-networking-considerations
[6]: /fr/security/cloud_security_management/vulnerabilities
[7]: /fr/security/cloud_security_management/setup/agentless_scanning/deployment_methods?agentless_scanner_hosting=self_hosted
[8]: https://github.com/DataDog/terraform-module-datadog-agentless-scanner/tree/main/examples/custom_vpc
[9]: /fr/account_management/rbac/permissions#api-and-application-keys
[10]: https://app.datadoghq.com/organization-settings/remote-config
[12]: /fr/security/cloud_security_management/setup/agentless_scanning#datadog-hosted-data-residency
[11]: https://app.datadoghq.com/organization-settings/api-keys
[13]: /fr/integrations/amazon_web_services/
[14]: /fr/api/latest/agentless-scanning/#get-aws-scan-options
[15]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/agentless_scanning_aws_scan_options
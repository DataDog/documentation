---
aliases:
- /fr/agent/guide/datadog-disaster-recovery/
further_reading:
- link: https://www.datadoghq.com/blog/ddr-mitigates-cloud-provider-outages/
  tag: Blog
  text: Datadog Disaster Recovery atténue les pannes des fournisseurs cloud
site_support_id: datadog_disaster_recovery
title: Datadog Disaster Recovery
---
{{< callout header="Disponibilité limitée" url="#" btn_hidden="true" >}}
Datadog Disaster Recovery est actuellement proposé sur une base limitée. Contactez votre équipe Datadog en charge de votre compte pour vérifier la disponibilité de votre organisation.
{{< /callout >}}

Datadog Disaster Recovery (DDR) maintient votre observabilité opérationnelle lorsqu'une région de fournisseur cloud ou les services Datadog qui s'y trouvent sont perturbés. Avec DDR, vous configurez une organisation Datadog secondaire dans une région différente à l'avance et y répliquez vos ressources. Lorsque vous effectuez un basculement, le site secondaire dispose déjà des dashboards, des monitors et des utilisateurs dont votre équipe a besoin.

DDR utilise un modèle actif-passif : votre site secondaire reste synchronisé mais passif jusqu'à ce que vous décidiez d'y basculer. Le basculement n'est jamais automatique ; vous choisissez quand effectuer la transition.

DDR vous permet également d'effectuer des exercices périodiques de reprise après sinistre pour tester votre capacité à rétablir le service après une panne et à répondre à vos besoins de conformité métier et réglementaire.

## Fonctionnement de DDR {#how-ddr-works}

DDR se compose de deux parties indépendantes. Les deux sont nécessaires pour le basculement :

* **Synchronisation de l'organisation** : Datadog réplique régulièrement les dashboards, monitors, utilisateurs, notebooks et autres ressources de votre organisation principale vers une organisation secondaire dans une autre région. Vous êtes responsable de la configuration initiale, notamment la création de l'organisation secondaire, la configuration du SSO et la mise en place des intégrations cloud.
* **Basculement du trafic** : lorsque votre région principale est indisponible, vos Agents et autres sources de télémétrie doivent envoyer des données vers la région secondaire. Datadog recommande un basculement DNS initié par le client pour rediriger ce trafic. Pour d'autres options de basculement, contactez l'équipe chargée de votre compte Datadog.

## Ce que DDR prend en charge {#what-ddr-supports}

| Catégorie | Pris en charge | Non pris en charge |
|----------|-----------|---------------|
| Télémétrie | Traces APM, logs, métriques, processus, profilage et Synthetic Monitoring | Autres types de télémétrie (tels que RUM) |
| Actifs et configurations | Utilisateurs, rôles, dashboards, monitors, configurations de logs et autres ressources [pris en charge par Datadog Sync CLI][6] | Règles de détection et configuration des signaux Cloud SIEM ; configurations d'Observability Pipelines (pipelines, processeurs, destinations) |
| Integrations | Intégrations d'Agent et cloud (AWS, Azure, Google Cloud) | Synchronisation automatique des paramètres d'intégration et des identifiants entre les organisations. |

**Configuration des intégrations** : vous devez configurer manuellement les intégrations et les identifiants dans votre organisation secondaire. Consultez [Configurer les intégrations cloud](#set-up-cloud-integrations).

## Prérequis {#prerequisites}

La version minimale du Datadog Agent requise dépend des produits que vous utilisez :

|Télémétrie prise en charge |Produits pris en charge          |Version de l'Agent requise | 
|--------------------|----------------------------|-----------------------|
|Logs                |Logs                        | v7.54+                |
|Métriques             |Infrastructure Monitoring   | v7.54+                |
|Traces              |APM                         | v7.68+                |

Pour chaque source de télémétrie sans Agent prise en charge que vous utilisez, validez son comportement de mise en cache DNS et de réutilisation de connexion. Consultez [Paramètres recommandés pour le basculement DNS][14] pour obtenir des conseils de configuration.

**Exigences pour le basculement DNS initié par le client** : la télémétrie n'est prise en charge que si son type, sa source et son chemin d'ingestion sont répertoriés comme pris en charge dans cette documentation. La source doit envoyer la télémétrie vers le domaine délégué par Datadog et résoudre à nouveau le DNS pour prendre en compte les changements de destination. Les sources qui ne résolvent jamais à nouveau le DNS ou qui mettent le DNS en cache indéfiniment ne sont pas prises en charge.

## Configuration {#setup}

Suivez ces étapes pour activer Datadog Disaster Recovery. Si vous avez des questions sur l'une de ces étapes, contactez votre [Customer Success Manager][8] ou le [support Datadog][9].

### 1. Créer et lier votre organisation secondaire {#1-create-and-link-your-secondary-organization}

{{% collapse-content title="1\. Créer votre organisation secondaire" level="h4" %}}

[Inscrivez-vous][10] pour une nouvelle organisation Datadog sur un site Datadog situé dans une région et un centre de données différents de ceux de votre organisation principale. Cela permet une séparation géographique.

Cette organisation doit être autonome et ne pas être une organisation enfant d'une autre organisation. Consultez la [liste des sites Datadog][11] pour connaître les sites disponibles. Travaillez avec votre équipe de compte Datadog pour déterminer le site secondaire approprié pour votre organisation.

{{% /collapse-content %}}

{{% collapse-content title="2\. Créer un compte de service dédié pour la synchronisation" level="h4" id="syncing-data" %}}

Datadog gère la synchronisation des ressources pour vous à l'aide de l'outil open source [datadog-sync-cli][5]. Il réplique les dashboards, les monitors, les utilisateurs, les notebooks et [d'autres types de ressources pris en charge][6] de votre organisation principale vers votre organisation secondaire selon un planning défini.

Créez un [compte de service][7] Datadog dans votre organisation secondaire pour la synchronisation gérée, et partagez son UUID avec votre équipe de compte Datadog.

Les ressources synchronisées sont provisionnées au nom d'un utilisateur associé à leur propriétaire d'origine lorsque cela est possible. Sinon, elles sont provisionnées sous le compte de service.

{{% /collapse-content %}}

{{% collapse-content title="3\. Partager les détails de l'organisation avec Datadog" level="h4" %}}

Partagez le nom et les détails de votre nouvelle organisation avec votre équipe de compte Datadog.

Datadog configure votre nouvelle organisation en tant qu'organisation de basculement secondaire et lance le processus de synchronisation. Attendez la confirmation que la synchronisation a démarré.

{{% /collapse-content %}}

{{% collapse-content title="4\. Récupérer les identifiants d'organisation et lier les organisations" level="h4" %}}

<div class="alert alert-info">Pour des raisons de sécurité, Datadog ne peut pas lier les organisations en votre nom.</div>

Une fois que votre équipe de compte Datadog a confirmé que la synchronisation a démarré :

1. Ajoutez le [`disaster_recovery_status_write` périmètre][12] à votre [clé d'application][13] dans l'organisation principale.

1. Utilisez l'endpoint [List your managed organizations][1] pour récupérer les identifiants publics de votre organisation principale et de votre organisation secondaire.

1. Exécutez les commandes suivantes en remplaçant les espaces réservés par les valeurs appropriées :

    ```shell
    export PRIMARY_DD_API_KEY=<PRIMARY_ORG_API_KEY>
    export PRIMARY_DD_APP_KEY=<PRIMARY_ORG_APP_KEY>
    export PRIMARY_DD_API_URL=<PRIMARY_ORG_API_SITE>

    export DDR_ORG_ID=<DDR_ORG_PUBLIC_ID>
    export PRIMARY_ORG_ID=<PRIMARY_ORG_PUBLIC_ID>
    export USER_EMAIL=<USER_EMAIL>
    export CONNECTION='{"data":{"id":"'${PRIMARY_ORG_ID}'","type":"hamr_org_connections","attributes":{"TargetOrgUuid":"'${DDR_ORG_ID}'","HamrStatus":1,"ModifiedBy":"'${USER_EMAIL}'", "IsPrimary":true}}}'

    curl -v -H "Content-Type: application/json" -H \
    "dd-api-key:${PRIMARY_DD_API_KEY}" -H \
    "dd-application-key:${PRIMARY_DD_APP_KEY}" --data "${CONNECTION}" --request POST ${PRIMARY_DD_API_URL}/api/v2/hamr
    ```

Une fois vos organisations liées, seule votre organisation secondaire affiche la bannière DDR.

{{% /collapse-content %}}

### 2. Configurer l'accès, les intégrations et la synchronisation {#2-configure-access-integrations-and-sync}

{{% collapse-content title="1\. Configurer l'authentification unique (SSO) pour votre organisation secondaire" level="h4" %}}

Datadog recommande d'utiliser le SSO afin que tous vos utilisateurs puissent se connecter à votre organisation secondaire pendant une panne. Accédez à [Organization Settings][2] dans votre organisation secondaire pour configurer [SAML][3] ou Google Login pour vos utilisateurs.

La synchronisation gérée réplique les comptes utilisateur de votre organisation principale vers votre organisation secondaire. Datadog recommande de configurer [le provisionnement Just-in-Time avec SAML][4] afin que les utilisateurs puissent accéder à votre organisation secondaire pendant un basculement sans avoir besoin de réinitialiser leurs mots de passe.

{{% /collapse-content %}}

{{% collapse-content title="2\. Configurer les intégrations cloud" level="h4" id="set-up-cloud-integrations" %}}

Les intégrations cloud telles qu'AWS et Google Cloud collectent des données via les API de votre fournisseur cloud. Leur basculement est distinct du basculement DNS.

Configurez chaque intégration prise en charge, y compris ses paramètres et ses identifiants, dans vos organisations principale et secondaire avant tout incident. En fonctionnement normal, Datadog collecte des données uniquement via les intégrations de l'organisation principale.

<div class="alert alert-danger">Le basculement des intégrations cloud vers votre organisation secondaire interrompt toute collecte de données par les intégrations cloud dans votre organisation principale tant qu'elles restent basculées. Ne basculez les intégrations cloud que dans le cadre d'un véritable basculement.</div>

{{% /collapse-content %}}

{{% collapse-content title="3\. Vérifier l'accès et les ressources synchronisées" level="h4" %}}

Une fois la synchronisation en place, confirmez que :

- Vous pouvez accéder à votre organisation secondaire.
- Vos utilisateurs, rôles, dashboards, monitors et configurations de logs ont été copiés depuis votre organisation principale.

{{% /collapse-content %}}

### 3. Configurer le basculement basé sur le DNS {#3-set-up-dns-based-failover}

{{% collapse-content title="1\. Configurer le basculement DNS initié par le client" level="h4" id="set-up-customer-initiated-dns-failover" %}}

Le basculement DNS initié par le client vous donne un contrôle direct sur le moment et le lieu où le basculement se produit, en utilisant un enregistrement DNS que vous possédez. Il s'agit de la méthode recommandée pour déclencher un basculement DDR, car elle ne nécessite aucune coordination avec Datadog au moment du basculement. Si le basculement DNS initié par le client ne convient pas à votre organisation, contactez votre équipe de compte Datadog pour connaître les alternatives.

Le basculement DNS initié par le client fonctionne via une délégation DNS en deux étapes :

- Délégation de Datadog vers votre domaine : `<CUSTOMER>.mrf.datadoghq.com` → `CNAME` → `datadog.<YOUR_DOMAIN>`
- Enregistrement de votre domaine, pointant vers le centre de données actif : `datadog.<YOUR_DOMAIN>` → `CNAME` → `mrf.<DATA_CENTER>.datadoghq.com`

Pour configurer la délégation DNS en deux étapes :

1. Créez un enregistrement `CNAME` (par exemple, `datadog.<YOUR_DOMAIN>`) auprès de votre fournisseur DNS.
1. Faites pointer cet enregistrement vers l'endpoint de votre centre de données Datadog principal. Votre équipe de compte Datadog fournit la liste des endpoints de centre de données disponibles pour votre organisation.
1. Partagez le domaine choisi avec votre équipe de compte Datadog afin que Datadog puisse configurer la délégation `CNAME` initiale de son côté.

{{% /collapse-content %}}

{{% collapse-content title="2\. Configurer les Agents et autres sources de télémétrie" level="h4" id="optimize-dns-configurations" %}}

La vitesse de basculement dépend de la durée de vie (TTL) de votre enregistrement DNS et de la rapidité avec laquelle les Agents et autres sources de télémétrie prennent en compte les changements DNS. Configurez conjointement la mise en cache DNS et la réutilisation des connexions pour aider à respecter votre objectif de temps de récupération (RTO).

1. Configurez vos Agents et autres sources de télémétrie pour utiliser le domaine délégué par Datadog (`<CUSTOMER>.mrf.datadoghq.com`) comme endpoint d'ingestion au lieu d'une [URL de site Datadog][11] standard.
1. Appliquez les [Paramètres recommandés pour le basculement DNS][14] pour configurer la mise en cache DNS et la réutilisation des connexions.
1. Validez la chaîne DNS de bout en bout avec votre équipe de compte Datadog avant de vous y fier lors d'un basculement réel.

{{% /collapse-content %}}

{{% collapse-content title="3\. Tester le basculement DNS" level="h4" %}}

Datadog recommande de valider votre configuration de basculement DNS avec un exercice planifié avant d'en avoir besoin lors d'un incident réel. Ne faites pas basculer les intégrations cloud pendant cet exercice.

1. Mettez à jour votre enregistrement `CNAME` pour qu'il pointe vers l'endpoint du centre de données Datadog secondaire (par exemple, de `mrf.us5.datadoghq.com` à `mrf.us3.datadoghq.com`). Aucune coordination avec Datadog n'est requise pour initier le basculement DNS.
1. Confirmez que la nouvelle télémétrie apparaît dans votre organisation secondaire.
1. Rétablissez la valeur d'origine de votre enregistrement `CNAME` pour effectuer un retour arrière.
1. Confirmez que la transmission de nouvelles données de télémétrie reprend dans votre organisation principale.

Datadog recommande d'effectuer cet exercice au moins une fois par an et après tout changement important apporté à votre fournisseur DNS ou à votre pipeline de télémétrie.

{{% /collapse-content %}}

## Basculer pendant un incident {#fail-over-during-an-incident}

Une fois votre configuration de basculement DNS terminée et testée, vous pouvez effectuer un basculement pendant un incident. Pour effectuer un basculement :

1. Mettez à jour votre enregistrement `CNAME` pour qu'il pointe vers l'endpoint du centre de données Datadog secondaire (par exemple, de `mrf.us5.datadoghq.com` à `mrf.us3.datadoghq.com`). Aucune coordination avec Datadog n'est requise pour initier le basculement DNS.
1. Si vous utilisez des intégrations cloud prises en charge, accédez à {{< ui >}}Disaster Recovery{{< /ui >}} dans votre organisation secondaire et cliquez sur {{< ui >}}Fail over your integrations{{< /ui >}}. Datadog arrête de collecter les données d'intégration dans l'organisation principale et commence à les collecter dans l'organisation secondaire.
1. Confirmez que la nouvelle télémétrie apparaît dans votre organisation secondaire.

Lorsque la région principale est disponible et que vous êtes prêt à revenir, restaurez la valeur d'origine de votre enregistrement `CNAME`. Confirmez que la transmission de nouvelles données de télémétrie reprend dans votre organisation principale.

Si vous avez basculé les intégrations cloud, retournez à {{< ui >}}Disaster Recovery{{< /ui >}} dans votre organisation secondaire et utilisez le même bouton pour faire repasser la collecte des données d'intégration à l'organisation principale. Datadog reprend la collecte dans l'organisation principale et arrête la collecte dans l'organisation secondaire. Confirmez que les nouvelles données d'intégration apparaissent dans votre organisation principale.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/api/latest/organizations/list-your-managed-organizations/
[2]: https://app.datadoghq.com/organization-settings/users
[3]: /fr/account_management/saml/
[4]: /fr/account_management/saml/#just-in-time-jit-provisioning
[5]: https://github.com/DataDog/datadog-sync-cli
[6]: https://github.com/DataDog/datadog-sync-cli#supported-resources
[7]: /fr/account_management/org_settings/service_accounts/
[8]: mailto:success@datadoghq.com
[9]: https://www.datadoghq.com/support/
[10]: https://app.datadoghq.com/signup
[11]: /fr/getting_started/site#access-the-datadog-site
[12]: /fr/account_management/guide/secure-configuration/#audit-and-compliance
[13]: /fr/account_management/api-app-keys#application-keys
[14]: /fr/disaster_recovery/recommended_settings
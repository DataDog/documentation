---
description: Visualisez et analysez votre infrastructure AWS, Azure, GCP, OCI et vSphere
  avec des diagrammes Cloudcraft en direct dans Datadog pour le dépannage, l'analyse
  de sécurité et l'optimisation des coûts.
further_reading:
- link: https://www.datadoghq.com/blog/cloud-architecture-diagrams-cost-compliance-cloudcraft-datadog/
  tag: Blog
  text: Planifiez de nouvelles architectures et suivez votre empreinte cloud avec
    Cloudcraft (Standalone)
- link: https://www.datadoghq.com/blog/introducing-cloudcraft/
  tag: Blog
  text: Créez des visualisations riches et à jour de votre infrastructure AWS avec
    Cloudcraft dans Datadog
- link: https://www.datadoghq.com/blog/cloudcraft-security/
  tag: Blog
  text: Identifiez et hiérarchisez visuellement les risques de sécurité à l'aide de
    Cloudcraft
title: Cloudcraft dans Datadog
---
## Présentation {#overview}

Cloudcraft offre un outil de visualisation en direct, puissant et en lecture seule, pour l'architecture cloud, vous permettant d'explorer, d'analyser et de gérer votre infrastructure en toute simplicité. À ne pas confondre avec la [documentation Cloudcraft autonome][1], ce guide présente les fonctionnalités, la configuration et les cas d'utilisation de Cloudcraft *dans Datadog*, en détaillant ses avantages pour divers profils d'utilisateurs et en soulignant ses principales caractéristiques et capacités.

<div class="alert alert-info">Cette documentation s'applique au produit Cloudcraft <em>dans Datadog</em>. Pour plus d'informations sur le produit Cloudcraft (Standalone), veuillez consulter la documentation <a href="/cloudcraft">Cloudcraft (Standalone)</a>.</div>

La fonctionnalité principale de Cloudcraft est sa capacité à générer des diagrammes d'architecture détaillés. Ces diagrammes représentent visuellement les ressources AWS, Azure, GCP, OCI et vSphere, vous permettant d'explorer et d'analyser vos environnements. Les diagrammes de Cloudcraft sont optimisés pour la clarté et la performance, offrant une interface intuitive pour naviguer dans les déploiements à grande échelle. Cela aide les équipes à :

- Remonter aux causes profondes des incidents grâce aux dépendances de l'infrastructure.
- Déterminer si l'infrastructure est la cause d'un incident, comme un trafic inter-régional provoquant de la latence ou une augmentation des coûts. 
- Analyser et corriger les erreurs de configuration de sécurité les plus pertinentes.
- Intégrer de nouveaux membres dans l'équipe.
- Réduire le MTTR des incidents et accélérer les tâches de gouvernance proactive en simplifiant la navigation dans l'infrastructure.

{{< img src="datadog_cloudcraft/cloudcraft_with_gcp_tab_2.mp4" alt="Vidéo montrant un diagramme Cloudcraft avec la superposition Security. Une instance EC2 est sélectionnée, ce qui ouvre un mini-panneau, puis View Full Details ouvre le panneau latéral. Dans la section Security du panneau latéral, les erreurs de configuration sont listées. Un clic sur le bouton Investigate situé à côté d'une erreur de configuration ouvre un panneau présentant les détails de cette erreur, une section Next Steps avec des options de remédiation et un Context Graph." video=true >}}

## Prérequis {#prerequisites}

{{< tabs >}}
{{% tab "AWS" %}}

- Pour accéder à Cloudcraft dans Datadog, vous avez besoin de `cloudcraft_read` [l'autorisation](#permissions).
- [Resource collection][2] doit être activée pour vos comptes AWS.
- Pour une expérience optimale, Datadog recommande vivement d'utiliser la politique [`SecurityAudit`][5] gérée par AWS, ou la politique [`ReadOnlyAccess`][6] plus permissive.

- La visualisation du contenu sur la [Security overlay][10] nécessite l'activation de produits supplémentaires :
  - Pour afficher les erreurs de configuration de sécurité et les risques liés à l'identité, [Cloud Security][3] doit être activé.
  - Pour afficher les données sensibles, [Sensitive Data Scanner][12] doit être activé. Pour qu'un utilisateur puisse activer la couche, il doit disposer de l'autorisation [`data_scanner_read`][13].

**Remarque** : Cloudcraft s'adapte aux autorisations restrictives en excluant les ressources inaccessibles. Par exemple, si vous n'accordez pas l'autorisation de lister les compartiments S3, le diagramme exclut ces compartiments. Si des autorisations bloquent certaines ressources, une alerte s'affiche dans l'interface utilisateur.

<div class="alert alert-warning">
L'activation de la collecte de ressources peut avoir une incidence sur vos coûts AWS CloudWatch. Pour éviter ces frais, désactivez les métriques {{< ui >}}Usage{{< /ui >}} dans l'onglet {{< ui >}}Metric Collection{{< /ui >}} de <a href="https://app.datadoghq.com/integrations/amazon-web-services">Datadog AWS Integration</a>.
</div>

{{< img src="/infrastructure/resource_catalog/aws_usage_toggle.png" alt="Le service Usage mis en évidence dans l'onglet Metric Collection de la tuile d'intégration AWS" style="width:100%;" >}}

[2]: /fr/integrations/amazon_web_services/#resource-collection
[3]: /fr/security/cloud_security_management
[5]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/SecurityAudit.html
[6]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/ReadOnlyAccess.html
[10]: /fr/datadog_cloudcraft/overlays#security
[12]: /fr/security/sensitive_data_scanner
[13]: /fr/account_management/rbac/permissions/#compliance

{{% /tab %}}
{{% tab "Azure" %}}

- Pour accéder à Cloudcraft dans Datadog, vous avez besoin de `cloudcraft_read` [l'autorisation](#permissions).
- Vous avez besoin du rôle Datadog Admin Role ou de tout rôle disposant de l'autorisation `azure_configurations_manage`. Consultez les instructions de [configuration Azure][16] pour plus d'informations.  

- Activez la [collecte de ressources][14] pour vos comptes Azure :
  1. Accédez à [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Azure{{< /ui >}}][15].
  2. Ajoutez votre abonnement Azure en sélectionnant {{< ui >}}\+ Add New App Registration{{< /ui >}} s'il n'a pas déjà été ajouté.
  3. Sélectionnez l'enregistrement d'application contenant votre abonnement Azure.
  4. Sous l'onglet {{< ui >}}Resource Collection{{< /ui >}}, assurez-vous que le commutateur {{< ui >}}Enable Resource Collection{{< /ui >}} est activé.

- L'affichage du contenu sur la [Security overlay][10] nécessite l'activation de produits supplémentaires :
  - Pour afficher les erreurs de configuration de sécurité et les risques liés aux identités, [Cloud Security][3] doit être activé.

[3]: /fr/security/cloud_security_management
[10]: /fr/datadog_cloudcraft/overlays#security
[14]: /fr/getting_started/integrations/azure/
[15]: https://app.datadoghq.com/integrations/azure
[16]: /fr/integrations/guide/azure-manual-setup/?tab=azurecli#setup

{{% /tab %}}
{{% tab "GCP" %}}

- Pour accéder à Cloudcraft dans Datadog, vous avez besoin de `cloudcraft_read` [l'autorisation](#permissions).
- Activez la [collecte de ressources][17] pour vos comptes GCP :
  1. Dans Datadog, accédez à {{< ui >}}Datadog Setup{{< /ui >}} > {{< ui >}}Integration Catalog{{< /ui >}} > {{< ui >}}Google Cloud{{< /ui >}}.
  2. Cliquez sur le nom de votre projet, puis sélectionnez {{< ui >}}Resource Collection{{< /ui >}}.
  3. Activez le commutateur {{< ui >}}Enable Resource Collection{{< /ui >}}.

- L'affichage du contenu sur la [Security overlay][10] nécessite l'activation de produits supplémentaires :
  - Pour afficher les erreurs de configuration de sécurité et les risques liés aux identités, [Cloud Security][3] doit être activé.

**Remarque** : la vue Cost de [Cloud Cost Management][11] et les données sensibles dans la Security overlay ne sont pas disponibles pour les comptes GCP. La vue CCM Recommendations est prise en charge.

[3]: /fr/security/cloud_security_management
[10]: /fr/datadog_cloudcraft/overlays#security
[11]: /fr/datadog_cloudcraft/overlays/ccm/
[17]: /fr/integrations/google_cloud_platform/#resource-changes-collection
[18]: https://app.datadoghq.com/integrations/google-cloud-platform
[19]: /fr/datadog_cloudcraft/overlays#observability

{{% /tab %}}
{{% tab "OCI" %}}

- Pour accéder à Cloudcraft dans Datadog, vous avez besoin de `cloudcraft_read` [l'autorisation](#permissions).
- Ajoutez votre location OCI à l'[intégration Oracle Cloud Infrastructure][20] et activez la [collecte de ressources][21].

- L'affichage du contenu sur la [Security overlay][10] nécessite l'activation de produits supplémentaires :
  - Pour afficher les erreurs de configuration de sécurité et les risques liés aux identités, [Cloud Security][3] doit être activé.

[3]: /fr/security/cloud_security_management
[10]: /fr/datadog_cloudcraft/overlays#security
[20]: /fr/integrations/oracle_cloud_infrastructure/
[21]: /fr/integrations/oracle_cloud_infrastructure/#resource-collection

{{% /tab %}}
{{% tab "vSphere" %}}

- Pour accéder à Cloudcraft dans Datadog, vous avez besoin de `cloudcraft_read` [l'autorisation](#permissions).
- Le Datadog Agent doit être installé dans votre environnement vSphere. La vérification vSphere est incluse dans le package du Datadog Agent.
- L'[intégration vSphere][22] doit être activée et configurée.

**Remarque** : Seules les superpositions Infrastructure et Monitors sont disponibles pour les comptes vSphere.

[22]: /fr/integrations/vsphere/

{{% /tab %}}
{{< /tabs >}}

## Mise en route {#getting-started}

Pour commencer à utiliser Cloudcraft, suivez les étapes suivantes :
1. Accédez à [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Resources{{< /ui >}} > {{< ui >}}Cloudcraft{{< /ui >}}][7]. 
2. Un diagramme en temps réel des ressources est affiché dans votre environnement.

**Remarque** : si votre environnement contient plus de 10 000 ressources, filtrez le diagramme par compte, région ou tags pour l'afficher.

{{< img src="datadog_cloudcraft/getting_started_5.png" alt="Démarrer avec Cloudcraft, afficher une liste de ressources pour le compte et la région sélectionnés" style="width:100%;" >}}

<div class="alert alert-tip">Les noms des comptes fournisseurs dans les menus déroulants proviennent de leurs tuiles d'intégration respectives :
<ul>
<li><strong>AWS</strong> : Le nom {{< ui >}}Account{{< /ui >}} provient de vos tags de compte AWS dans la tuile d'intégration AWS.</li>
<li><strong>Azure</strong> : Le nom {{< ui >}}Subscription{{< /ui >}} provient du nom de l'abonnement dans la liste des abonnements gérés de votre tuile d'intégration Azure.</li>
<li><strong>GCP</strong> : Le menu déroulant {{< ui >}}Project{{< /ui >}} liste vos ID de projet GCP à partir de la tuile d'intégration Google Cloud.</li>
<li><strong>OCI</strong> : Le nom {{< ui >}}Tenancy{{< /ui >}} provient de votre compte locataire dans la tuile d'intégration Oracle Cloud Infrastructure.</li>
</ul>
</div>

### Group By {#group-by}

Avec Group By, Cloudcraft divise votre diagramme en sections distinctes selon les différents types de regroupement. Cette fonctionnalité offre une perspective claire et organisée de vos ressources, ce qui est particulièrement utile pour visualiser des environnements cloud complexes.

Cliquez sur {{< ui >}}Full Map Controls{{< /ui >}} en bas du diagramme pour afficher les options {{< ui >}}Group by{{< /ui >}} disponibles. Cliquez sur l'icône en forme d'œil d'un regroupement, tel que VPC ou Region, pour l'afficher ou le masquer, ainsi que les couches Network ACL (Network Access Control List), Security Group et Subnet. Pour grouper par tag, cliquez sur {{< ui >}}\+ Tags{{< /ui >}}.

{{< img src="datadog_cloudcraft/cloudcraft_group_by_with_network_acl_3.png" alt="Fonctionnalité Group By dans Cloudcraft, avec le menu Group By mis en évidence." >}}

#### Grouper par tags {#group-by-tags}

Vous pouvez grouper les ressources par tags AWS et Azure, tels que app, service, team ou cost center, pour organiser votre vue par équipe ou par charge de travail. Lors du regroupement par tags, des étiquettes codées par couleur sont affichées sur chaque groupe. Lors du regroupement par le tag `service`, un bloc surélevé est affiché pour indiquer visuellement le regroupement de services.

**Remarque** : le regroupement par tags est pris en charge pour les tags AWS, les tags Azure, les labels GCP, les tags OCI et les tags vSphere. Les tags du Datadog Agent (par exemple, les tags `env` ou `team` configurés localement) ne sont pas pris en charge.

{{< img src="datadog_cloudcraft/cloudcraft_group_by_with_team_tags_3.png" alt="Page d'accueil de Cloudcraft avec Group By mis en évidence et un regroupement par Team" >}}

### Vues enregistrées {#saved-views}

Les vues enregistrées vous permettent de sauvegarder sur votre diagramme des filtres spécifiques qui sont les plus importants pour vous, facilitant ainsi le dépannage grâce à des requêtes ciblées sur vos comptes, régions, environnements et ressources.

Pour appliquer une vue enregistrée à votre diagramme :

- Accédez à [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Resources{{< /ui >}} > {{< ui >}}Cloudcraft{{< /ui >}}][7]. Sélectionnez un ou plusieurs comptes, régions et ressources. Appliquez les filtres souhaités à votre vue enregistrée, puis cliquez sur {{< ui >}}\+Save as new view{{< /ui >}}.
- Cliquez sur {{< ui >}}Views{{< /ui >}} en haut à gauche de la vue du diagramme et sélectionnez la vue enregistrée souhaitée. Le diagramme se met automatiquement à jour pour refléter la vue choisie.

{{< img src="datadog_cloudcraft/saved_views_2.png" alt="Capture d'écran des vues enregistrées" style="width:50%;" >}}

### Explorer les ressources {#explore-resources}

Utilisez la fonction de zoom pour identifier les ressources les plus critiques. À mesure que vous zoomez, des noms de ressources supplémentaires deviennent visibles. Un clic sur une ressource ouvre un mini-panneau contenant des informations de base. Dans le mini-panneau, cliquez sur {{< ui >}}View Full Details{{< /ui >}} pour ouvrir un panneau latéral contenant des données d'observabilité, de coût et de sécurité, ainsi que des liens croisés vers d'autres produits Datadog pertinents.

{{< img src="datadog_cloudcraft/cloudcraft_with_security_4.mp4" alt="Vidéo montrant un zoom sur un diagramme Cloudcraft, un clic sur un compartiment S3 pour ouvrir son mini-panneau et un clic sur View Full Details pour ouvrir le panneau latéral avec les résultats de sécurité du compartiment" video=true >}}

#### Bascule de projection {#projection-toggle}

Basculez la projection de 3D (par défaut) à 2D pour visualiser vos ressources en vue de dessus.

{{< img src="datadog_cloudcraft/cloudcraft_2D_4.png" alt="Page d'accueil de Cloudcraft avec la bascule 2D activée" >}}

### Filtrage et recherche {#filtering-and-search}

Les diagrammes peuvent être filtrés par tags, tels que team, application ou service, ce qui vous permet de vous concentrer sur les ressources pertinentes tout en conservant le contexte grâce aux ressources connectées. De plus, Cloudcraft fournit une puissante fonctionnalité de recherche et de mise en surbrillance, facilitant la localisation de ressources spécifiques ou de groupes de ressources.

Dans {{< ui >}}Full Map Controls{{< /ui >}}, cliquez sur le menu {{< ui >}}\+ Filter{{< /ui >}} pour filtrer vos ressources par des tags courants tels que service, team ou region, entre autres. De plus, cliquez sur l'option {{< ui >}}More Filters{{< /ui >}} pour filtrer par tags AWS et Azure, tags personnalisés et tags Terraform. L'option de filtrage recharge le diagramme pour n'afficher que l'infrastructure qui correspond aux critères de filtrage.

### Rechercher et mettre en surbrillance {#search-and-highlight}

Utilisez la barre de recherche pour localiser des ressources sur le diagramme par nom, ID ou tag. Cette fonctionnalité est efficace pour trouver des ressources spécifiques au sein de votre architecture cloud. Elle met en surbrillance les critères de recherche dans le diagramme, sans créer de nouveau diagramme, en grisant les éléments qui ne correspondent pas aux critères de recherche.

{{< img src="datadog_cloudcraft/search_highlight_6.mp4" alt="Vidéo montrant la fonctionnalité de recherche et de mise en surbrillance dans Cloudcraft" video=true >}}

## Autorisations {#permissions}

Pour accéder à Cloudcraft dans Datadog, vous avez besoin de l'autorisation `cloudcraft_read`. Cette autorisation est incluse par défaut dans le rôle Datadog Read Only. Si votre organisation utilise des rôles personnalisés, ajoutez cette autorisation au rôle approprié. Pour plus d'informations sur la gestion des autorisations, consultez la [documentation RBAC][14].

## Étapes suivantes {#next-steps}

Apprenez à naviguer entre les [superpositions intégrées][4] pour visualiser votre architecture sous différents angles. Chaque superposition est conçue pour répondre à des objectifs opérationnels spécifiques, tels que :

- [Infrastructure][8] : vue de haut niveau des services et des ressources.
- [Agent][9] : indique sur quels hôtes l'Agent est installé et quelles fonctionnalités d'observabilité sont activées.
- [Security][10] : visibilité sur IAM, les pare-feu et les groupes de sécurité.
- [Cloud Cost Management][11] : suivez et optimisez les dépenses liées aux ressources.
- [APM][15] : visualisez les traces distribuées entre les ressources cloud (AWS uniquement, Preview).

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/cloudcraft
[2]: /fr/integrations/amazon_web_services/#resource-collection
[3]: /fr/security/cloud_security_management
[4]: /fr/datadog_cloudcraft/overlays
[5]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/SecurityAudit.html
[6]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/ReadOnlyAccess.html
[7]: https://app.datadoghq.com/cloud-maps
[8]: /fr/datadog_cloudcraft/overlays#infrastructure
[9]: /fr/datadog_cloudcraft/overlays#observability
[10]: /fr/datadog_cloudcraft/overlays#security
[11]: /fr/datadog_cloudcraft/overlays/ccm/
[12]: /fr/security/sensitive_data_scanner
[13]: /fr/account_management/rbac/permissions/#compliance
[14]: /fr/account_management/rbac/permissions/#infrastructure
[15]: /fr/datadog_cloudcraft/overlays/apm/
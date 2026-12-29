---
aliases:
- /fr/security/identity_risks/
further_reading:
- link: /security/cloud_security_management/
  tag: Documentation
  text: En savoir plus sur Cloud Security
- link: /security/cloud_security_management/setup
  tag: Documentation
  text: Configuration de Cloud Security
- link: https://www.datadoghq.com/blog/datadog-ciem/
  tag: Blog
  text: Trouvez et corrigez les risques liés à l'identité avec Datadog CIEM
- link: /integrations/jira/
  tag: Documentation
  text: En savoir plus sur l'intégration Jira
- link: /actions/workflows/
  tag: Documentation
  text: En savoir plus sur Workflow Automation
- link: https://www.datadoghq.com/blog/datadog-ciem-aws-iam-access-analyzer/
  tag: Blog
  text: Identifiez et corrigez les lacunes en matière d'autorisations dans AWS avec
    Datadog CIEM et AWS IAM Access Analyzer
- link: https://www.datadoghq.com/blog/detect-cross-account-risks-aws/
  tag: Blog
  text: Détectez les risques d'accès inter-comptes dans AWS avec Datadog
title: Risques liés à l'identité dans Cloud Security
---
Cloud Security Identity Risks est un produit de Cloud Infrastructure Entitlement Management (CIEM) qui vous aide à atténuer les risques liés aux droits d'accès dans vos environnements cloud. Il analyse en continu votre infrastructure cloud et détecte des problèmes tels que les privilèges administratifs persistants, les escalades de privilèges, les lacunes en matière d'autorisations, les rayons d'impact importants et les accès inter-comptes. Il vous permet également de résoudre de manière proactive les risques liés à l'identité en continu pour aider à protéger votre infrastructure cloud contre les attaques basées sur IAM. Pour accélérer la remédiation, il suggère des [politiques réduites](#remediate-identity-risks), des remédiations basées sur [Workflow Automation][3], ainsi que des liens directs vers les consoles cloud.

<div class="alert alert-info">Cloud Security Identity Risks est disponible pour AWS, Azure et GCP.</div>

Identity Risks utilise des [intégrations cloud][5] pour collecter des données sur les identités et les autorisations cloud. Il n'utilise pas Agentless Scanning ni Unified Datadog Agent. Consultez [Couverture de Cloud Security et méthodes de collecte de données][6] pour comparer les méthodes de collecte de données.

## Examiner les risques liés à l'identité {#review-identity-risks}

Les détections de Cloud Security Identity Risk incluent les utilisateurs, les rôles, les groupes, les politiques, les instances EC2 et les fonctions Lambda. Examinez les risques liés à l'identité actifs de votre organisation sur la [page des résultats Identity Risks][1].
- Utilisez la barre de recherche par requête ou le panneau des facettes pour filtrer des types spécifiques de risques liés à l'identité. 
- À côté de {{< ui >}}Group by{{< /ui >}}, regroupez les risques liés à l'identité par {{< ui >}}Identity Risks{{< /ui >}}, {{< ui >}}Resources{{< /ui >}} ou {{< ui >}}Teams{{< /ui >}} (ou {{< ui >}}None{{< /ui >}} pour afficher les risques liés à l'identité individuellement), afin de pouvoir hiérarchiser vos efforts de remédiation en conséquence.
- Survolez {{< ui >}}Views{{< /ui >}}, puis sélectionnez une vue existante à appliquer, ou cliquez sur {{< ui >}}Save as new view{{< /ui >}} pour utiliser à nouveau vos paramètres d'explorateur à l'avenir.
- Sélectionnez un risque lié à l'identité pour afficher jusqu'à cinq ressources affectées, ou cliquez sur {{< ui >}}View All{{< /ui >}} pour toutes les afficher. Sélectionnez une ressource pour afficher des détails supplémentaires dans un panneau latéral.

{{< img src="security/identity_risks/identity_risks_explorer_6.png" alt="Page des résultats des risques liés à l'identité de Cloud Security" width="100%">}}

## Remédier aux risques liés à l'identité {#remediate-identity-risks}

Pour des informations détaillées et une aide à la remédiation, cliquez sur l'onglet {{< ui >}}Remediation{{< /ui >}}. Dans l'exemple suivant, l'onglet {{< ui >}}Remediation{{< /ui >}} montre l'utilisation des autorisations provisionnées.

{{< img src="security/identity_risks/side_panel_remediation_tab_1.png" alt="L'onglet Remediation du panneau latéral des risques liés à l'identité montre l'utilisation des autorisations provisionnées" width="100%">}}

- Pour remédier au risque lié à l'identité, vous pouvez :
  - Cliquez sur {{< ui >}}Fix in \<cloud provider\>{{< /ui >}} pour mettre à jour la ressource directement dans la console de votre fournisseur cloud.
  - Utilisez [Workflow Automation][3] pour créer des workflows automatisés pour les risques liés à l'identité (avec ou sans intervention humaine).
  - Pour les ressources Terraform prises en charge :
    - Localisez le fichier et la ligne où se trouve le risque lié à l'identité et identifiez les propriétaires du code.
    - Générez une pull request dans GitHub avec les modifications de code qui corrigent la mauvaise configuration sous-jacente.
- Pour créer un ticket Jira et l'attribuer à une équipe, cliquez sur {{< ui >}}Add Jira issue{{< /ui >}}. Consultez [Ticketing Integrations][2] pour plus d'informations.
- Pour afficher une politique réduite suggérée basée sur l'utilisation réelle, cliquez sur {{< ui >}}View Suggested Policy{{< /ui >}}. Ensuite, vous pouvez cliquer sur {{< ui >}}Edit Policy in \<cloud provider\>{{< /ui >}} pour appliquer les modifications suggérées :

  {{< img src="security/identity_risks/downsized_policy_3.png" alt="Examiner les suggestions de réduction d'une politique dans la boîte de dialogue Suggested downsized policy" width="100%">}}

## Obtenir une visibilité sur l'accès aux ressources à risque {#gain-visibility-into-at-risk-resource-access}

Dans Misconfigurations, Identity Risks et Security Inbox, vous pouvez cliquer sur l'onglet {{< ui >}}Access Insights{{< /ui >}} pour voir :
- Les entités auxquelles la ressource peut accéder dans l'ensemble de vos comptes
- Quels principaux peuvent accéder directement ou indirectement à la ressource

Cet exemple montre toutes les identités auxquelles cet utilisateur AWS IAM peut accéder :

{{< img src="security/csm/access_insights_3.png" alt="Le panneau Access Insights, affichant une liste d'utilisateurs AWS IAM présentant d'importants écarts d'autorisations" width="100%">}}

Dans la section {{< ui >}}What can this resource access?{{< /ui >}}, vous pouvez :
- Voir le compte associé à chaque entité, ainsi que des détails sur le type d'accès
- Rechercher des entités, ou les filtrer par type d'entité ou par compte
- Voir une liste de politiques exclues
- Utilisez les onglets {{< ui >}}All{{< /ui >}}, {{< ui >}}Direct Access{{< /ui >}} et {{< ui >}}Indirect Access{{< /ui >}} pour filtrer les entités affichées dans le tableau
- Cliquez sur le menu déroulant {{< ui >}}Actions{{< /ui >}} à côté d'une entité pour la voir dans Resource Catalog ou pour mettre à jour sa configuration dans la console AWS IAM

Dans la section {{< ui >}}Who can access this resource?{{< /ui >}}, vous pouvez :
- Voir les risques associés à chaque principal dans la colonne {{< ui >}}Risks{{< /ui >}}, ainsi que le type d'{{< ui >}}Path{{< /ui >}} que le principal peut effectuer (direct ou indirect) pour accéder à la ressource
- Filtrer les principaux par nom, type, accessibilité publique ou accès administratif
- Utilisez les onglets {{< ui >}}All{{< /ui >}}, {{< ui >}}Direct Access{{< /ui >}} et {{< ui >}}Indirect Access{{< /ui >}} pour filtrer les principaux affichés dans le tableau
- Cliquez sur le menu déroulant {{< ui >}}Actions{{< /ui >}} à côté d'un principal pour le voir dans Resource Catalog, ou mettre à jour sa configuration dans la console AWS IAM


## Intégration d'AWS IAM Access Analyzer {#aws-iam-access-analyzer-integration}

Datadog CIEM s'intègre à [AWS IAM Access Analyzer][4], en utilisant les résultats d'accès inutilisés d'Access Analyzer pour recommander des politiques réduites et enrichir les détections d'écarts d'autorisations.

Vous pouvez également utiliser cette intégration pour étendre la période au-delà des détections habituelles d'écarts d'autorisations de Datadog, qui couvrent 90 jours. Vous pouvez configurer Access Analyzer pour analyser une période plus longue (par exemple, 180 ou 360 jours) et voir les résultats correspondants dans Identity Risks.

<div class="alert alert-info">
Si vous activez AWS IAM Access Analyzer pour la première fois :
  <ul>
    <li>L'utilisation de ce service entraîne des coûts AWS supplémentaires.</li>
    <li>Il peut s'écouler jusqu'à deux heures avant que les insights d'AWS IAM Access Analyzer ne soient disponibles dans Datadog.</li>
  </ul>
</div>

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/identities
[2]: /fr/security/ticketing_integrations/?tab=jira
[3]: /fr/security/cloud_security_management/review_remediate/workflows/
[4]: /fr/integrations/iam-access-analyzer/
[5]: /fr/security/cloud_security_management/setup/cloud_integrations/
[6]: /fr/security/cloud_security_management/setup/coverage_data_collection_methods/
---
description: Attribuez des utilisateurs Datadog aux constatations de sécurité pour
  gérer la responsabilité du triage dans Cloud Security, Code Security, App and API
  Protection et Workload Protection.
further_reading:
- link: /security/ticketing_integrations/
  tag: Documentation
  text: Gérer les constatations de sécurité avec des outils tiers de gestion des tickets
- link: /incident_response/case_management/
  tag: Documentation
  text: Case Management
products:
- icon: cloud-security-management
  name: Cloud Security
  url: /security/cloud_security_management/
- icon: security-code-security
  name: Code Security
  url: /security/code_security/
- icon: app-sec
  name: Protection des applications et des API
  url: /security/application_security/
- icon: cloud-security-management
  name: Workload Protection
  url: /security/workload_protection/
site_support_id: case_management
title: Gestion des personnes assignées
---
{{< product-availability >}}

La gestion des responsables vous permet d'attribuer un utilisateur Datadog directement à une constatation de sécurité pour établir la responsabilité pendant le triage. Vous pouvez attribuer un utilisateur sans créer au préalable un [Case][1] ou un ticket tiers.

Si une constatation est liée à un Case ou à un ticket, le responsable de la constatation et le responsable du Case ou du ticket lié restent synchronisés. Les Cases et les tickets restent facultatifs.

## Produits pris en charge {#supported-products}

Vous pouvez attribuer des utilisateurs aux constatations dans les produits suivants :

- [Cloud Security][2]
- [Code Security][3]
- [App and API Protection][4]
- [Workload Protection][5]

## Attribuer un utilisateur à une constatation {#assign-a-user-to-a-finding}

Vous pouvez attribuer un utilisateur depuis le Findings Explorer, le panneau latéral de la constatation ou la page de détail de la constatation :

1. Ouvrez une constatation ou survolez une constatation dans l'explorateur.
2. Dans le {{< ui >}}Assignee{{< /ui >}}contrôle , sélectionnez un utilisateur Datadog.

{{< img src="security/assignee_management/assign_finding.png" alt="Le contrôle Assignee sur une constatation avec un utilisateur Datadog sélectionné" responsive="true" style="width:100%;">}}

Pour désattribuer une constatation, ouvrez le {{< ui >}}Assignee{{< /ui >}}contrôle  et effacez l'utilisateur sélectionné.

{{< img src="security/assignee_management/unassign_finding.png" alt="Effacement de l'utilisateur sélectionné dans le contrôle Assignee pour désattribuer une constatation" responsive="true" style="width:100%;">}}

## Attribuer plusieurs constatations à la fois {#assign-multiple-findings-at-once}

Pour attribuer un utilisateur à plusieurs constatations en une seule action :

1. Dans le Findings Explorer, sélectionnez jusqu'à 100 constatations.
2. Cliquez sur {{< ui >}}Assign{{< /ui >}} et sélectionnez un utilisateur Datadog.
3. Si certaines constatations sélectionnées ont déjà un responsable, choisissez comment les traiter :
   - {{< ui >}}Exclude Vulnerabilities with Existing Assignees{{< /ui >}} : ignorer les constatations qui ont déjà un responsable.
   - {{< ui >}}Override Existing Assignees{{< /ui >}} : réassigner toutes les constatations sélectionnées au nouvel utilisateur.

   {{< img src="security/assignee_management/bulk_assign_options.png" alt="Boîte de dialogue d'attribution groupée avec des options pour exclure les vulnérabilités ayant déjà un responsable ou pour remplacer les responsables existants" responsive="true" style="width:100%;">}}
4. Si des constatations sélectionnées sont liées à des tickets partagés, Datadog vous avertit que la réassignation met à jour le responsable du ticket et affecte toutes les constatations liées à ces tickets.

   {{< img src="security/assignee_management/bulk_assign_shared_ticket_warning.png" alt="Avertissement indiquant que la réassignation de constatations liées à des tickets partagés met à jour le responsable du ticket et toutes les constatations liées" responsive="true" style="width:100%;">}}
5. Confirmez pour appliquer l'attribution.

## Responsables, Cases et tickets {#assignees-cases-and-tickets}

L'attribution fonctionne indépendamment des Cases, et le responsable de la constatation ainsi que le responsable de tout Case ou ticket lié restent synchronisés.

### Synchronisation bidirectionnelle {#bidirectional-sync}

Lorsque la [synchronisation bidirectionnelle][6] est configurée, l'attribution ou le retrait du responsable d'une constatation liée à un Case ou à un ticket met également à jour le responsable du Case ou du ticket lié. Les changements de responsable effectués dans l'outil externe sont répercutés sur la constatation.

La synchronisation des responsables est prise en charge pour Jira et Linear. Les responsables des tickets ServiceNow ne sont pas synchronisés.

### Report du responsable lors de la création d'un Case {#case-creation-carryover}

Lorsque vous créez un Case pour une constatation qui a déjà un responsable, ce responsable est reporté sur le nouveau Case.

### Priorité du responsable {#assignee-precedence}

Le responsable de la constatation est déterminé comme suit :

| Action | Résultat pour le responsable de la constatation |
|--------|--------------------------|
| Créer un Case pour la constatation | Le responsable de la constatation est reporté sur le Case. |
| Joindre un Case qui a un responsable | Le responsable du Case est prioritaire. |
| Joindre un Case sans responsable | Le responsable de la constatation est conservé. |
| Détacher ou supprimer le Case | Le responsable de la constatation est conservé. |

### Autorisations pour les Cases et tickets liés {#permissions-for-linked-cases-and-tickets}

La mise à jour du responsable d'un Case ou d'un ticket lié est soumise aux autorisations du [projet Case Management][7]. Si vous ou le responsable cible n'êtes pas autorisés à accéder au projet du Case, Datadog attribue tout de même la constatation, laisse le responsable du Case inchangé et vous informe que le Case n'a pas été mis à jour.

### Tickets partagés {#shared-tickets}

Lorsque plusieurs constatations sont liées à un même ticket, attribuer ou retirer le responsable d'une constatation met à jour le ticket et toutes les autres constatations liées à ce ticket.

## Facette Assignee {#assignee-facet}

La facette suivante est disponible pour filtrer les constatations par responsable :

- {{< ui >}}Assignee{{< /ui >}} : le nom de l'utilisateur assigné.

Vous pouvez interroger cette facette et créer des dashboards avec celle-ci.

## Autorisations {#permissions}

Pour attribuer ou retirer le responsable de constatations, vous devez disposer de l'autorisation `security_monitoring_findings_write` ou `appsec_vm_write`. Consultez [Role Based Access Control][8] pour plus d'informations sur les rôles par défaut de Datadog et les autorisations de contrôle d'accès granulaire basé sur les rôles.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/incident_response/case_management/
[2]: https://app.datadoghq.com/security/compliance
[3]: https://app.datadoghq.com/security/code-security
[4]: https://app.datadoghq.com/security/appsec/inventory/finding
[5]: https://app.datadoghq.com/security/workload-protection/findings
[6]: /fr/security/ticketing_integrations/#bidirectional-ticket-syncing
[7]: /fr/incident_response/case_management/projects/
[8]: /fr/account_management/rbac/permissions/#cloud-security-platform
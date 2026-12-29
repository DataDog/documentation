---
description: Accordez à votre inscription d'application Azure des autorisations pour
  l'API Microsoft Graph afin que l'intégration Datadog-Azure puisse récupérer les
  détails du locataire.
further_reading:
- link: /integrations/azure/
  tag: Documentation
  text: Intégration Datadog-Azure
title: Autorisations de l'API Microsoft Graph pour la surveillance d'Azure
---
Pour récupérer les détails de l'inscription d'application Azure, l'[intégration Datadog-Azure][1] nécessite un accès à l'[API Microsoft Graph][2], qui est interrogée au niveau du locataire.

**Remarque** : Sur la vignette d'intégration Azure dans Datadog, s'il existe plusieurs inscriptions d'application (ID client) utilisées pour le même locataire, vous n'avez besoin d'autorisations que sur une seule inscription d'application.

## Configuration {#setup}

1. Dans votre portail Azure, accédez à la page **App registrations**. Cliquez sur l'inscription d'application que vous souhaitez modifier.
2. Dans la barre latérale gauche, sous la section _Manage_, cliquez sur **API permissions**. 
3. Cliquez sur **+ Add a permission**.
4. Dans le panneau qui s'ouvre, sélectionnez **Microsoft Graph**.
5. Sur la page suivante, sélectionnez **Application permissions**. Ensuite, sous _Select permissions_, recherchez et activez chacune des autorisations suivantes. 
   - `AdministrativeUnit.Read.All`
   - `Application.Read.All`
   - `AuditLog.Read.All`
   - `Directory.Read.All`
   - `Domain.Read.All`
   - `EntitlementManagement.Read.All`
   - `Group.Read.All`
   - `Policy.Read.All`
   - `PrivilegedAssignmentSchedule.Read.AzureADGroup`
   - `PrivilegedEligibilitySchedule.Read.AzureADGroup`
   - `RoleManagement.Read.All`
   - `User.Read.All`
     
   Cochez la case à gauche, puis cliquez sur le bouton **Add permissions** en bas pour ajouter chaque autorisation.
   {{< img src="integrations/guide/azure-graph-api-permissions/permission-select-1.png" alt="Volet d'ajout d'autorisations pour l'API Microsoft Graph. L'option Application permissions est sélectionnée. Dans la section Select permissions, un utilisateur a saisi Application.Read.All. Dans la section ci-dessous, sous Application (1), l'autorisation Application.Read.All apparaît à côté d'une case cochée.">}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/integrations/azure
[2]: https://learn.microsoft.com/en-us/graph/permissions-reference
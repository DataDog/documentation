---
description: Publiez des dégradations et planifiez des fenêtres de maintenance pour
  communiquer leur impact sur le service via une page de statut.
further_reading:
- link: /incident_response/status_pages/
  tag: Documentation
  text: Pages de statut Datadog
title: Avis
---
Les avis sont des messages publiés sur une page de statut pour communiquer l'état du système. Les pages de statut prennent en charge deux types d'avis : les **dégradations** pour un impact sur le service imprévu et les **fenêtres de maintenance** pour un downtime planifié.

{{< img src="incident_response/status_pages/select_notice_type_status_page.png" alt="Sélecteur de type d'avis de page de statut avec des options de dégradation et de maintenance planifiée" style="width:60%;" >}}

## Publier une dégradation {#publish-a-degradation}

{{< img src="incident_response/status_pages/shopist_status_page_degradations2.png" alt="Exemple de page de statut montrant des composants de service subissant une dégradation" style="width:100%;" >}}

Les avis de dégradation communiquent les **impacts sur le service imprévus**, tels que des incidents ou des interruptions de service. Utilisez les avis de dégradation pour tenir les utilisateurs informés pendant qu'un problème est étudié, atténué et résolu.

Depuis une page de statut, cliquez sur **Publish Notice** et sélectionnez **Degradation**, puis fournissez :

| Champ | Description |
| ---- | ---- |
| **Notice title** |  Description courte et claire du problème <br>*Exemple : Increased error rates in US region* |
| **Status** |  État actuel du problème : <br>- Investigating <br>- Identified <br>- Monitoring <br>- Resolved |
| **Message** | Détails supplémentaires pour vos utilisateurs <br>*Exemple : We are aware of the issue and are actively working on a fix.* |
| **Components impacted** | Un ou plusieurs composants affectés par la dégradation |
| **Impact** | Niveau d'impact par composant : <br>- Opérationnel <br>- Performances dégradées <br>- Panne partielle <br>- Panne majeure |
| **Notify subscribers** | Activez pour envoyer des mises à jour aux utilisateurs abonnés. L'e-mail nécessite également le paramètre [**Notify subscribers**][1] au niveau de la page. |

{{< img src="incident_response/status_pages/publish_status_page_degradation_1.png" alt="Exemple de fenêtre modale de publication d'avis pour les dégradations" style="width:60%;" >}}

Une fois qu'un avis de dégradation est examiné et publié, il :
- Apparaît sur la **Liste des pages de statut** sous Avis actifs.
- Met à jour les barres de disponibilité pour les composants impactés. Les composants définis sur **Panne partielle** ou **Panne majeure** voient également leur pourcentage de disponibilité réduit pour la durée de l'impact.
- Est visible dans la chronologie de l'historique des avis.

Vous pouvez publier des mises à jour au fil du temps et marquer l'avis comme **Résolu** lorsque le problème est entièrement atténué.

**Remarque** : Chaque page de statut prend en charge un maximum de 100 dégradations actives (non résolues) à la fois.

## Enregistrer rétroactivement une dégradation {#backfill-a-degradation}

Les dégradations rétroactives vous permettent de documenter a posteriori des interruptions de service qui n'avaient pas été annoncées précédemment. Chaque mise à jour peut se voir attribuer son horodatage d'origine, afin que la chronologie de l'incident apparaisse avec précision dans votre historique de disponibilité.

Depuis une page de statut, sélectionnez le menu déroulant à côté de **Publier un avis**, sélectionnez **Publier un avis rétroactif** > **Dégradation**, puis fournissez :

| Champ | Description |
| ---- | ---- |
| **Titre de l'avis** | Description courte et claire de l'incident <br>*Exemple : Augmentation des taux d'erreur dans la région US* |
| **Mises à jour** | Exactement deux mises à jour horodatées représentant le début et la fin de la dégradation. Chaque mise à jour nécessite un horodatage de début, un statut (En cours d'investigation ou Résolu), une description et les composants affectés. |

{{< img src="incident_response/status_pages/publish_status_page_backfill_degradation.png" alt="Exemple de fenêtre modale de publication d'avis rétroactif pour les dégradations" style="width:60%;" >}}

## Modifier une mise à jour de dégradation {#edit-a-degradation-update}

Après avoir publié une mise à jour de dégradation, vous pouvez modifier son statut et son message pour corriger des fautes de frappe, rectifier une sélection de statut inexacte ou clarifier la description. Pour modifier une mise à jour, ouvrez l'avis de dégradation sur la page de statut, survolez la mise à jour que vous souhaitez modifier et cliquez sur l'icône d'édition qui apparaît. Effectuez vos modifications dans la fenêtre modale **Modifier la mise à jour**.

{{< img src="incident_response/status_pages/edit_degradation_update.png" alt="Fenêtre modale Modifier la mise à jour affichant les options de Statut de l'avis et un champ Message" style="width:60%;" >}}

Seuls les champs **Statut de l'avis** et **Message** peuvent être modifiés. Pour résoudre l'avis ou mettre à jour les composants concernés, ajoutez plutôt une nouvelle mise à jour. Cliquez sur **Enregistrer les modifications** pour appliquer les modifications.

## Supprimer une mise à jour de dégradation {#delete-a-degradation-update}

Pour supprimer une mise à jour publiée par erreur, ouvrez l'avis de dégradation sur la page de statut, survolez la mise à jour que vous souhaitez supprimer et cliquez sur l'icône de suppression qui apparaît. Confirmez dans la fenêtre modale **Supprimer la mise à jour**.

{{< img src="incident_response/status_pages/delete_degradation_update.png" alt="Fenêtre modale de confirmation de suppression de mise à jour" style="width:60%;" >}}

La suppression d'une mise à jour la remplace sur la chronologie par une note indiquant qu'elle a été supprimée par l'administrateur de la page. Cette action ne peut pas être annulée.

## Planifier une fenêtre de maintenance {#schedule-a-maintenance-window}

{{< img src="incident_response/status_pages/shopist_maintenance_example.png" alt="Exemple de page de statut montrant des composants de service en cours de maintenance" style="width:100%;" >}}

Les fenêtres de maintenance vous permettent de communiquer de manière proactive le downtime planifié ou l'impact sur le service avant qu'ils ne surviennent. Contrairement aux dégradations qui sont utilisées pour les incidents imprévus, les fenêtres de maintenance sont planifiées à l'avance pour les mises à niveau de l'infrastructure, la maintenance du système, les migrations de bases de données et d'autres travaux planifiés. Cela vous permet de tenir les clients informés et de réduire le volume des demandes d'assistance.

Depuis la page de statut, cliquez sur **Planifier une maintenance**, ou cliquez sur **Publier un avis** et sélectionnez **Maintenance planifiée**. Ensuite, fournissez les détails suivants :

| Champ | Description |
| ---- | ---- |
| **Titre de l'avis** | Description claire de l'activité de maintenance <br>*Exemple : Mise à niveau de l'infrastructure de base de données* |
| **Fenêtre de maintenance** | Heure de début et de fin planifiée pour la maintenance |
| **Messages** | Messages qui sont automatiquement publiés au fur et à mesure de la progression de la maintenance |
| **Composants impactés** | Composants affectés pendant la fenêtre de maintenance |
| **Notify subscribers** | Activez pour envoyer une notification préalable aux abonnés. L'e-mail nécessite également le paramètre [**Notify subscribers**][1] au niveau de la page. |

{{< img src="incident_response/status_pages/publish_status_page_maintenance.png" alt="Exemple de fenêtre modale de publication d'avis pour les fenêtres de maintenance" style="width:60%;" >}}

Après examen et planification, la fenêtre de maintenance :
- Apparaît sous **Maintenance à venir** sur la page de statut
- Met automatiquement à jour le statut du composant vers **Maintenance** lorsque la fenêtre commence
- Rétablit les composants vers **Opérationnel** lorsque la fenêtre se termine (sauf intervention manuelle contraire)

Vous pouvez publier des mises à jour si les plans changent ou reprogrammer la fenêtre de maintenance selon vos besoins.

**Remarque** : Chaque page de statut prend en charge un maximum de 100 fenêtres de maintenance planifiées ou en cours à la fois.

## Annuler une fenêtre de maintenance {#cancel-a-maintenance-window}

Pour annuler une fenêtre de maintenance planifiée avant qu'elle ne commence, ouvrez l'avis de maintenance, cliquez sur l'icône à trois points et sélectionnez **Annuler la maintenance**. Confirmez l'annulation dans la boîte de dialogue qui s'affiche.

{{< img src="incident_response/status_pages/cancel-maintenance-window.png" alt="Boîte de dialogue de confirmation d'annulation de maintenance pour une fenêtre de maintenance planifiée" style="width:60%;" >}}

L'annulation d'une fenêtre de maintenance la supprime de **Maintenance à venir** sur la page de statut. Cette action ne peut pas être annulée.

**Remarque** : Une fenêtre de maintenance en cours ne peut pas être annulée.

## Enregistrer rétroactivement une fenêtre de maintenance {#backfill-a-maintenance-window}

Les fenêtres de maintenance rétroactives vous permettent de documenter rétroactivement le downtime planifié qui n'avait pas été annoncé précédemment. Chaque mise à jour peut se voir attribuer son horodatage d'origine, afin que la chronologie de maintenance apparaisse avec précision dans votre historique de disponibilité.

Depuis une page de statut, sélectionnez le menu déroulant à côté de **Publier un avis**, sélectionnez **Publier un avis rétroactif** > **Maintenance planifiée**, puis fournissez :

| Champ | Description |
| ---- | ---- |
| **Titre de l'avis** | Description claire de l'activité de maintenance <br>*Exemple : Mise à niveau de l'infrastructure de base de données* |
| **Mises à jour** | Exactement deux mises à jour horodatées représentant le début et la fin de la fenêtre de maintenance. Chaque mise à jour nécessite un horodatage de début, un statut (En cours ou Terminé), une description et les composants affectés. |

{{< img src="incident_response/status_pages/publish_status_page_backfill_maintenance.png" alt="Exemple de fenêtre modale de publication d'avis rétroactif pour les fenêtres de maintenance" style="width:60%;" >}}

## Modifier une mise à jour de maintenance {#edit-a-maintenance-update}

Après avoir publié une mise à jour de maintenance, vous pouvez modifier son message pour corriger des fautes de frappe ou clarifier la description. Pour modifier une mise à jour passée, ouvrez l'avis de maintenance sur la page de statut, survolez la mise à jour que vous souhaitez modifier dans la chronologie, puis cliquez sur l'icône de modification qui apparaît. Effectuez vos modifications dans la fenêtre modale **Modifier la mise à jour**.

{{< img src="incident_response/status_pages/edit_maintenance_update.png" alt="Fenêtre modale Modifier la mise à jour affichant un champ Message pour une mise à jour de maintenance passée" style="width:60%;" >}}

Seul le champ **Message** peut être modifié. Cliquez sur **Enregistrer les modifications** pour appliquer les modifications.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/incident_response/status_pages/subscriptions/#enable-email-subscriptions
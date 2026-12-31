---
aliases:
- /fr/service_management/incident_management/incident_settings/information/
- /fr/incident_response/incident_management/incident_settings/information
title: Information
---
## Présentation {#overview}

Depuis la page [Incident Settings Information][1], vous pouvez personnaliser les statuts et les niveaux de gravité de vos incidents et activer les fonctionnalités principales des incidents, telles que les incidents privés, les incidents de test et les remplacements d'horodatage.

## Niveaux de gravité {#severity-levels}

 {{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_severity_levels.png" alt="Niveaux de gravité personnalisables dans les paramètres d'incident" style="width:100%;" >}}

Utilisez les paramètres de niveau de gravité pour :

1. Définir votre niveau de gravité le plus critique comme `SEV-0` ou `SEV-1` (par défaut `SEV-1`)
2. Personnaliser les sous-libellés de vos niveaux de gravité (**Par défaut :** Critique, Élevé, Modéré, Faible, Mineur)
3. Personnaliser les descriptions de vos niveaux de gravité
4. Ajouter ou supprimer des niveaux de gravité en bas de votre liste, avec un minimum d'un et un maximum de dix
5. Activer le niveau de gravité Unknown

**Remarque** : si vous tentez de supprimer un niveau de gravité référencé dans une [règle de notification][2], vous serez invité à confirmer votre décision. Si vous poursuivez, les règles de notification concernées sont désactivées, car elles ne sont plus valides. La suppression d'un niveau de gravité ou la modification du niveau de gravité initial ne met pas automatiquement à jour les requêtes [Incident Management Analytics][3].

<!-- vale Datadog.words_case_insensitive = NO -->
## Cycle de vie {#status-levels}
<!-- vale Datadog.words_case_insensitive = YES -->

Configurez les statuts pour chaque type d'incident afin que les intervenants puissent suivre les étapes de leur réponse. Chaque statut appartient à l'une des trois catégories.

**Live**
: La réponse est en cours. Par exemple, ajoutez **Investigating** et **Monitoring** afin que les intervenants puissent montrer leur progression pendant que l'incident est ouvert.

**Resolved**
: La réponse immédiate est terminée. Le travail de suivi peut se poursuivre après la résolution.

**Completed**
: Tout le travail post-incident est terminé. Utilisez cette catégorie facultative pour savoir quand les tâches de suivi sont terminées.

{{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_lifecycle.png" alt="Investigating et Monitoring figurent dans la catégorie Live d'Incident Settings." style="width:100%;" >}}

### Ajouter un statut personnalisé {#add-a-custom-status}

Vous avez besoin de l'autorisation **Incident Settings Write** pour configurer les statuts.

<!-- vale Datadog.words_case_insensitive = NO -->
1. Accédez à [Incident Settings][7].
2. Sous **Incident Types**, sélectionnez le type d'incident à configurer.
3. Dans l'onglet **Information**, accédez à **Lifecycle** et cliquez sur **Add Status**.
4. Saisissez un **Status Name** et une **Description** indiquant aux intervenants quand utiliser ce statut.
5. Sélectionnez une **Category** et une **Color**.
6. (Facultatif) Pour un statut **Live**, activez **Set As Default** pour utiliser ce statut lors de la déclaration de nouveaux incidents de ce type.
7. Cliquez sur **Save**. Le statut apparaît sous la catégorie sélectionnée.
<!-- vale Datadog.words_case_insensitive = YES -->

{{< img src="/incident_response/incident_management/setup_and_configuration/add-custom-incident-status.png" alt="Formulaire Add Status avec Monitoring comme nom de statut et Live comme catégorie." style="width:70%;" >}}

Pour exécuter un workflow lorsqu'un incident passe à un statut, configurez une [automatisation d'incident][8]. Pour collecter les informations requises auprès des intervenants lorsqu'ils modifient le statut, configurez un [formulaire de transition][9].

### Gérer les statuts existants {#manage-existing-statuses}

Cliquez sur **Réorganiser** pour modifier l'ordre des statuts au sein d'une catégorie. Si vous désactivez un statut, les intervenants ne peuvent plus le sélectionner. Les incidents ayant déjà ce statut le conservent.

Vous pouvez supprimer un statut intégré ou personnalisé si aucun incident ne l'utilise. Pour supprimer le statut par défaut, définissez d'abord un autre statut **Live** comme statut par défaut. Conservez au moins un statut activé dans chacune des catégories **Live** et **Resolved**.

Avant de désactiver ou de supprimer un statut, examinez toutes les [automatisations d'incident][8] qui y font référence. Mettez à jour manuellement toutes les [règles de notification][2] et les requêtes [Incident Management Analytics][3] qui font référence à ce statut.

## Texte d'aide {#helper-text}

{{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_helper_text.png" alt="Paramètres du texte d'aide de Declare Incident" style="width:100%;">}}

Le texte d'aide s'affiche à côté de la [fenêtre modale de création d'incident][4] et aide vos intervenants à comprendre comment ils doivent définir l'incident.

Vous pouvez utiliser le format Markdown dans le texte d'aide pour ajouter des listes en retrait, du texte mis en forme et des liens hypertextes vers d'autres ressources.

## Incidents privés (visibilité des incidents) {#private-incidents-incident-visibility}

_Par défaut : désactivé_

La **visibilité** d'un incident détermine quels utilisateurs de votre organisation Datadog peuvent le voir. Si la visibilité d'un incident est **organization**, tout utilisateur disposant de l'autorisation **Incidents Read** peut le voir. Si la visibilité de l'incident est **private**, seuls les intervenants de l'incident ou les utilisateurs disposant de l'autorisation **Private Incidents Global Access** peuvent le voir.

Sur la [page Incidents Datadog][5], vous pouvez rechercher des incidents privés en utilisant la facette **Visibility** sur la gauche. Vous pouvez également ajouter des conditions concernant la visibilité des incidents lors de la définition des [règles de notification][2] d'incident.

### Séparer les incidents de sécurité des incidents opérationnels {#separate-security-incidents-from-operational-incidents}

Pour gérer les incidents de sécurité séparément des incidents opérationnels, créez un type d'incident qui leur est dédié. Chaque type d'incident possède ses propres paramètres et automatisations d'incident, vous pouvez donc exécuter un workflow qui s'applique uniquement aux incidents de sécurité.

Les types d'incident n'ont pas leurs propres contrôles d'accès. Pour restreindre l'accès aux incidents sensibles, déclarez-les comme incidents privés.

### Incidents privés dans Slack {#private-incidents-in-slack}

Lorsque vous déclarez des incidents privés, Datadog crée des canaux Slack privés au lieu de canaux publics.

Si vous convertissez un incident en incident privé, Datadog archive le canal d'incident existant, crée un nouveau canal privé et y ajoute tous les intervenants existants.

Pour convertir un incident en incident privé dans Slack, utilisez `/datadog incident private`.

## Suppression d'incident {#incident-deletion}

_Par défaut : désactivé_

Lorsque la suppression d'incident est activée pour un type d'incident, tout utilisateur disposant de l'autorisation **Incidents Write** peut supprimer n'importe quel incident de ce type.

Une fois que vous avez supprimé un incident, il n'influence plus les analyses d'incidents et aucun utilisateur ne peut y accéder. Les incidents supprimés ne peuvent pas être récupérés.

## Remplacer les horodatages des statuts {#override-status-timestamps}

_Par défaut : désactivé_

Lorsque les remplacements d'horodatage sont activés dans un type d'incident, tout utilisateur disposant de l'autorisation **Incidents Write** peut définir des remplacements d'horodatage dans n'importe quel incident de ce type.

Lorsque cette fonctionnalité est activée, vous pouvez définir des valeurs de remplacement pour les horodatages `declared`, `detected` et `resolved` d'un incident. Pour en savoir plus, consultez [Incident Analytics][3].

## Incidents de test {#test-incidents}

_Par défaut : désactivé_

Lorsque les incidents de test sont activés dans un type d'incident, tout utilisateur disposant de l'autorisation **Incidents Write** peut déclarer des incidents de test de ce type.

Les incidents de test se distinguent visuellement par une bannière violette. Par défaut, les incidents de test n'apparaissent pas dans la recherche d'incidents, n'exécutent pas d'automatisations, n'exécutent pas de règles de notification et n'affectent pas les analyses. Le déclarant peut choisir d'activer ces fonctions lors de la déclaration.

Pour plus d'informations, consultez [Utilisation des incidents de test][6].

[1]: https://app.datadoghq.com/incidents/settings#Information
[2]: /fr/incident_response/incident_management/setup_and_configuration/notification_rules
[3]: /fr/incident_response/incident_management/analytics_and_reporting
[4]: /fr/incident_response/incident_management/#from-the-incidents-page
[5]: https://app.datadoghq.com/incidents
[6]: /fr/incident_response/incident_management/guides/test_incidents
[7]: https://app.datadoghq.com/incidents/settings
[8]: /fr/incident_response/incident_management/setup_and_configuration/automations
[9]: /fr/incident_response/incident_management/setup_and_configuration/transition_forms
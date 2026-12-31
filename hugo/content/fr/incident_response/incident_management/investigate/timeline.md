---
aliases:
- /fr/service_management/incident_management/investigate/timeline/
further_reading:
- link: /incident_response/incident_management/investigate/
  tag: Documentation
  text: Enquêter sur les incidents
title: Timeline
---
## Présentation {#overview}

{{< img src="/incident_response/incident_management/investigate/timeline/timeline_tab.png" alt="Exemple d'incident montrant l'onglet Timeline" style="width:100%;" >}}

L'Incident Timeline est la principale source d'informations sur le travail effectué lors d'un incident. À mesure que des actions sont effectuées, de nouvelles cellules sont ajoutées à la chronologie dans l'ordre chronologique pour consigner les modifications, leur auteur et l'heure à laquelle elles ont été effectuées.

Par défaut, les cellules de la chronologie sont triées dans l'ordre `oldest first`, mais vous pouvez passer à l'ordre `newest first` à l'aide du bouton situé en haut de la chronologie.

## Types de contenu {#content-types}

Chaque cellule possède son propre type de contenu qui indique le genre d'informations que la cellule contient :

|  Type de contenu      | Description                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| Responder note     | Une note rédigée manuellement par un intervenant sur l'incident. Les notes de l'intervenant ont les sous-types suivants :<br>- *Graph* : La note de l'intervenant contient un ou plusieurs graphiques Datadog<br>- *Link* : La note de l'intervenant contient un lien hypertexte<br>- *Code* : La note de l'intervenant contient du texte délimité par la syntaxe Markdown des blocs de code
| Incident update    | Toute modification apportée aux propriétés d'un incident (y compris le statut et la gravité) ou à son impact.
| Mise à jour de l'intégration | Toute modification effectuée via les [intégrations][1] du produit Incident Management.
| Task               | Toute modification apportée aux tâches d'incident dans la section Post-Incident de la page Incident Details.
| Notification sent  | Une mise à jour lorsqu'une notification manuelle est envoyée par un intervenant sur l'incident.
| Meeting Chat       | Tout message envoyé dans le chat d'une réunion de visioconférence.
| Meeting Summary    | Résumés générés par l'IA d'une réunion d'incident, publiés pendant et après la réunion. Voir [Résumés de réunion][2].
| Meeting Transcript | Un lien vers le notebook de transcription en direct de la réunion, avec son statut d'enregistrement **LIVE** ou **ENDED**. Voir [Transcriptions de réunion en direct][3].

### Notes des intervenants {#responder-notes}

Ajoutez des notes d'intervenant directement à la chronologie à l'aide de la zone de texte située sous les onglets des sections de la page Incident Details. Vous pouvez également ajouter des notes d'intervenant [à la chronologie depuis Slack][4]. Vous pouvez personnaliser l'horodatage d'une note d'intervenant lors de sa création afin de placer dans la chronologie des informations importantes qui se rapportent à un moment antérieur. 

Pour les notes d'intervenant dont vous êtes l'auteur, vous pouvez modifier le contenu ou l'horodatage, ou supprimer complètement la note. Vous pouvez également copier un lien vers une cellule spécifique pour le partager avec vos coéquipiers. 

### Cellules de graphique {#graph-cells}

Les définitions de graphique sont stockées à l'aide d'URL de partage pour les graphiques si cette option est activée dans vos [Organization Settings][5]. Pendant les 24 heures qui suivent l'ajout d'une cellule de graphique à la chronologie, celle-ci offre les mêmes fonctionnalités interactives complètes au survol que dans les Dashboards, les Notebooks et les autres pages. Après 24 heures dans la chronologie, le graphique est remplacé par des images statiques capturant ce que le graphique affichait. Cela permet de garantir que les graphiques dont les données ont une courte période de rétention disposent de sauvegardes que vous pouvez consulter une fois que les données en direct des graphiques ont expiré.

### Images {#images}

Pour téléverser une image afin qu'elle soit hébergée par Datadog, déposez un fichier image dans la zone de texte située au-dessus de la chronologie. Cela ajoute l'image en tant que cellule individuelle dans la chronologie.

Vous pouvez également ajouter une image à une cellule existante :  
{{< img src="/incident_response/incident_management/investigate/timeline/timeline_cell_add_image.png" alt="Description de votre image" style="width:100%;" >}}
1. Cliquez sur l'icône en forme de crayon pour modifier une cellule.  
2. Cliquez sur l'icône d'image et localisez l'image dans votre répertoire de fichiers.  
3. Vous pouvez utiliser l'une des options suivantes pour téléverser une image afin qu'elle soit hébergée par Datadog :  
    * Déposez un fichier image dans la zone de téléversement.
    * Cliquez sur **Choose File** et localisez l'image dans votre répertoire de fichiers.
    * Collez une URL accessible publiquement pour l'image.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /fr/incident_response/incident_management/#integrations
[2]: /fr/incident_response/incident_management/investigate/meeting_summaries_and_transcripts/#meeting-summaries
[3]: /fr/incident_response/incident_management/investigate/meeting_summaries_and_transcripts/#live-meeting-transcripts
[4]: /fr/integrations/slack/?tab=slackapplicationus#using-datadog-incidents
[5]: https://app.datadoghq.com/organization-settings/public-sharing/settings
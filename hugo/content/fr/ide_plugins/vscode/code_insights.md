---
further_reading:
- link: /security/code_security/
  tag: Documentation
  text: En savoir plus sur Code Security
- link: /tests/explorer/
  tag: Documentation
  text: En savoir plus sur Test Optimization
title: Aperçus du code
type: documentation
---
## Présentation {#overview}

**Code Insights** vous tiennent informé des vulnérabilités de code et de bibliothèque signalées par [Code Security][2] qui sont pertinentes pour votre base de code.

L'extension identifie les vulnérabilités dans le code avec des soulignements ondulés colorés ; survolez la ligne pour plus de détails.

{{< img src="/ide_plugins/vscode/code-insights-inline-hover.mp4" alt="Survol des insights de code intégrés" style="width:100%" video=true >}}

La vue **Code Insights** dans la barre latérale Datadog liste tous les problèmes trouvés dans le dépôt. Sélectionnez un élément pour afficher l'insight complet. Utilisez les liens pour ouvrir le code source associé ou l'insight dans Datadog.

Vous pouvez regrouper les insights de code par type, fichier, priorité ou service. Vous pouvez également ignorer des insights de code individuels et définir des filtres pour afficher ceux qui vous intéressent le plus.

{{< img src="/ide_plugins/vscode/code-insights-2.png" alt="La vue Code Insights" style="width:100%;" >}}

Pour des insights spécifiques sur le fichier ouvert dans l'éditeur actif, consultez la vue **File Insights** dans l'explorateur de fichiers de l'IDE. Cette vue liste également les problèmes découverts par [Code Security][4] au sein du fichier.

{{< img src="/ide_plugins/vscode/file_insights_view.mp4" alt="Vue File Insights" style="width:100%" video=true >}}

Code Insights affiche également les tests instables détectés par [Test Optimization][3]. Ce type d'insight bénéficie d'une prise en charge limitée.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /fr/security/code_security/
[3]: /fr/tests/explorer/
[4]: /fr/ide_plugins/vscode/code_security/
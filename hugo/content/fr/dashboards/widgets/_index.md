---
aliases:
- /fr/graphing/dashboards/widgets
- /fr/graphing/faq/widgets
- /fr/graphing/widgets
description: Éléments de base des dashboards pour visualiser et corréler les données
  de l'ensemble de l'infrastructure à l'aide de différents types de graphiques et
  d'affichages.
further_reading:
- link: /dashboards/
  tag: Documentation
  text: En savoir plus sur les Dashboards
- link: /dashboards/widgets/configuration
  tag: Documentation
  text: En savoir plus sur les options de configuration des widgets et les meilleures
    pratiques
- link: /dashboards/widgets/types/
  tag: Documentation
  text: Explorer tous les types de widgets disponibles
title: Widgets
---
## Présentation {#overview}

Les widgets de dashboard sont des représentations visuelles des données. Ils servent d'éléments de base pour vos [dashboards][2], afin de visualiser et de corréler vos données sur l'ensemble de votre infrastructure. Ils peuvent contenir différents types d'informations, comme des graphiques, des images, des logs et des statuts, pour vous donner une vue d'ensemble de vos systèmes et environnements.

## Démarrez {#get-started}

Le moyen le plus rapide d'ajouter des widgets adaptés à vos données consiste à cloner un dashboard depuis la [liste prédéfinie][1], qui comprend des dashboards créés par d'autres membres de votre organisation ainsi que des modèles prêts à l'emploi pour vos intégrations installées. Après avoir cloné un dashboard, vous pouvez personnaliser les widgets en fonction de votre cas d'utilisation.


{{< whatsnext desc="Guides et cours supplémentaires pour en savoir plus sur les widgets :" >}}
   {{< nextlink href="/getting_started/dashboards/" >}}<u>Prise en main des Dashboards</u> : présentation pas à pas de la création d'un dashboard avec des widgets{{< /nextlink >}}
   {{< nextlink href="https://learn.datadoghq.com/courses/dashboard-graph-widgets" >}}<u>Widgets de graphiques de dashboard</u> : cours du centre d'apprentissage expliquant comment créer, configurer et utiliser des widgets de graphiques de dashboard{{< /nextlink >}}
   {{< nextlink href="https://learn.datadoghq.com/courses/intro-dashboards" >}}<u>Introduction aux Dashboards</u> : cours du centre d'apprentissage expliquant comment créer un dashboard dans un environnement sandbox{{< /nextlink >}}
{{< /whatsnext >}}

### Ajouter un widget à votre dashboard {#add-a-widget-to-your-dashboard}

Pour commencer à utiliser des widgets dans vos dashboards :

1. Accédez à la [Dashboards List][1] dans Datadog.
2. Cliquez sur {{< ui >}}New Dashboard{{< /ui >}} ou sélectionnez un dashboard existant à modifier.
3. Cliquez sur {{< ui >}}Add Widget{{< /ui >}}. Choisissez parmi une variété de types de widgets tels que les séries temporelles, les graphiques à barres, les tableaux ou les flux d'événements.
4. Configurez votre widget :
    - Sélectionnez la source de données : choisissez des métriques, des logs, des traces ou d'autres sources de données.
    - Personnalisez la visualisation : ajustez les paramètres d'affichage, les unités et les plages temporelles selon vos besoins.
    - Ajoutez du contexte : utilisez des liens personnalisés, une mise en forme conditionnelle et le regroupement pour obtenir des informations plus approfondies.
5. Enregistrez votre dashboard et partagez-le avec votre équipe ou en externe selon vos besoins.

Pour plus d'informations, consultez [Configuration des widgets][3] et explorez les [Types de widgets][4] disponibles.

### Organiser les widgets avec des onglets {#organize-widgets-with-tabs}

À mesure que les dashboards se développent, utilisez des onglets pour regrouper les widgets dans des sections nommées. En mode édition, ouvrez le menu de partage d'un widget et sélectionnez **Move to tab** pour l'attribuer à un onglet existant ou en créer un nouveau. Les onglets apparaissent sous forme de barre de navigation en haut du dashboard, permettant aux utilisateurs de naviguer directement vers la section dont ils ont besoin. Pour plus d'informations, consultez [Onglets][5].

## Sources de données {#data-sources}

Les widgets peuvent visualiser des données provenant de plusieurs sources Datadog, notamment :

- **Traces APM** : données de surveillance des performances des applications
- **Événements** : événements personnalisés, déploiements et annotations
- **Logs** : événements de log, analyses de logs et métriques basées sur les logs
- **Métriques** : métriques d'infrastructure, d'application et personnalisées
- **RUM** : données de Real User Monitoring et de tests Synthetic
- **SLOs** : Service Level Objectives et budgets d'erreur
- **Security** : signaux de sécurité et données de conformité

## Cas d'utilisation courants {#common-use-cases}

{{% collapse-content title="Infrastructure Monitoring" level="h3" expanded=false %}}
- Utilisez des widgets **Série temporelle** pour les métriques de CPU, de mémoire et de réseau dans le temps
- Utilisez des widgets **Hostmap** pour visualiser l'utilisation des ressources sur l'ensemble de votre infrastructure
- Utilisez les widgets **Top List** pour identifier les hôtes ou services les plus gourmands en ressources
{{% /collapse-content %}}

{{% collapse-content title="Performances de l'application" level="h3" expanded=false %}}
- Utilisez des widgets **Série temporelle** pour suivre les temps de réponse, les taux d'erreur et le débit
- Utilisez les widgets **Résumé du service** pour obtenir une vue d'ensemble de l'état des services
- Utilisez les widgets **Carte de topologie** pour visualiser les dépendances des services et les flux de données
{{% /collapse-content %}}

{{% collapse-content title="Business Intelligence" level="h3" expanded=false %}}
- Utilisez les widgets **Query Value** pour les indicateurs de performance clés et les métriques métier
- Utilisez les widgets **Funnel** pour suivre la conversion des utilisateurs dans votre application
- Utilisez les widgets **Retention** pour analyser l'engagement et le taux d'attrition des utilisateurs
{{% /collapse-content %}}

{{% collapse-content title="Incident Response" level="h3" expanded=false %}}
- Utilisez les widgets **Alert Graph** pour afficher l'historique et les tendances des alertes
- Utilisez les widgets **Monitor Summary** pour obtenir l'état actuel des alertes sur l'ensemble de votre infrastructure
- Utilisez les widgets **Event Stream** pour la surveillance des événements en temps réel
{{% /collapse-content %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dashboard/lists/preset/1
[2]: /fr/dashboards/
[3]: /fr/dashboards/widgets/configuration/
[4]: /fr/dashboards/widgets/types/
[5]: /fr/dashboards/configure/#tabs
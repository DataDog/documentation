---
further_reading:
- link: /integrations/servicenow/
  tag: Documentation
  text: Intégration ServiceNow
- link: https://www.datadoghq.com/blog/servicenow-cmdb-it-management-datadog
  tag: Blog
  text: Gérez votre infrastructure avec ServiceNow CMDB et Datadog
title: Configurer l'enrichissement CMDB ServiceNow
---
## Présentation {#overview}

La **ServiceNow Integration** utilise la base de données de gestion des configurations (CMDB) de ServiceNow pour enrichir et contextualiser vos données dans Datadog. Cette intégration offre les fonctionnalités clés suivantes :

- [**Host Tagging**](#host-tagging) : enrichit les hosts Datadog avec des métadonnées provenant de la CMDB ServiceNow, ce qui permet d'améliorer l'organisation et le filtrage des données.
- [**Service Tagging**](#service-tagging) : alimente le Datadog Service Catalog avec les services et leurs métadonnées associées provenant de la CMDB ServiceNow.
- [**Network Device Tagging**](#network-device-tagging) : ajoute des tags aux appareils réseau surveillés par Datadog, en utilisant les métadonnées de la CMDB ServiceNow.
- [**Reference Tables**](#reference-tables) : enrichit automatiquement les logs et les événements dans Datadog avec des champs supplémentaires provenant des CI ServiceNow en mappant les champs de valeur à une clé primaire.

## Configuration {#setup}

Avant de configurer l'intégration, assurez-vous d'avoir [configuré la tuile ServiceNow][10] avec votre instance ServiceNow dans Datadog.

## Ajout de tags aux hosts {#host-tagging}

Enrichissez vos hosts Datadog avec les métadonnées de la CMDB ServiceNow grâce à l'ajout de tags aux hosts.
Pour activer l'ingestion des tags de host :

1. Dans ServiceNow, configurez une requête [Query Builder][1] qui renvoie tous les hosts que vous souhaitez taguer dans Datadog. Planifiez l'exécution de la requête à l'intervalle de rafraîchissement souhaité et enregistrez-la.
1. Accédez à la tuile d'intégration ServiceNow de Datadog. Dans la section **Configure**, sous l'onglet **CMDB Enrichment**, sélectionnez **Host Tagging**.
1. Sous **Query Configuration**, cliquez sur **Add New Query**.
1. Sélectionnez l'**ServiceNow Instance** et la **Query** dans les menus déroulants.
1. Sélectionnez une valeur pour la **Hostname Column** qui fait correspondre le champ du nom de host de la CI racine de votre requête au champ du nom de host de Datadog. Les options du menu déroulant proviennent du nœud de départ de votre requête Query Builder.
1. Sélectionnez tout remappage de nom de champ facultatif avec **Column Name Maps**. Par défaut, les tags sont appliqués au host au format `tagName:columnValue`, où `tagName` est une combinaison du nom du tableau et du nom de la colonne.
1. Cliquez sur **Save**.

Attendez-vous à ce que les tags de host soient renseignés dans Datadog peu après les exécutions planifiées de vos requêtes. Vous pouvez surveiller le processus d'ingestion dans l'[Events Explorer][2] de Datadog en recherchant `source:servicenow`.

### Ajout de tags aux champs supplémentaires hors CMDB {#additional-non-cmdb-field-tagging}

Certains tableaux ServiceNow ne sont pas des tableaux CMDB et ne peuvent pas être sélectionnés dans le Query Builder. Pour enrichir les hosts Datadog avec des tags provenant de ces tableaux, cliquez sur **Additional Fields** sur la tuile de configuration et configurez une requête de tagging de host comme décrit ci-dessus, en fournissant un chemin complet avec dot-walking. Les chemins doivent commencer par le nom du premier attribut sur le tableau racine configuré pour la requête. Par exemple, la saisie de `vendor.manufacturer.name` pour une requête avec le CI racine `cmdb_ci_server` ajoute le tag `cmdb_ci_server_manufacturer_name` aux hosts.

**Remarque** : seuls les chemins dot-walkables pris en charge par l'API Table de ServiceNow peuvent être utilisés dans Additional Fields. Les relations plusieurs-à-plusieurs peuvent ne pas fonctionner immédiatement et nécessiter une configuration supplémentaire.

## Ajout de tags aux services {#service-tagging}

Enrichissez votre Datadog Service Catalog avec les métadonnées de la CMDB ServiceNow grâce à l'ajout de tags aux services.
Grâce à l'ajout de tags aux services, vous pouvez alimenter votre [Service Catalog][3] Datadog avec les services de votre CMDB ServiceNow.

Pour activer l'ingestion des données de service :

1. Dans ServiceNow, configurez une requête [Query Builder][1] qui renvoie tous les services avec lesquels vous souhaitez enrichir le Service Catalog. Planifiez l'exécution de la requête à l'intervalle de rafraîchissement souhaité et enregistrez-la.
1. Accédez à la tuile d'intégration ServiceNow de Datadog. Dans la section **Configure**, sous l'onglet **CMDB Enrichment**, sélectionnez **Service Tagging**.
1. Sous **Query Configuration**, cliquez sur **Add New Query**.
1. Sélectionnez **ServiceNow Instance** et **Query** dans les menus déroulants.
1. Sélectionnez une valeur dans le menu déroulant **Service Name Column**. La valeur correspond au nom de la colonne du CI de service racine de votre requête et renseigne le nom du service dans le Service Catalog.
1. Configurez des mappages de schéma pour intégrer au Service Catalog des métadonnées supplémentaires sur votre service. Consultez les [définitions de service][4] pour plus de détails. Pour que Datadog accepte l'ingestion, chaque champ du mappage doit être du type approprié pour correspondre au schéma de définition des services du Service Catalog.
1. Cliquez sur **Save**.

Attendez-vous à voir les données de service renseignées dans Datadog quelques minutes après les exécutions planifiées de vos requêtes. Pour afficher les erreurs d'ingestion, accédez à l'[Events Explorer][2] et recherchez les événements avec `source:servicenow`.

## Ajout de tags aux appareils réseau {#network-device-tagging}

Ajoutez à vos appareils réseau dans Datadog des tags alimentés par les données de votre CMDB ServiceNow.

Grâce à l'ajout de tags aux appareils, vous pouvez enrichir dynamiquement les appareils réseau surveillés par le [Network Device Monitoring][5] de Datadog avec les métadonnées d'appareil provenant de votre CMDB ServiceNow. Cette fonctionnalité nécessite Datadog Agent 7.71+.

**Remarques** :
* L'appareil doit exister à la fois dans l'infrastructure de Datadog et dans la topologie ServiceNow pour que l'enrichissement des tags puisse avoir lieu.
* Datadog recommande de définir `use_device_id_as_hostname: true` sous `init_config` dans le fichier [`snmp.d/conf.yaml`][6] du Datadog Agent. Cela ajoute des tags aux métriques et aux vérifications de service provenant de la vérification SNMP avec `host:device:<DEVICE_ID>`. Les Dashboards, les monitors et les requêtes peuvent alors associer chaque point de données à l'appareil qui l'a produit.

Pour activer l'ingestion des tags d'appareil :

1. Configurez une requête [Query Builder][1] dans votre instance ServiceNow. Assurez-vous qu'elle renvoie l'adresse IP de l'appareil. L'adresse IP est comparée à toutes les adresses IP collectées pour l'appareil dans Datadog, et pas seulement à l'adresse IP principale. Planifiez l'exécution de la requête à l'intervalle de rafraîchissement souhaité (Datadog recommande toutes les heures).
1. Si vous utilisez un espace de noms IP personnalisé dans Datadog, vous devez l'ajouter à ServiceNow. Créez une colonne sur l'élément de configuration (CI) de l'appareil réseau appelée `u_dd_device_namespace`, remplie par l'espace de noms correspondant pour chaque appareil. Si cette colonne n'est pas présente, ServiceNow utilise l'espace de noms par défaut.
1. Une fois la requête enregistrée dans ServiceNow, accédez à la tuile d'intégration ServiceNow de Datadog. Dans la section **Configure**, sous l'onglet **CMDB Enrichment**, sélectionnez **Device Tagging**.
1. Sous **Query Configuration**, cliquez sur **Add New Query**.
1. Sélectionnez **ServiceNow Instance** et **Query** dans les menus déroulants.
1. Sélectionnez la colonne **IP Address** qui fait correspondre le champ IP Address de votre requête au champ IP Address de Datadog.
1. Sélectionnez les remappages de noms de champs facultatifs.
1. Cliquez sur **Save**.

Vous devriez voir les tags des appareils réseau renseignés dans Datadog quelques minutes après l'exécution planifiée de vos requêtes. Toute erreur d'ingestion est signalée par des événements consultables dans votre explorateur d'événements.

Vous pouvez surveiller le processus d'ingestion dans l'[Events Explorer][2] de Datadog en limitant votre requête de recherche à `source:servicenow`.

## Reference Tables {#reference-tables}

Avant d'importer des données ServiceNow dans une Reference Table :

1. [Configurez la tuile d'intégration ServiceNow][10] avec l'instance à ingérer.
2. Attribuez le rôle `cmdb_query_builder_read` à l'utilisateur ServiceNow configuré. Utilisez le même utilisateur pour créer et exécuter la requête de Query Builder.
3. Créez et enregistrez une requête [Query Builder][8]. Planifiez son exécution à l'intervalle de rafraîchissement souhaité.

Pour sélectionner la requête, ajouter des champs hors CMDB avec des chemins dot-walked et créer le tableau dans Datadog, consultez [Créer une Reference Table à partir de ServiceNow][11].

## Dépannage {#troubleshooting}

Pour que l'étiquetage fonctionne correctement, assurez-vous que les conditions suivantes sont remplies dans votre système :

- L'utilisateur qui a créé et exécute la requête Query Builder correspond à un nom d'utilisateur dans votre configuration Datadog. L'utilisateur dans ServiceNow doit disposer du rôle `cmdb_query_builder_read`.
- Le nombre de résultats renvoyés par votre requête doit être inférieur ou égal au paramètre `glide.cmdb.query.max_results_limit` dans ServiceNow. Par défaut, le nombre maximal de résultats est de 10 000. Pour modifier ce paramètre, accédez à **Configuration** > **CMDB Properties** > **Query Builder Properties**.
- Tous les CI configurés dans votre requête Query Builder doivent avoir une étiquette `1`. Cela garantit que vous n'avez créé aucun CI en double, ce que l'analyseur ne prend pas en charge.

## Limitations {#limitations}

- L'ingestion est limitée à 100 000 hosts par exécution.
- Les mises à jour des hosts et des appareils sont limitées à quelques milliers par heure. Tenez compte de cette limite lorsque vous choisissez l'intervalle de votre planning.
- Les alias de host dans Datadog sont sensibles à la casse. Les noms de host CMDB ingérés doivent correspondre exactement aux noms de host correspondants dans Datadog.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.servicenow.com/bundle/xanadu-servicenow-platform/page/product/configuration-management/concept/cmdb-query-builder-landing-page.html
[2]: https://app.datadoghq.com/event/explorer
[3]: https://docs.datadoghq.com/fr/tracing/service_catalog/
[4]: https://docs.datadoghq.com/fr/tracing/service_catalog/adding_metadata/
[5]: https://docs.datadoghq.com/fr/network_monitoring/devices/
[6]: https://docs.datadoghq.com/fr/network_monitoring/devices/snmp_metrics/
[8]: https://docs.servicenow.com/bundle/rome-servicenow-platform/page/product/configuration-management/task/use-cmdb-query-builder.html
[10]: /fr/integrations/servicenow/#configure-the-servicenow-tile-in-datadog
[11]: /fr/reference_tables/?tab=integrations#servicenow
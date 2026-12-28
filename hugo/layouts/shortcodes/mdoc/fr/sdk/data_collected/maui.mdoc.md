<!--
This partial contains data collected information for the .NET MAUI SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## Présentation {% #overview %}

Le SDK Datadog .NET MAUI pour RUM génère des événements avec la télémétrie et les attributs associés. La télémétrie correspond à des valeurs quantifiables qui peuvent être utilisées pour des mesures liées à l'événement. Les attributs sont des valeurs non quantifiables utilisées pour segmenter les valeurs de télémétrie (regroupement) dans RUM Explorer.

La plupart des données de monitoring .NET MAUI sont collectées par les SDK Datadog natifs iOS et Android pour RUM, et sont conservées pendant les mêmes périodes.

* Pour la télémétrie et les attributs propres aux événements iOS, voir [Données RUM iOS collectées][1].
* Pour la télémétrie et les attributs propres aux événements Android, voir [Données RUM Android collectées][2].

## Ce qui est collecté par la couche .NET MAUI {% #whats-collected-by-the-net-maui-layer %}

Ces événements proviennent du SDK .NET MAUI avant d'être transmis au SDK iOS ou Android natif. Ils utilisent les mêmes schémas d'événements que ceux d'iOS et d'Android ci-dessus, avec les remarques suivantes propres à MAUI :

| Événement | Déclencheur | Remarques |
|---|---|---|
| **Vue** | La navigation entre les pages MAUI (`Application.PageAppearing`) — y compris les changements de route Shell, `Navigation.PushAsync`, et les modales | `view.name` est la route Shell résolue (par exemple, `MainPage/DetailPage`) ou, pour les navigations hors Shell, le nom de la classe de la page. Voir [priorité de nommage des vues][3]. |
| **Action** | Les appuis sur `Button`, `ImageButton`, `Switch`, `CheckBox`, `Picker` et `TapGestureRecognizer`/`SwipeGestureRecognizer` | `action.target.name` ; la cible de l'action est déterminée selon `AutomationId` → `StyleId` (`x:Name`) → le nom du type de contrôle. Voir [priorité de nommage des cibles d'action][4]. |
| **Ressource** | Chaque requête `HttpClient`, suivie via `DiagnosticListener` (inclut les requêtes émises par des bibliothèques tierces) | Capturée au niveau de la couche .NET plutôt qu'au niveau de la plateforme, de sorte que les requêtes émises par le code managé sont visibles même lorsqu'elles n'apparaissent pas via la pile HTTP native. |
| **Erreur** | Exceptions C# non gérées (`AppDomain.UnhandledException`), exceptions de tâches non observées (`TaskScheduler.UnobservedTaskException`) et (en option) plantages natifs iOS/Android lorsque `NativeCrashReportEnabled = true` | Les erreurs C# incluent la trace de pile managée ; les plantages natifs incluent la trace de pile de la plateforme. Voir [Rapports d'incidents et Error Tracking][5]. |

## Désactivation de la collecte automatique de données {% #disabling-automatic-data-collection %}

Dans Datadog, accédez à [**Digital Experience** > **Performance Monitoring** > **Application List**][6] pour accéder aux paramètres de votre application. Pour arrêter la collecte des adresses IP client ou des données de géolocalisation, décochez les paramètres correspondants.

Pour personnaliser ou désactiver des trackers MAUI individuels dans le code, consultez [Suivre la navigation][7], [Suivre les interactions utilisateur][8] et [Suivre les requêtes réseau][9].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=ios#event-specific-attributes-ios
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=android#event-specific-attributes-android
[3]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=maui#view-naming-priority
[4]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui#action-target-naming-priority
[5]: /fr/real_user_monitoring/application_monitoring/maui/error_tracking/
[6]: https://app.datadoghq.com/rum/list
[7]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=maui
[8]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=maui
[9]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=maui

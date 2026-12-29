Le suivi du lancement de l'application vous aide à comprendre la rapidité avec laquelle votre application Android devient utilisable après qu'un utilisateur a appuyé sur l'icône de l'application. Utilisez-le pour identifier les temps de démarrage lents, suivre les régressions de performance et optimiser la première impression de l'utilisateur concernant votre application.

## Fonctionnement {% #how-it-works %}

Pendant l'initialisation, le SDK RUM Android crée une vue appelée `ApplicationLaunch`. L'heure de début de cette vue correspond au début du processus Android. La vue `ApplicationLaunch` inclut tous les logs, actions et ressources créés avant votre premier appel à `startView`.

{% alert level="danger" %}
L'action `application_start` n'est pas collectée dans les versions 3.5.0+ du SDK Android. Le `rum.measure.app.startup_time metric` est marqué comme obsolète mais continue de rapporter des données provenant d'appareils exécutant des versions d'application qui utilisent des versions plus anciennes du SDK.
{% /alert %}

Dans les versions 3.5.0+ du SDK Android, le temps jusqu'à l'affichage initial (TTID) et le temps jusqu'à l'affichage complet (TTFD) sont collectés pendant la période de lancement de l'application.

| Mesure | Résumé | Détails |
|-------------|---------|---------|
| [Temps jusqu'à l'affichage initial][1] | Le temps nécessaire pour afficher la première image de l'interface utilisateur de l'application. | Le temps nécessaire à une application pour produire sa première image, incluant l'initialisation du processus lors d'un démarrage à froid, la création de l'activité lors d'un démarrage à froid ou à chaud, et l'affichage de la première image. |
| [Temps jusqu'à l'affichage complet][2] | Le temps nécessaire pour qu'une application devienne interactive pour l'utilisateur. | Le temps nécessaire pour afficher la première image de l'interface utilisateur de l'application, ainsi que le contenu qui se charge de manière asynchrone après l'affichage de l'image initiale. |

Les temps jusqu'à l'affichage initial et jusqu'à l'affichage complet sont classés par type de lancement :
- [Démarrage à froid][3] : L'application est lancée à partir de zéro. Les démarrages à froid se produisent lorsque l'application est lancée pour la première fois depuis le démarrage de l'appareil ou depuis que le système a mis fin au processus de l'application.
- [Démarrage à chaud][4] : L'application est lancée en utilisant un sous-ensemble des opérations qui ont lieu lors d'un démarrage à froid. Les démarrages à chaud résultent de situations telles qu'un utilisateur quittant l'application ou relançant l'application. Les démarrages à chaud peuvent également résulter du lancement de `Activity` par l'utilisateur alors que le processus du système d'exploitation existe déjà, comme lors de l'arrivée d'une notification push silencieuse ou de l'exécution d'un job `WorkManager`.

## Suivi automatisé {% #automated-tracking %}

Le SDK Android mesure automatiquement le temps jusqu'à l'affichage initial (TTID) pour la vue `ApplicationLaunch`. Aucune configuration n'est requise pour le TTID. Le TTID peut être profilé en option à l'aide du [profileur Android][5].

## Suivi manuel {% #manual-tracking %}

Le temps jusqu'à l'affichage complet (TTFD) n'est pas mesuré automatiquement. Appelez `GlobalRumMonitor.get().reportAppFullyDisplayed()` lorsque votre application atteint sa propre définition de « entièrement affichée » :

```kotlin
class HomeActivity : AppCompatActivity() {

    private val viewModel: HomeViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        setContentView(R.layout.activity_home)
        super.onCreate(savedInstanceState)

        viewModel.uiState.observe(this) { state ->
            if (state.isLoaded) {
                 GlobalRumMonitor.get().reportAppFullyDisplayed()
            }
        }
    }
}
```

Si vous utilisez `reportFullyDrawn` pour identifier le moment de l'affichage complet, utilisez [`getFullyDrawnReporter`][6] pour vous abonner et appelez `GlobalRumMonitor.get().reportAppFullyDisplayed()` à partir de là.

{% alert level="danger" %}
Si le temps jusqu'à l'affichage complet n'est pas défini, le SDK Android collecte uniquement le TTID.
{% /alert %}

## Explorer les données de lancement de l'application {% #explore-application-launch-data %}

### RUM Summary {% #rum-summary %}

Le TTID et le TTFD sont présentés dans RUM Summary, sous Mobile Performance. Le Mobile Performance Dashboard autonome contient également des graphiques de répartition du TTID et du TTFD.

{% img src="real_user_monitoring/android/android-rum-summary-app-launch.png" alt="Android RUM Summary" style="width:90%;" /%}

### Événements vitaux {% #vital-events %}

Le temps jusqu'à l'affichage initial et le temps jusqu'à l'affichage complet sont présentés comme des événements vitaux dans la session RUM. Ils se trouvent également sous la première vue après la vue `ApplicationLaunch`. Le TTID et le TTFD sont capturés si l'utilisateur lance l'application dans la session. Ni le TTID ni le TTFD n'apparaissent si l'utilisateur ne lance pas l'application pendant la session.

{% img src="real_user_monitoring/android/android-app-launch-session.png" alt="Panneau latéral de session Android " style="width:90%;" /%}

Le TTID et le TTFD peuvent être interrogés dans RUM Sessions Explorer à l'aide des attributs suivants du type d'événement vital :
- `@vital.type:app_launch`
- `@vital.name:time_to_initial_display` ou `@vital.name:time_to_full_display`

Chaque panneau latéral TTID et TTFD contient une visualisation de distribution, une indication sur le fait que le lancement était à froid ou à chaud, et une cascade d'événements.

{% img src="real_user_monitoring/android/android-ttid-vital.png" alt="Événement vital de temps jusqu'à l'affichage initial " style="width:90%;" /%}

### Métriques {% #metrics %}

Le temps jusqu'à l'affichage initial et le temps jusqu'à l'affichage complet sont calculés en tant que métriques :
- `rum.measure.app.startup_to_initial_display`, qui représente le temps jusqu'à l'affichage initial
- `rum.measure.app.startup_to_full_display`, qui représente le temps jusqu'à l'affichage complet

Ces métriques contiennent l'attribut `@vital.startup_type` pour spécifier le type de lancement pour une surveillance précise.

{% alert level="danger" %}
La métrique `rum.measure.app.startup_to_full_display` n'est pas calculée si le temps jusqu'à l'affichage complet n'est pas défini.
{% /alert %}

[1]: https://developer.android.com/topic/performance/vitals/launch-time#time-initial
[2]: https://developer.android.com/topic/performance/vitals/launch-time#time-full
[3]: https://developer.android.com/topic/performance/vitals/launch-time#cold
[4]: https://developer.android.com/topic/performance/vitals/launch-time#warm
[5]: /fr/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=android
[6]: https://developer.android.com/reference/androidx/activity/ComponentActivity#getFullyDrawnReporter()

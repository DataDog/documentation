Le suivi du lancement de l'application vous aide à comprendre à quelle vitesse votre application devient utilisable après qu'un utilisateur l'a ouverte sur son appareil Apple. Utilisez-le pour identifier les temps de démarrage lents, suivre les régressions de performance et optimiser la première impression de l'utilisateur concernant votre application.

## Fonctionnement {% #how-it-works %}

Pendant l'initialisation, le SDK RUM iOS crée une vue appelée `ApplicationLaunch`. L'heure de début de cette vue correspond au début du processus iOS. La vue `ApplicationLaunch` inclut tous les logs, actions et ressources créés avant votre premier appel à `startView`.

{% alert level="danger" %}
L'action `application_start` n'est pas collectée dans les versions 3.5.0+ du SDK iOS. Le `rum.measure.app.startup_time metric` est marqué comme obsolète mais continue de rapporter des données provenant d'appareils exécutant des versions d'application qui utilisent d'anciennes versions du SDK.
{% /alert %}

Dans les versions 3.5.0+ du SDK iOS, le temps jusqu'au premier affichage (TTID) et le temps jusqu'à l'affichage complet (TTFD) sont collectés pendant la période de lancement de l'application.

| Mesure | Résumé | Détails |
|-------------|---------|---------|
| Temps jusqu'au premier affichage | Le temps nécessaire pour afficher la première image de l'interface utilisateur de l'application. | Le temps nécessaire à une application pour produire sa première image, incluant l'initialisation du processus, la création de la hiérarchie des scènes et des vues, et le rendu initial de l'interface utilisateur. L'écran de démarrage, géré par iOS, n'est pas inclus dans ce calcul. |
| Temps jusqu'à l'affichage complet | Le temps nécessaire pour qu'une application devienne interactive pour l'utilisateur. | Le temps nécessaire pour afficher la première image de l'interface utilisateur de l'application, ainsi que le contenu qui se charge de manière asynchrone après l'affichage de la première image. |

Chaque temps jusqu'au premier affichage et temps jusqu'à l'affichage complet est classé par type de lancement. iOS n'indique pas à une application si un lancement est [à froid ou à chaud][1] ; le SDK iOS utilise donc une heuristique. Il compare le processus actuel de l'application avec le processus précédent de l'application ayant exécuté le SDK, y compris les processus qu'iOS a démarrés en arrière-plan :
- Démarrage à froid : le SDK qualifie un lancement de démarrage à froid lorsqu'il ne dispose d'aucun état enregistré provenant d'un lancement précédent (par exemple, lors du premier lancement après une installation), lorsque la version de l'application a changé, lorsque l'appareil a redémarré depuis le début de ce processus précédent ou lorsque plus de 7 jours se sont écoulés depuis son démarrage. Les 7 jours sont mesurés à partir du début du processus précédent de l'application, et non à partir de la dernière fois que l'utilisateur a utilisé l'application.
- Démarrage à chaud : le SDK qualifie tout autre lancement d'un nouveau processus d'application de démarrage à chaud. Cela inclut les lancements après que l'utilisateur a forcé la fermeture de l'application, après qu'iOS a mis fin à l'application en arrière-plan et après un plantage. Apple considère également qu'un lancement est un démarrage à froid lorsqu'iOS a supprimé de la mémoire le code et les frameworks de l'application, par exemple après que l'utilisateur a joué à un jeu gourmand en mémoire. Le SDK ne peut pas détecter cela, ces lancements sont donc qualifiés de démarrages à chaud.

Les démarrages à froid comme à chaud peuvent être [préchauffés][2], ce qui est une optimisation spécifique à iOS à partir d'iOS 15. Dans ce scénario, le système prépare de manière proactive le processus de l'application en arrière-plan pour améliorer les futurs temps de lancement. Le préchauffage se produit généralement lorsque :
- L'appareil a récemment redémarré.
- Le système prédit que l'utilisateur est susceptible d'ouvrir l'application prochainement.
- Le système d'exploitation exécute des routines d'optimisation en arrière-plan.

Pour les lancements préchauffés, le SDK mesure le temps jusqu'au premier affichage à partir du moment où le SDK est chargé, et non à partir du début du processus. Les durées des lancements préchauffés ne sont pas directement comparables à celles des autres lancements ; filtrez donc sur `@vital.is_prewarmed` lorsque vous comparez les durées de lancement.

## Suivi automatisé {% #automated-tracking %}

Le SDK iOS mesure automatiquement le temps jusqu'au premier affichage (TTID) pour la vue `ApplicationLaunch`. Aucune configuration n'est requise pour le TTID. Le TTID peut être profilé en option à l'aide du [profileur iOS][3].

Le SDK écarte le TTID si la première image est affichée plus de 60 secondes après le lancement et ne collecte pas le TTID pour les lancements en arrière-plan.

**Remarque** : sur macOS, le temps jusqu'au premier affichage se termine lorsque la première fenêtre de l'application est visible, après son premier rendu. Toute fenêtre compte, y compris la fenêtre d'un élément de barre de menus, même lorsqu'elle est masquée par d'autres fenêtres. Si le SDK démarre après l'apparition de la première fenêtre, le SDK enregistre le TTID lors de la mise à jour suivante de cette fenêtre ; initialisez donc le SDK le plus tôt possible.

Les lancements sur macOS ne sont pas préchauffés, et chaque lancement compte comme un lancement utilisateur. Le profilage TTID n'est pas disponible sur macOS.

## Suivi manuel {% #manual-tracking %}

Chaque application définit différemment ce que signifie « entièrement affichée », le SDK ne mesure donc pas automatiquement le temps jusqu'à l'affichage complet (TTFD). Appelez `RUMMonitor.shared().reportAppFullyDisplayed()` lorsque votre application atteint cet état :

```swift
@MainActor
class HomeViewController: UIViewController {
    override func viewDidLoad() {
        super.viewDidLoad()
        Task { await loadData() }
    }

    private func loadData() async {
        let url = URL(string: "https://api.example.com/data")!
        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            updateUI(with: data)
        } catch {
            // Handle the error if needed
        }

        // Mark the app as fully displayed
        RUMMonitor.shared().reportAppFullyDisplayed()
    }
}
```

Envoyez le signal uniquement après que l'interface utilisateur a été mise à jour avec le contenu reçu ou que l'erreur a été traitée. Seul le premier appel compte, et le SDK ignore les appels effectués plus de 90 secondes après le lancement.

{% alert level="danger" %}
Si le temps jusqu'à l'affichage complet n'est pas défini, le SDK iOS collecte uniquement le temps jusqu'au premier affichage.
{% /alert %}

## Explorer les données de lancement de l'application {% #explore-application-launch-data %}

### RUM Summary {% #rum-summary %}

Le temps jusqu'au premier affichage et le temps jusqu'à l'affichage complet sont présentés dans {% ui %}RUM Summary{% /ui %}, sous {% ui %}Mobile Performance{% /ui %}. Le {% ui %}Mobile Performance Dashboard{% /ui %} autonome contient également des visuels de distribution pour le temps jusqu'au premier affichage et le temps jusqu'à l'affichage complet.

{% img src="real_user_monitoring/ios/ios-rum-summary-app-launch.png" alt="iOS RUM Summary" style="width:90%;" /%}

### Événements vitaux {% #vital-events %}

Le temps jusqu'au premier affichage et le temps jusqu'à l'affichage complet sont présentés comme des événements vitaux dans la session RUM. Ils se trouvent également sous la première vue après la vue `ApplicationLaunch`. Le TTID et le TTFD sont capturés au plus une fois par processus d'application, lorsque l'utilisateur lance l'application ou ouvre une application préchauffée. Le retour à une application qui est toujours en cours d'exécution en arrière-plan ne produit pas de TTID ou de TTFD, et il en va de même pour un processus qu'iOS démarre en arrière-plan, comme pour une récupération en arrière-plan.

{% img src="real_user_monitoring/ios/ios-app-launch-session.png" alt="Panneau latéral de session iOS " style="width:90%;" /%}

Le TTID et le TTFD peuvent être interrogés dans {% ui %}RUM Sessions Explorer{% /ui %} à l'aide des attributs suivants sur le type d'événement vital :
- `@vital.type:app_launch`
- `@vital.name:time_to_initial_display` ou `@vital.name:time_to_full_display`

Chaque panneau latéral TTID et TTFD contient une visualisation de distribution, une indication sur le fait que le lancement était à froid ou à chaud, et une cascade d'événements.

{% img src="real_user_monitoring/ios/ios-ttid-vital.png" alt="Événement vital de temps jusqu'au premier affichage" style="width:90%;" /%}

### Métriques {% #metrics %}

Le temps jusqu'au premier affichage et le temps jusqu'à l'affichage complet sont calculés en tant que métriques :
- `rum.measure.app.startup_to_initial_display`, qui représente le temps jusqu'au premier affichage
- `rum.measure.app.startup_to_full_display`, qui représente le temps jusqu'à l'affichage complet

Ces métriques contiennent des attributs permettant de spécifier le type de lancement pour une surveillance précise :
- `@vital.startup_type`
- `@vital.is_prewarmed`

{% alert level="danger" %}
La métrique `rum.measure.app.startup_to_full_display` n'est pas calculée si le temps jusqu'à l'affichage complet n'est pas défini.
{% /alert %}

[1]: https://developer.apple.com/documentation/xcode/reducing-your-app-s-launch-time
[2]: https://developer.apple.com/documentation/uikit/about-the-app-launch-sequence
[3]: /fr/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=ios

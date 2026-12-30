{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiling_tab_in_explorer.png" 
alt="Onglet de profilage du navigateur dans l'explorateur de sessions." 
style="width:100%;" /%}

Le profilage du navigateur montre comment votre application se comporte dans les navigateurs de vos utilisateurs et vous aide à déterminer pourquoi elle ne répond pas au chargement de la page ou au cours de son cycle de vie. Utilisez les données de profilage et les analyses RUM pour identifier le code exécuté pendant une [Long Animation Frame (LoAF)][1] et déterminer comment l'exécution de JavaScript et les tâches de rendu influent sur les performances perçues par l'utilisateur.

Pour commencer, activez le profilage du navigateur dans la configuration de votre SDK RUM. Après l'avoir activé, cliquez sur un échantillon d'événement profilé pour voir les données de profilage détaillées.

### Configuration {% #setup %}

#### Étape 1 - Configurer RUM {% #step-1-set-up-rum %}

{% alert %}
La version 7.17 ou ultérieure du SDK Browser est *recommandée* (la version 6.12 ou ultérieure est requise).
{% /alert %}

Pour commencer à collecter des données, configurez [RUM Browser Monitoring][2].

#### Étape 2 - Configurer le taux d'échantillonnage du profilage {% #step-2-configure-the-profiling-sampling-rate %}

1. Initialisez le SDK RUM et configurez `profilingSampleRate`, qui détermine le pourcentage de sessions profilées (par exemple, 25 % signifie que le profilage est exécuté sur 25 sessions ingérées sur 100).
    ```javascript
    import { datadogRum } from '@datadog/browser-rum'

    datadogRum.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APPLICATION_ID>',
      site: 'datadoghq.com',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      profilingSampleRate: 25,
      trackLongTasks: true,
      trackUserInteractions: true,
    })
    ```

2. Configurez vos serveurs web pour servir des pages HTML avec l'en-tête de réponse HTTP `Document-Policy: js-profiling` :
    ```javascript
        app.get("/", (request, response) => {
            … 
            response.set("Document-Policy", "js-profiling");
            …
        });
    ```

3. **Vérification du quota** : avant de démarrer une session profilée, le SDK effectue une requête auprès d'une API de quota pour déterminer si la session RUM actuelle reçoit des données de profilage.

    Si vous utilisez un [proxy][3] ou une [CSP][4], vous devez également autoriser le sous-domaine `quota.` de l'origine d'ingestion standard de votre site (par exemple, `https://quota.browser-intake-datadoghq.com` pour US1, desservant l'endpoint `/api/v2/profiling/quota`). Consultez la liste complète des endpoints de quota par site dans la section [Endpoints pris en charge][5], et consultez la [documentation de configuration du proxy][3] pour plus de détails sur le routage des requêtes spécifiques aux sous-domaines.

4. Configurez le partage de ressources entre origines (CORS) si nécessaire.

      Cette étape n'est requise que si vos fichiers JavaScript sont servis depuis une origine différente de celle de votre HTML. Par exemple, si votre HTML est servi depuis `cdn.com` et vos fichiers JavaScript depuis `static.cdn.com`, vous devez activer CORS pour rendre les fichiers JavaScript visibles pour le profileur. Pour plus d'informations, consultez la section [Profilage du navigateur et CORS](#cors).
    
    Pour activer CORS :

    - Ajoutez un attribut `crossorigin="anonymous"` aux balises `<script/>`
    - Assurez-vous que la réponse JavaScript inclut l'en-tête HTTP `Access-Control-Allow-Origin: *` (ou la valeur d'origine appropriée)
    
       ```javascript
       app.get("/", (request, response) => {
           … 
           response.header("Access-Control-Allow-Origin", "*");
           response.header("Access-Control-Allow-Headers",
           …
       });
       ```

{% collapse-content title="Profilage du navigateur et CORS" id="cors"%}

##### Exigences pour les scripts inter-origines (CORS) {% #requirements-for-cross-origin-scripts-cors %}

Si les informations d'exécution ou d'attribution d'un script doivent être affichées dans les entrées de performance (et donc capturées dans le profilage du navigateur), la ressource (par exemple, un fichier JavaScript) doit être récupérée avec des en-têtes CORS qui autorisent explicitement son partage avec l'origine effectuant la mesure (votre application).

En résumé :

- Si un script est chargé à partir d'une source de même origine, l'attribution est autorisée et vous pouvez voir les données de profilage attribuées à ce script.
- Si un script est chargé depuis une origine différente _sans_ politique CORS permissive (comme `Access-Control-Allow-Origin` autorisant l'origine de la page), l'attribution est bloquée et vous ne voyez pas les données de profilage attribuées à ce script.

Cette politique CORS limite le profilage aux seuls scripts explicitement destinés à être profilés par d'autres origines.

##### Quel est le rapport entre CORS et le profilage du navigateur ? {% #how-does-cors-relate-to-browser-profiling %}

Lorsque vous démarrez le profileur de navigateur de Datadog (qui utilise l'[API JS Self-Profiling][6]), le profileur peut capturer les traces de pile de l'exécution JavaScript, mais il n'inclut l'_attribution_ (noms de fonctions, URL, etc.) que pour les scripts suivants :

- Scripts ayant la même origine que la page initiant le profilage
- Scripts inter-origines dont le profilage est explicitement autorisé au moyen de CORS

Cela protège le contenu tiers et les utilisateurs contre la fuite de détails d'exécution au-delà des limites de sécurité.

##### Pourquoi l'attribut crossorigin="anonymous" est-il nécessaire ? {% #why-is-the-crossoriginanonymous-attribute-needed %}

Sans l'attribut `crossorigin="anonymous"`, le navigateur n'effectue pas de requête compatible CORS pour le script. Le navigateur récupère le script sans CORS, ce qui signifie :

- Aucune politique CORS ne s'applique.
- Aucune information d'authentification (cookies, authentification HTTP, etc.) n'est envoyée.
- Le script récupéré n'est pas éligible à une attribution détaillée dans les entrées de performance ou les traces de pile. Ces éléments de la pile d'appels s'affichent sous le nom (anonymous) ou sans attribution.

Pour protéger la confidentialité des scripts inter-origines, _les deux_ parties doivent accepter de partager des informations :
- La page doit explicitement demander une récupération compatible CORS, avec `crossorigin="anonymous"`.
- Le serveur doit l'autoriser, avec un en-tête `Access-Control-Allow-Origin` dans la réponse.

Un script n'est éligible à l'attribution dans l'API JS Self-Profiling que lorsque ces deux conditions sont remplies.

{% /collapse-content %}

#### Étape 3 - Téléverser vos maps source {% #step-3-upload-your-source-maps %}

Les profils collectés à partir du code de production contiennent des noms de fonctions minifiés, des chemins de fichiers ainsi que des numéros de ligne et de colonne. Datadog utilise des maps source JavaScript pour retrouver les éléments correspondants dans votre code source original, dans les graphiques en flamme, les hiérarchies d'appels et les listes de fonctions.

Téléversez vos maps source avec [`datadog-ci`][11] ou un [plugin de build Datadog][12] dans le cadre de votre build ou de votre pipeline CI. Sans maps source téléversées, les profils affichent les noms de fonctions et les emplacements minifiés.

Datadog recommande de faire correspondre les maps source avec des Debug IDs. Un Debug ID associe un bundle JavaScript à sa map source sans dépendre de l'URL du bundle, du service ou de la version. La version 7.16.0 ou ultérieure du SDK Browser envoie des Debug IDs avec les profils. Cette version minimale est ultérieure à celle requise pour la déminification des traces de pile d'erreurs, décrite dans [Téléverser les maps source JavaScript][11].

Pour faire correspondre les maps source avec des Debug IDs, exécutez les commandes suivantes après votre build. Cela nécessite la version 5.24.0 ou ultérieure de `@datadog/datadog-ci` :

```shell
# Inject Debug IDs into your bundles and source maps after the build
datadog-ci sourcemaps inject /path/to/dist

# Upload the source maps and the corresponding JavaScript bundles
datadog-ci sourcemaps upload /path/to/dist --debug-id
```

Ne transmettez pas `--service`, `--release-version` ou `--minified-path-prefix` avec `--debug-id`.

Si vous utilisez une version antérieure du SDK Browser, téléversez plutôt vos maps source par service et par version. Les valeurs `--service` et `--release-version` doivent correspondre aux valeurs `service` et `version` définies dans l'initialisation de votre SDK RUM. Pour les deux méthodes, ainsi que pour les options du plugin de build, consultez [Upload JavaScript source maps][11].

#### Étape 4 - Collecter les profils pendant le chargement de la page (facultatif) {% #step-4-collect-profiles-during-page-load-optional %}

Par défaut, le SDK Browser démarre le profileur lorsque vous appelez `datadogRum.init()`. Tout ce qui se passe entre le chargement de la page et ce point n'est pas capturé.

Pour profiler l'intégralité du chargement de la page, ajoutez le script de collecte anticipée à votre page. Il s'agit d'un très petit script (environ 250 octets compressés avec gzip) qui démarre le profileur avant toute autre exécution. Lorsque le SDK démarre, il prend le relais du profileur en cours d'exécution, de sorte que le premier profil couvre la période depuis le début du chargement de la page.

{% alert %}
La collecte anticipée nécessite la version 7.20.0 ou ultérieure du SDK Browser et la configuration décrite dans [Étape 1](#step-1---set-up-rum) et [Étape 2](#step-2---configure-the-profiling-sampling-rate), y compris l'en-tête de réponse HTTP `Document-Policy: js-profiling`. Elle est prise en charge dans les navigateurs qui implémentent la [JS Self-Profiling API][6] (navigateurs basés sur Chromium tels que Chrome et Edge).
{% /alert %}

Ajoutez le script de collecte anticipée en tant que premier script de votre page, avant tout script d'application et avant le bundle du SDK RUM :

```html
<head>
  <script src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-early-collection.js"></script>

  <!-- Your RUM SDK bundle and other scripts come after -->
  <script src="https://www.datadoghq-browser-agent.com/us1/v7/datadog-rum.js"></script>
  <script>
    window.DD_RUM.init({ /* ... */ profilingSampleRate: 25 })
  </script>
</head>
```

N'ajoutez pas les attributs `async` ou `defer` : le script doit s'exécuter de manière synchrone, avant vos autres scripts. Le script est servi depuis le CDN Datadog, avec le même chemin de centre de données et la même version majeure que le bundle du SDK RUM (`us1/v7` dans cet exemple), et reçoit automatiquement des mises à jour au sein de cette version majeure. Le navigateur le met en cache, il n'est donc téléchargé qu'une seule fois et les chargements de page ultérieurs utilisent la copie mise en cache.

Ne modifiez pas le script. Il ne dispose d'aucune option de configuration.

{% collapse-content title="Intégrer le script de collecte anticipée" id="early-collection-inline" %}

Au lieu de charger le script depuis le CDN, vous pouvez copier le contenu de `https://www.datadoghq-browser-agent.com/us1/v7/datadog-early-collection.js` et le coller dans une balise `<script>` en ligne, en tant que premier script de votre page. Cela évite une requête pour le script, mais votre copie ne reçoit pas de mises à jour. Le chargement du script depuis le CDN est l'option la plus pérenne.

```html
<head>
  <script>
    /* Content of datadog-early-collection.js */
  </script>
  <!-- Your RUM SDK bundle and other scripts come after -->
</head>
```

{% /collapse-content %}

##### À quoi s'attendre {% #what-to-expect %}

- **Le script n'envoie aucune donnée** : il démarre uniquement le profileur. Le profil collecté est envoyé par le SDK, comme tout autre profil.
- **Repli silencieux** : si l'en-tête `Document-Policy: js-profiling` est manquant ou si le navigateur ne prend pas en charge la JS Self-Profiling API, le script ne fait rien et ne journalise aucune erreur. Le SDK démarre alors le profilage lorsque vous appelez `init()`, comme il le fait sans collecte anticipée.
- **Peut être inclus plusieurs fois sans risque** : si le script est évalué plus d'une fois (par exemple, à la fois depuis une mise en page partagée et un modèle de page), la première évaluation est utilisée et les autres ne font rien.

### Explorer le profilage {% #explore-profiling %}

#### Dans Sessions Explorer {% #within-the-sessions-explorer %}

Les données de profilage sont capturées lors des tâches longues et agrégées au niveau des actions, des vues, des indicateurs vitaux et des sessions. Utilisez `@profiling.has_profile` pour filtrer les événements profilés et comprendre quel code a été exécuté et comment il a affecté l'expérience de l'utilisateur. Ceci est disponible pour les sessions, les vues, les actions, les indicateurs vitaux et les tâches longues.
- **Panneau View** : données de profilage dans un nouvel onglet.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_view_panel.png" alt="Onglet Browser profiling dans le panneau View." style="width:100%;" /%}

- **Panneau Long Task** : données de profilage dans l'onglet Performance.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer.png" alt="Données de profilage du navigateur dans le panneau Long Task." style="width:100%;" /%}

- **Panneau Vitals** : données de profilage dans un nouvel onglet.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_vitals_panel.png" alt="Onglet Browser profiling dans le panneau Vitals." style="width:100%;" /%}

- **Panneau Action** : données de profilage dans un nouvel onglet.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_sessions_explorer_action_panel.png" alt="Onglet Browser profiling dans le panneau Action." style="width:100%;" /%}

#### Sur la page Profiling {% #within-the-profiling-page %}
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience.png" alt="Expérience globale de profilage du navigateur." style="width:100%;" /%}

La page Profiling, dans [**Real User Monitoring > Investigate > Profiles**][10], vous permet d'analyser et de comparer les données de profilage entre les sessions en un seul endroit. Utilisez-la pour repérer des modèles au niveau du système, comparer les fonctions les plus consommatrices et hiérarchiser les optimisations au lieu d'inspecter les sessions profilées une par une. L'expérience guidée vous accompagne dans les étapes suivantes :

1. **Se concentrer sur les vues** : choisissez les vues que vous souhaitez analyser.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_1.png" alt="Étape 1 de l'expérience d'agrégation du profilage de navigateur montrant quelles vues sélectionner." style="width:100%;" /%}

2. **Sélectionner une mesure** : choisissez un Core Web Vital, un indicateur vital personnalisé ou une action RUM à approfondir. Vous pouvez également filtrer les données selon des attributs RUM, tels que la version ou le système d'exploitation, ou les restreindre à une distribution précise, comme le 95e centile (p95).
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_2.png" alt="Étape 2 de l'expérience d'agrégation du profilage de navigateur montrant sur quelle mesure se concentrer." style="width:100%;" /%}

3. **Comparer (facultatif)** : définissez deux groupes à comparer côte à côte — par exemple, différentes versions, différents types de systèmes d'exploitation ou différentes plages de centiles — pour isoler les différences de performance entre eux.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_3.png" alt="Étape 3 de l'expérience d'agrégation du profilage de navigateur montrant comment comparer." style="width:100%;" /%}

4. **Étudier les fonctions les plus lentes** : examinez quelles fonctions consomment le plus de temps dans le profil agrégé afin de pouvoir hiérarchiser ce qu'il faut optimiser en premier. Explorez la hiérarchie des appels pour comprendre les liens entre ces fonctions et voir où le temps est consacré dans la pile d'appels ou, si vous avez choisi de comparer les groupes, observez les différences entre le groupe A et le groupe B.
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_4a.png" alt="Étape 4 de l'expérience d'agrégation du profilage de navigateur montrant les résultats à comparer entre les groupes." style="width:100%;" /%}
{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_aggregate_experience_step_4b.png" alt="Étape 4 de l'expérience d'agrégation du profilage de navigateur montrant un graphique en flammes et une liste des principales méthodes." style="width:100%;" /%}


#### Sur la page Optimization {% #within-the-optimization-page %}

La **page Optimization** présente les données de profilage dans plusieurs contextes :

- Dans la **section Troubleshoot**, Datadog échantillonne les tâches longues sur plusieurs vues pour identifier les fonctions qui contribuent le plus au temps d'exécution. Utilisez cet aperçu pour déterminer à quoi est consacré le temps d'exécution de JavaScript et quelles fonctions bloquent le thread principal, puis optimisez ces fonctions pour améliorer la réactivité.

{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_troubleshoot_section.png" alt="Exemple de la section Troubleshoot du profilage du navigateur sur la page Optimization." style="width:100%;" /%}

- Dans l'**Event Waterfall**, toute tâche longue incluant des données de profilage est marquée par une icône de profilage jaune. Cliquez sur l'un de ces événements de tâche longue pour ouvrir le panneau Long Task, qui contient des données de profilage détaillées. Utilisez ce panneau pour identifier les fonctions bloquantes, retracer leurs piles d'appels et comprendre comment l'exécution du script contribue à une mauvaise réactivité.

{% img src="real_user_monitoring/browser/optimizing_performance/browser_profiler_event_waterfall.png" alt="Exemple d'Event Waterfall pour le profilage du navigateur sur la page Optimization." style="width:100%;" /%}

#### Analyser les données de profilage avec l'IA {% #analyze-profiling-data-with-ai %}

- **[Bits Chat][7]** : depuis le panneau latéral d'une vue, d'une action, d'un indicateur vital ou d'une tâche longue, demandez à Bits Chat ce qui a ralenti l'événement. Sur la page Profiling, demandez à Bits Chat d'identifier les goulots d'étranglement au niveau du système à travers les sessions.
- **[Datadog MCP Server][8]** : Depuis vos agents IA et vos IDE, recherchez des événements RUM et analysez leurs données de profilage. Nécessite [`profiling` l'ensemble d'outils][9].

[1]: /fr/real_user_monitoring/guide/browser-sdk-upgrade/#collect-long-animation-frames-as-long-tasks
[2]: /fr/real_user_monitoring/setup/install/?platform=browser
[3]: /fr/real_user_monitoring/guide/proxy-rum-data
[4]: /fr/integrations/content_security_policy_logs
[5]: /fr/real_user_monitoring/setup/#supported-endpoints-for-sdk-domains
[6]: https://developer.mozilla.org/en-US/docs/Web/API/JS_Self-Profiling_API
[7]: /fr/real_user_monitoring/investigate_problems/troubleshoot_with_ai/bits_chat/
[8]: /fr/mcp_server/tools/#profiling
[9]: /fr/mcp_server/setup/#toolsets
[10]: https://app.datadoghq.com/rum/profiling
[11]: /fr/real_user_monitoring/guide/upload-javascript-source-maps/
[12]: /fr/real_user_monitoring/setup/additional_plugins/?platform=browser#source-maps

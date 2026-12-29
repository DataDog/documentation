### Configuration {% #setup %}

**Remarque** : la configuration de RUM et des traces utilise des données APM payantes dans RUM, ce qui peut avoir un impact sur votre facturation APM.

1. Configurez [RUM Unity Monitoring][1].

2. Utilisez `DatadogTrackedWebRequest`, un wrapper `UnityWebRequest` conçu pour remplacer directement `UnityWebRequest`, pour effectuer vos requêtes réseau. `DatadogTrackedWebRequest` active le traçage distribué Datadog.

3. Dans {% ui %}Project Settings{% /ui %}, définissez {% ui %}First Party Hosts{% /ui %} sur les domaines qui prennent en charge le traçage distribué.

    {% ui %}First Party Hosts{% /ui %} ne permet pas l'utilisation de caractères génériques, mais correspond à tous les sous-domaines d'un domaine donné. Par exemple, `api.example.com` correspond à `staging.api.example.com` et `prod.api.example.com`, mais pas à `news.example.com`.

4. _(Facultatif)_ Définissez {% ui %}Tracing Sampling Rate{% /ui %} dans {% ui %}Project Settings{% /ui %} pour conserver un pourcentage défini des traces côté serveur. Cela correspond au paramètre de projet {% ui %}Trace Sample Rate{% /ui %}, un pourcentage compris entre 0 et 100.

5. _(Facultatif)_ Définissez {% ui %}Trace Context Injection{% /ui %} dans {% ui %}Project Settings{% /ui %} sur {% ui %}All{% /ui %} ou {% ui %}Only Sampled{% /ui %} pour contrôler si le contexte de trace est injecté dans chaque requête de ressource ou uniquement dans celles échantillonnées.

[1]: /fr/real_user_monitoring/setup/install/?platform=unity

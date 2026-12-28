## Requêtes du processus principal {% #main-process-requests %}

Le SDK Electron utilise et configure `dd-trace-js`, il ne nécessite donc aucune configuration supplémentaire. Les requêtes réseau effectuées par le processus principal sont collectées en tant que ressources RUM et génèrent des traces. Les ressources du processus principal ne sont pas attachées à une vue.

Pour contrôler le nombre de traces du processus principal conservées, consultez [Suivre les traces du frontend vers le backend][1].

## Requêtes du processus de rendu {% #renderer-process-requests %}

Le SDK Browser collecte les requêtes réseau effectuées par les processus de rendu. Consultez [Suivre les requêtes réseau pour le SDK Browser][2].

[1]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=electron
[2]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser

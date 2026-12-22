Les vues sont suivies dans les processus de rendu par le SDK pour navigateur. Voir [Suivi de la navigation avec le SDK pour navigateur][1].

Les événements du processus principal ne sont pas attachés à une vue. Pour identifier le processus ayant généré un événement, utilisez les attributs `execution_context`. Par exemple, `@execution_context.type:main-process` affiche uniquement les événements générés par le processus principal. Voir [Données collectées][2].

[1]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=browser
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=electron#execution-context

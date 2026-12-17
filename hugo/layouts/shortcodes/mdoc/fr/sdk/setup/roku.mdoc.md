<!--
This partial contains setup instructions for the Roku SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Cette page décrit comment instrumenter vos chaînes Roku avec le SDK Datadog pour Roku.

Le SDK Roku prend en charge [Real User Monitoring (RUM)][1], [Error Tracking][2] et [Product Analytics][6] pour les chaînes BrightScript sur Roku OS 10 et versions ultérieures.

## Configuration {% #setup %}

{% stepper %}

{% step title="Ajouter les dépendances" %}
#### Utiliser ROPM (recommandé) {% #using-ropm-recommended %}

`ROPM` est un gestionnaire de paquets pour la plateforme Roku (basé sur NPM). Si vous n'utilisez pas déjà `ROPM` dans votre projet Roku, lisez leur [guide de démarrage][3]. Une fois votre projet configuré pour utiliser `ROPM`, vous pouvez utiliser la commande suivante pour installer la dépendance Datadog :

```shell
ropm install datadog-roku
```

#### Configuration manuelle {% #setup-manually %}

Si votre projet n'utilise pas `ROPM`, installez la bibliothèque manuellement en téléchargeant l'archive zip du [SDK Roku][4]
et en l'extrayant dans le dossier racine de votre projet.

Assurez-vous d'avoir un sous-dossier `roku_modules/datadogroku` dans les dossiers `components` et `source` de votre projet.
{% /step %}

{% step title="Initialiser le SDK" %}

Dans l'extrait d'initialisation, définissez un nom d'environnement. Pour plus d'informations, consultez [Utilisation des tags][5].

```vb.net
sub RunUserInterface(args as dynamic)
    screen = CreateObject("roSGScreen")
    scene = screen.CreateScene("MyScene")
    screen.show()

    datadogroku_initialize({
        clientToken: "<CLIENT_TOKEN>",
        applicationId: "<APPLICATION_ID>",
        site: "{% region-param key="roku_site" /%}",
        env: "<ENV_NAME>",
        sessionSampleRate: 100, ' the percentage (integer) of sessions to track
        launchArgs: args
    })

    ' complete your channel setup here
end sub
```

Vous pouvez ajuster le taux d'échantillonnage des sessions, mais Datadog recommande d'utiliser des [filtres de rétention][7] pour contrôler le volume conservé.
{% /step %}

{% step title="Configurer le consentement au suivi (conformité RGPD)" %}

Le SDK Roku commence à collecter des données dès que vous appelez `datadogroku_initialize`. Pour vous conformer aux politiques de protection des données et de confidentialité telles que le RGPD, initialisez le SDK uniquement après que l'utilisateur a donné son consentement à la collecte de données.

{% /step %}

{% step title="Activer RUM pour commencer à envoyer des données" %}

RUM est activé lorsque vous initialisez le SDK. Consultez [Activer le module Datadog RUM][8] pour les étapes suivantes.

{% /step %}

{% /stepper %}

## Envoi de données lorsque l'appareil est hors ligne {% #sending-data-when-device-is-offline %}

RUM aide à garantir la disponibilité des données lorsque l'appareil de votre utilisateur est hors ligne. Dans les zones où la couverture réseau est faible, ou lorsque la batterie de l'appareil est trop faible, tous les événements RUM sont d'abord stockés par lots sur l'appareil. 

Chaque lot suit la spécification d'ingestion. Ils sont envoyés dès que le réseau est disponible et que la batterie est suffisamment chargée pour aider à garantir que le SDK Datadog n'impacte pas l'expérience de l'utilisateur final. Si le réseau n'est pas disponible pendant que votre application est au premier plan, ou si un téléchargement de données échoue, le lot est conservé jusqu'à ce qu'il puisse être envoyé avec succès.
 
Cela signifie que même si les utilisateurs ouvrent votre application en étant hors ligne, aucune donnée ne sera perdue. Pour aider à garantir que le SDK n'utilise pas trop d'espace disque, les données sur le disque sont automatiquement supprimées si elles deviennent trop anciennes.

[1]: /fr/real_user_monitoring/
[2]: /fr/error_tracking/frontend/mobile/roku/
[3]: https://github.com/rokucommunity/ropm
[4]: https://github.com/DataDog/dd-sdk-roku
[5]: /fr/getting_started/tagging/using_tags/#rum--session-replay
[6]: /fr/product_analytics/
[7]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[8]: /fr/real_user_monitoring/setup/enable_rum/?platform=roku

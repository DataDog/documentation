<!--
This partial contains troubleshooting content for the Roku SDK.
It can be included in the Roku SDK troubleshooting page or in the unified client_sdks view.
-->

## Présentation {% #overview %}

Si vous rencontrez un comportement inattendu avec le SDK Datadog pour Roku, utilisez ce guide pour résoudre les problèmes. Si vous continuez à rencontrer des difficultés, contactez le [support Datadog][1] pour obtenir de l'aide.

## Le SDK n'envoie pas de données à Datadog {% #sdk-not-sending-data-to-datadog %}

Si votre chaîne est en cours d'exécution mais qu'aucune donnée n'apparaît dans Datadog, vérifiez que le paramètre `site` dans votre initialisation correspond au centre de données de votre organisation Datadog :

```vb.net
datadogroku_initialize({
    clientToken: "<CLIENT_TOKEN>",
    applicationId: "<APPLICATION_ID>",
    site: "datadoghq.com", ' Update this value to match your organization's datacenter
    env: "<ENV_NAME>",
    sessionSampleRate: 100,
    launchArgs: args
})
```

La valeur par défaut (`datadoghq.com`) achemine les données vers le centre de données US1. Si votre organisation se trouve dans la région EU1, AP1 ou une autre région, mettez à jour cette valeur en conséquence. Consultez la section [Configuration de la surveillance des chaînes Roku][2] pour obtenir la valeur `site` correcte pour votre région.

[1]: /fr/help
[2]: /fr/real_user_monitoring/setup/install/?platform=roku

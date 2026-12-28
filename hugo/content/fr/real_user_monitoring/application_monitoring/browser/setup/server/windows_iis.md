---
aliases:
- /fr/real_user_monitoring/browser/setup/server/windows_iis
beta: true
code_lang: windows_iis
code_lang_weight: 6
description: Configurez le serveur Windows IIS pour injecter automatiquement le SDK
  RUM Browser dans les réponses HTML à l'aide du programme d'installation du module
  Datadog.
further_reading:
- link: /real_user_monitoring/application_monitoring/browser/setup/server/
  tag: Documentation
  text: Auto-instrumentation de la surveillance du navigateur
site_support_id: rum_server_windows_iis
title: Instrumentation du serveur Windows IIS
type: multi-code-lang
---
{{< callout header="Aperçu" btn_hidden="true" >}}
L'auto-instrumentation RUM pour Windows IIS est en Preview.
{{< /callout >}}

## Présentation {#overview}

L'auto-instrumentation RUM fonctionne en injectant le SDK RUM Browser dans les réponses HTML servies par un serveur Web ou un proxy. Cette méthode utilise un module Windows qui injecte le SDK RUM dans le corps de la réponse pour les réponses servies par l'instance IIS. Une fois l'auto-instrumentation configurée, vous pouvez gérer les configurations depuis l'interface utilisateur.

{{% rum-browser-auto-instrumentation-limitations %}}

## Prérequis {#prerequisites}

Le [Datadog Agent][2] est installé et configuré.

## Configurez votre application RUM {#set-up-your-rum-application}

1. Dans Datadog, accédez à {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Manage Applications Page{{< /ui >}}, cliquez sur [{{< ui >}}New Application{{< /ui >}}][4] et sélectionnez le type d'application JavaScript (JS).
2. Sélectionnez {{< ui >}}Auto-Instrumentation{{< /ui >}} et {{< ui >}}Windows IIS{{< /ui >}}.
3. Configurez les paramètres de votre application. Consultez les [conseils sur la configuration de l'échantillonnage][4].
4. Configurez le module IIS à l'aide du programme d'installation graphique ou de la ligne de commande, comme décrit ci-dessous :

{{% collapse-content title="Utilisation du programme d'installation graphique (recommandé)" level="h3" %}}

1. Téléchargez le [programme d'installation de Datadog RUM][5].
2. Exécutez le programme d'installation en tant qu'administrateur en ouvrant le fichier `.msi`.
3. Suivez les instructions et acceptez le contrat de licence.
4. Définissez vos taux d'échantillonnage des sessions et de Session Replay. Consultez les [conseils sur la configuration de l'échantillonnage][4].
5. Copiez et exécutez la commande de configuration affichée pour chaque site IIS dans lequel vous souhaitez injecter RUM.

{{% /collapse-content %}}

{{% collapse-content title="Depuis la ligne de commande" level="h3" %}}

1. Ouvrez PowerShell en tant qu'administrateur.
2. Définissez vos taux d'échantillonnage des sessions et de Session Replay. Consultez les [conseils sur la configuration de l'échantillonnage][4].
3. Copiez et exécutez la commande de configuration affichée pour chaque site IIS dans lequel vous souhaitez injecter RUM.

{{% /collapse-content %}}

## Mise à jour de votre application RUM {#updating-your-rum-application}

Vous pouvez mettre à jour les paramètres de votre application RUM à tout moment. Depuis la liste [Application Management][3], sélectionnez votre application RUM et accédez à la page {{< ui >}}SDK Configuration{{< /ui >}}. Cliquez sur {{< ui >}}Save Changes{{< /ui >}} après avoir effectué les mises à jour.

### Taux d'échantillonnage {#sampling-rates}

Ajustez le curseur ou saisissez un pourcentage précis dans le champ de saisie pour Session Sampling ou Session Replay Sampling. Copiez et remplacez le code dans le fichier de configuration Datadog RUM pour le site IIS que vous avez instrumenté. 

{{% rum-browser-auto-instrumentation-update-user-attributes %}}

## Configuration manuelle {#manual-configuration}

### Niveau de log {#log-level}

Vous pouvez configurer le niveau de log dans le fichier IIS `applicationHost.config` :

```
<configuration>
  <system.applicationHost>
    <datadogRumServer logLevel="debug" />
  </system.applicationHost>
</configuration>
```

 Les valeurs `logLevel` possibles sont :
- `debug`
- `info` (par défaut)
- `error`

### URL de traçage autorisées {#allowed-tracing-urls}

Pour connecter les sessions RUM et les traces APM, vous pouvez configurer `allowedTracingUrls` dans le fichier `web.config` du site avec des URL fixes séparées par des virgules dans la section `datadogRum`. Les expressions régulières et les fonctions JavaScript ne sont pas prises en charge. Consultez [plus d'informations sur la corrélation des traces][1].

```
<datadogRum>
  ...
  <option name="allowedTracingUrls" value="https://api.example.com,https://other.example.com" />
</datadogRum>
```

[1]: https://docs.datadoghq.com/fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/

## Dépannage {#troubleshooting}

### RUM n'est pas injecté {#rum-is-not-injected}

Si vous remarquez que RUM n'est pas injecté dans les pages HTML, examinez les causes potentielles suivantes :

- **Inadéquation du Content-Type** : RUM est injecté uniquement dans les pages HTML. Si l'en-tête `Content-Type` n'indique pas correctement `text/html`, l'injection est ignorée.


## Désinstallez {#uninstall}

Pour supprimer complètement l'auto-instrumentation RUM, désinstallez Datadog RUM à l'aide de l'outil {{< ui >}}Windows Apps & Features{{< /ui >}}.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/application_monitoring/browser/setup/server/#limitations
[2]: /fr/agent/
[3]: https://app.datadoghq.com/rum/list/create/
[4]: /fr/real_user_monitoring/guide/best-practices-for-rum-sampling/
[5]: https://rum-auto-instrumentation.s3.us-east-1.amazonaws.com/iis/latest/x64/injector_IIS.msi
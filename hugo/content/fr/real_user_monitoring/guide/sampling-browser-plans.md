---
aliases:
- /fr/real_user_monitoring/guide/sampling-browser-and-browser-premium/
description: Découvrez comment personnaliser votre configuration d'échantillonnage
  pour Browser RUM et Browser RUM & Session Replay.
further_reading:
- link: /real_user_monitoring/application_monitoring/browser/
  tag: Documentation
  text: En savoir plus sur RUM Browser Monitoring
title: Configurer votre environnement pour l'échantillonnage de Browser RUM et de
  Browser RUM & Session Replay
---
## Présentation {#overview}

Lors de l'instrumentation d'une [application Browser RUM][1], définissez le taux d'échantillonnage correspondant à la proportion de sessions utilisateur que vous souhaitez collecter, ainsi que le pourcentage de ces sessions qui incluent les fonctionnalités [Browser RUM & Session Replay][2].

Ce guide montre, par un exemple, comment personnaliser le nombre de sessions Browser RUM & Session Replay à collecter parmi l'ensemble des sessions utilisateur dans Datadog.

## Configuration {#setup}

Le paramètre `sessionReplaySampleRate` est un pourcentage de `sessionSampleRate`.

Cette fonctionnalité nécessite le SDK Datadog Browser v3.0.0+.

<div class="alert alert-info">
Le SDK Datadog Browser v4.20.0 introduit le <code>sessionReplaySampleRate</code> paramètre d'initialisation, ce qui rend obsolète le <code>premiumSampleRate</code> et <code>replaySampleRate</code> paramètre d'initialisation.
</div>
<div class="alert alert-info">
Le SDK Datadog Browser v5.0.0 introduit deux changements de comportement majeurs :

<ul>
<li>Seules les sessions pour lesquelles une relecture a été enregistrée sont considérées comme Browser RUM & Session Replay</li>
<li>La <code>sessionReplaySampleRate</code> valeur par défaut du paramètre d'initialisation est <code>0</code>. Les versions précédentes du SDK utilisent <code>100</code>.</li>
</ul>
</div>
Lorsqu'une session est créée, RUM la suit de l'une des deux manières suivantes :

- [**Browser RUM**][2] : Les sessions, vues, actions, ressources, tâches longues et erreurs sont collectées.
- [**Browser RUM & Session Replay**][2] : Tout ce qui provient de Browser RUM est collecté, y compris les enregistrements de relecture.

Deux paramètres d'initialisation sont disponibles pour contrôler la manière dont la session est suivie :

- `sessionSampleRate` contrôle le pourcentage de l'ensemble des sessions qui sont suivies. Sa valeur par défaut est `100%` : toutes les sessions sont donc suivies.
- `sessionReplaySampleRate` est appliqué **après** le taux d'échantillonnage global et contrôle le pourcentage de sessions suivies en tant que sessions Browser RUM & Session Replay. À partir de la version 5.0.0 du SDK Datadog Browser, sa valeur par défaut est `0` : aucune session n'est donc suivie en tant que session Browser RUM & Session Replay.

Pour suivre 100 % de vos sessions en tant que Browser RUM :

{{% collapse-content title="Dernière version" level="h3" expanded=true %}}

```
datadogRum.init({
    ....
    sessionSampleRate: 100,
    sessionReplaySampleRate: 0
});
```

{{% /collapse-content %}}

{{% collapse-content title="Avant la v4.30.0" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    sessionReplaySampleRate: 0
});
```

{{% /collapse-content %}}

{{% collapse-content title="Avant la v4.20.0" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    premiumSampleRate: 0
});
```

{{% /collapse-content %}}

{{% collapse-content title="Avant la v4.10.2" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    replaySampleRate: 0
});
```

{{% /collapse-content %}}

Pour suivre 100 % de vos sessions en tant que Browser RUM & Session Replay :

{{% collapse-content title="Dernière version" level="h3" expanded=true %}}

```
datadogRum.init({
    ....
    sessionSampleRate: 100,
    sessionReplaySampleRate: 100
});
```

{{% /collapse-content %}}

{{% collapse-content title="Avant la v4.30.0" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    sessionReplaySampleRate: 100
});
```

{{% /collapse-content %}}

{{% collapse-content title="Avant la v4.20.0" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    premiumSampleRate: 100
});
```

{{% /collapse-content %}}

{{% collapse-content title="Avant la v4.10.2" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    replaySampleRate: 100
});
```

{{% /collapse-content %}}

Utilisez le curseur pour définir le pourcentage de sessions Browser RUM & Session Replay parmi les sessions utilisateur collectées pour votre application.

{{< img src="real_user_monitoring/browser/example-initialization-snippet.mp4" alt="Exemple d'extrait d'initialisation pour une application web avec des pourcentages personnalisés" video="true" width="100%" >}}

Si vous définissez `sessionSampleRate` sur 60 et `sessionReplaySampleRate` sur 50, 40 % des sessions sont abandonnées, 30 % des sessions sont collectées en tant que Browser RUM et 30 % des sessions sont collectées en tant que Browser RUM & Session Replay.

{{% collapse-content title="Dernière version" level="h3" expanded=true %}}

```
datadogRum.init({
    ....
    sessionSampleRate: 60,
    sessionReplaySampleRate: 50
});
```

{{% /collapse-content %}}

{{% collapse-content title="Avant la v4.30.0" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 60,
    sessionReplaySampleRate: 50
});
```

{{% /collapse-content %}}

{{% collapse-content title="Avant la v4.20.0" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 60,
    premiumSampleRate: 50
});
```

{{% /collapse-content %}}

{{% collapse-content title="Avant la v4.10.2" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 60,
    replaySampleRate: 50
});
```

{{% /collapse-content %}}

À partir de la v5.0.0, pour suivre 100 % des sessions qui atteignent un état personnalisé en tant que Browser RUM & Session Replay :

```
datadogRum.init({
    ....
    sessionSampleRate: 100,
    sessionReplaySampleRate: 100,
    startSessionReplayRecordingManually: true,
});

// when the custom state is reached
datadogRum.startSessionReplayRecording()
```

Avec `startSessionReplayRecordingManually: true`, les sessions qui n'appellent pas `startSessionReplayRecording()` sont considérées comme des sessions Browser RUM.

Pour plus d'informations sur le marquage et l'exploration des attributs, consultez [Browser Monitoring][3].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/application_monitoring/browser#setup
[2]: https://www.datadoghq.com/pricing/?product=real-user-monitoring--session-replay#real-user-monitoring--session-replay
[3]: /fr/real_user_monitoring/application_monitoring/browser#tagging
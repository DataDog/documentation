---
description: Comprenez les métriques de mémoire Windows et la façon dont elles correspondent
  aux métriques système Datadog, aux Live Processes et aux compteurs de performance
  Windows.
further_reading:
- link: /metrics/summary/
  tag: Documentation
  text: Metrics Catalog
- link: /metrics/explorer/
  tag: Documentation
  text: Metrics Explorer
- link: /infrastructure/process/
  tag: Documentation
  text: Live Processes
- link: /integrations/windows_performance_counters/
  tag: Documentation
  text: Intégration des compteurs de performance Windows
- link: /agent/basic_agent_usage/windows/
  tag: Documentation
  text: Utilisation de base de l'Agent pour Windows
title: Métriques de mémoire Windows dans Datadog
---
## Présentation {#overview}

Windows propose plusieurs métriques de mémoire qui servent à différentes fins de surveillance, du suivi de l'utilisation de la RAM physique à la compréhension de l'allocation de mémoire virtuelle et des charges de validation.

Utilisez ce guide pour :
- Comprenez les différences clés entre la mémoire physique, la mémoire virtuelle, la charge de validation et la limite de validation
- Identifiez les métriques Datadog qui correspondent à des concepts spécifiques de mémoire Windows
- Trouvez les métriques équivalentes dans les outils de surveillance de Datadog et les compteurs de performance Windows natifs
- Sélectionnez les métriques appropriées pour vos besoins de surveillance spécifiques

Pour plus de contexte sur l'architecture mémoire de Windows, consultez la documentation [Memory Performance Information][1] de Microsoft.

## Termes clés {#key-terms}

Mémoire physique
: RAM physique réelle utilisée. Parfois appelée « working set » ou RSS.

Charge de validation
: Total de toute la mémoire qui doit être prise en charge par la RAM ou les fichiers de pagination. Parfois appelée « octets privés ».

Limite de validation
: La charge de validation maximale à l'échelle du système est la somme de la capacité des fichiers de pagination et de la mémoire vive physique.

Mémoire virtuelle
: Quantité d'espace d'adressage virtuel utilisé par un processus. Comme les adresses virtuelles peuvent être réservées sans occuper réellement de mémoire, cette valeur peut être énorme et n'est souvent pas représentative de la quantité de mémoire réellement utilisée.

**Remarque** : Windows peut se retrouver à court de mémoire si la mémoire physique est épuisée ou si la limite de validation est atteinte. Il est utile de surveiller les deux.

## Correspondance des métriques : principaux types de mémoire et sources de surveillance{#metric-mapping-key-memory-types-to-monitoring-sources}

Le tableau suivant indique les métriques Datadog à utiliser pour surveiller des types de mémoire Windows spécifiques. Par exemple, pour surveiller l'utilisation de la mémoire vive physique, utilisez `system.mem.total`, `system.mem.usable` ou `system.processes.mem.rss`. Pour suivre la charge de validation (octets privés), utilisez `system.mem.committed` ou `system.processes.mem.vms`.

Utilisez les colonnes des métriques Live Processes et des compteurs de performance Windows natifs pour recouper les données lors du dépannage ou de la mise en relation de données provenant de différents outils de surveillance.

| Type de mémoire | Métrique système Datadog | Métrique Live Processes | Compteur de performance Windows |
| :---- | :---- | :---- | :---- | :---- |
| Mémoire physique | `system.mem.total` `system.mem.usable` `system.mem.pct_usable` `system.mem.used` `system.mem.shared` `system.processes.mem.rss` | RSS Memory RSS Memory % | `\Memory\Available Bytes` `\Process()\Working Set` `\Process()\Working Set - Private` |
| Charge de validation | `system.mem.pagefile.*` `system.swap.*` `system.mem.committed` `system.processes.mem.vms` | N/A | `\Memory\Committed Bytes` `\Process()\Private Bytes` |
| Limite de validation | `system.mem.pagefile.total` `system.swap.total` | N/A | `\Memory\Commit Limit` |
| Mémoire virtuelle |  | Mémoire virtuelle | `\Process()\Virtual Bytes` |

### Exemple : Windows Process Explorer {#example-windows-process-explorer}

Les captures d'écran suivantes montrent comment les valeurs de mémoire affichées dans Windows Process Explorer correspondent aux métriques du tableau ci-dessus. Les colonnes mises en surbrillance dans Process Explorer affichent les métriques Working Set (mémoire physique), Private Bytes (charge de validation) et Virtual Size qui correspondent aux métriques système de Datadog et à la vue Live Processes.

{{< img src="metrics/guide/windows_memory_metrics_in_datadog/windows_process_explorer.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="Windows Process Explorer avec les propriétés d'agent.exe développées" caption="La valeur Private Bytes est mappée sur system.processes.mem.vms, et la valeur Working Set est mappée sur system.processes.mem.rss" >}}

{{< img src="metrics/guide/windows_memory_metrics_in_datadog/windows_system_information.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="L'onglet Memory du panneau System Information. Sous Commit Charge, la valeur Current est mappée sur system.mem.pagefile.used et system.swap.used, et la valeur Limit est mappée sur system.swap.total et system.mem.pagefile. Sous Physical Memory, la valeur Total est mappée sur system.mem.total, la valeur Available est mappée sur system.mem.available, et la valeur Cache WS est mappée sur system.mem.cached" >}}

## Comprendre les noms des métriques du fichier de pagination {#understanding-pagefile-metric-names}

Dans Windows, le fichier de pagination et la mémoire swap sont considérés comme équivalents. Les métriques `system.swap.*` et `system.mem.pagefile.*` renvoient donc la même valeur. 

Il est important de comprendre ce que mesurent réellement les métriques `system.mem.pagefile.*`. Le Datadog Agent collecte ces métriques à partir de la [structure MEMORYSTATUS][2] de Windows, qui les définit comme suit :

* `dwTotalPageFile` : la taille actuelle de la limite de mémoire validée, en octets. Il s'agit de la mémoire physique plus la taille du fichier de pagination, moins une légère surcharge.  
* `dwAvailPageFile` : la quantité maximale de mémoire que le processus actuel peut valider, en octets. Cette valeur doit être inférieure à la capacité de validation disponible à l'échelle du système. Pour calculer cette valeur, appelez [GetPerformanceInfo][3] et soustrayez la valeur de **CommitTotal** de **CommitLimit**.

D'après ces définitions, les métriques `system.mem.pagefile.*` mesurent la mémoire validée (charge de validation et limite de validation), et non la taille du fichier de pagination lui-même. Datadog conserve la convention de nommage de l'API Windows par souci de cohérence.

Ce que chaque métrique mesure :

* `system.mem.pagefile.total` = Limite de validation (la charge de validation maximale, et non la taille du fichier de pagination)  
* `system.mem.pagefile.used` = Charge de validation actuelle (mémoire validée par tous les processus, et non utilisation du fichier de pagination)  
* `system.mem.pagefile.free` = Capacité de validation disponible (capacité de validation restante, et non espace libre du fichier de pagination)

## Métriques du fichier de pagination par version de l'Agent {#paging-file-metrics-by-agent-version}

{{< tabs >}}
{{% tab "Agent 7.76 et versions ultérieures (recommandé)" %}}

**Datadog recommande de mettre à niveau vers la version 7.76 de l'Agent ou une version ultérieure** pour accéder à des métriques de fichier de pagination plus claires et nommées avec plus de précision. Contrairement aux métriques `system.mem.pagefile.*` (qui mesurent en réalité la charge de validation), ces métriques surveillent directement votre utilisation de pagefile.sys.

Les versions `7.76` et ultérieures de l'Agent proposent les métriques suivantes pour surveiller l'utilisation du fichier de pagination (pagefile.sys) :

| Métrique | Description |
| :---- | :---- |
| `system.paging.total` | La taille totale du fichier de pagination alloué, en octets. |
| `system.paging.used` | La taille du fichier de pagination utilisé, en octets |
| `system.paging.pct_free` | Le pourcentage du fichier de pagination inutilisé. |
| `system.paging.free` | La taille du fichier de pagination inutilisé, en octets. |

{{% /tab %}}
{{% tab "Agent 7.75 et versions antérieures" %}}

Si vous utilisez une version de l'Agent antérieure à 7.76, vous pouvez calculer la taille totale de tous les fichiers de pagination (pagefile.sys) avec la formule suivante (ouvrez [Metric Explorer][4] pour l'essayer) :

```
system.mem.pagefile.total - system.mem.total
```

Les compteurs de performance suivants peuvent également être collectés via l'intégration Windows Performance Counters :

* `\Paging File()% Usage`   
* `\Paging File()% Usage Peak`

[4]: https://app.datadoghq.com/metric/explorer?graph_layout=stacked&split_mode=single&state=H4sIAAAAAAAACl2RXYrDMAyE76LHxZSk7bbUV1mKMbGcCvyTWk4hDbn7oqTtwr5Jw-fRSJ7hgYUpJ9Cwb_ZH07amaUFBX-xwY9A_Mzj0lKiu0AyVakDQAGorDdNT-vb0UWygXgwD-iriNAhQKSJjIWRQUPA-ItdtQEEecmI0Ppdo63_2Pm6VoMlG8RJpkpjOVms4j6UTOWIt1L3fTKDBPnrNE1eMu24YdyNjmb8WWK4KZNgY7Ob7av6sl-tyXQTjIVA1jiImuZPgH7XLyVO_GgSKVEG3jQLOpcqlcnFYQIND7mD1krV8WVeYgasVrj2fm_3hdDgf28O3AkzurV0uL62gL8g3E7OTLTmQo9SDgsGOjA60t4FxUeApVCyviJ_I5kFP8_6EPATiCssvmYyBFvkBAAA&paused=false#N4Ig7glgJg5gpgFxALlAGwIYE8D2BXJVEADxQEYAaELcqyKBAC1pEbghkcLIF8qo4AMwgA7CAgg4RKUAiwAHOChASAtnADOcAE4RNIKtrgBHPJoQaUAbVBGN8qVoD6gnNtUZCKiOq279VKY6epbINiAiGOrKQdpYZAYgUJ4YThr42gDGSsgg6gi6mZaBZnHKGABuMMgaWBoIcKoAdOrN8hjwwmhwTQg4CBhowABUPCB8oJHRubFYAEyJyQNpGdnK+YXFILPlVTV1Dc2tvf2DI2M8ALpUru54mKHht6r3GDGl8QAEALSfswtXKj1LDdGQgdrdBANZRQHAwJyZB4aCCZRJoURwJxyRTKdLoqBojFOehMZQiNweNDjfgQeyYLBYhQ5EDokRKK48PggOniADCUmEMBQInuaB4QA
{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://learn.microsoft.com/windows/win32/memory/memory-performance-information
[2]: https://learn.microsoft.com/windows/win32/api/winbase/ns-winbase-memorystatus
[3]: https://learn.microsoft.com/windows/win32/api/psapi/nf-psapi-getperformanceinfo
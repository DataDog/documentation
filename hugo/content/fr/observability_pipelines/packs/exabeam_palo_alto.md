---
description: En savoir plus sur le pack Exabeam - Palo Alto.
further_reading:
- link: https://www.datadoghq.com/blog/observability-pipelines-exabeam-packs/
  tag: Blog
  text: Traitez et acheminez les logs de sécurité critiques vers Exabeam avec Observability
    Pipelines
title: Exabeam - Palo Alto
---
## Présentation {#overview}

{{< img src="observability_pipelines/packs/exabeam_palo_alto.png" alt="Le pack Exabeam - Palo Alto" style="width:25%;" >}}

Ce pack traite les logs syslog PAN-OS envoyés à Exabeam et filtre les logs de trafic vides et les doublons de début, laissant le CSV brut intact.

Ce que fait ce pack :

- Étiquette la source PAN-OS
- Supprime les logs de trafic vides
- Laisse le CSV brut intact

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}
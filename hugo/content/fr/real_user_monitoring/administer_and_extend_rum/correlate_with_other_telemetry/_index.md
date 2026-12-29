---
aliases:
- /fr/real_user_monitoring/correlate_with_other_telemetry/
description: Découvrez comment mettre en relation les événements RUM avec la télémétrie
  collectée par d'autres produits Datadog.
further_reading:
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: Documentation
  text: Diagnostics simplifiés grâce à la mise en corrélation entre produits
- link: https://www.datadoghq.com/blog/unify-apm-rum-datadog/
  tag: Blog
  text: Établir une corrélation entre les événements RUM et la télémétrie APM pour
    une visibilité sur l'ensemble de la pile applicative
title: Corréler le RUM avec d'autres télémétries
---
La corrélation des données issues de divers produits Datadog fournit un contexte permettant d'estimer l'impact sur l'activité et de trouver la cause racine d'un problème en quelques clics. Configurez des connexions entre les données entrantes pour faciliter l'exploration croisée dans vos explorateurs et dashboards.

## Corréler RUM et Agent Observability {#correlate-rum-and-agent-observability}

Corrélez les sessions RUM avec les traces d'Agent Observability pour voir comment votre application web interagit avec les agents IA, des interactions utilisateur frontend au traitement IA backend. Pour mettre cela en place, consultez [Corréler Agent Observability avec RUM][4].

## Corréler RUM et les logs frontend {#correlate-rum-and-frontend-logs}

Corrélez les données collectées à partir des sessions utilisateur et des événements de vue avec les logs pour obtenir des informations plus approfondies sur le comportement de l'application et simplifier le dépannage. Pour mettre cela en place, consultez [Corréler RUM et les logs frontend][1].

{{< img src="real_user_monitoring/correlate_rum_and_logs/rum_browser_logs.png" alt="Logs de navigateur dans une action RUM" style="width:100%;" >}}

## Corréler RUM et les tests Synthetic {#correlate-rum-and-synthetic-tests}

Suivez les données des tests Synthetic jusqu'aux causes racines en examinant les événements RUM associés. [Corréler RUM et les tests Synthetic][3] pour bénéficier d'une meilleure visibilité sur vos tests Synthetic.

{{< img src="synthetics/guide/rum_in_synthetics/sessions_details_panel.png" alt="Panneau latéral des détails des sessions" style="width:100%;" >}}

## Établir une corrélation entre RUM et les traces {#correlate-rum-and-traces}

Pour connecter les événements RUM frontend aux traces backend, consultez [Suivre les traces du frontend au backend][2].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/logs/
[2]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[3]: /fr/real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/synthetics/
[4]: /fr/real_user_monitoring/administer_and_extend_rum/correlate_with_other_telemetry/llm_observability/
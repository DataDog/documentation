---
description: Découvrez comment Bits Maintenance maintient à jour les logiciels de
  vos clusters Kubernetes en évaluant, planifiant et déployant les mises à niveau
  environnement par environnement.
further_reading:
- link: https://www.datadoghq.com/blog/bits-maintenance/
  tag: Blog
  text: Présentation de Bits Maintenance, votre coéquipier IA pour l'application des
    correctifs et les mises à niveau de l'infrastructure
- link: /bits_ai/bits_maintenance/setup/
  tag: Documentation
  text: Configurer Bits Maintenance
- link: /bits_ai/bits_maintenance/campaigns_plans/
  tag: Documentation
  text: Campagnes et plans Bits Maintenance
- link: /bits_ai/bits_maintenance/instructions_memories/
  tag: Documentation
  text: Instructions et connaissances mémorisées par Bits Maintenance pour les mises
    à niveau
- link: /containers/monitoring/
  tag: Documentation
  text: Container Monitoring
title: Bits Maintenance
---
{{< callout url="https://www.datadoghq.com/product-preview/bits-maintenance/" btn_hidden="false" header="Rejoignez la Preview !" >}}
Bits Maintenance est en Preview. Utilisez ce formulaire pour demander l'accès.
{{< /callout >}}

Bits Maintenance vous aide à maintenir à jour les logiciels exécutés sur vos clusters Kubernetes, y compris les logiciels open source (OSS) et les projets fournis par des fournisseurs. Lorsqu'un projet publie une nouvelle version, Bits Maintenance étudie les changements et identifie leur impact sur votre environnement. Il génère ensuite une [campagne][2] de mise à niveau basée sur les [instructions][4] de votre équipe et l'exécute dans le respect de vos garde-fous.

Les projets OSS publient fréquemment de nouvelles versions, souvent en raison de la correction de CVE ou de décisions de fin de vie. La mise à niveau manuelle peut être lente et risquée : vous devez comprendre ce qui a changé, repérer les modifications incompatibles qui concernent votre parc, mettre à jour les configurations, déployer par étapes et vérifier les résultats. Bits Maintenance effectue ce travail pour vous.

{{< img src="bits_ai/maintenance/overview.png" alt="La page d'accueil de Bits Maintenance, montrant les projets logiciels pris en charge connectés à Bits, une campagne en attente d'approbation et une mise à niveau de cert-manager terminée dans les clusters de développement et de staging et en attente d'approbation humaine en production" style="width:100%;" >}}

Pour commencer, consultez [Configurer Bits Maintenance][6].

## Projets OSS pris en charge {#supported-oss-projects}

Bits Maintenance prend en charge un ensemble spécifique de projets Kubernetes OSS, notamment Redis, cert-manager, Argo CD et d'autres. Consultez la liste complète des projets pris en charge sur [{{< ui >}}Bits Maintenance{{< /ui >}} > {{< ui >}}Coverage{{< /ui >}}][5]. Pour demander la prise en charge d'un projet, recherchez le projet sur la page {{< ui >}}Coverage{{< /ui >}}, puis cliquez sur {{< ui >}}Request Project Coverage{{< /ui >}}.

Bits surveille chaque projet pris en charge. Pour chaque version, il collecte et analyse le code source, les notes de version, la documentation et les charts Helm. Cette connaissance, combinée aux données de votre cluster, permet à Bits d'évaluer comment les nouvelles versions de logiciels affectent spécifiquement vos clusters.

Certains projets sont expérimentaux, ce qui signifie que Datadog évalue la qualité des données et la fiabilité des mises à niveau pour ce projet. Les projets expérimentaux sont marqués d'une icône de fiole à côté du nom du projet. Vous pouvez utiliser des projets expérimentaux avec vos examens et approbations habituels.

## Comment travailler avec Bits Maintenance {#ways-to-work-with-bits-maintenance}

Vous pouvez travailler avec Bits Maintenance :
- Dans l'application web Datadog
- En utilisant le [Datadog MCP Server][3], qui dispose d'outils et de compétences Bits Maintenance
- Via [Bits Chat][1] et Slack (avec `@Datadog`)

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_chat/
[2]: /fr/bits_ai/bits_maintenance/campaigns_plans/
[3]: /fr/mcp_server/
[4]: /fr/bits_ai/bits_maintenance/instructions_memories/#upgrade-instructions
[5]: https://app.datadoghq.com/bits-ai/maintenance/coverage
[6]: /fr/bits_ai/bits_maintenance/setup/
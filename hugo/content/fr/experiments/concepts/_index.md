---
description: Concepts fondamentaux pour la configuration des sujets, des expositions,
  des requêtes d'entrepôt et de l'impact cumulé des expériences.
title: Concepts
---
## Présentation {#overview}

Ces pages présentent les concepts fondamentaux d'Experiments : randomisation des sujets, analyse avec randomisation externe et optimisation des requêtes exécutées nativement dans l'entrepôt. Elles expliquent également comment mesurer l'impact cumulé sur l'ensemble des expériences et l'effet combiné des changements déployés avec des groupes témoins.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/experiments/concepts/subject_types" >}}Types de sujets : configurer les unités utilisées par Datadog pour randomiser les expériences et associer les expositions aux métriques{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/exposure_sql" >}}Modèles SQL d'exposition : fournir des données d'exposition issues de votre entrepôt pour utiliser votre propre méthode de randomisation{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/identity_resolution" >}}Résolution d'identité : relier les expositions des expériences aux métriques enregistrées sous différents identifiants{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/sql_template_variables" >}}Variables de modèle SQL : réduire le volume de données analysées par les pipelines d'expérience natifs de l'entrepôt{{< /nextlink >}}
    {{< nextlink href="/experiments/concepts/cumulative_impact" >}}Impact cumulé : agréger au fil du temps l'effet des expériences menées sur une métrique, ajusté en fonction du bruit{{< /nextlink >}}
    {{< nextlink href="/experiments/holdouts" >}}Groupes témoins d'expérience : mesurer l'effet combiné des changements déployés{{< /nextlink >}}
{{< /whatsnext >}}
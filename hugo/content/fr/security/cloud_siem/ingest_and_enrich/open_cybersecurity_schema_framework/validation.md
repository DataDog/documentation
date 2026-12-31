---
description: Utilisez les métriques de validation et les logs de résultats OCSF pour
  évaluer et améliorer la qualité des mappages de logs de sécurité.
disable_toc: false
further_reading:
- link: /security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/
  tag: Documentation
  text: Open Cybersecurity Schema Framework dans Cloud SIEM
- link: /security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/ocsf_processor/
  tag: Documentation
  text: Configurer un processeur OCSF
- link: /logs/log_configuration/pipelines/
  tag: Documentation
  text: Pipelines de traitement de logs
title: Surveiller la qualité des logs OCSF
---
## Présentation {#overview}

Cloud SIEM valide des échantillons de logs de sécurité mappés sur OCSF par rapport au schéma déclaré dans chaque log. Le [Cloud SIEM - OCSF Log Quality dashboard][3] vous aide à identifier les sources présentant des problèmes de mappage et à suivre la qualité des logs après avoir effectué des modifications. Pour obtenir des informations générales sur le schéma et les pipelines pris en charge, consultez [Open Cybersecurity Schema Framework in Cloud SIEM][1].

## Configurer les sorties de validation {#configure-validation-outputs}

1. Accédez à **Security** > **Cloud SIEM** > **Settings** > [**OCSF Validation**][2].
1. Activez **Enable OCSF validation outputs** pour envoyer des métriques de validation à votre organisation. Ce paramètre est activé par défaut.
1. En option, activez **Send detailed finding logs** pour recevoir un log pour chaque erreur ou avertissement de validation trouvé dans les enregistrements échantillonnés. Ce paramètre est désactivé par défaut.

Les logs de résultats nécessitent que les sorties de validation soient activées. La désactivation des sorties de validation arrête à la fois les métriques et les logs de résultats. Les modifications affectent les résultats de validation ultérieurs ; les métriques et les logs existants restent disponibles conformément à leurs paramètres de conservation.

## Explorer le dashboard OCSF Log Quality {#explore-the-ocsf-log-quality-dashboard}

Ouvrez le [Cloud SIEM - OCSF Log Quality dashboard][3] et sélectionnez une période contenant des résultats de validation. Utilisez les filtres `source` et `ocsf_version` pour vous concentrer sur une source de logs et une version de schéma. Les filtres `error_type` et `warning_type` affinent les widgets d'analyse correspondants. Les nombres et pourcentages du dashboard décrivent les logs échantillonnés, et non l'ensemble des logs d'une source.

{{< img src="security/security_monitoring/ocsf/validation_dashboard.png" alt="Partie supérieure du dashboard Cloud SIEM OCSF Log Quality montrant les filtres et les widgets Validation Quality" style="width:100%;" >}}

| Section du dashboard | Ce qu'elle montre | Comment l'utiliser |
| --- | --- | --- |
| Validation Quality | - Nombre de logs échantillonnés, valides et invalides<br />- Sources OCSF actives<br />- Taux de réussite de la validation (pourcentage de logs échantillonnés sans erreur)<br />- Couverture moyenne des champs obligatoires (proportion moyenne de champs OCSF obligatoires présents dans les logs échantillonnés) | Comparez l'évolution du taux de réussite avec le nombre de logs et la couverture des champs pour voir si la qualité s'améliore. |
| Attribute Coverage | Couverture moyenne des champs obligatoires et recommandés au fil du temps, ainsi que la couverture moyenne et minimale par source. La couverture mesure si les champs sont présents, et non si leurs valeurs sont correctes. | Trouvez les sources avec des champs manquants et comparez leur couverture moyenne avec la couverture la plus basse observée. |
| Failed Log Validation Groups | Sources présentant le plus grand nombre de logs échantillonnés invalides et des Log Patterns récurrents d'erreurs de validation. Les Log Patterns nécessitent l'activation des logs de résultats détaillés. | Identifiez une source affectée et inspectez les échecs répétés. |
| Error Analysis | Nombre d'erreurs de validation par type et par source, avec une tendance par type d'erreur. Un log comportant une erreur est invalide, et un seul log peut produire plusieurs erreurs. | Trouvez les échecs de schéma les plus courants et les sources qu'ils affectent. Le nombre d'erreurs peut dépasser le nombre de logs invalides. |
| Warning Analysis | Nombre d'avertissements par type et par source. Des avertissements peuvent apparaître dans des logs par ailleurs valides, et un seul log peut produire plusieurs avertissements. | Examinez les lacunes potentielles de qualité après avoir corrigé les erreurs de validation. |

Si le dashboard ne contient aucune donnée, vérifiez la période sélectionnée, si la source possède des logs mappés sur OCSF et si les sorties de validation sont activées. L'absence de données ne signifie pas que tous les logs sont valides.

### Examiner une source en échec {#investigate-a-failed-source}

1. Dans le [OCSF Log Quality dashboard][3], définissez le filtre `source` sur une source avec des logs invalides ou une faible couverture des champs.
1. Dans la section **Error Analysis** du dashboard, recherchez le type d'erreur le plus courant. Si les logs de résultats détaillés sont activés, inspectez les **Validation Error Log Patterns** dans la section **Failed Log Validation Groups**, ou recherchez `service:ocsf-runtime-validation` et la source dans Logs Explorer. Les logs de résultats incluent le message de validation, le type, le chemin d'attribut OCSF et un lien `log_url` vers le log original échantillonné.
1. Ouvrez le log original et inspectez ses attributs `ocsf`. Comparez le champ affecté avec le schéma OCSF pour la classe et la version de ce log. Le lien `log_url` pointe vers le log original, qui doit toujours être disponible et auquel vous devez toujours avoir accès.
1. Corrigez un mappage de source modifiable, tel qu'un [processeur OCSF personnalisé][5], ou examinez les données source et le [pipeline d'intégration][4] pertinent. Comparez ensuite les résultats de la source après une exécution de validation ultérieure.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/
[2]: https://app.datadoghq.com/security/configuration/siem/ocsf
[3]: https://app.datadoghq.com/dash/integration/32530/cloud-siem---ocsf-log-quality
[4]: /fr/logs/log_configuration/pipelines/?tab=source#integration-pipelines
[5]: /fr/security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/ocsf_processor/
---
description: Découvrez comment Datadog gère les versions des mises à jour de BYOC
  pour Logs, les publie et recommande de les déployer.
disable_toc: false
further_reading:
- link: /byoc-logs/release_notes/
  tag: Documentation
  text: Notes de version de BYOC pour Logs
- link: /observability_pipelines/guide/upgrade_worker/
  tag: Documentation
  text: Mettre à niveau l'Observability Pipelines Worker
- link: /byoc-logs/install/
  tag: Documentation
  text: Installer ou mettre à niveau BYOC pour Logs
title: Versions et mises à jour de BYOC pour Logs
---
BYOC (Bring Your Own Cloud) pour Logs comprend deux composants déployés par le client :

- Le moteur BYOC, distribué via le `datadog/cloudprem`chart Helm 
- L'Observability Pipelines Worker (OPW)

Les composants sont versionnés indépendamment. Chaque version de BYOC est une paire de versions validée, composée d'une version de chaque composant et de son chart Helm correspondant. Datadog recommande de déployer cette paire de versions ; les autres combinaisons ne sont pas validées en tant que version BYOC.

## Rythme de publication {#release-cadence}

Datadog publie au moins une version du moteur BYOC par mois. Des versions peuvent être publiées plus fréquemment, et des versions correctives sont publiées selon les besoins. Chaque version du moteur inclut un chart Helm correspondant et des notes de version.

Une version BYOC est publiée lorsque le moteur change ou lorsque Datadog ajoute une mise à jour de l'OPW à la paire validée. Un composant peut rester inchangé entre les versions.

## Gestion des versions {#versioning}

Chaque composant utilise un `MAJOR.MINOR.PATCH`numéro de version . Le numéro de version indique l'impact attendu d'une mise à jour :

| Type de version | Impact attendu |
|--------------|-----------------|
| **Majeure** | Contient une modification incompatible ou nécessite une migration. Les notes de version indiquent la procédure de mise à niveau. |
| **Mineure** | Ajoute des fonctionnalités ou des améliorations rétrocompatibles. |
| **Correctif** | Ajoute des correctifs rétrocompatibles, des mises à jour de sécurité ou des améliorations incrémentielles. |

Les mises à jour mineures et les correctifs sont destinés à rester rétrocompatibles. Datadog ne garantit pas que les correctifs sont rétroportés vers les anciennes versions. Restez sur la dernière version majeure et appliquez les mises à jour mineures et les correctifs au moins une fois par mois.

## Communication sur la version {#release-communication}

Chaque communication sur une version BYOC inclut :

- La date de sortie, le type de version et le calendrier de mise à jour recommandé
- Les changements, correctifs, problèmes connus et instructions de mise à niveau spécifiques à la version

La communication sur la version identifie la paire de versions au format suivant :

| Composant | Version |
|-----------|---------|
| Moteur BYOC | `<ENGINE_VERSION>` (`datadog/cloudprem` chart Helm `<ENGINE_CHART_VERSION>`) |
| OPW | `<OPW_VERSION>` (`datadog/observability-pipelines-worker` chart Helm `<OPW_CHART_VERSION>`) |

Utilisez les versions exactes indiquées dans la communication sur la version. Une version de composant ou de chart peut ne pas changer à chaque version.

## Gels de production {#production-freezes}

Vous contrôlez le moment où les mises à jour sont déployées et pouvez maintenir les versions figées pendant un gel de production. Les mises à jour de routine peuvent attendre une fenêtre de changement approuvée. Pour un problème de sécurité critique, un risque de stabilité ou un défaut grave, Datadog peut recommander d'appliquer une mise à jour pendant le gel. La communication sur la version identifie l'urgence et toute action requise.

## Planifier une mise à jour {#plan-an-update}

1. Utilisez la paire de versions validée. Consultez les notes de version de la version cible et de toutes les versions que vous ne déployez pas, notamment les problèmes connus, les versions intermédiaires requises et les limitations du retour en arrière.
2. Testez le trafic de logs représentatif, les règles de traitement, l'ingestion, les requêtes, les intégrations et la surveillance dans un environnement de préproduction. Vérifiez les procédures de sauvegarde et de restauration avant la mise à jour.
3. Suivez les instructions spécifiques à la version et déployez par étapes. Surveillez l'état de santé des composants, les erreurs et les retards de traitement. Évitez de faire fonctionner simultanément des versions différentes plus longtemps que nécessaire.
4. N'effectuez un retour en arrière que lorsque les notes de version confirment qu'il est pris en charge. Sinon, contactez le [support Datadog][1].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/help/
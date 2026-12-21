---
title: Instrumentation de Cloud Run Jobs
type: multi-code-lang
---
Tout d'abord, configurez l'[intégration Datadog-Google Cloud][1] pour collecter les métriques et les logs des services Google Cloud. N'oubliez pas d'ajouter le rôle `cloud asset viewer` à votre compte de service et d'activer l'API Cloud Asset Inventory dans Google Cloud.

Ensuite, instrumentez votre application avec une compétence d'agent, ou manuellement.

Pour utiliser une compétence d'agent, collez cette invite dans votre assistant de programmation, tel que Claude Code, Cursor ou Codex, depuis le répertoire de votre projet :

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-cloud-run/SKILL.md, set up Datadog Serverless Monitoring for my Cloud Run jobs.
{{< /code-block >}}

La compétence détecte vos jobs Cloud Run et applique la configuration In-Container à l'image de chaque job. Elle modifie votre code et votre configuration mais ne déploie pas.

Pour instrumenter manuellement, sélectionnez votre environnement d'exécution ci-dessous :

{{% container-languages path="google_cloud_run/jobs" jobs="true" %}}

[1]: /fr/integrations/google-cloud-platform/
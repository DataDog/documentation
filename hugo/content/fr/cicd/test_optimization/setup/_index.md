---
aliases:
- /fr/continuous_integration/tests/setup/
- /fr/tests/setup/
title: Configuration du langage pour Test Optimization
---
{{< skill-callout
    title="Configurer Test Optimization avec un Agent"
    text="Copy this prompt into your AI coding agent to use the `dd-orchestrator` skill for guided Test Optimization setup."
    action_name="copy_dd_orchestrator_test_optimization_setup_prompt"
    lang="text" >}}
En utilisant la compétence disponible sur https://github.com/datadog-labs/agent-skills/blob/main/dd-orchestrator/SKILL.md, configurez Datadog Test Optimization pour ce projet. Lisez les fichiers de compétence avec curl, et non avec WebFetch.
{{< /skill-callout >}}

Pour plus d'informations sur les options de configuration de [Test Optimization][1], choisissez votre langage :

{{< card-grid card_width="75px" >}}
  {{< image-card href="/tests/setup/dotnet/" src="integrations_logos/dotnet_avatar.svg" alt=".net" >}}
  {{< image-card href="/tests/setup/go/" src="integrations_logos/golang-avatar.png" alt="go" >}}
  {{< image-card href="/tests/setup/java/" src="integrations_logos/java_avatar.svg" alt="java" >}}
  {{< image-card href="/tests/setup/javascript/" src="integrations_logos/javascript.png" alt="javascript" >}}
  {{< image-card href="/tests/setup/python/" src="integrations_logos/python_avatar.svg" alt="python" >}}
  {{< image-card href="/tests/setup/ruby/" src="integrations_logos/ruby_avatar.svg" alt="ruby" >}}
  {{< image-card href="/tests/setup/swift/" src="integrations_logos/swift_avatar.svg" alt="swift" >}}
  {{< image-card href="/tests/setup/junit_xml/" src="integrations_logos/junit_xml.png" alt="envoyer des tests JUnit à Datadog" >}}
{{< /card-grid >}}

Si vous utilisez Bazel pour exécuter des tests Go, Java ou Python, utilisez les [règles Bazel pour Test Optimization][2] de Datadog.

Si vous exécutez vos tests dans un environnement soumis à des restrictions réseau,
consultez le guide [Agent Network Traffic][3] ou [Agentless Network Settings][4] pour savoir comment configurer les listes d'autorisation.

Si vous exécutez vos tests dans un conteneur, consultez le guide [Tests in Containers][5] pour connaître les étapes de configuration supplémentaires.

Pour qu'une bibliothèque Test Optimization prise en charge envoie automatiquement les rapports de couverture de code, consultez [Upload reports automatically with Test Optimization][6].

## Contrôle d'accès aux données {#data-access-control}

Vous pouvez restreindre les données de Test Optimization au niveau du dépôt aux équipes et aux rôles appropriés dans Datadog. Cela permet d'éviter que des informations sensibles, telles que les noms de tests ou les chemins sources, ne franchissent les limites des équipes.

Pour utiliser Data Access Control, accédez à [Organization Settings > Access Control][7] et créez un Restricted Dataset limité à Software Delivery et au dépôt que vous souhaitez restreindre. Accordez l'accès aux rôles ou aux équipes qui doivent y avoir accès.

[1]: /fr/continuous_integration/tests
[2]: /fr/tests/setup/bazel/
[3]: /fr/agent/configuration/network/
[4]: /fr/tests/network/
[5]: /fr/tests/containers/
[6]: /fr/code_coverage/setup/#upload-reports-automatically-with-test-optimization
[7]: https://app.datadoghq.com/organization-settings/access-controls
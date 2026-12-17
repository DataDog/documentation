---
description: Agissez sur les enquêtes de Bits Security Analyst en ajustant les règles
  bruyantes, en exécutant des actions d'atténuation et en utilisant des workflows
  d'atténuation personnalisés.
further_reading:
- link: /bits_ai/bits_security_analyst/configure#connect-services-for-mitigation-actions
  tag: Documentation
  text: Connecter des services pour les actions d'atténuation
- link: /security/suppressions
  tag: Documentation
  text: Suppressions
title: Répondre avec Bits Security Analyst
---
## Présentation {#overview}

Lorsque Bits Security Analyst rend un verdict, il suggère comment répondre dans la section **Suggested Next Steps** de l'enquête. Selon le signal, Bits peut suggérer :

- [L'ajustement d'une règle bruyante](#tune-noisy-rules), lorsqu'une règle produit de manière répétée des signaux bénins.
- [L'exécution d'une action d'atténuation](#run-mitigation-actions), lorsqu'un signal est suspect ou malveillant.
- [L'exécution d'un workflow d'atténuation personnalisé](#use-custom-mitigation-workflows) que votre équipe a défini, lorsque le verdict et le signal correspondent à son déclencheur.

## Ajuster les règles bruyantes {#tune-noisy-rules}

Lorsqu'une règle de détection donne lieu de manière répétée à des enquêtes concluant à une activité bénigne, Bits recommande une suppression pour cette règle. Chaque recommandation affiche le modèle correspondant, le raisonnement sous-jacent et le nombre de signaux passés que la suppression aurait couverts.

{{< img src="bits_ai/bits_security_analyst_example_tuning_suggestions_01.png" alt="La section Rule Tuning Recommendations d'une enquête, qui présente deux suppressions suggérées, chacune indiquant ce qu'il faut modifier et pourquoi, avec un bouton Create Suppression" style="width:100%;" >}}

### Appliquer une recommandation d'ajustement de règle {#apply-a-rule-tuning-recommendation}

1. Dans une enquête, accédez à **Suggested Next Steps**.
1. Examinez la recommandation, y compris le modèle correspondant et les signaux qu'elle aurait couverts.
1. Cliquez sur **+ Create Suppression**. Une fenêtre s'ouvre avec la suppression pré-remplie à partir de la recommandation.
1. (Facultatif) Modifiez la suppression avant de l'enregistrer.
1. Enregistrez la suppression.

### Définir le seuil d'ajustement de règle {#set-the-rule-tuning-threshold}

Le seuil d'ajustement des règles définit quelle part du volume de signaux d'une règle une suppression doit filtrer avant que Bits ne la suggère. Par défaut, Bits suggère une suppression de règle si elle filtre au moins 5 % des signaux de la règle, et au moins 5 signaux, au cours des 30 derniers jours.

1. Dans Datadog, accédez à **Security** > **Settings** > **Bits Security Analyst** > [**Analyst Configuration**][3].
1. Sous **Rule Tuning Threshold**, sélectionnez **Minimum signals filtered** :
   - **Default** : 5 % ou plus
   - **Moderate** : 10 % ou plus
   - **Significant** : 25 % ou plus
   - **Major** : 50 % ou plus
   - **Custom** : Définissez votre propre pourcentage
1. Cliquez sur **Save**.

## Exécuter des actions d'atténuation {#run-mitigation-actions}

Lorsqu'un signal est suspect ou malveillant, Bits propose des actions d'atténuation ou de remédiation que l'utilisateur final peut examiner et exécuter dans le panneau d'investigation.

Pour exécuter une action, [connectez le service][1] où elle s'exécute.

### Exécuter une action d'atténuation {#run-a-mitigation-action}

1. Dans une enquête, accédez à **Suggested Next Steps**.
1. Examinez l'action recommandée et ses détails pré-remplis, tels que l'utilisateur ou l'adresse IP qu'elle cible.
1. Cliquez sur le bouton de l'action recommandée pour l'exécuter.
1. L'enquête enregistre l'exécution de l'action, qui l'a exécutée et quand.

## Utiliser des workflows d'atténuation personnalisés {#use-custom-mitigation-workflows}

Les workflows d'atténuation vous permettent d'intégrer vos propres workflows [Workflow Automation][2] dans Bits Security Analyst. Lorsque le verdict et le signal d'une enquête correspondent au déclencheur d'un workflow, Bits propose ce workflow dans la section **Suggested Next Steps** de l'enquête.

Pour gérer les workflows d'atténuation, accédez à **Security** > **Settings** > **Bits Security Analyst** > **Mitigation Workflows**.

### Créer un workflow d'atténuation {#create-a-mitigation-workflow}

1. Sur la page **Mitigation Workflows**, cliquez sur **New Mitigation Workflow**.
1. Dans le champ **Mitigation workflow name**, saisissez un nom.
1. Sous **Trigger**, choisissez quand Bits propose le workflow :
   - **Verdict** : Les verdicts auxquels le workflow s'applique, tels que **Suspicious or malicious**.
   - **Signals** : Sélectionnez **All signals**, ou sélectionnez **Matching tags** pour ne proposer le workflow que pour les signaux portant des balises spécifiques, telles que `source:cloudtrail`.
1. Sous **Workflow**, cliquez sur **Clone existing workflow**. Dans la fenêtre **Choose existing workflow**, recherchez ou sélectionnez l'un de vos workflows Security. Les workflows suggérés apparaissent en haut de la liste. Cliquez sur **Copy This Workflow**.

   Bits copie le workflow sur le déclencheur Bits Security Analyst. Votre workflow d'origine ne change pas.
1. Cliquez sur **Create Mitigation Workflow**.

La copie conserve les droits d'accès du workflow d'origine, et vous êtes ajouté en tant qu'éditeur. Pour gérer qui peut l'exécuter, ouvrez le workflow dans [Workflow Automation][2].

### Exécuter un workflow d'atténuation {#run-a-mitigation-workflow}

1. Ouvrez une enquête dont le verdict et le signal correspondent aux critères, puis accédez à **Suggested Next Steps**.
1. Examinez le workflow suggéré, puis cliquez sur **Run**.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/bits_ai/bits_security_analyst/configure#connect-services-for-mitigation-actions
[2]: /fr/actions/workflows
[3]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/analyst-configuration
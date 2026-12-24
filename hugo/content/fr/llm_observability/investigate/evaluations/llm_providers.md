---
description: Les fournisseurs LLM que vous pouvez utiliser pour exécuter des évaluateurs
  personnalisés « LLM-as-a-judge », et comment choisir un fournisseur et un modèle.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: Documentation
  text: En savoir plus sur les évaluateurs personnalisés « LLM-as-a-judge »
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
  tag: Documentation
  text: Connectez un compte de fournisseur LLM
- link: /llm_observability/improve/playground
  tag: Documentation
  text: Tester des prompts dans Playground
title: Fournisseurs LLM
---
## Présentation {#overview}

Les [évaluateurs personnalisés LLM-as-a-judge][1] s'exécutent sur un modèle provenant d'un compte de fournisseur LLM que vous connectez à Agent Observability. Datadog appelle le modèle avec vos identifiants ; le fournisseur vous facture donc les jetons d'évaluation. Les comptes connectés sont également disponibles dans [Playground][2].

## Fournisseurs pris en charge {#supported-providers}

| Fournisseur        | Modèles que vous pouvez utiliser                                                                                   | Types de sortie                    | Images et audio |
|-----------------|------------------------------------------------------------------------------------------------------|---------------------------------|------------------|
| OpenAI          | Modèles prenant en charge l'API Chat Completions                                                         | Structured; Keyword Search (pour l'audio) | Images, audio |
| Azure OpenAI    | Vos déploiements Azure OpenAI. Le modèle doit prendre en charge la sortie structurée.                             | Structured                      | Non               |
| Anthropic       | Modèles Claude                                                                                        | Structured, Keyword Search      | Images           |
| Amazon Bedrock  | Modèles activés dans votre compte AWS, par nom de modèle ou ARN de profil d'inférence                           | Structured, Keyword Search      | Non               |
| Vertex AI       | Modèles disponibles dans votre projet Google Cloud et votre emplacement                                           | Structured                      | Non               |
| Baseten         | Modèles proposés via les API de modèles Baseten. Les déploiements dédiés ne sont pas pris en charge.                        | Structured, Keyword Search      | Non               |
| Fireworks AI    | Tout modèle que votre clé d'API peut appeler, y compris les modèles affinés                                         | Structured, Keyword Search      | Non               |
| Together AI     | Tout modèle que votre clé d'API peut appeler, y compris les modèles affinés                                         | Structured, Keyword Search      | Non               |
| Custom Provider | Modèles servis par tout endpoint compatible avec l'API OpenAI, tel qu'une passerelle IA ou un serveur de modèles auto-hébergé | Structured, Keyword Search | Non        |

Tous les fournisseurs prennent également en charge le [Post-Processing][3] de la sortie JSON. Pour plus de détails sur chaque type de sortie, consultez [Définir la sortie de l'évaluation][4]. Pour les modèles d'image et audio pris en charge par chaque fournisseur, consultez [Évaluateurs d'image et audio][5].

Pour connecter un compte, consultez [Connecter un compte de fournisseur LLM][6].

## Choisir un fournisseur {#choose-a-provider}

- **Utilisez un modèle directement depuis son développeur** : Connectez OpenAI ou Anthropic.
- **Utilisez le compte cloud dans lequel votre application s'exécute déjà** : Connectez Azure OpenAI, Amazon Bedrock ou Vertex AI pour utiliser ses modèles, régions et quotas.
- **Utilisez un modèle à poids ouverts ou affiné** : Connectez Baseten, Fireworks AI ou Together AI pour utiliser des modèles tels que DeepSeek, Qwen, GLM ou Llama. Fireworks AI et Together AI proposent également les modèles que vous avez affinés.
- **Utilisez votre propre endpoint** : Connectez un Custom Provider pour acheminer les évaluations via une passerelle IA ou un modèle que vous hébergez. Un Custom Provider peut s'authentifier avec une clé d'API ou avec des jetons d'accès OAuth 2.0 provenant de votre fournisseur d'identité.

## Sélectionner le modèle {#select-the-model}

Lorsque vous [créez un évaluateur][7], sélectionnez un {{< ui >}}Account{{< /ui >}}, puis un {{< ui >}}Model{{< /ui >}}. Certains fournisseurs nécessitent plus d'informations :

- **Amazon Bedrock** : Choisissez une région pour laquelle le compte est configuré. Sélectionnez ensuite un nom de modèle ou fournissez l'ARN du profil d'inférence.
- **Vertex AI** : Choisissez un projet et un emplacement. Pour plus de détails sur les options d'emplacement, consultez la [documentation sur les emplacements de Vertex AI de Google][8].
- **Baseten, Fireworks AI et Together AI** : sélectionnez un modèle dans la liste du fournisseur. Pour un modèle non répertorié, tel qu'un modèle affiné, saisissez son identifiant de modèle et sélectionnez {{< ui >}}Use model ID{{< /ui >}}.

## Conseils pour choisir un modèle de juge {#tips-for-choosing-a-judge-model}

- **Testez avant de publier** : les modèles varient dans leur capacité à suivre les instructions et les schémas de sortie. Exécutez l'évaluateur sur des extraits d'exemple avec [Test and preview][9] avant de l'activer.
- **Utilisez Keyword Search Output comme solution de secours** : si les réponses d'un modèle ne correspondent pas à votre schéma de sortie, passez à Keyword Search Output lorsque ce type de sortie est pris en charge.
- **Comparez les juges dans des expériences hors ligne** : exécutez l'évaluateur dans une [expérience hors ligne][10] pour comparer deux modèles de juge sur un même jeu de données.
- **Activez le raisonnement** : découvrez pourquoi le modèle a abouti à chaque résultat, ce qui vous aide à repérer un juge qui interprète mal votre grille d'évaluation.

## HIPAA {#hipaa}

Baseten, Fireworks AI et Together AI ne sont pas disponibles pour les organisations ayant activé HIPAA. Pour les autres fournisseurs, si vous êtes soumis à HIPAA, connectez-vous uniquement à un compte couvert par un accord avec un partenaire commercial (BAA). Le compte doit répondre à toutes les exigences de conformité HIPAA.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
[2]: /fr/llm_observability/improve/playground
[3]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#post-processing
[4]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-output
[5]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/image_and_audio_evaluations
[6]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
[7]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#configure-the-prompt
[8]: https://docs.cloud.google.com/gemini-enterprise-agent-platform/resources/locations
[9]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#test-and-preview
[10]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#using-in-offline-experiments
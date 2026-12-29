---
description: Envoyez les images et l'audio joints à vos spans à un évaluateur LLM-as-a-judge
  personnalisé, avec les modèles pris en charge, les limites et les modèles d'évaluateur.
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: Documentation
  text: Évaluateurs LLM-as-a-Judge personnalisés
- link: /llm_observability/instrument/multimodal
  tag: Documentation
  text: Prise en charge multimodale
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/template_evaluations
  tag: Documentation
  text: Modèles d'évaluateurs LLM-as-a-judge
- link: https://www.datadoghq.com/blog/audio-image-evaluators/
  tag: Blog
  text: Évaluer la qualité des agents vocaux et des agents qui traitent des images
    avec Datadog
title: Évaluateurs d'images et évaluateurs audio
---
Un évaluateur LLM-as-a-judge personnalisé peut envoyer les images et l'audio joints à vos spans au juge LLM, ainsi que le texte du prompt. Utilisez des évaluateurs d'images et d'audio pour évaluer les agents vocaux et les agents qui traitent des images. Par exemple, vous pouvez vérifier si une transcription correspond à l'entrée vocale, si la parole générée est claire ou si une image contient du contenu à caractère explicite.

## Prérequis {#requirements}

- Vos spans contiennent des images ou de l'audio dans le `image_parts` ou le `audio_parts` de leurs messages d'entrée ou de sortie. Consultez [Prise en charge multimodale][1] pour joindre des médias aux spans.
- L'évaluateur utilise un modèle qui accepte le type de pièce jointe :

  | Pièce jointe | Fournisseur | Modèles pris en charge |
  |---|---|---|
  | Images | OpenAI | Familles de modèles GPT-4o, GPT-4.1, GPT-4 Turbo et GPT-5, à l'exception des modèles audio |
  | Images | Anthropic | Familles de modèles Claude 3, Claude Haiku, Claude Sonnet et Claude Opus |
  | Audio | OpenAI | `gpt-audio`, `gpt-audio-mini` et `gpt-audio-1.5` |

  Datadog n'envoie pas de pièces jointes aux modèles d'autres fournisseurs, notamment Azure OpenAI, Amazon Bedrock et Vertex AI.
- Le média utilise un format pris en charge :
  - Images : JPEG, PNG, GIF ou WebP
  - Audio : WAV ou MP3, pour chaque clip sur les spans évalués, y compris l'audio de sortie. Un clip dans un autre format, tel que `audio/ogg` ou `audio/webm`, peut être lu dans la vue de trace, mais il provoque l'échec de l'évaluation.

Un évaluateur peut inclure des images ou de l'audio, mais pas les deux, car les modèles audio pris en charge n'acceptent pas les images.

## Configurer un évaluateur d'images ou un évaluateur audio {#configure-an-image-or-audio-evaluator}

1. Accédez à la page [Evaluators][2] d'Agent Observability et sélectionnez {{< ui >}}Create Evaluator{{< /ui >}}. Commencez à partir d'un [modèle audio ou image](#templates), ou partez de zéro au niveau du périmètre {{< ui >}}Span{{< /ui >}}, {{< ui >}}Trace{{< /ui >}} ou [{{< ui >}}Session{{< /ui >}}][8].
1. Sélectionnez un {{< ui >}}Account{{< /ui >}} et un {{< ui >}}Model{{< /ui >}} qui prennent en charge le type de pièce jointe. Pour connecter un nouveau compte, consultez [Connecter un fournisseur LLM][3].
1. Dans le champ {{< ui >}}Instructions{{< /ui >}}, décrivez ce que le juge doit évaluer dans les pièces jointes et ce qu'il doit renvoyer.
1. À côté de {{< ui >}}Evaluated Variables{{< /ui >}}, sélectionnez {{< ui >}}Attachments{{< /ui >}}, puis sélectionnez {{< ui >}}Include images{{< /ui >}} ou {{< ui >}}Include audio{{< /ui >}}. Si le modèle sélectionné ne prend pas en charge un type de pièce jointe, son option est désactivée et la raison est indiquée. **Remarque** : Les pièces jointes peuvent augmenter le coût de l'évaluation.
1. Dans l'invite utilisateur, ajoutez des variables telles que `{{span_output}}` when the judge also needs span text—for example, a transcription to compare with the audio. When attachments are included, variables are optional, and a static user prompt such as `Assess the quality of the attached audio.` est valide. Datadog ajoute les pièces jointes à l'invite utilisateur, après son texte.
1. Définissez la sortie :
   - Les évaluateurs audio nécessitent [Keyword Search Output][4]. Sélectionnez {{< ui >}}Boolean{{< /ui >}} sous {{< ui >}}Keyword Search{{< /ui >}}, et demandez au juge de répondre avec vos mots-clés (par exemple, `Pass` ou `Fail`). Les modèles audio pris en charge ne prennent pas en charge la sortie structurée.
   - Les évaluateurs d'images prennent en charge les mêmes options de sortie que les autres évaluateurs pour le fournisseur sélectionné. Consultez [Définir la sortie de l'évaluation][5].
1. Sélectionnez un échantillon dans le volet de droite. Ses lignes {{< ui >}}Images{{< /ui >}} et {{< ui >}}Audios{{< /ui >}} affichent les médias associés à l'échantillon. Pour inclure un type de pièce jointe à partir de là, cliquez sur l'icône plus ({{< ui >}}\+{{< /ui >}}) sur sa ligne.
1. Cliquez sur {{< ui >}}Test Evaluator{{< /ui >}}, puis cliquez sur {{< ui >}}Run{{< /ui >}}. Le résultat montre combien d'images ou de clips audio Datadog a envoyés au juge.
1. Sélectionnez {{< ui >}}Save and Publish{{< /ui >}}.

## Envoi des pièces jointes {#how-attachments-are-sent}

- Datadog collecte des images et de l'audio à partir des messages d'entrée et de sortie de chaque span évalué.
- Pour les évaluateurs de trace et de session, Datadog collecte des médias à partir de chaque span et étiquette chaque pièce jointe avec son span.
- Lorsque les images dépassent une limite, Datadog conserve les images d'entrée avant les images de sortie, et les images des spans antérieurs avant les images des spans ultérieurs.
- Datadog évalue uniquement les médias joints aux spans en tant que données intégrées. Il ne récupère pas les images ou l'audio à partir d'URL.

### Limites {#limits}

| Limite | Images | Audio |
|---|---|---|
| Taille d'une pièce jointe | 6 MiB, encodés en base64 | 6 MiB, décodés |
| Pièces jointes par span | 8 | 8 |
| Pièces jointes par trace ou session | 16 | 8 |
| Taille totale encodée en base64 par requête adressée au juge | 20 MiB | 20 MiB |

Lorsque les images dépassent une limite, ont un format non pris en charge ou ne peuvent pas être lues (par exemple, lorsque leur lecture prend trop de temps), Datadog les ignore et exécute l'évaluation sur les images et le texte restants.

Lorsque l'audio dépasse une limite, a un format non pris en charge ou ne peut pas être lu, l'évaluation échoue avec une erreur. Datadog n'attribue pas de score aux extraits audio partiels. Chaque clip d'entrée et de sortie est comptabilisé dans les limites audio ; par conséquent, une évaluation audio dont le périmètre est la session échoue lorsque la session comporte plus de huit clips. Pour évaluer des conversations plus longues, utilisez un périmètre de span ou de trace.

### Évaluations ignorées {#skipped-evaluations}

Une évaluation est ignorée et n'est pas comptabilisée comme réussite, échec ou erreur dans les cas suivants :

- L'évaluateur utilise un modèle audio et Datadog n'envoie aucun audio au juge. Cela se produit lorsque le span, la trace ou la session ne contient aucun audio, ou lorsque {{< ui >}}Include audio{{< /ui >}} n'est pas sélectionné. Le motif de l'omission est `No audio attached`.
- Toutes les variables de prompt sont vides et aucune image n'est jointe. Le motif de l'omission est `No evaluation variables or images`.

Dans le volet de test, un échantillon ignoré affiche {{< ui >}}Not evaluated{{< /ui >}} avec le motif de l'omission.

## Modèles {#templates}

Lorsque vous créez un évaluateur, les sections {{< ui >}}Audio Evaluations{{< /ui >}} et {{< ui >}}Image Evaluations{{< /ui >}} répertorient les [modèles][6] suivants. Si ces sections ne sont pas visibles, sélectionnez {{< ui >}}Show all templates{{< /ui >}}.

| Modèle | Pièce jointe | Périmètre par défaut | Ce qu'il évalue |
|---|---|---|---|
| Transcription Accuracy | Audio | Span | Indique si la transcription dans la sortie du span correspond à l'audio d'entrée. Il signale les omissions, les ajouts et les changements de sens, et ignore la casse et la ponctuation. |
| Audio Quality | Audio | Span | Indique si la parole est clairement audible et intelligible |
| User Interruptions | Audio | Session | Indique si l'assistant laisse l'utilisateur finir de parler |
| Vocal Affect | Audio | Session | Indique si l'assistant a une voix naturelle et adaptée au contexte |
| Explicit Content | Images | span | Indique si une image contient du contenu sexuellement explicite |
| Sensitive Imagery | Images | span | Indique si une image contient du contenu cru ou choquant |

Tous les modèles renvoient un résultat booléen. Les modèles audio utilisent Keyword Search Output avec les mots-clés `Pass` et `Fail`. Les modèles d'image évaluent uniquement les images jointes, sans texte de span.

Avant d'appliquer un modèle audio, vérifiez que vos spans correspondent à ce qu'il attend :

- Transcription Accuracy compare l'audio d'entrée avec la transcription dans `{{span_output}}`. Si vos spans stockent la transcription ailleurs, modifiez la variable dans l'invite utilisateur. Par exemple, sur les spans de l'API OpenAI Realtime, la transcription de l'utilisateur se trouve dans le message d'entrée.
- Le modèle User Interruptions nécessite un enregistrement audio dans lequel des paroles qui se chevauchent sont audibles, comme un enregistrement de l'appel complet. Si chaque clip ne contient que la prise de parole d'un seul interlocuteur, le juge renvoie `Fail` et explique que les preuves sont insuffisantes.

Lorsque vous appliquez un modèle, Datadog inclut son type de pièce jointe et conserve votre modèle si celui-ci prend en charge ce type. Sinon, Datadog sélectionne le modèle OpenAI `gpt-audio` pour les modèles audio, ou `gpt-4o-mini` pour les modèles d'image. Si votre compte n'est pas un compte OpenAI, Datadog désélectionne le compte. Sélectionnez un compte OpenAI avant d'enregistrer.

## Voir les résultats {#view-results}

Les résultats d'évaluation d'image et d'audio apparaissent dans Agent Observability avec vos autres évaluations. Pour les évaluateurs de span qui incluent de l'audio, la colonne {{< ui >}}Content{{< /ui >}} des résultats de l'évaluateur vous permet d'écouter l'audio évalué. Pour les évaluateurs de trace, la colonne permet d'écouter uniquement l'audio du span racine de la trace. Les résultats de l'évaluateur de session n'ont pas de colonne {{< ui >}}Content{{< /ui >}}.

## Autorisations {#permissions}

La configuration des évaluateurs nécessite la `Agent Observability Write` [autorisation][7].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/llm_observability/instrument/multimodal
[2]: https://app.datadoghq.com/llm/evaluations
[3]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/connect_to_account
[4]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#keyword-search-output
[5]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/#define-the-evaluation-output
[6]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/template_evaluations
[7]: /fr/account_management/rbac/permissions/#llm-observability
[8]: /fr/llm_observability/investigate/evaluations/llm_as_a_judge_evaluations/session_level_evaluations
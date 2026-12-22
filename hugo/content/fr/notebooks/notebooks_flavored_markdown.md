---
description: Rédigez et conservez le contenu des notebooks avec Markdown, des blocs
  de widgets, des tableaux, des liens et des métadonnées de notebook.
title: Markdown spécifique à Notebooks
---
Le Markdown spécifique à Notebooks est le format Markdown permettant de lire, de rédiger et de modifier des notebooks Datadog. Il étend le [GitHub Flavored Markdown (GFM)][3] avec des encodages pour le contenu des notebooks. Il définit également comment le contenu change lorsque l'éditeur de notebook ne peut pas conserver une structure Markdown.

Utilisez cette référence lors de la génération de contenu de notebook à partir d'un agent, de la création d'une intégration ou de la modification du Markdown renvoyé par l'API Notebooks.

Pour l'authentification à l'API, les opérations sur le contenu, les portées de section et la gestion des erreurs, consultez [Travailler avec les notebooks via l'API][1]. L'API Notebooks v2 est en version préliminaire et est susceptible d'être modifiée.

## Commencez ici {#start-here}

Pour la plupart des notebooks générés, le Markdown ordinaire suffit :

```markdown
# Checkout latency investigation

Latency increased after the latest deploy. **Errors are unchanged.**

## Next steps

- [x] Compare latency before and after the deploy
- [ ] Check database connection wait time

| Signal          | Observation |
| --------------- | ----------- |
| Request latency | Increased   |
| Error rate      | Unchanged   |

> [!NOTE] Scope
> This investigation covers production traffic.

See the [runbook](https://example.com/runbooks/checkout).
```

Le Markdown d'un notebook complet inclut son titre sous forme de titre H1 placé en tête, y compris lorsqu'il est transmis dans une réponse d'API JSON. Les exportations Markdown et les `text/markdown` charges utiles d'API incluent également les métadonnées du notebook sous forme de [YAML frontmatter][2].

Les exemples de ce guide présentent du Markdown décodé. Lors de son envoi au sein d'un JSON, utilisez un sérialiseur JSON pour échapper les sauts de ligne, les guillemets et les barres obliques inverses. L'échappement Markdown et l'échappement JSON sont des étapes distinctes.

## Compatibilité Markdown {#markdown-compatibility}

Utilisez la [spécification GFM][3] pour la syntaxe de base : titres, emphase, barré, code, liens, images, listes, listes de tâches, citations, séparateurs thématiques et tableaux avec barres verticales. Les règles de ce guide décrivent les extensions et la normalisation spécifiques aux notebooks.

Notebooks normalise certaines structures GFM. Les cellules de tableau, les blocs imbriqués, l'espacement des paragraphes et les liens automatiques ont un comportement spécifique. Le HTML brut est limité aux structures prises en charge et assainies. Les fonctionnalités GitHub en dehors de la spécification GFM ne sont pas impliquées par la compatibilité GFM.

L'objectif de l'aller-retour est de préserver le contenu lisible et la structure prise en charge. L'exportation peut modifier les délimiteurs, l'indentation, les étiquettes de référence, l'échappement d'URL ou la syntaxe de tableau. Comparez la signification et la structure prise en charge, plutôt que de vous attendre à une égalité octet par octet.

## Texte, espacement et code {#text-spacing-and-code}

Les titres prennent en charge les niveaux 1 à 6. Les listes à puces, les listes ordonnées et les listes de tâches prennent en charge l'imbrication là où l'éditeur autorise les listes. Les listes ordonnées conservent le numéro écrit de chaque élément, y compris les répétitions et les sauts dans la numérotation ; un autre moteur de rendu Markdown peut afficher une séquence continue.

Pour un saut de ligne forcé, terminez la ligne par une barre oblique inverse. La ligne suivante apparaît directement en dessous :

```markdown
First line.\
Second line.
```

Pour commencer un nouveau paragraphe, laissez une ligne vide :

```markdown
First paragraph.

Second paragraph.
```

Les mêmes règles d'espacement s'appliquent à l'intérieur des cellules de tableau.

Le code en ligne et le code délimité ordinaire conservent leur contenu littéral. Utilisez une délimitation plus longue que toute série de backticks dans son contenu. Les identifiants de langue peuvent être normalisés lors de l'exportation.

`dd-widget`, `mermaid` et `logs` sont des [identifiants de délimitation réservés][4]. Ils sélectionnent les types de contenu de notebook, ne les utilisez donc pas comme étiquettes de coloration syntaxique génériques pour du code non lié.

Les délimitations `md` et `markdown` représentent toutes deux du Markdown source littéral et s'exportent en tant que délimitations `markdown`. Les blocs de code hérités sont normalisés en code modifiable, et les widgets Markdown hérités sont exportés en tant que contenu de document ordinaire.

## Liens, pastilles et cartes {#links-chips-and-cards}

Choisissez la syntaxe de lien en fonction du comportement souhaité :

| Entrée                                        | Comportement du notebook                                            |
| -------------------------------------------- | ------------------------------------------------------------ |
| `[Runbook](https://example.com/runbook)`     | Lien ordinaire.                                               |
| `[https://example.com](https://example.com)` | Lien ordinaire, même si son libellé est l'URL.             |
| Un lien de référence ou un élément HTML `<a>`    | Lien ordinaire.                                               |
| `<https://example.com>`                      | Éligible à une pastille ou à une carte si la destination est prise en charge. |
| URL nue `https://example.com`                   | Éligible à la même conversion automatique.                  |
| Une URL dans du code                            | Code littéral.                                                |

Une URL automatique éligible devient une pastille dans le texte. Elle peut devenir une carte lorsqu'elle constitue le seul contenu d'un paragraphe et que la structure contenante autorise les cartes. Les titres, les éléments de liste et les cellules de tableau conservent les pastilles. Le contenu n'est pas déplacé hors d'un conteneur pour faire de la place à une carte.

Les liens explicites restent des liens même lorsqu'ils occupent un paragraphe entier. Les encodages de notebook documentés pour les mentions, les dates, les menus déroulants et les boutons d'action constituent des exceptions : leurs destinations identifient le contenu du notebook et sont reconnues avant les liens génériques.

Les pastilles et les cartes exportées utilisent `<URL>`. Une destination qui ne peut pas utiliser la syntaxe de lien automatique, comme une URL relative, est exportée sous forme de `[URL](URL)` et réimportée en tant que lien ordinaire. La reconstruction de liens enrichis nécessite un résolveur ; les destinations non prises en charge restent des liens.

Échappez les libellés de lien comme du Markdown. Dans les destinations, normalisez les espaces et les chevrons, et échappez les parenthèses et les barres obliques inverses. Écrivez un `&copy;` littéral sous la forme `&amp;copy;` pour empêcher le décodage des références de caractères ; laissez les séparateurs de requête ordinaires tels que `&page=2` inchangés. Encodez les valeurs de requête individuelles en URL avant l'échappement Markdown.

Les exportations plus anciennes peuvent se normaliser différemment : une pastille précédemment encodée sous la forme `[URL](URL)` peut devenir un lien. La destination et le contenu lisible doivent subsister même lorsque la présentation change.

## Tableaux {#tables}

Utilisez des tableaux à barres verticales lorsque chaque ligne a le même nombre de cellules, que la première ligne est composée uniquement d'en-têtes et que les lignes suivantes contiennent des cellules ordinaires. Chaque cellule doit contenir un paragraphe sans sauts de ligne ni largeurs de colonne explicites.

```markdown
| Service  | Status        |
| -------- | ------------- |
| checkout | Investigating |
| payments | Healthy       |
```

Échappez les barres verticales littérales sous la forme `\|`, y compris à l'intérieur des étendues de code et des URL. Les cellules vides restent vides. Les espaces répétés seuls ne nécessitent pas de HTML.

Pour une structure plus riche, utilisez des balises de tableau HTML avec du Markdown à l'intérieur des cellules :

```markdown
<table>
<tr>
<td colwidth="120">

Checkout

</td>
<td colwidth="180">

**Investigation notes**

Latency increased after the deploy.

</td>
</tr>
</table>
```

Gardez des lignes vides autour du Markdown à l'intérieur des cellules de tableau. Elles permettent au parsing Markdown de reprendre entre les balises de tableau HTML.

Utilisez `th` pour les cellules d'en-tête et `td` pour les cellules ordinaires. Définissez les largeurs en pixels sur les cellules individuelles avec `colwidth`, comme `colwidth="120"`. Les légendes de tableau deviennent de la prose immédiatement avant le tableau.

Les cellules de tableau contiennent des paragraphes avec une mise en forme en ligne. Les listes, les titres, les citations et les tableaux imbriqués à l'intérieur d'une cellule s'aplatissent en paragraphes distincts dans l'ordre de lecture. Leur texte et la mise en forme en ligne prise en charge subsistent ; la présentation en bloc ne subsiste pas. Les blocs de code deviennent un paragraphe de code en ligne par ligne, y compris les lignes vides. Une règle horizontale devient un paragraphe vide.

## Encadrés et surbrillances {#callouts-and-highlights}

Les encadrés utilisent la syntaxe de bloc de citation `[!TYPE]` utilisée par [GitHub alerts][5]. Notebooks ajoute les types `TARGET`, `CHECK`, `QUESTION` et `PENDING` et prend en charge une étiquette facultative sur la ligne de marqueur :

```markdown
> [!WARNING] Before restarting
> Capture the current connection count.
```

Les types reconnus sont `NOTE`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`, `TARGET`, `CHECK`, `QUESTION` et `PENDING`. Échappez le texte ressemblant à du HTML dans les étiquettes. Les listes à l'intérieur d'un encadré ou d'un bloc de citation deviennent des paragraphes cités distincts.

Les surbrillances utilisent un élément HTML `mark` :

```html
<mark data-highlight-color="yellow">Check this before the deploy.</mark>
```

Les couleurs prises en charge sont `blue`, `green`, `red`, `yellow` et `purple`. En l'absence de couleur, le bleu est utilisé par défaut ; une couleur non valide ne crée pas de surbrillance. Les exportations incluent également un style de couleur d'arrière-plan pour les moteurs de rendu qui le prennent en charge. L'attribut de couleur porte la signification du notebook.

## Mentions {#mentions}

Les mentions d'utilisateurs et d'équipes utilisent des liens de ressources avec une étiquette `@` :

```markdown
[@handle](https://app.datadoghq.com/organization-settings/users?user_id=USER_ID)
[@team-name](https://app.datadoghq.com/organization-settings/teams?team_id=TEAM_ID)
```

Remplacez l'origine de l'exemple par le [site Datadog][6] du notebook et les ID d'espace réservé par des ID réels. La destination porte l'identité. Un nom d'affichage ou un `@handle` nu ne suffit pas à reconstruire une mention, et les noms d'affichage des utilisateurs ne sont pas entièrement conservés lors de l'exportation/importation.

## Blocs délimités réservés {#reserved-fenced-blocks}

Placez les blocs réservés au niveau du document. Ils reconstruisent les widgets de notebook uniquement dans les positions prises en charge. À l'intérieur de structures imbriquées non prises en charge, leur charge utile reste du code ordinaire, ou des paragraphes de code en ligne là où les blocs ne sont pas autorisés.

### Widgets {#widgets}

La clôture `dd-widget` contient une enveloppe de widget JSON. La sortie de l'API Document V2 inclut `id`, `definition` et les champs applicables `graph_size`, `time` et `split_by`.

Par exemple, ajoutez un graphique d'utilisation du processeur modifiable avec ce bloc :

````markdown

```dd-widget
{
  "definition": {
    "type": "timeseries",
    "title": "CPU usage",
    "requests": [
      {
        "q": "avg:system.cpu.user{*}",
        "display_type": "line"
      }
    ]
  },
  "graph_size": "m"
}
```
````

Omettez `id` pour un nouveau widget afin que l'API en attribue un. Lors de la modification d'un widget renvoyé, conservez son ID et les champs de charge utile que vous ne modifiez pas. Utilisez les [schémas de widget][7] pour construire une nouvelle définition et suivez les règles de l'API de réception pour les nouveaux ID. Une définition invalide conservée reste invalide.

Gardez l'enveloppe du widget avec le Markdown qui y fait référence. Ne réduisez pas un widget à une capture d'écran si le consommateur suivant a besoin d'un graphique modifiable.

### Diagrammes Mermaid {#mermaid-diagrams}

````markdown

```mermaid
graph LR
  Checkout --> Database
```
````

La clôture et la source du diagramme sont conservées en tant que contenu du notebook. Un autre moteur de rendu Markdown peut afficher la source sous forme de code.

### Logs enregistrés {#saved-logs}

Un bloc délimité par `logs` contient un objet JSON correspondant à un événement de log enregistré. Conservez chaque champ, y compris son message, son horodatage, son statut, ses balises, ses attributs, le champ facultatif `fetchEventId` et les champs que vous ne reconnaissez pas. L'instantané enregistré reste consultable après que le log source a dépassé sa durée de conservation. Un JSON mal formé reste visible sous forme de code littéral.

## Images et aperçus de graphiques {#images-and-graph-previews}

Les images Markdown peuvent utiliser une syntaxe en ligne ou de référence, y compris des images encapsulées dans des liens :

```markdown
![Connection count](https://example.com/connection-count.png)

[![Graph preview](https://example.com/preview.png)](https://example.com/share)
```

Le deuxième exemple montre la forme d'un aperçu lié ; la reconstruction d'un graphique nécessite une URL de partage Datadog prise en charge. Les exportations de graphiques du navigateur utilisent généralement cette forme. Une image d'aperçu seule ne peut pas reconstruire un widget modifiable. L'importation par navigateur peut également développer une URL de partage automatique prise en charge seule dans un paragraphe au niveau du document en widgets ; les liens de partage explicites restent des liens.

Les exportations de widgets d'image par le navigateur peuvent inclure des références data-URI finales. Les widgets d'image de l'API Document utilisent `dd-widget`. La représentation de l'image dépend de l'appelant et de la légende, du dimensionnement, du titre ou du lien englobant qu'elle doit préserver.

**Emplacement :** Les images extraites et les aperçus liés sont placés après l'intégralité du paragraphe, du titre, de la liste, du tableau ou du bloc de citation ou d'encadré qui les contient, dans l'ordre du document source. Le texte environnant, la structure des tableaux et les paragraphes vides créés par l'auteur restent intacts. Seul un paragraphe autonome vidé par l'extraction d'image est supprimé.

**Gestion des pièces jointes :** Les nouveaux octets d'image en ligne sont stockés en tant que pièces jointes. Les écritures API, y compris MCP, résolvent les images en attente et terminent les nouveaux téléchargements de pièces jointes avant d'enregistrer le document ou de renvoyer le contenu terminé. Un échec de téléchargement empêche l'écriture. Les URL distantes restent des références sur le serveur.

Les écritures API acceptent des sources PNG, JPEG ou GIF en base64 non vides inférieures à 4 MiB. Cela inclut les éléments `definition.url` et `definition.url_dark_theme` des widgets d'image. Les sources répétées peuvent partager un téléchargement tout en conservant des emplacements et des métadonnées distincts. Le collage dans le navigateur insère les images en attente avant le téléchargement ; l'importation de fichiers attend la fin des téléchargements.

## Dates, menus déroulants et actions {#dates-dropdowns-and-actions}

Les exportations peuvent contenir des liens qui encodent des dates, des menus déroulants et des actions. Conservez ces liens lors de la modification du contenu renvoyé. Conservez les formats ci-dessous lors de la modification des exportations. Leur comportement de navigation n'est pas un contrat d'API pris en charge, évitez donc de les utiliser comme modèles d'URL pour du nouveau contenu.

Dans ce tableau, `TIMESTAMP`, `TEMPLATE_ID`, `OPTION_ID` et `…` représentent des valeurs fournies par le notebook ou l'appelant. Il s'agit d'ébauches de format, pas de charges utiles complètes.

| Contenu                  | Encodage                                                                                     | Contexte requis et solution de secours                                                                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Date ou date-heure | `[label](?start=TIMESTAMP&hasTime=true)`                                                     | `start` est le nombre de millisecondes depuis l'époque UNIX ; `hasTime=false` signifie date uniquement. L'étiquette peut refléter le fuseau horaire de l'utilisateur effectuant l'exportation. N'en déduisez pas l'horodatage. |
| Menu déroulant | `[label](#dropdown:TEMPLATE_ID/OPTION_ID)`                                                   | Nécessite le modèle de menu déroulant correspondant dans les métadonnées. Un modèle inconnu devient un texte d'étiquette sans lien ; une option manquante ou invalide peut être normalisée vers la première option.   |
| Action de plage temporelle | `[label](?type=timeframeAction&start=…&end=…&paused=…&mode=…&color=…&buttonText=…)`          | Les champs de requête contiennent la configuration. Les champs optionnels absents utilisent les valeurs par défaut de l'importation.                                                                                          |
| Action de variable de modèle | `[label](?type=templateVarAction&tvarName=…&tvarValues=…&tvarValues=…&color=…&buttonText=…)` | Les éléments répétés `tvarValues` contiennent les sélections. Conservez toutes les valeurs.                                                                                                           |

Les menus déroulants peuvent également utiliser des liens de référence :

```markdown
Status: [Investigating][dropdown-1]

[dropdown-1]: #dropdown:TEMPLATE_ID/OPTION_ID
```

Incluez la définition de référence lors de la copie d'un fragment, ou utilisez la forme en ligne. Chaque forme nécessite toujours le modèle de menu déroulant. Les étiquettes de référence telles que `dropdown-1` ne sont pas des identifiants stables ; la destination porte l'identité.

## Commentaires et contenu d'incident {#comments-and-incident-content}

Les ancres de commentaire doivent être activées explicitement à l'exportation comme à l'importation, dans les workflows qui prennent en charge l'inclusion des commentaires :

```html
<mark data-comment-id="COMMENT_ID">Anchored text</mark>
<mark data-comment-id="COMMENT_ID" data-comment-status="resolved"
    >Resolved text</mark
>
```

Sans inclusion de commentaire, le texte est conservé sans ses ancres. Ces annotations ne contiennent pas de corps de commentaire, d'auteurs ou d'historique de discussion. Préservez les ID lors du transfert d'ancres via un workflow pris en charge ; une ancre seule ne crée pas de discussion.

Les widgets d'incident et les listes de suivi ont des formats dédiés pour les liens et les instantanés. La sortie de l'API peut les encoder sous forme de liens vers un incident. Les exportations de navigateur peuvent inclure des tableaux récapitulatifs ou des listes de tâches sous forme de citations avec des discriminants `link_type` spécifiques à l'incident. La reconstruction dépend de l'URL et de la forme documentée. Le contenu d'incident reconstruit est dynamique plutôt qu'une copie figée du résumé exporté. Gardez ces formes intactes lors de la modification d'une exportation.

## Balisage incorporé {#embedded-markup}

Utilisez le HTML pour les [tableaux enrichis][8] avec plusieurs paragraphes ou des largeurs de colonne explicites, en conservant le Markdown à l'intérieur des cellules. Les balises HTML non prises en charge sont traitées comme du texte littéral.

## Métadonnées {#metadata}

Les exportations Markdown et les charges utiles `text/markdown` d'API incluent les métadonnées du notebook sous forme de frontmatter YAML, entourées par `---` au début du document. Les métadonnées incluent des tags, une période, des variables de modèle et des modèles de menu déroulant.

```markdown
---
tags:
    - service:checkout
    - team:payments
time:
    start: '2026-10-22T14:00:00.000Z'
    end: '2026-10-22T15:00:00.000Z'
---

# Checkout latency investigation

## Findings

Latency increased after the latest deploy.
```

Le document Markdown commence après le `---` de fermeture, avec un H1 pour le titre du notebook. Le titre H1 est également inclus dans le `attributes.markdown` JSON et ne constitue pas une section dans le corps stocké. Les écritures API de document complet l'utilisent comme titre ; les fragments ajoutés et les remplacements de section conservent leurs en-têtes en tant que contenu du corps. Pour les mises à jour de titre et la compatibilité avec les titres de métadonnées, consultez [Titres et métadonnées][9].

Les exportations peuvent également inclure des métadonnées en lecture seule telles que `created_by`, qui sont ignorées lors de l'importation.

## Vérifier un aller-retour Markdown {#check-a-markdown-round-trip}

Testez le contenu via le chemin utilisé par l'intégration. Les téléchargements par navigateur, le collage, l'importation de fichiers et les transformations API partagent le format mais ont des comportements différents en matière de widgets, d'images, de métadonnées et de résolution de liens.

- Importez, exportez et importez à nouveau. Vérifiez le contenu et la structure pris en charge après chaque cycle, y compris le code littéral et les paragraphes vides.
- Vérifiez que les liens explicites restent des liens et que les URL automatiques ne consomment pas le texte environnant.
- Incluez les tableaux avec des barres verticales échappées, des paragraphes multiples et toutes les largeurs émises par l'intégration.
- Conservez les charges utiles des widgets, les métadonnées des menus déroulants et les définitions de référence avec le contenu qui en a besoin.
- Vérifiez les solutions de secours documentées en cas de contexte manquant et d'imbrication non prise en charge. Une analyse réussie ne prouve pas un aller-retour fidèle.
- Vérifiez s'il y a des conversions incomplètes, notamment des espaces réservés pour les images non résolus et du contenu sans encodage portable. Le texte de secours littéral peut préserver la source sans en préserver la structure.

[1]: /fr/notebooks/guide/notebooks_api/
[2]: #metadata
[3]: https://github.github.io/gfm/
[4]: #reserved-fenced-blocks
[5]: https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#alerts
[6]: /fr/getting_started/site/
[7]: /fr/dashboards/widgets/
[8]: #tables
[9]: /fr/notebooks/guide/notebooks_api/#titles-and-metadata
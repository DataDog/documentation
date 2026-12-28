---
algolia:
  tags:
  - response tampering
  - origin attestation
  - response signing
  - response integrity
  - replay protection
  - signed flag assignments
  - man-in-the-middle
  - feature flags security
  - RFC 9421
  - HTTP message signatures
description: Vérifiez que les attributions d'indicateurs de fonctionnalité dans le
  navigateur proviennent de Datadog et répondent à la requête actuelle. En mode requis,
  la signature de réponse rejette les réponses falsifiées, usurpées et rejouées.
further_reading:
- link: /feature_flags/client/javascript/
  tag: Documentation
  text: Feature Flags JavaScript
- link: /feature_flags/concepts/flag_key_obfuscation/
  tag: Documentation
  text: Obfuscation de clé de flag
title: Vérifier les réponses des indicateurs de fonctionnalité avec la signature de
  réponse
---
{{< callout url="https://www.datadoghq.com/support/" btn_hidden="true" header="La signature de réponse est en Preview" >}}
La signature des réponses des Feature Flags est en Preview. Pour demander l'accès, contactez <a href="https://www.datadoghq.com/support/">l'assistance Datadog</a> ou l'équipe chargée de votre compte.<br><br>L'option de signature des réponses du SDK est expérimentale. Son nom et son comportement peuvent changer dans une version mineure.
{{< /callout >}}

La signature de réponse vérifie que chaque réponse d'attribution d'indicateur de fonctionnalité provient de Datadog, n'a pas été modifiée en transit et répond à la requête actuelle. Sans vérification entre la périphérie du réseau Datadog et l'application, une application cliente ne peut pas confirmer ces faits concernant une réponse réseau.

Avec la signature de réponse, Datadog signe chaque réponse avec ECDSA P-256. La signature utilise un profil de [RFC 9421 HTTP Message Signatures][1]. Le SDK vérifie la signature par rapport à un certificat racine Datadog intégré au SDK. En mode `required`, cela protège vos attributions d'indicateurs contre les réponses falsifiées, usurpées et rejouées, ainsi que contre les réponses déplacées d'une requête à une autre. Le mode `observe` signale uniquement les échecs. La signature de réponse est disponible dans le SDK navigateur, `@datadog/openfeature-browser`.

Pour [activer la signature de réponse](#enable-response-signing), vous définissez une option de SDK. Vous ne gérez pas les clés, les certificats ou les paramètres Datadog. La signature de réponse ne chiffre pas le trafic, ce que fait toujours TLS. Elle ne protège pas contre le propriétaire de l'appareil ni contre un tiers capable de modifier les scripts de votre page. Voir [Limites de la signature de réponse](#limits-of-response-signing). Un proxy d'indicateurs de fonctionnalité n'est pas pris en charge.

## Termes clés {#key-terms}

Altération de la réponse
: Une modification apportée à une réponse après que le serveur l'a envoyée et avant que l'application ne l'utilise.

Attestation d'origine
: Preuve cryptographique de l'identité de l'entité qui a produit une réponse. Avec la signature de réponse, la preuve montre que Datadog a produit la réponse.

Replay
: La remise d'une réponse antérieure valide à la place de la réponse à la requête actuelle.

Racine épinglée
: Un certificat racine que le SDK contient et auquel il fait confiance.

## Altération de la réponse et attestation d'origine {#response-tampering-and-origin-attestation}

Les indicateurs de fonctionnalité côté client contrôlent le comportement de l'application, notamment les fonctionnalités visibles, les chemins de code exécutés et la variante d'expérience qu'un utilisateur voit. Le SDK reçoit ces attributions d'indicateurs de fonctionnalité de Datadog dans une réponse HTTPS.

TLS chiffre la connexion entre le navigateur et le serveur qui termine TLS. TLS seul ne prouve pas à l'application que le corps de la réponse provient de Datadog. Une réponse peut passer par des composants qui terminent ou rétablissent des connexions TLS, par exemple :

- Proxys d'entreprise ou de réseau qui inspectent le trafic TLS.
- Couches de diffusion et de mise en cache de contenu.
- Proxys de débogage ou outils réseau qu'un utilisateur installe et auxquels il fait confiance sur un appareil.

N'importe lequel de ces composants peut modifier une réponse, renvoyer une réponse différente ou renvoyer une ancienne réponse. L'application ne peut pas détecter cela sans une vérification indépendante du transport. Cette vérification est _l'attestation d'origine_ : la preuve que Datadog a produit cette réponse exacte pour cette requête exacte.

### Menaces et protections {#threats-and-protections}

Le tableau suivant répertorie les menaces pesant sur les réponses d'attribution d'indicateurs de fonctionnalité et la protection que la signature de réponse offre pour chaque menace en mode `required`. En mode `observe`, le SDK signale ces échecs mais utilise la réponse. Un tiers capable de modifier les scripts de votre page, tel qu'un proxy d'inspection TLS, peut également supprimer la vérification. Voir [Limites de la signature de réponse](#limits-of-response-signing).

| Menace | Exemple | Protégé | Comment |
| --- | --- | --- | --- |
| Réponse modifiée | Un composant réseau modifie une valeur d'indicateur de fonctionnalité dans la réponse de `false` à `true`. | Oui | La signature couvre le corps exact de la réponse, le statut HTTP et chaque en-tête de réponse qui affecte les valeurs des indicateurs de fonctionnalité. Une modification d'un seul octet entraîne l'échec de la vérification. |
| Réponse usurpée | Un serveur qui n'est pas Datadog renvoie ses propres attributions d'indicateurs de fonctionnalité. | Oui | Le SDK n'accepte qu'une signature provenant d'un certificat Datadog dont la chaîne de certification remonte à un certificat racine intégré au SDK. |
| Réponse rejouée | Un attaquant stocke une réponse valide et la renvoie plus tard. | Oui | Chaque requête comporte une nouvelle valeur aléatoire couverte par la signature, et chaque signature expire après 5 minutes au maximum. |
| Réponse pour une autre requête | Un attaquant renvoie une réponse valide destinée à un autre utilisateur, un autre jeton client ou une autre URL. | Oui | La signature couvre l'URL de la requête, le corps de la requête, le jeton client et les en-têtes de requête qui sélectionnent les attributions d'indicateurs. |
| Signature supprimée | Un attaquant supprime la signature afin que le SDK accepte une réponse non signée. | Oui | Le SDK rejette une réponse qui ne comporte aucune signature. Il ne réessaie pas sans signature. |
| Actualisation bloquée | Un attaquant bloque les nouvelles réponses afin que l'application conserve les anciennes valeurs d'indicateur. | Oui, au bout de 5 minutes au maximum | L'attaquant ne peut pas modifier les valeurs. Lorsque la signature de la dernière réponse vérifiée expire, les évaluations renvoient des valeurs par défaut. Voir [Expiration de la signature](#signature-expiry). |
| Écoute clandestine | Un observateur réseau lit les valeurs des indicateurs. | Pas par la signature | TLS chiffre le trafic. La signature ne chiffre pas. |
| Inspection par le propriétaire de l'appareil | L'utilisateur lit les valeurs des indicateurs dans les outils de développement du navigateur. | Non | Le propriétaire de l'appareil peut toujours lire les données que l'application reçoit. Ne placez pas de secrets dans les valeurs d'indicateur côté client. |
| Code d'application modifié | Un utilisateur modifie le script du SDK ou la page, par exemple avec les outils de développement du navigateur ou un proxy de débogage. | Non | Le SDK est transmis à la page via le réseau. Un tiers capable de modifier les scripts peut supprimer la vérification. |
| Appareil compromis ou application compromise | Un logiciel malveillant ou une extension de navigateur modifie les valeurs après la vérification. | Non | La signature protège les données en transit. Elle ne peut pas protéger une application dont le code est contrôlé par un attaquant. Appliquez les décisions sensibles sur votre serveur. |

## Fonctionnement de la signature de réponse {#how-response-signing-works}

Lorsque vous activez la signature de réponse, le SDK vérifie trois propriétés avant d'utiliser une réponse :

- **Origine** : Datadog a produit la réponse.
- **Intégrité** : Personne n'a modifié la réponse ni les parties de la requête qui déterminent les attributions d'indicateurs.
- **Liaison à la requête** : La réponse correspond exactement à cette requête. Il ne s'agit pas d'une copie d'une réponse antérieure.

En mode `required`, le SDK rejette une réponse qui échoue à l'un de ces contrôles, et votre application ne reçoit pas de valeurs d'indicateur non vérifiées. En mode `observe`, le SDK signale l'échec mais accepte la réponse.

### Modèle de confiance {#trust-model}

Datadog signe chaque réponse avec un certificat à courte durée de vie. Chaque version du SDK contient le certificat racine Datadog auquel il fait confiance. Le SDK n'accepte une signature que si elle provient d'un certificat émis par Datadog pour l'endpoint de flags de votre site et dont la chaîne de confiance remonte à ce certificat racine. Le SDK ne fait pas confiance au magasin de certificats du navigateur et n'accepte pas de racine provenant du réseau.

Le SDK vérifie la signature par rapport à la requête qu'il a envoyée et à la réponse qu'il a reçue. En mode `required`, il effectue cette opération avant d'analyser les attributions de flags, de sorte que les données non vérifiées n'atteignent jamais l'évaluation des flags.

### Rotation des certificats {#certificate-rotation}

Datadog émet de nouveaux certificats de signature et les renouvelle automatiquement. Chaque certificat de signature est valide pendant 72 heures au maximum. Chaque réponse contient les certificats dont le SDK a besoin, de sorte que la rotation ne nécessite aucune mise à jour du SDK ni aucune modification de l'application.

Datadog génère chaque clé de signature sur son réseau périphérique, et la clé de signature ne quitte pas ce réseau. Datadog conserve les clés des certificats racine et intermédiaires séparément du réseau périphérique. Les certificats intermédiaires sont valides pendant 1 an.

Le certificat racine intégré est valide pendant 20 ans. Une version du SDK cesse de vérifier les réponses après l'expiration de son certificat racine intégré. Passé ce délai, les clients `required` renvoient des valeurs par défaut. Maintenez le SDK de votre application à jour.

## Activer la signature de réponse {#enable-response-signing}

<!-- TODO: set the first SDK release version that includes response signing. -->
La signature des réponses nécessite `@datadog/openfeature-browser` version `X.Y.Z` ou ultérieure. Définissez `experimentalResponseSigning` lors de la création du fournisseur :

{{< code-block lang="javascript" >}}
const provider = new DatadogProvider({
  clientToken: '<CLIENT_TOKEN>',
  site: '<DATADOG_SITE>',
  env: '<ENV_NAME>',
  experimentalResponseSigning: { mode: 'required' },
})
{{< /code-block >}}

`experimentalResponseSigning` dispose d'une option, `mode` : `'off'` (par défaut), `'observe'` ou `'required'`. Consultez [Modes](#modes). Le SDK exporte les types `ResponseSigningConfiguration`, `ResponseSigningMode` et `ResponseSigningFailureReason`.

Utilisez l'endpoint de flag par défaut d'un [site Datadog pris en charge](#supported-datadog-sites). Vous ne configurez ni clés ni certificats. Datadog active la signature pour votre organisation pendant la phase de prévisualisation.

**Initialisation** : en mode `'required'`, l'initialisation attend une réponse vérifiée. Le fournisseur n'a pas de délai d'expiration par défaut pour l'initialisation, de sorte qu'une réponse lente retarde son initialisation pendant toute la durée de la requête. Pour limiter l'attente, utilisez `withTimeout` et `withRetry`. Consultez [Définir un délai d'expiration et des nouvelles tentatives pour les requêtes de configuration de flags][2]. Si vous définissez un autre `flagConfigurationFetch` personnalisé, il doit envoyer la requête sans modification et renvoyer les octets et en-têtes de réponse exacts.

**Fichiers du vérificateur avec le bundle CDN** : dans les modes `'observe'` et `'required'`, le SDK charge le code du vérificateur sous forme de fichier de script distinct. Si vous installez le SDK depuis npm, votre bundler inclut ce fichier. Si vous utilisez le bundle CDN, effectuez ces étapes :

1. Servez le répertoire `chunks/` depuis le même répertoire que `datadog-openfeature-browser.js`.
1. Servez chaque version du SDK depuis son propre répertoire versionné. Les noms des fichiers de fragments contiennent une empreinte du contenu, si bien qu'un fichier principal mis en cache ne peut demander que les fichiers de fragments de sa propre version.
1. Si votre page possède une politique de sécurité du contenu sans `strict-dynamic`, autorisez les scripts provenant de l'emplacement des fragments.

Le fragment se charge sans intégrité des sous-ressources. Un attribut `integrity` sur le script principal ne couvre pas le code du vérificateur.

Si le vérificateur ne se charge pas dans les 5 secondes, le mode `'required'` n'envoie aucune requête d'attribution et signale la raison `verifier-unavailable`. Le mode `'observe'` envoie la requête sans signature. Le SDK tente de charger à nouveau le vérificateur lors de la prochaine récupération.

**En-têtes inter-origines** : l'endpoint de flag Datadog envoie les en-têtes CORS nécessaires à la signature de la réponse. Si un composant sur le chemin réseau les supprime, le navigateur ne peut pas lire la signature et la vérification échoue avec `missing-proof` ou `invalid-proof`.

### Modes {#modes}

Le mode par défaut est `off`.

| Mode | Comportement sur un endpoint de flag Datadog pris en charge | Comportement sur les autres endpoints |
| --- | --- | --- |
| `off` | Le SDK ne demande ni ne vérifie les signatures, et il ne charge pas le vérificateur. Les requêtes et les réponses sont identiques à celles sans cette option. | Même comportement que sur un endpoint pris en charge. |
| `observe` | Le SDK demande une signature et la vérifie. Si la vérification échoue, le SDK génère un log d'avertissement dans la console du navigateur et utilise les flags comme des flags non vérifiés. | Le SDK génère un log d'avertissement et envoie la requête ordinaire sans signature. |
| `required` | Le SDK demande une signature et utilise uniquement les réponses vérifiées. Si la vérification échoue, le SDK rejette la réponse. | Le SDK n'envoie aucune requête d'attribution. Les évaluations renvoient des valeurs par défaut. |

Utilisez `observe` pour tester la signature dans votre application avant de l'appliquer avec `required`. Les échecs en mode observation n'apparaissent que dans la console du navigateur de chaque utilisateur. Avant de passer à `required`, effectuez des tests dans vos propres navigateurs ou transférez ces avertissements de console vers votre propre journalisation dans une version de test. En mode `required`, le SDK n'envoie jamais de requête non signée et n'accepte jamais de flags non vérifiés.

### Sites Datadog pris en charge {#supported-datadog-sites}

La signature de réponse fonctionne sur l'endpoint de flag par défaut de ces sites Datadog : `datadoghq.com`, `us3.datadoghq.com`, `us5.datadoghq.com`, `datadoghq.eu`, `ap1.datadoghq.com`, `ap2.datadoghq.com` et `uk1.datadoghq.com`.

### Proxys et endpoints personnalisés {#proxies-and-custom-endpoints}

La signature de réponse ne prend pas en charge un proxy de flag (`flaggingProxy`) ou un endpoint de flag personnalisé. Le SDK ne dispose d'aucune racine de confiance pour un tel endpoint. En mode `required`, le SDK n'envoie aucune requête de flag vers celui-ci, et les évaluations renvoient des valeurs par défaut. En mode `observe`, la signature de réponse reste désactivée pour celui-ci.

Un proxy réseau qui transfère les requêtes et les réponses sans modification n'affecte pas la vérification. Un proxy qui modifie le corps de la réponse ou un en-tête signé entraîne l'échec de la vérification. Une redirection entraîne également l'échec de la requête.

Si vous n'activez pas la signature de réponse, rien ne change. Le SDK envoie les mêmes requêtes et reçoit les mêmes réponses qu'auparavant.

### Confirmer que la signature de réponse fonctionne {#confirm-that-response-signing-works}

1. Ouvrez les outils de développement du navigateur et sélectionnez l'onglet **Network**.
1. Recherchez la requête d'attribution de flags.
1. Confirmez que la requête inclut l'en-tête `Accept-Signature`.
1. Confirmez que la réponse inclut l'en-tête `Signature`.
1. Confirmez que la console du navigateur n'affiche aucun message `Flag response signing failed`. En mode `observe`, le fournisseur est également prêt lorsque la vérification échoue.
1. Confirmez que le statut du fournisseur est `READY` et que les évaluations de flags renvoient des valeurs attribuées, et non la raison `ERROR`.

## Échecs de vérification {#verification-failures}

En mode `required`, le SDK rejette une réponse si une vérification échoue. En mode `observe`, le SDK signale les mêmes échecs de vérification mais accepte la réponse. Le SDK signale chaque échec de vérification avec un code de motif. Une redirection est différente : lorsque la signature de réponse est activée, une requête redirigée échoue dans les deux modes, en tant qu'échec de requête sans code de motif.

| Code de motif | Signification | Que vérifier |
| --- | --- | --- |
| `missing-proof` | La réponse ne contient aucun en-tête de signature. | Un proxy ou un CDN a supprimé les en-têtes de signature, ou Datadog n'a pas activé la signature de réponse pour votre organisation. |
| `invalid-proof` | Les en-têtes de signature sont présents mais ne sont pas valides. | Un proxy ou un CDN a modifié les en-têtes de réponse. |
| `invalid-certificate` | Le certificat de signature n'est pas un certificat Datadog Feature Flags valide pour cet endpoint. | La réponse ne provient pas de Datadog, ou le réseau intercepte le TLS. Contactez le support Datadog. |
| `invalid-signature` | La signature ne correspond pas à la requête et à la réponse. | La requête ou la réponse a été modifiée en transit. |
| `expired-proof` | La signature ou un certificat n'est pas valide à l'heure de l'appareil. Voir [l'horloge de l'appareil](#device-clock). | Vérifiez l'horloge de l'appareil. Si l'horloge est correcte, contactez le support Datadog. |
| `response-too-large` | Le corps de la réponse dépasse la limite de taille des réponses signées. | Contactez le support Datadog. |
| `unsupported-request` | Le SDK ne peut pas signer cette requête. | Utilisez l'endpoint de flags par défaut et les options de requête. |
| `unavailable-crypto` | L'API de cryptographie du navigateur n'est pas disponible. | Utilisez un contexte sécurisé (HTTPS). |
| `missing-anchor` | Le SDK n'a aucune racine de confiance pour cet endpoint. | Utilisez l'endpoint de flags par défaut d'un site pris en charge, sans proxy de flags ni endpoint de flags personnalisé. |
| `unsupported-site` | Cette version du SDK ne prend pas en charge la signature des réponses sur ce site Datadog. | Utilisez un [site Datadog pris en charge](#supported-datadog-sites). Mettez à jour le SDK. |
| `verifier-unavailable` | Le SDK n'a pas pu charger son code de vérification. | Avec le bundle CDN, servez le répertoire `chunks/` et laissez la page charger les scripts à partir de celui-ci. Voir [Activer la signature de réponse](#enable-response-signing). |

Le SDK enregistre chaque échec une fois pour chaque code de motif, dans ce format :

```text
Flag response signing failed (<code>): <what failed>. <fix hint>.
```

En mode `required`, le message est une erreur. En mode `observe`, le message est un avertissement et se termine par « Flags are not verified. » Les messages d'erreur ne contiennent pas le jeton client, le contexte d'évaluation, la réponse ou les données de certificat. Le type `ResponseSigningFailureReason` répertorie les codes de motif.

Lorsque le SDK rejette une réponse, il n'applique pas la réponse. Le SDK ne réessaie pas la requête sans signature. En mode `required`, un attaquant ne peut pas forcer le SDK à utiliser des réponses non signées. Un attaquant peut toujours bloquer les réponses, et les évaluations renvoient alors des valeurs par défaut.

### Comment le fournisseur signale les échecs {#how-the-provider-reports-failures}

- Lorsqu'un échec de signature entraîne l'échec de l'initialisation ou d'un changement de contexte, le SDK OpenFeature émet un événement `PROVIDER_ERROR`. Le message d'événement contient le message d'échec de vérification. OpenFeature peut ajouter un préfixe au message. Cet événement n'a pas de code d'erreur, donc ne filtrez pas les échecs de signature sur `errorCode`.
- Si aucune affectation vérifiée n'est disponible pour le contexte d'évaluation, les évaluations renvoient la valeur par défaut avec le motif `ERROR`, le code d'erreur `GENERAL` et le message d'échec de vérification.
- En mode `'observe'`, les échecs de vérification n'émettent pas d'erreurs de fournisseur et ne modifient pas les motifs d'évaluation.

### Flags en mode obligatoire {#flags-in-required-mode}

En mode `required`, le fournisseur conserve les affectations de flags vérifiées uniquement en mémoire. Il n'utilise ni le cache persistant ni `initialFlagsConfiguration`.

- Avant la première réponse vérifiée, et après un rechargement de page, les évaluations de flags renvoient la valeur par défaut fournie par votre code.
- Après un changement de contexte d'évaluation, les évaluations renvoient des valeurs par défaut jusqu'à ce qu'une réponse vérifiée pour le nouveau contexte arrive.
- Lorsqu'un rafraîchissement échoue, y compris en raison d'un échec de vérification, le fournisseur continue de fournir des flags vérifiés pour le même contexte d'évaluation jusqu'à l'expiration de leur signature.
- Dans tous les autres cas, les évaluations renvoient vos valeurs par défaut. Choisissez des valeurs par défaut qui sont sûres pour votre application.

Lorsque vous changez de mode, le fournisseur ne réutilise pas les flags mis en cache dans le mode précédent ; les évaluations renvoient donc des valeurs par défaut jusqu'à la première réponse dans le nouveau mode.

En mode `required`, la distribution des flags dépend de la signature des réponses. Si Datadog ne signe pas une réponse, le SDK la rejette et les évaluations renvoient des valeurs par défaut.

### Horloge de l'appareil {#device-clock}

La vérification utilise l'horloge de l'appareil. Une horloge d'appareil décalée de plus de 30 secondes peut provoquer des échecs liés à `expired-proof`. Une fois que le SDK a vérifié une signature, une horloge d'appareil réglée sur une heure antérieure ne prolonge pas la signature.

Le SDK stocke une petite valeur de signature de réponse dans `localStorage`. Elle ne contient aucune donnée de flag. Lorsque `localStorage` n'est pas disponible, le SDK conserve la valeur en mémoire pour la page actuelle.

## Expiration de la signature {#signature-expiry}

Chaque signature expire au plus tard 5 minutes après son émission par Datadog. Elle peut expirer plus tôt. En mode `required`, lorsque la signature de la dernière réponse vérifiée expire :

- Le statut du fournisseur passe à `ERROR`, et il émet un événement `PROVIDER_ERROR` avec le code d'erreur `GENERAL`.
- Les évaluations renvoient des valeurs par défaut avec le motif `ERROR`, le code d'erreur `GENERAL` et le message `The verified flag configuration proof has expired`.
- Une nouvelle réponse vérifiée fait passer le statut à `READY` et émet `PROVIDER_READY`.

Le fournisseur détecte l'expiration avec une minuterie au moment de l'expiration et avec une vérification à chaque évaluation de flag.

### Récupérer à nouveau avant l'expiration {#fetch-again-before-expiry}

Le SDK récupère les affectations de flags uniquement lors de l'initialisation et lorsque le contexte d'évaluation change. Il ne les récupère pas de nouveau lorsqu'une signature expire. Pour continuer à utiliser des flags vérifiés, définissez à nouveau le contexte d'évaluation avec le contexte actuel avant l'expiration de la signature :

{{< code-block lang="javascript" >}}
await OpenFeature.setContext(OpenFeature.getContext());
{{< /code-block >}}

Prévoyez un délai pour tenir compte de la latence réseau. Par exemple, récupérez à nouveau toutes les 2 minutes pendant que l'application est utilisée.

## Limiter l'âge des flags {#limit-the-age-of-flags}

`staleAfter` et `expireAfter` sont des paramètres de fournisseur facultatifs qui limitent la durée pendant laquelle le fournisseur utilise des flags sans nouvelle réponse. Ces paramètres ne sont pas des options de signature de réponse et s'appliquent dans tous les modes de signature de réponse, y compris `off`. Par défaut, il n'y a aucune limite. Pour plus de détails, consultez [Limiter l'âge des flags][3] dans la configuration du client JavaScript.

## Limites de la signature de réponse {#limits-of-response-signing}

- **La signature ne protège pas contre le propriétaire de l'appareil.** Un acteur capable de modifier les scripts de votre page, tel qu'un proxy d'inspection TLS ou un proxy de débogage, peut également supprimer la vérification. La signature protège principalement contre les composants qui modifient les réponses de l'API mais pas les scripts de page, et contre les modifications accidentelles des réponses. N'utilisez pas les flags côté client comme seul contrôle pour les droits ou les coupe-circuits de sécurité. Appliquez-les sur votre serveur.
- **La signature ne chiffre pas les réponses.** TLS chiffre le trafic. La signature ajoute un contrôle en plus de TLS.
- **La signature ne masque pas les valeurs des indicateurs.** Le propriétaire de l'appareil peut lire les attributions, les valeurs des indicateurs et la signature. Ne placez pas de secrets dans les valeurs des indicateurs côté client. Pour réduire les noms d'indicateurs lisibles dans les réponses, consultez [Flag Key Obfuscation][4].
- **La signature ne protège pas un appareil compromis.** Si un attaquant contrôle l'appareil ou la page, il peut modifier le SDK ou les valeurs évaluées après la vérification. Appliquez les décisions relatives aux accès sensibles sur votre serveur.
- **La signature ne modifie pas l'autorisation.** Votre jeton client et vos règles de ciblage contrôlent les attributions qu'un client reçoit. La signature prouve uniquement que Datadog a produit la réponse.
- **Compromission de clé.** Pendant la phase Preview, Datadog n'envoie pas de données de révocation de certificat. Une partie qui détient une clé compromise doit également se trouver sur le chemin réseau pour l'utiliser. Si une clé de certificat de signature est compromise, l'exposition prend fin à l'expiration du certificat, au bout de 72 heures au maximum. Si une clé intermédiaire ou racine est compromise, Datadog publie un bulletin de sécurité et une mise à jour du SDK. Les applications restent exposées jusqu'à la publication d'une version intégrant cette mise à jour ou jusqu'à l'expiration du certificat compromis.
- **La vérification commence à la périphérie du réseau de Datadog.** Datadog signe les réponses sur son réseau périphérique. La vérification couvre le trajet entre la périphérie du réseau de Datadog et le SDK.
- **La signature s'applique uniquement aux réponses d'attribution des indicateurs.** Les événements d'exposition et la télémétrie d'évaluation que le SDK envoie à Datadog ne sont pas signés par cette fonctionnalité.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.rfc-editor.org/rfc/rfc9421
[2]: /fr/feature_flags/client/javascript/#set-a-timeout-and-retries-for-flag-configuration-requests
[3]: /fr/feature_flags/client/javascript/#limit-the-age-of-flags
[4]: /fr/feature_flags/concepts/flag_key_obfuscation/
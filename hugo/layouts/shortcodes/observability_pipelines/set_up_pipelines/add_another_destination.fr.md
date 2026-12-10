Pour ajouter une destination supplémentaire à un groupe de processeurs, cliquez sur le signe plus (**+**) à droite du groupe de processeurs.

Pour supprimer une destination, cliquez sur l'icône de corbeille en haut à droite de la destination.
- Si vous supprimez une destination d'un groupe de processeurs qui comporte plusieurs destinations, seule la destination supprimée est retirée.
- Si vous supprimez une destination d'un groupe de processeurs qui ne comporte qu'une seule destination, la destination et le groupe de processeurs sont tous deux supprimés.

Vous devez supprimer la destination pour empêcher le Worker de lui envoyer des événements. La désactivation de tous les processeurs associés à la destination ne la désactive pas. Le Worker continue de lui envoyer des événements.

**Remarques** :
- Un pipeline doit avoir au moins une destination. Si un groupe de processeurs n'a qu'une seule destination, cette destination ne peut pas être supprimée.
- Vous pouvez ajouter un total de 20 destinations pour un pipeline.
- Si vous ajoutez plusieurs destinations du même type à un pipeline, vous devez utiliser [Secrets Management][101]. Par exemple, si vous ajoutez deux destinations de Client HTTP pour deux clients HTTP différents, vous devez utiliser des identifiants de secret pour les URI de Client HTTP. Vous ne pouvez pas utiliser la `DESTINATION_HTTP_CLIENT_URI` par défaut pour stocker les deux URI de Client HTTP différents.

[101]: /fr/observability_pipelines/configuration/secrets_management/
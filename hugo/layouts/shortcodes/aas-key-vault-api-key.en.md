### Store your API key in Azure Key Vault

Instead of storing your Datadog API key directly in your app settings, you can set `DD_API_KEY` to an [Azure Key Vault reference][1501]. App Service resolves the reference and passes the key to the Datadog extension or sidecar.

1. Store your Datadog API key as a secret in Azure Key Vault.
2. Give your app's managed identity permission to read the secret. Depending on your vault's permission model, assign the **Key Vault Secrets User** role or the **Get** secret permission. For instructions, see [Grant your app access to a key vault][1502].

   App Service uses the app's system-assigned identity by default. To use a user-assigned identity instead, see [Access vaults with a user-assigned identity][1503].

3. Set the `DD_API_KEY` app setting to the following reference:

   ```text
   @Microsoft.KeyVault(SecretUri=https://<VAULT_NAME>.vault.azure.net/secrets/<SECRET_NAME>)
   ```

   Don't include a secret version in the URI. Without a version, App Service uses the latest version of the secret.

If you use the Datadog Terraform module, pass the reference as `datadog_api_key`. This example uses a user-assigned identity, which you can create and give access to the vault before you create the app:

```tf
  datadog_api_key                 = "@Microsoft.KeyVault(SecretUri=https://<VAULT_NAME>.vault.azure.net/secrets/<SECRET_NAME>)"
  key_vault_reference_identity_id = azurerm_user_assigned_identity.my_identity.id

  identity = {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.my_identity.id]
  }
```

Before you use a Key Vault reference, consider the following:

- **Datadog CLI**: The `datadog-ci aas instrument` command sets `DD_API_KEY` to the plain-text key in your local environment. If you run it on an app that uses a Key Vault reference, the command overwrites the reference.
- **Key rotation**: App Service can take up to 24 hours to use a rotated key. To use the new key sooner, [refresh the reference][1504].
- **Deployment slots**: Managed identities are specific to each slot. Give each slot's identity access to the vault.

[1501]: https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references
[1502]: https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references#grant-your-app-access-to-a-key-vault
[1503]: https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references#access-vaults-with-a-user-assigned-identity
[1504]: https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references#-understand-rotation

resource "azurerm_static_web_app" "tempofrontend" {
  name                = var.frontend_name
  location            = var.frontend_location
  resource_group_name = azurerm_resource_group.temporg.name

  sku_size = "Free"
  sku_tier = "Free"

  tags = {
    project     = "tempo"
    environment = "prod"
    managed_by  = "terraform"
  }
}
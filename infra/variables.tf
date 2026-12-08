variable "resource_group_name" {
  description = "name of resource group"
  type        = string
}

variable "resource_group_location" {
  description = "location of resource group"
  type        = string
  default     = "australiasoutheast"
}

variable "frontend_name" {
  description = "name of frontend"
  type        = string
}

variable "frontend_location" {
  description = "location of frontend deployment"
  type        = string
}

variable "subscription_id" {
  description = "Azure subscription to deploy Tempo into"
  type        = string
}
variable "region" {
  default = "ap-south-1"
}

variable "az" {
  default = "ap-south-1a"
}

variable "name_prefix" {
  default = "my-video-app"
}

variable "frontend_url" {
  description = "Frontend origin allowed to access the input S3 bucket."
  type        = string
  default     = "http://localhost:3000"
}
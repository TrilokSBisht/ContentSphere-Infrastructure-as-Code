terraform {
  backend "s3" {
    bucket         = "contentsphere-state-managementfile-17-12-2026"
    key            = "contentsphere/terraform.tfstate"
    region         = "ap-southeast-2"
    encrypt        = true
    dynamodb_table = "contentsphere-terraform-lock"
  }
}

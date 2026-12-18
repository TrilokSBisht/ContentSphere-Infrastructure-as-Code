
module "networking" {
  source = "./modules/networking"

  vpc_cidr    = var.vpc_cidr
  subnet_cidr = var.subnet_cidr
}

module "security" {
  source = "./modules/security"

  vpc_id   = module.networking.vpc_id
  vpc_cidr = module.networking.vpc_cidr
}

module "compute" {
  source = "./modules/compute"

  ami_id            = var.ami_id
  instance_type     = var.instance_type
  subnet_id         = module.networking.subnet_id
  security_group_id = module.security.security_group_id
}

module "storage" {
  source = "./modules/storage"

  bucket_name = var.bucket_name
}

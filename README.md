# ContentSphere – AWS Infrastructure as Code

A hands-on AWS Infrastructure-as-Code project demonstrating how to provision and manage cloud infrastructure using **Terraform, AWS CloudFormation, and AWS CDK**.

The project provisions the foundational AWS infrastructure required for a cloud-hosted application, including networking, compute, security, and storage resources.

---

## 1. Project Overview

### What is Infrastructure as Code (IaC)?

Infrastructure as Code (IaC) is the practice of creating, configuring, and managing infrastructure using code instead of manually creating resources through a cloud provider's dashboard.

For example, instead of manually creating a VPC, subnet, EC2 instance, and S3 bucket through the AWS Console, we define those resources in configuration files and let an IaC tool provision them.

**Benefits of IaC:**

- Automation: Reduce repetitive manual infrastructure setup.
- Consistency: Create infrastructure using the same configuration repeatedly.
- Version control: Track infrastructure changes using Git.
- Reusability: Reuse configurations across projects and environments.
- Maintainability: Modify infrastructure through code.
- Collaboration: Share and review infrastructure configurations with other developers.

### Project objectives

- Provision AWS infrastructure using Terraform.
- Organize Terraform code using reusable modules.
- Understand Terraform state and remote state management.
- Create equivalent infrastructure using AWS CloudFormation.
- Implement infrastructure using AWS CDK and TypeScript.
- Manage infrastructure code through Git and GitHub.
- Understand how different IaC tools approach infrastructure provisioning.

---

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| AWS | Cloud infrastructure provider |
| Terraform | Infrastructure provisioning using HCL |
| HCL | HashiCorp Configuration Language |
| AWS CloudFormation | AWS-native infrastructure provisioning |
| AWS CDK | Define AWS infrastructure using TypeScript |
| EC2 | Virtual machine / compute resource |
| VPC | Isolated virtual network |
| Subnet | Network subdivision inside a VPC |
| Internet Gateway | Internet connectivity for a VPC |
| Route Table | Controls network traffic routing |
| Security Group | Controls inbound and outbound traffic |
| Elastic IP | Static public IPv4 address |
| S3 | Object storage |
| Git | Version control |
| GitHub | Remote repository hosting |
| Ubuntu | Linux environment used for project work |

**AWS Region:** `ap-southeast-2` (Asia Pacific – Sydney)

---

## 3. Repository Structure

```text
ContentSphere-Infrastructure-as-Code/
│
├── ContentSphere/
│   │
│   ├── main.tf
│   ├── provider.tf
│   ├── variable.tf
│   ├── output.tf
│   ├── backend.tf
│   ├── .terraform.lock.hcl
│   │
│   └── modules/
│       ├── networking/
│       │   └── main.tf
│       │
│       ├── security/
│       │   └── main.tf
│       │
│       ├── compute/
│       │   └── main.tf
│       │
│       └── storage/
│           └── main.tf
│
├── ContentSphere-CDK/
│   ├── bin/
│   ├── lib/
│   ├── test/
│   ├── package.json
│   ├── package-lock.json
│   ├── cdk.json
│   └── tsconfig.json
│
├── contentsphere-stack.yaml
├── .gitignore
│
├── docs/
│    └── screenshots/
│          ├── terraform/
│          ├── cloudformation/
│          ├── cdk/
│          └── aws-console/
│
└── README.md

```

*Note: The structure above describes the main project organization. Generated directories such as `.terraform`, `node_modules`, and `cdk.out` are intentionally excluded from Git.*

---

# 4. Terraform – Infrastructure Provisioning

## What is Terraform?

Terraform is an open-source Infrastructure-as-Code tool developed by HashiCorp.

It allows developers and DevOps engineers to define infrastructure in configuration files and provision resources through cloud providers such as AWS, Azure, and Google Cloud.

Terraform follows a **declarative approach**.

This means we describe the desired infrastructure, and Terraform determines the actions required to achieve that configuration.

### What is HCL?

HCL stands for **HashiCorp Configuration Language**.

It is the configuration language used by Terraform to define infrastructure resources, providers, variables, outputs, modules, and other settings.

Example:

```hcl
resource "aws_vpc" "contentsphere_vpc" {
  cidr_block = "10.0.0.0/16"

  tags = {
    Name = "ContentSphere-VPC"
  }
}
```

Explanation:

- `resource`: Declares an infrastructure resource.
- `aws_vpc`: Specifies the AWS resource type.
- `contentsphere_vpc`: Local Terraform name for this resource.
- `cidr_block`: Defines the IP address range of the VPC.
- `tags`: Adds identifying metadata to the resource.

This configuration tells Terraform what VPC should exist. Terraform then compares the desired configuration with its current state and determines what changes are required.

## 5. Understanding Terraform Files

Terraform projects are divided into multiple `.tf` files to make the configuration easier to understand and maintain.

Terraform automatically loads all `.tf` files in the same directory. The filenames are organizational; Terraform does not require a particular filename for a resource.

### 5.1 provider.tf – Provider Configuration

**Purpose:** Connect Terraform to the cloud provider.

Example:

```hcl
provider "aws" {
  region = "ap-southeast-2"
}
```

Explanation:

- `provider "aws"` tells Terraform to use the AWS provider.
- `region` specifies the AWS region where resources will be managed.

A provider is a plugin that allows Terraform to communicate with an external platform such as AWS.

### 5.2 main.tf – Main Infrastructure Configuration

**Purpose:** Defines the main infrastructure and connects the reusable modules.

A root module can call child modules like this:

```hcl
module "networking" {
  source = "./modules/networking"

  vpc_cidr    = "10.0.0.0/16"
  subnet_cidr = "10.0.1.0/24"
}
```

Explanation:

- `module`: Calls a reusable Terraform module.
- `"networking"`: Local name of this module instance.
- `source`: Location of the module code.
- `vpc_cidr`: Input passed to the networking module.
- `subnet_cidr`: Input passed to the networking module.

Instead of writing every networking resource inside the root `main.tf`, we keep related resources inside a separate module.

### 5.3 variable.tf – Input Variables

**Purpose:** Define configurable values that can be reused throughout the Terraform configuration.

Example:

```hcl
variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.micro"
}
```

Explanation:

- `variable`: Declares an input variable.
- `instance_type`: Variable name.
- `description`: Explains the variable's purpose.
- `type`: Defines the expected data type.
- `default`: Provides a default value.

Instead of hardcoding the instance type in multiple places, we can reference:

```hcl
instance_type = var.instance_type
```

### 5.4 output.tf – Output Values

**Purpose:** Display useful information about the infrastructure after Terraform provisions it.

Example:

```hcl
output "vpc_id" {
  description = "ID of the ContentSphere VPC"
  value       = module.networking.vpc_id
}
```

Explanation:

- `output`: Declares an output value.
- `vpc_id`: Name of the output.
- `value`: Retrieves the VPC ID exported by the networking module.

Other useful outputs include EC2 instance IDs, public IP addresses, and S3 bucket names.

### 5.5 backend.tf – Terraform State Backend

**Purpose:** Configure where Terraform stores its state file.

Terraform maintains a state file to track the infrastructure it manages.

By default, Terraform stores state locally in a file named:

```text
terraform.tfstate
```

For team environments, remote state storage is generally preferable.

Example of an S3 backend with legacy DynamoDB locking:

```hcl
terraform {
  backend "s3" {
    bucket         = "contentsphere-terraform-state-2026"
    key            = "contentsphere/terraform.tfstate"
    region         = "ap-southeast-2"
    encrypt        = true
    dynamodb_table = "terraform-locks"
  }
}
```

Explanation:

- `bucket`: S3 bucket used to store Terraform state.
- `key`: Location of the state file inside the bucket.
- `region`: AWS region containing the bucket.
- `encrypt`: Enables encryption for the stored state.
- `dynamodb_table`: DynamoDB table used for state locking.

**Important:** This is the intended legacy S3 + DynamoDB locking configuration for this project. The backend requires the S3 bucket and DynamoDB table to exist and be accessible. Their creation encountered AWS Service Control Policy restrictions, so do not assume remote state migration was successfully completed.

Never commit Terraform state files or credentials to GitHub.

### 5.6 .terraform.lock.hcl – Provider Dependency Lock File

**Purpose:** Record the selected Terraform provider versions and checksums.

This helps ensure that Terraform uses consistent provider versions when the project is initialized on another machine.

This file should be committed to GitHub.

---

# 6. Terraform Modules

## What is a Terraform module?

A Terraform module is a collection of Terraform configuration files grouped together to manage related infrastructure resources.

Think of a module as a reusable component.

For example, instead of putting all networking, security, compute, and storage resources in one large file, we separate them into modules.

**Why use modules?**

- Code reusability.
- Better organization.
- Easier maintenance.
- Separation of responsibilities.
- Reduced duplication.
- Easier collaboration.

Terraform has a root module and can have multiple child modules.

- Root module: The main Terraform configuration directory (`ContentSphere/`).
- Child modules: The reusable components inside `modules/`.

## 6.1 Networking Module

Location:

```text
ContentSphere/modules/networking/main.tf
```

**Purpose:** Create the network infrastructure required by the application.

Resources include:

- VPC
- Public subnet
- Internet Gateway
- Route table
- Public route
- Subnet route-table association

### What is a VPC?

A Virtual Private Cloud (VPC) is a logically isolated network in AWS where we launch resources such as EC2 instances.

Project configuration:

```hcl
cidr_block = "10.0.0.0/16"
```

This defines the private IP address range of the ContentSphere VPC.

### What is a subnet?

A subnet is a smaller network range inside a VPC.

Project configuration:

```hcl
cidr_block = "10.0.1.0/24"
```

The subnet is configured as a public subnet with a route to the Internet Gateway.

### What is an Internet Gateway?

An Internet Gateway allows communication between a VPC and the internet when routing and security rules permit it.

### What is a Route Table?

A route table contains rules that determine where network traffic is directed.

For public internet access, the route table uses:

```text
Destination: 0.0.0.0/0
Target: Internet Gateway
```

`0.0.0.0/0` represents all IPv4 destinations.

## 6.2 Security Module

Location:

```text
ContentSphere/modules/security/main.tf
```

**Purpose:** Control network access to the infrastructure.

The module manages an AWS Security Group.

A Security Group acts as a virtual firewall for resources such as EC2 instances.

Example HTTP ingress rule:

```hcl
from_port   = 80
to_port     = 80
protocol    = "tcp"
cidr_blocks = ["0.0.0.0/0"]
```

Explanation:

- Port 80: HTTP traffic.
- TCP: Transport protocol.
- `0.0.0.0/0`: Allows HTTP traffic from any IPv4 address.

The project uses HTTP access for the application. SSH access should only be added when required and restricted to trusted source addresses or an appropriate access mechanism.

## 6.3 Compute Module

Location:

```text
ContentSphere/modules/compute/main.tf
```

**Purpose:** Provision the EC2 compute resource.

### What is EC2?

Amazon Elastic Compute Cloud (EC2) provides virtual servers in AWS.

The project uses an Ubuntu AMI and a `t3.micro` instance type.

Important configuration inputs:

- `ami_id`: Identifies the operating system image.
- `instance_type`: Defines the instance size.
- `subnet_id`: Determines the subnet in which the instance launches.
- `security_group_id`: Associates the security group with the instance.

Example:

```hcl
instance_type = var.instance_type
subnet_id     = var.subnet_id
```

The compute module receives network and security information from the root module through its inputs.

## 6.4 Storage Module

Location:

```text
ContentSphere/modules/storage/main.tf
```

**Purpose:** Create an Amazon S3 bucket.

### What is Amazon S3?

Amazon Simple Storage Service (S3) is an object storage service used to store files, documents, backups, logs, and other objects.

The project uses an S3 bucket as its storage component.

The bucket name is supplied through:

```hcl
bucket_name = var.bucket_name
```

S3 bucket names must be globally unique across AWS.

---

# 7. How Terraform Modules Work Together

The root module connects the child modules through module inputs and outputs.

The overall dependency flow is:

```text
                 Root Module
                  main.tf
                     |
          +----------+----------+
          |          |          |
          v          v          v
      Networking  Security   Storage
       Module      Module     Module
          |
          v
       VPC/Subnet
          |
          v
       Compute Module
          |
          v
       EC2 Instance
```

The actual resource dependencies are determined by the references between resources and module outputs.

For example:

1. The networking module creates a VPC and subnet.
2. The security module receives the VPC ID.
3. The compute module receives the subnet ID and security group ID.
4. The storage module receives the configured bucket name.

This approach makes the infrastructure modular and easier to maintain.

---

# 8. Terraform Workflow and Commands

Terraform uses a workflow to inspect, prepare, and apply infrastructure changes.

Run these commands from the Terraform project directory:

```bash
cd ContentSphere
```

### Step 1: Initialize

```bash
terraform init
```

Downloads the required providers and initializes the working directory and configured backend.

### Step 2: Validate

```bash
terraform validate
```

Checks whether the Terraform configuration is syntactically valid and internally consistent.

### Step 3: Format

```bash
terraform fmt -recursive
```

Formats Terraform configuration files according to standard formatting rules.

### Step 4: Generate an execution plan

```bash
terraform plan
```

Shows the infrastructure changes Terraform intends to make.

### Step 5: Apply the configuration

```bash
terraform apply
```

Creates or updates infrastructure after reviewing and approving the execution plan.

### Step 6: View outputs

```bash
terraform output
```

Displays the output values defined in the Terraform configuration.

### Step 7: Check Terraform state

```bash
terraform state list
```

Displays the resources Terraform currently tracks in its state.

### Step 8: Destroy infrastructure

```bash
terraform destroy
```

Destroys resources managed by the Terraform configuration after confirmation.

**Warning:** Destroying infrastructure can delete resources and data. Review the plan carefully, especially when using persistent storage or resources shared with other projects.

---

# 9. AWS CloudFormation

## What is AWS CloudFormation?

AWS CloudFormation is an AWS-native Infrastructure-as-Code service.

It allows users to define AWS resources using JSON or YAML templates.

CloudFormation uses a declarative approach: we describe the resources we want, and CloudFormation manages their creation, updates, and deletion as a stack.

### Project file

```text
contentsphere-stack.yaml
```

### Resources defined in the template

| Resource | Purpose |
|---|---|
| VPC | Creates the ContentSphere virtual network |
| Public subnet | Provides a subnet for the EC2 instance |
| Internet Gateway | Provides internet connectivity |
| Route table | Defines network routes |
| Security Group | Allows inbound HTTP traffic |
| EC2 instance | Provides compute capacity |
| Elastic IP | Provides a static public IPv4 address |
| S3 bucket | Provides object storage |

### Understanding CloudFormation template sections

**AWSTemplateFormatVersion**

Identifies the CloudFormation template format version.

**Description**

Provides a short description of the stack.

**Parameters**

Accepts values that can be customized during deployment.

For example:

```yaml
Parameters:
  InstanceType:
    Type: String
    Default: t3.micro
```

This allows the EC2 instance type to be selected or changed without modifying the resource definition.

**Resources**

Defines the AWS resources CloudFormation should create.

Example:

```yaml
ContentSphereVPC:
  Type: AWS::EC2::VPC
  Properties:
    CidrBlock: 10.0.0.0/16
```

**Outputs**

Displays useful information after stack creation, such as VPC IDs, EC2 instance IDs, and S3 bucket names.

### Deploying CloudFormation

Using the AWS CLI:

```bash
aws cloudformation deploy \
  --template-file contentsphere-stack.yaml \
  --stack-name ContentSphereStack \
  --region ap-southeast-2
```

Check the stack status:

```bash
aws cloudformation describe-stacks \
  --stack-name ContentSphereStack \
  --region ap-southeast-2
```

The expected successful status is:

```text
CREATE_COMPLETE
```

The template is included in this repository. Actual deployment success depends on AWS permissions, resource availability, and account policies.

---

# 10. AWS CDK

## What is AWS CDK?

AWS CDK stands for **AWS Cloud Development Kit**.

It is an Infrastructure-as-Code framework that allows developers to define AWS infrastructure using familiar programming languages such as TypeScript, Python, Java, and C#.

Unlike Terraform HCL or CloudFormation YAML, CDK lets developers use programming-language features to define infrastructure.

The AWS CDK synthesizes the application into an AWS CloudFormation template before deployment.

### Project directory

```text
ContentSphere-CDK/
```

### Important project files

| File/folder | Purpose |
|---|---|
| `bin/` | Application entry point |
| `lib/` | Contains the CDK stack and resource definitions |
| `test/` | Contains infrastructure tests |
| `package.json` | Defines Node.js dependencies and scripts |
| `package-lock.json` | Locks dependency versions |
| `cdk.json` | CDK application configuration |
| `tsconfig.json` | TypeScript compiler configuration |
| `jest.config.js` | Jest test configuration |

### Example CDK code

```typescript
const vpc = new ec2.Vpc(this, 'ContentSphereVPC', {
  ipAddresses: ec2.IpAddresses.cidr('10.0.0.0/16'),
  maxAzs: 1,
  natGateways: 0,
});
```

Explanation:

- `new ec2.Vpc`: Creates a VPC construct.
- `this`: Identifies the scope in which the construct is created.
- `'ContentSphereVPC'`: Logical construct identifier.
- `ipAddresses`: Defines the VPC CIDR range.
- `maxAzs`: Limits the number of Availability Zones used.
- `natGateways: 0`: Avoids creating NAT Gateways and their associated costs.

CDK constructs can create multiple underlying CloudFormation resources. For example, the VPC construct can create subnets, route tables, routes, and an Internet Gateway based on its configuration.

### CDK workflow

Move into the CDK project:

```bash
cd ContentSphere-CDK
```

Install dependencies:

```bash
npm install
```

Build the TypeScript project:

```bash
npm run build
```

Synthesize the CloudFormation template:

```bash
npx cdk synth
```

Review infrastructure changes:

```bash
npx cdk diff
```

Prepare the AWS environment for CDK deployment:

```bash
npx cdk bootstrap aws://ACCOUNT_ID/ap-southeast-2
```

Replace `ACCOUNT_ID` with the AWS account ID used for deployment.

Deploy the stack:

```bash
npx cdk deploy
```

Remove the deployed CDK stack:

```bash
npx cdk destroy
```

**Important:** `cdk synth` generates a CloudFormation template; it does not create AWS resources. Bootstrap and deployment are separate steps. The CDK stack also creates resources independently of the Terraform project.

---

# 11. Terraform vs CloudFormation vs AWS CDK

All three tools can define and provision AWS infrastructure, but they approach the task differently.

| Feature | Terraform | CloudFormation | AWS CDK |
|---|---|---|---|
| Developer | HashiCorp | AWS | AWS |
| Language | HCL | YAML / JSON | TypeScript and other languages |
| Approach | Declarative | Declarative | Imperative-style programming constructs that synthesize declarative templates |
| State management | Terraform state | AWS-managed stack state | CloudFormation manages deployed stack state |
| Cloud support | Multi-cloud | AWS | AWS |
| Reusability | Modules | Nested stacks and reusable templates | Constructs |
| Deployment engine | Terraform | CloudFormation | CloudFormation |

### Why implement the project using all three?

The same infrastructure can be described through different IaC approaches.

- Terraform demonstrates provider-based infrastructure provisioning, HCL, modules, and state management.
- CloudFormation demonstrates AWS-native infrastructure management through YAML templates.
- AWS CDK demonstrates defining infrastructure using TypeScript and reusable constructs.

This provides practical exposure to three commonly used approaches to infrastructure automation.

**Important:** These are separate implementations. Do not deploy all three versions into the same environment without planning for duplicate resources, costs, and resource ownership.

---

# 12. Security Considerations

Security is an important part of infrastructure management.

This project follows several basic security practices:

- SSH access is not opened to the entire internet in the supplied CloudFormation template.
- HTTP access is configured for the intended public application traffic.
- S3 public access is blocked in the CloudFormation template.
- The CDK S3 bucket uses server-side encryption and blocks public access.
- Terraform state files are excluded from Git.
- AWS credentials and private keys must never be committed.
- `.terraform`, `node_modules`, and generated CDK output directories are excluded from version control.

Never upload the following files to GitHub:

```text
.aws/credentials
terraform.tfstate
terraform.tfstate.backup
.env
*.pem
*.key
```

---

# 13. Screenshots and Project Documentation

organization:

```text
docs/
└── screenshots/
    ├── terraform/
    ├── cloudformation/
    ├── cdk/
    └── aws-console/
```

Suggested screenshots:

**Terraform**
- Successful `terraform init`.
- Successful `terraform validate`.
- Terraform execution plan.
- AWS resources created by Terraform.

**CloudFormation**
- CloudFormation stack creation.
- Stack status.
- Created AWS resources.

**AWS CDK**
- Successful TypeScript build.
- CDK synthesis output.
- CDK deployment status.
- Created AWS resources.

Only add screenshots of operations that have actually been performed. Avoid screenshots containing credentials, account secrets, or sensitive console information.

---

# 14. Git and GitHub Version Control

Git is a distributed version-control system used to track changes in project files.

GitHub provides remote repository hosting and collaboration features.

This project uses GitHub to maintain the Terraform, CloudFormation, and CDK source code.

Common commands:

```bash
git status
git add .
git commit -m "Add infrastructure configuration"
git push origin main
```

The repository uses a `main` branch for its primary project history.

The `.gitignore` file prevents generated files, local dependencies, state files, and credentials from being accidentally committed.

---

# 15. Important Deployment Notes

1. Configure AWS credentials securely before deploying.
2. Verify that the selected AWS region supports the chosen AMI and instance type.
3. Confirm that required IAM permissions and account policies allow resource creation.
4. Ensure the Terraform remote backend resources exist before initializing a remote backend.
5. Review Terraform plans and CDK diffs before applying infrastructure changes.
6. Monitor AWS costs. EC2 instances, Elastic IPs, S3 storage, and other resources may incur charges.
7. Clean up resources when they are no longer needed.
8. Remember that Terraform, CloudFormation, and CDK manage their own infrastructure state and stacks.

Some AWS accounts have Service Control Policies (SCPs) that restrict specific operations. A free-tier or credit-based account does not automatically bypass those restrictions.

---

# 16. Learning Outcomes

Through this project, the following concepts are explored:

- Infrastructure as Code fundamentals.
- Terraform and HCL syntax.
- AWS provider configuration.
- Terraform resources, variables, outputs, and modules.
- Terraform state management and state locking concepts.
- AWS VPC networking.
- Public subnet and Internet Gateway configuration.
- Route tables and security groups.
- EC2 compute provisioning.
- Elastic IP allocation and association.
- S3 bucket configuration.
- CloudFormation template structure and stack management.
- AWS CDK and TypeScript constructs.
- CloudFormation synthesis through CDK.
- Git and GitHub version control.
- Infrastructure security and deployment considerations.

---

## Conclusion

ContentSphere is an Infrastructure-as-Code learning project focused on understanding how AWS infrastructure can be defined, organized, provisioned, and managed through different automation tools.

By implementing the infrastructure using Terraform, AWS CloudFormation, and AWS CDK, the project demonstrates practical knowledge of cloud networking, compute, storage, infrastructure automation, modular configuration, and version control.

The goal is to build a strong foundation in AWS infrastructure management and DevOps practices through hands-on implementation.

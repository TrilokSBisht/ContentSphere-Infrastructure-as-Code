
import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as s3 from 'aws-cdk-lib/aws-s3';

export class ContentSphereCdkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // 1. Create VPC and public subnet
    const vpc = new ec2.Vpc(this, 'ContentSphereVPC', {
      ipAddresses: ec2.IpAddresses.cidr('10.0.0.0/16'),
      maxAzs: 1,
      natGateways: 0,
      subnetConfiguration: [
        {
          name: 'PublicSubnet',
          subnetType: ec2.SubnetType.PUBLIC,
          cidrMask: 24,
        },
      ],
    });

    // 2. Create Security Group
    const securityGroup = new ec2.SecurityGroup(
      this,
      'ContentSphereSecurityGroup',
      {
        vpc,
        allowAllOutbound: true,
        description: 'Allow HTTP traffic',
      }
    );

    securityGroup.addIngressRule(
      ec2.Peer.anyIpv4(),
      ec2.Port.tcp(80),
      'Allow HTTP traffic'
    );

    // 3. Create Ubuntu EC2 instance
    const instance = new ec2.Instance(this, 'ContentSphereEC2', {
      vpc,
      vpcSubnets: {
        subnetType: ec2.SubnetType.PUBLIC,
      },
      instanceType: new ec2.InstanceType('t3.micro'),
      machineImage: ec2.MachineImage.genericLinux({
        'ap-southeast-2': 'ami-0b987af074c2b722b',
      }),
      securityGroup,
      associatePublicIpAddress: true,
    });

    // 4. Allocate Elastic IP
    const elasticIP = new ec2.CfnEIP(this, 'ContentSphereElasticIP', {
      domain: 'vpc',
    });

    // 5. Associate Elastic IP with EC2
    new ec2.CfnEIPAssociation(this, 'ContentSphereEIPAssociation', {
      allocationId: elasticIP.attrAllocationId,
      instanceId: instance.instanceId,
    });

    // 6. Create S3 bucket
    const bucket = new s3.Bucket(this, 'ContentSphereBucket', {
      versioned: true,
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    // 7. Stack outputs
    new cdk.CfnOutput(this, 'VPCId', {
      value: vpc.vpcId,
    });

    new cdk.CfnOutput(this, 'EC2InstanceId', {
      value: instance.instanceId,
    });

    new cdk.CfnOutput(this, 'ElasticIP', {
      value: elasticIP.ref,
    });

    new cdk.CfnOutput(this, 'S3BucketName', {
      value: bucket.bucketName,
    });
  }
}


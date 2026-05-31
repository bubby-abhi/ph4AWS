#!/bin/bash
echo Step 1: Create VPC
aws cloudformation create-stack --stack-name lakeside-vpc --template-body file://aws/cloudformation/01-vpc-networking.yaml --region ap-south-1
aws cloudformation wait stack-create-complete --stack-name lakeside-vpc
echo Step 2: Create key pair
aws ec2 create-key-pair --key-name lakeside-key --query KeyMaterial --output text > lakeside-key.pem
chmod 400 lakeside-key.pem
echo Step 3: Launch EC2
aws cloudformation create-stack --stack-name lakeside-ec2 --template-body file://aws/cloudformation/02-ec2-instance.yaml --parameters ParameterKey=KeyPairName,ParameterValue=lakeside-key --region ap-south-1
aws cloudformation wait stack-create-complete --stack-name lakeside-ec2
echo Step 4: Get IP and SSH
echo Run: aws cloudformation describe-stacks --stack-name lakeside-ec2
echo Then: ssh -i lakeside-key.pem ubuntu@IP
echo Then: bash aws/scripts/setup-ec2.sh

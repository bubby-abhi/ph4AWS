#!/bin/bash
# ═══════════════════════════════════════════════════════════
# DEPLOY TO AWS ELASTIC BEANSTALK
# Usage: ./scripts/deploy-eb.sh customer-core
# ═══════════════════════════════════════════════════════════

SERVICE=$1
REGION=${2:-ap-south-1}

if [ -z "$SERVICE" ]; then
  echo "Usage: ./scripts/deploy-eb.sh <service-name> [region]"
  echo "  Services: customer-core, customer-self-service-backend, customer-management-backend, policy-management-backend, risk-management-server"
  exit 1
fi

cd services/$SERVICE || { echo "Service not found: $SERVICE"; exit 1; }

echo "🚀 Deploying $SERVICE to Elastic Beanstalk ($REGION)..."

# Init (first time only — creates .elasticbeanstalk/config.yml)
if [ ! -d ".elasticbeanstalk" ]; then
  eb init lakeside-$SERVICE --platform "Node.js 20" --region $REGION
  eb create $SERVICE-prod --instance_type t3.micro --single
fi

# Deploy
eb deploy

echo "✅ $SERVICE deployed!"
eb status

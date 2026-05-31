#!/bin/bash
echo Pulling latest code...
cd /opt/lakeside/app
git pull origin main
for svc in customer-core customer-self-service-backend customer-management-backend policy-management-backend risk-management-server; do
  (cd services/$svc && npm install --production)
done
pm2 restart all
echo Backend deployed! Check: pm2 status
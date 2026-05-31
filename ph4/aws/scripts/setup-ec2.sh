#!/bin/bash
set -e
echo setup starting
sudo apt-get update
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs nginx git
sudo npm install -g pm2
sudo mkdir -p /opt/lakeside /var/log/lakeside /var/www/lakeside
sudo chown -R ubuntu:ubuntu /opt/lakeside /var/log/lakeside
cd /opt/lakeside
git clone https://github.com/YOUR_USER/lakeside-mutual.git app
cd app
for svc in customer-core customer-self-service-backend customer-management-backend policy-management-backend risk-management-server; do
  (cd services/$svc && npm install --production)
done
(cd services/customer-core && node src/seed.js)
for app in customer-portal agent-portal policy-portal; do
  (cd frontend/$app && npm install && npm run build)
done
sudo cp -r frontend/customer-portal/dist /var/www/lakeside/customer-portal
sudo cp -r frontend/agent-portal/dist /var/www/lakeside/agent-portal
sudo cp -r frontend/policy-portal/dist /var/www/lakeside/policy-portal
sudo cp aws/nginx/lakeside.conf /etc/nginx/sites-available/lakeside
sudo ln -sf /etc/nginx/sites-available/lakeside /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
pm2 start aws/pm2/ecosystem.config.js
pm2 save
echo DONE
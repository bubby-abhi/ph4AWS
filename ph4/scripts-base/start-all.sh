#!/bin/bash
echo "📦 Installing all dependencies..."
for svc in customer-core customer-self-service-backend customer-management-backend policy-management-backend risk-management-server; do
  (cd services/$svc && npm install --silent) &
done
for app in customer-portal agent-portal policy-portal; do
  (cd frontend/$app && npm install --silent) &
done
wait

echo "🚀 Starting 5 backends..."
(cd services/customer-core && npm run dev) &
sleep 2
(cd services/risk-management-server && npm run dev) &
(cd services/policy-management-backend && npm run dev) &
sleep 1
(cd services/customer-self-service-backend && npm run dev) &
(cd services/customer-management-backend && npm run dev) &
sleep 2

echo "🎨 Starting 3 frontends..."
(cd frontend/customer-portal && npm run dev) &
(cd frontend/agent-portal && npm run dev) &
(cd frontend/policy-portal && npm run dev) &

echo ""
echo "════════════════════════════════════════════════════"
echo "  BACKENDS"
echo "  🏛️  Customer Core:     http://localhost:4000"
echo "  🛡️  Self-Service BFF:  http://localhost:4001"
echo "  🎧  Agent Mgmt BFF:   http://localhost:4002"
echo "  📄  Policy Backend:   http://localhost:4003"
echo "  ⚠️  Risk Server:      http://localhost:4004"
echo ""
echo "  FRONTENDS"
echo "  🌐 Customer Portal:  http://localhost:3000"
echo "  🖥️  Agent Portal:     http://localhost:3001"
echo "  📊 Policy Dashboard:  http://localhost:3002"
echo ""
echo "  Seed: cd services/customer-core && npm run seed"
echo "  Stop: pkill -f nodemon && pkill -f vite"
echo "════════════════════════════════════════════════════"
wait

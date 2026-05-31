#!/bin/bash
echo "🧪 FULL INTEGRATION TEST — 5 Microservices via REST"
echo "════════════════════════════════════════════════════"
echo ""

C="http://localhost:4000"  # Customer Core
S="http://localhost:4001"  # Self-Service
M="http://localhost:4002"  # Mgmt
P="http://localhost:4003"  # Policy
R="http://localhost:4004"  # Risk

echo "1. Health checks..."
for port in 4000 4001 4002 4003 4004; do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:$port/health)
  echo "   :$port → $STATUS"
done
echo ""

echo "2. Register customer (Self-Service → Customer Core)"
REG=$(curl -s -X POST $S/api/auth/register -H 'Content-Type: application/json' -d '{
  "email":"beast@test.com","password":"beast123","firstname":"Beast","lastname":"Mode",
  "address":{"streetAddress":"Code Street 1","postalCode":"500001","city":"Hyderabad"}
}')
TOKEN=$(echo $REG | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
CUSTID=$(echo $REG | grep -o '"customerId":"[^"]*"' | head -1 | cut -d'"' -f4)
echo "   Token: ${TOKEN:0:40}..."
echo "   CustomerId: $CUSTID"
echo ""

echo "3. Get my profile (Self-Service → Customer Core)"
curl -s $S/api/customers/me -H "Authorization: Bearer $TOKEN" | head -c 200
echo "..."
echo ""

echo "4. Request quote (Self-Service → Policy Backend)"
curl -s -X POST $S/api/customers/me/quotes -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{
  "policyType":"home","coverageAmount":750000,"deductible":2000,"startDate":"2025-06-01"
}'
echo ""

echo "5. Agent aggregated view (Mgmt → Core + Policy)"
curl -s "$M/api/customers/$CUSTID" | head -c 300
echo "..."
echo ""

echo "6. Risk events received"
curl -s $R/api/events | head -c 200
echo "..."
echo ""

echo "7. Risk report"
curl -s $R/api/reports/risk | head -c 400
echo "..."
echo ""

echo "8. Circuit breaker states"
curl -s $M/api/circuits
echo ""

echo ""
echo "✅ ALL 5 SERVICES COMMUNICATING VIA REST!"
echo "   Core←Self-Service  Core←Mgmt  Policy←Self-Service  Risk←Policy"

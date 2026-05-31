require('dotenv').config();
const mongoose = require('mongoose');
const Customer = require('./src/models/Customer');

const customers = [
  { customerId:'cust_max001abc', firstname:'Max', lastname:'Mustermann', birthday:'1990-01-15', email:'max@example.com', phoneNumber:'+41 79 123 4567', address:{ streetAddress:'Bahnhofstrasse 1', postalCode:'8001', city:'Zürich' }},
  { customerId:'cust_anna02def', firstname:'Anna', lastname:'Schmidt', birthday:'1985-06-22', email:'anna@example.com', phoneNumber:'+41 79 234 5678', address:{ streetAddress:'Hauptstrasse 42', postalCode:'3011', city:'Bern' }},
  { customerId:'cust_priya3ghi', firstname:'Priya', lastname:'Sharma', birthday:'1992-11-08', email:'priya@example.com', phoneNumber:'+91 98765 43210', address:{ streetAddress:'MG Road 100', postalCode:'500001', city:'Hyderabad' }},
  { customerId:'cust_john04jkl', firstname:'John', lastname:'Miller', birthday:'1978-03-30', email:'john@example.com', phoneNumber:'+1 212 555 0100', address:{ streetAddress:'123 Oak Street', postalCode:'10001', city:'New York' }},
  { customerId:'cust_yuki05mno', firstname:'Yuki', lastname:'Tanaka', birthday:'1995-09-14', email:'yuki@example.com', phoneNumber:'+81 90 1234 5678', address:{ streetAddress:'Shibuya 2-21-1', postalCode:'150-0002', city:'Tokyo' }},
];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const n = await Customer.countDocuments();
  if (n > 0) { console.log(`Already seeded (${n})`); process.exit(0); }
  await Customer.insertMany(customers);
  console.log(`✅ Seeded ${customers.length} customers`);
  process.exit(0);
})();

// ═══════════════════════════════════════════════════════════
// PM2 ECOSYSTEM — Runs all 5 microservices on ONE EC2
// ═══════════════════════════════════════════════════════════
// Usage:
//   pm2 start ecosystem.config.js
//   pm2 status / pm2 logs / pm2 restart all
//   pm2 save && pm2 startup systemd   ← auto-start on boot
// ═══════════════════════════════════════════════════════════

module.exports = {
  apps: [
    {
      name: 'customer-core',
      script: 'services/customer-core/src/server.js',
      cwd: '/opt/lakeside/app',
      env: {
        NODE_ENV: 'production',
        PORT: 4000,
        MONGODB_URI: 'REPLACE_WITH_ATLAS_URI/lakeside_customer_core',
      },
      instances: 1,
      max_memory_restart: '300M',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      error_file: '/var/log/lakeside/core-err.log',
      out_file: '/var/log/lakeside/core-out.log',
      merge_logs: true,
    },
    {
      name: 'self-service-bff',
      script: 'services/customer-self-service-backend/src/server.js',
      cwd: '/opt/lakeside/app',
      env: {
        NODE_ENV: 'production',
        PORT: 4001,
        MONGODB_URI: 'REPLACE_WITH_ATLAS_URI/lakeside_self_service',
        CUSTOMER_CORE_URL: 'http://localhost:4000',
        POLICY_BACKEND_URL: 'http://localhost:4003',
        JWT_SECRET: 'REPLACE_WITH_REAL_SECRET',
        JWT_EXPIRES_IN: '7d',
      },
      instances: 1,
      max_memory_restart: '300M',
      error_file: '/var/log/lakeside/self-err.log',
      out_file: '/var/log/lakeside/self-out.log',
    },
    {
      name: 'customer-mgmt-bff',
      script: 'services/customer-management-backend/src/server.js',
      cwd: '/opt/lakeside/app',
      env: {
        NODE_ENV: 'production',
        PORT: 4002,
        MONGODB_URI: 'REPLACE_WITH_ATLAS_URI/lakeside_customer_mgmt',
        CUSTOMER_CORE_URL: 'http://localhost:4000',
        POLICY_BACKEND_URL: 'http://localhost:4003',
      },
      instances: 1,
      max_memory_restart: '300M',
      error_file: '/var/log/lakeside/mgmt-err.log',
      out_file: '/var/log/lakeside/mgmt-out.log',
    },
    {
      name: 'policy-backend',
      script: 'services/policy-management-backend/src/server.js',
      cwd: '/opt/lakeside/app',
      env: {
        NODE_ENV: 'production',
        PORT: 4003,
        MONGODB_URI: 'REPLACE_WITH_ATLAS_URI/lakeside_policy',
        CUSTOMER_CORE_URL: 'http://localhost:4000',
        RISK_MANAGEMENT_URL: 'http://localhost:4004',
      },
      instances: 1,
      max_memory_restart: '300M',
      error_file: '/var/log/lakeside/policy-err.log',
      out_file: '/var/log/lakeside/policy-out.log',
    },
    {
      name: 'risk-server',
      script: 'services/risk-management-server/src/server.js',
      cwd: '/opt/lakeside/app',
      env: {
        NODE_ENV: 'production',
        PORT: 4004,
        CUSTOMER_CORE_URL: 'http://localhost:4000',
        POLICY_BACKEND_URL: 'http://localhost:4003',
      },
      instances: 1,
      max_memory_restart: '200M',
      error_file: '/var/log/lakeside/risk-err.log',
      out_file: '/var/log/lakeside/risk-out.log',
    },
  ],
};

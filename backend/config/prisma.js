const { PrismaClient } = require('@prisma/client');

// Verify URL exists before attempting connection
if (!process.env.DATABASE_URL) {
  console.error("❌ CRITICAL: DATABASE_URL environment variable is missing!");
}

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  // This helps us see errors in the Render logs
  log: ['error', 'warn'],
});

module.exports = prisma;

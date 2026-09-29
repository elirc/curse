/**
 * Database Configuration
 * Prisma client instance for database operations
 */

const { PrismaClient } = require('@prisma/client');

// Create Prisma client with logging in development
const prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development'
        ? ['query', 'info', 'warn', 'error']
        : ['error'],
});

// Handle graceful shutdown
process.on('beforeExit', async () => {
    await prisma.$disconnect();
});

module.exports = prisma;

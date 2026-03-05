require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

try {
    const prisma = new PrismaClient({
        datasourceUrl: process.env.DATABASE_URL
    });
    console.log("Success");
} catch (e) {
    require('fs').writeFileSync('err2.txt', e.stack);
    console.log("Failed");
}

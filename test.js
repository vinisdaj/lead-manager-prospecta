require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

try {
    const prisma = new PrismaClient();
    console.log("Success");
} catch (e) {
    require('fs').writeFileSync('err.txt', e.stack);
    console.log("Failed");
}

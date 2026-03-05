require('dotenv').config();
const xlsx = require('xlsx');
const { PrismaClient } = require('@prisma/client');
const path = require('path');

const prisma = new PrismaClient({
    datasourceUrl: process.env.DATABASE_URL
});

async function main() {
    const inputFile = path.join(__dirname, '../../dataset_crawler-google-places_2026-03-05_14-17-03-135.xlsx');

    console.log('Lendo planilha...');
    const workbook = xlsx.readFile(inputFile);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);

    console.log(`Processando e qualificando ${data.length} leads...`);

    const qualifiedData = data.map(lead => {
        const website = (lead.website || '').toLowerCase().trim();
        let qualificacao = 'Frio';
        let motivo = '';
        let abordagem = '';

        const isSocialMedia = website.includes('instagram.com') ||
            website.includes('facebook.com') ||
            website.includes('linktr.ee') ||
            website.includes('wa.me') ||
            website.includes('api.whatsapp');

        if (!website) {
            qualificacao = 'Quente 🌶️';
            motivo = 'Não possui site cadastrado no Google Meu Negócio.';
            abordagem = 'Focar na falta de presença digital profissional. Eles estão perdendo clientes que buscam no Google e não acham um site confiável.';
        } else if (isSocialMedia) {
            qualificacao = 'Quente 🌶️';
            motivo = 'Usa rede social ou linktree como site.';
            abordagem = 'Eles já tentam ter presença digital, mas mandam o cliente para o Instagram/WhatsApp direto. Vender um site como funil profissional que passa mais autoridade.';
        } else {
            qualificacao = 'Morno 🟡';
            motivo = 'Já possui um site.';
            abordagem = 'Entrar no site atual deles e oferecer um redesign, melhoria de velocidade ou SEO. Focar em modernização.';
        }

        // Bonus for good Google presence but no site
        if (lead.reviewsCount > 10 && qualificacao.includes('Quente')) {
            qualificacao = 'Muito Quente 🔥';
            motivo += ' E possui boas avaliações no Google, mostrando que tem clientela.';
            abordagem += ' Usar as avaliações deles como argumento: "Vocês têm nota ótima, um site vai converter muito mais essas visitas".';
        }

        const address = [lead.street, lead.city, lead.state].filter(Boolean).join(', ');

        return {
            companyName: lead.title || 'Sem Nome',
            type: lead.categoryName || '',
            address: address || null,
            phone: lead.phone || null,
            website: lead.website || null,
            rating: parseFloat(lead.totalScore) || null,
            reviewsCount: parseInt(lead.reviewsCount) || null,
            googleMapsUrl: lead.url || null,
            qualification: qualificacao,
            reason: motivo,
            approach: abordagem,
            status: 'PENDING'
        };
    });

    console.log("Deletando leads existentes...");
    await prisma.lead.deleteMany();

    console.log("Inserindo no banco de dados Neon...");
    const result = await prisma.lead.createMany({
        data: qualifiedData,
        skipDuplicates: true,
    });

    console.log(`Sucesso! ${result.count} leads foram importados para o banco de dados.`);
}

main()
    .catch(e => {
        require('fs').writeFileSync('error_output.txt', e.stack || String(e));
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

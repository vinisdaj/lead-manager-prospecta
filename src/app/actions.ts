"use server"
import { PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache";

const prisma = new PrismaClient();

export async function getLeads() {
    const leads = await prisma.lead.findMany({
        where: {
            status: 'PENDING'
        }
    });

    // Sort by qualification priority
    const priority = {
        'Muito Quente 🔥': 4,
        'Quente 🌶️': 3,
        'Morno 🟡': 2,
        'Frio': 1
    };

    return leads.sort((a, b) => {
        const pA = priority[a.qualification as keyof typeof priority] || 0;
        const pB = priority[b.qualification as keyof typeof priority] || 0;
        if (pA !== pB) return pB - pA;
        return (b.reviewsCount || 0) - (a.reviewsCount || 0); // Then by Google reviews count
    });
}

export async function markAsContacted(leadId: number) {
    await prisma.lead.update({
        where: { id: leadId },
        data: { status: 'CONTACTED' }
    });
    revalidatePath('/');
}

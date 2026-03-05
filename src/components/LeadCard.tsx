"use client"
import { markAsContacted } from "@/app/actions";
import { useState } from "react";

export default function LeadCard({ lead }: { lead: any }) {
    const [loading, setLoading] = useState(false);

    const cleanPhone = (phone: string | null) => {
        if (!phone) return null;
        let number = phone.replace(/\D/g, ''); // Remove non-numeric
        if (number.length === 10 || number.length === 11) {
            number = '55' + number; // Add Brazil code if missing
        }
        return number;
    };

    const handleContact = async () => {
        const number = cleanPhone(lead.phone);
        if (!number) {
            alert("Número de telefone não encontrado.");
            return;
        }

        setLoading(true);
        try {
            const text = encodeURIComponent(lead.approach || `Olá ${lead.companyName}, tudo bem?`);
            const waLink = `https://wa.me/${number}?text=${text}`;

            // Open WhatsApp in a new tab
            window.open(waLink, '_blank');

            // Mark as contacted in the database
            await markAsContacted(lead.id);
        } catch (e) {
            console.error(e);
            alert("Erro ao marcar como contatado.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col p-6 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-lg transition-all hover:border-zinc-700 hover:shadow-emerald-900/10 hover:shadow-2xl group">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors">{lead.companyName}</h3>
                    <span className="text-sm font-medium text-emerald-500/80 bg-emerald-500/10 px-2 py-1 rounded-full mt-2 inline-block">
                        {lead.qualification}
                    </span>
                </div>
                {lead.rating && (
                    <div className="flex flex-col items-end">
                        <div className="flex items-center gap-1 text-amber-400 font-bold bg-amber-400/10 px-2 py-1 rounded-lg">
                            <span>⭐</span> {lead.rating}
                        </div>
                        <span className="text-xs text-zinc-500 mt-1">{lead.reviewsCount} rep.</span>
                    </div>
                )}
            </div>

            <p className="text-sm text-zinc-400 mb-2">
                <strong className="text-zinc-300">Diagnóstico:</strong> {lead.reason}
            </p>

            <p className="text-sm text-zinc-400 mb-6 italic border-l-2 border-emerald-500/30 pl-3">
                "{lead.approach}"
            </p>

            <div className="mt-auto pt-4 border-t border-zinc-800/50 flex gap-3 items-center">
                <button
                    onClick={handleContact}
                    disabled={loading}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-xl transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {loading ? "Processando..." : (
                        <>
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.888-.788-1.489-1.761-1.663-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                            Chamar no WhatsApp
                        </>
                    )}
                </button>
                {lead.website && (
                    <a
                        href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl transition-all"
                        title="Visitar Site"
                    >
                        🌐
                    </a>
                )}
            </div>
        </div>
    );
}

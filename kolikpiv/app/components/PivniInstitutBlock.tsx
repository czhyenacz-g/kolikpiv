"use client";

import { useState } from "react";

// Base64 jen proto, aby e-mail nešel přečíst přímo z HTML/JS zdroje
// jednoduchým textovým scrapingem — dekóduje se až po kliknutí.
const ENCODED_CONTACT_EMAIL = "aW5mb0Brb2xpa3Bpdi5jeg==";
const decodeContactEmail = () => atob(ENCODED_CONTACT_EMAIL);

export default function PivniInstitutBlock() {
  const [contactEmail, setContactEmail] = useState<string | null>(null);

  return (
    <div className="w-full max-w-sm bg-[#fdf8f0] text-stone-900 shadow-2xl mt-4">
      <div className="px-5 py-4 border-b border-dashed border-stone-300 text-center">
        <p className="font-mono text-[10px] uppercase tracking-widest text-stone-400">
          Pivní institut ekonomických studií
        </p>
        <p className="font-mono text-[10px] text-stone-500 mt-1.5 leading-relaxed italic">
          Zkoumáme svět pomocí jediné skutečně univerzální jednotky hodnoty: piva.
        </p>
        <p className="font-mono text-[10px] text-stone-400 mt-1.5 leading-relaxed">
          Krátké výzkumné zprávy obsahují satiru, hospodskou psychologii a občas i skutečně ověřené zajímavosti.
        </p>
        <a
          href="/institut/vyzkum"
          className="inline-block font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800 hover:text-amber-600 transition-colors mt-2"
        >
          Otevřít pivní výzkumy →
        </a>
      </div>

      <div className="px-5 py-4 text-center">
        {contactEmail ? (
          <a
            href={`mailto:${contactEmail}`}
            className="font-mono text-[10px] text-stone-500 hover:text-amber-700 transition-colors"
          >
            {contactEmail}
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setContactEmail(decodeContactEmail())}
            className="font-mono text-[10px] text-stone-400 hover:text-stone-600 underline underline-offset-2 transition-colors"
          >
            Kontaktujte nás
          </button>
        )}
      </div>

      <div className="receipt-tear" />
    </div>
  );
}

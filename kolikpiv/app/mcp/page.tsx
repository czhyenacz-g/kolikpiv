import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { McpPage, type McpUi } from "@/components/mcp/McpPage.tsx";
import { mcpConfig } from "@/lib/mcp/config.ts";
import { isPublic } from "@/lib/mcp/core.ts";
import { mcpStrings } from "@/lib/mcp/strings.ts";
import { mcpTools } from "@/lib/mcp/tools.ts";
import Link from "next/link";

const t = mcpStrings[mcpConfig.lang];
const title = t.title(mcpConfig.name);
const description = t.metaDescription(mcpConfig.name);

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/mcp" },
  openGraph: { type: "website", title, description, url: "/mcp" },
};

const ui: McpUi = {
  wrap: "",
  h1: "text-2xl font-black uppercase tracking-wide",
  lead: "mt-4 text-stone-700",
  h2: "mt-10 border-t-2 border-dashed border-stone-400 pt-6 text-lg font-black uppercase tracking-wide",
  h3: "font-bold",
  text: "text-stone-800",
  muted: "text-stone-600",
  card: "border-t border-dotted border-stone-400 py-4",
  code: "border border-stone-300 bg-white p-3 font-mono text-stone-900",
  button: "inline-flex min-h-11 items-center justify-center border-2 border-stone-900 px-4 text-sm font-bold hover:bg-amber-100 disabled:opacity-60",
  link: "text-amber-800 underline hover:text-amber-700",
  input: "min-h-11 border border-stone-500 bg-white px-3 text-stone-900",
};

export default function Page() {
  if (!isPublic(mcpConfig, mcpTools)) notFound();
  return (
    <div className="px-4 pb-16 pt-8">
      <main className="mx-auto w-full max-w-2xl bg-[#fdf8f0] px-5 py-7 leading-relaxed text-stone-900 shadow-2xl sm:px-8">
        <p className="mb-6 text-sm">
          <Link href="/" className={ui.link}>
            ← kolikpiv.cz
          </Link>
        </p>
        <McpPage config={mcpConfig} tools={mcpTools} ui={ui} />
      </main>
    </div>
  );
}

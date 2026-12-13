import type { Dictionary } from "@/lib/i18n/dictionaries";

export function ProviderNotice({ dict }: { dict: Dictionary }) {
  return (
    <section className="mx-auto mt-10 max-w-3xl rounded-3xl border border-gold/30 bg-gold/5 p-6">
      <h2 className="text-lg font-semibold text-gold">{dict.errors.providerTitle}</h2>
      <p className="mt-2 text-sm leading-relaxed text-cream/85">{dict.errors.providerBody}</p>
      <p className="mt-3 text-xs text-mist">{dict.errors.providerHint}</p>
    </section>
  );
}

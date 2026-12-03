import { useEffect, useState } from "react";
import { ADDRESSES, AddressId, PREFIXES, PrefixId, buildGuestLink, buildMessage, cleanName, getAddress, getPrefix } from "./guest";

type Lang = "si" | "en";

export default function Admin() {
  const [prefix, setPrefix] = useState<PrefixId>("mr");
  const [address, setAddress] = useState<AddressId>("oba");
  const [name, setName] = useState("");
  const [lang, setLang] = useState<Lang>("si");
  const [generated, setGenerated] = useState<{ name: string; prefix: PrefixId; address: AddressId; link: string } | null>(null);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Admin · Invitation Links";
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  const generate = () => {
    const n = cleanName(name);
    if (!n) {
      setError("Please enter a guest name.");
      return;
    }
    setError("");
    setGenerated({ name: n, prefix, address, link: buildGuestLink(window.location.origin, n, prefix, address) });
  };

  const message = generated ? buildMessage(lang, generated.name, generated.prefix, generated.address, generated.link) : "";
  const p = generated ? getPrefix(generated.prefix) : null;
  const a = generated ? getAddress(generated.address) : null;

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for browsers without the async clipboard API
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setToast(label);
  };

  return (
    <div className="h-[100dvh] overflow-y-auto bg-theme-50/60 font-montserrat text-stone-800">
      <div className="mx-auto max-w-2xl px-4 py-10 md:py-16">
        <header className="mb-8 text-center">
          <p className="text-xs font-bold text-theme-500">Admin</p>
          <h1 className="mt-1 text-2xl md:text-3xl font-bold text-theme-900">Invitation Link Generator</h1>
          <p className="mt-2 text-sm text-stone-500">ආරාධනා සබැඳි සහ WhatsApp පණිවිඩ සාදන්න</p>
        </header>

        <form
          className="rounded-2xl border border-theme-100 bg-white p-5 md:p-8 shadow-sm space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            generate();
          }}
        >
          <div className="space-y-1.5">
            <label htmlFor="prefix" className="block text-sm font-semibold text-stone-700">Prefix</label>
            <select
              id="prefix"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value as PrefixId)}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 focus:border-theme-500 focus:outline-none focus:ring-2 focus:ring-theme-200"
            >
              {PREFIXES.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="address" className="block text-sm font-semibold text-stone-700">Invite as (ආරාධනා කරන්නේ)</label>
            <select
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value as AddressId)}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 focus:border-theme-500 focus:outline-none focus:ring-2 focus:ring-theme-200"
            >
              {ADDRESSES.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="guest" className="block text-sm font-semibold text-stone-700">Guest Name</label>
            <input
              id="guest"
              type="text"
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sanjaya"
              className="w-full rounded-lg border border-stone-300 px-3 py-2.5 focus:border-theme-500 focus:outline-none focus:ring-2 focus:ring-theme-200"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-theme-700 py-3 font-semibold text-white hover:bg-theme-800 transition-colors"
          >
            Generate Link
          </button>
        </form>

        <section className="mt-6 rounded-2xl border border-theme-100 bg-white p-5 md:p-8 shadow-sm space-y-5">
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-stone-700">Generated Link</p>
            <div className="break-all rounded-lg bg-stone-50 border border-stone-200 px-3 py-2.5 text-sm text-theme-800 min-h-[2.75rem]">
              {generated ? (
                <a href={generated.link} target="_blank" rel="noopener noreferrer" className="underline">{generated.link}</a>
              ) : (
                <span className="text-stone-400">Click "Generate Link" to create the link.</span>
              )}
            </div>
          </div>

          {generated && p && a && (
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-stone-700">Shown on the invitation</p>
              <div className="rounded-lg bg-theme-50 border border-theme-100 px-3 py-2.5 text-sm text-stone-700">
                {p.si(generated.name)} {a.si} අපගේ විවාහ මංගල්‍යයට ගෞරවයෙන් ආරාධනා කරමු.
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-stone-700">Message Preview</p>
              <div className="inline-flex rounded-lg border border-stone-300 p-0.5 text-xs font-semibold">
                {(["si", "en"] as Lang[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLang(l)}
                    className={`rounded-md px-3 py-1 transition-colors ${lang === l ? "bg-theme-700 text-white" : "text-stone-600 hover:bg-stone-100"}`}
                  >
                    {l === "si" ? "සිංහල" : "English"}
                  </button>
                ))}
              </div>
            </div>
            <pre className="whitespace-pre-wrap break-words rounded-lg bg-stone-50 border border-stone-200 px-3 py-3 text-sm leading-relaxed font-montserrat min-h-[6rem]">
              {message || <span className="text-stone-400">The message will appear here.</span>}
            </pre>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={!generated}
              onClick={() => generated && copy(generated.link, "Link copied!")}
              className="rounded-lg border border-theme-300 py-3 font-semibold text-theme-800 hover:bg-theme-50 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
            >
              Copy Link Only
            </button>
            <button
              type="button"
              disabled={!generated}
              onClick={() => copy(message, "Message copied!")}
              className="rounded-lg bg-theme-700 py-3 font-semibold text-white hover:bg-theme-800 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
            >
              Copy Full Message
            </button>
          </div>
        </section>
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-all duration-300 ${toast ? "opacity-100 translate-y-0" : "pointer-events-none opacity-0 translate-y-2"}`}
      >
        ✓ {toast}
      </div>
    </div>
  );
}

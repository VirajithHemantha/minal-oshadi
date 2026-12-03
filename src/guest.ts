/**
 * Shared wedding + guest personalization logic.
 * Used by the invitation (to address the guest) and by /admin (to build links & messages).
 */

export const COUPLE = {
  groom: { en: "Minal", si: "මිනාල්" },
  bride: { en: "Oshadi", si: "ඕෂදි" },
};

export type PrefixId = "mr" | "mrs" | "miss" | "mrmrs" | "family" | "dear";
export type AddressId = "oba" | "obadepala" | "obasama" | "obapaula";

type PrefixDef = {
  id: PrefixId;
  label: string;
  /** English display name, used after "Dear " in the English message. */
  en: (n: string) => string;
  /** Sinhala way of naming the guest, e.g. "Sanjaya මහතා". */
  si: (n: string) => string;
};

type AddressDef = {
  id: AddressId;
  label: string;
  /** Sinhala "to you" form, e.g. "ඔබ ඇතුළු පවුලේ සියලු දෙනාට". */
  si: string;
  /** English "you" form used in the English message. */
  en: string;
};

export const PREFIXES: PrefixDef[] = [
  { id: "mr", label: "Mr. (මහතා)", en: (n) => `Mr. ${n}`, si: (n) => `${n} මහතා` },
  { id: "mrs", label: "Mrs. (මහත්මිය)", en: (n) => `Mrs. ${n}`, si: (n) => `${n} මහත්මිය` },
  { id: "miss", label: "Miss (මෙනවිය)", en: (n) => `Miss ${n}`, si: (n) => `${n} මෙනවිය` },
  { id: "mrmrs", label: "Mr. & Mrs. (මහතා සහ මහත්මිය)", en: (n) => `Mr. & Mrs. ${n}`, si: (n) => `${n} මහතා සහ මහත්මිය` },
  { id: "family", label: "Family (පවුලේ සැම)", en: (n) => `${n} and Family`, si: (n) => `${n} ඇතුළු පවුලේ සැම` },
  // "Dear" is a greeting style only — the message already starts with Dear / ආදරණීය.
  { id: "dear", label: "Dear (ආදරණීය)", en: (n) => n, si: (n) => n },
];

export const ADDRESSES: AddressDef[] = [
  { id: "oba", label: "ඔබට", si: "ඔබට", en: "you" },
  { id: "obadepala", label: "ඔබ දෙපළට", si: "ඔබ දෙපළට", en: "both of you" },
  { id: "obasama", label: "ඔබ සැමට", si: "ඔබ සැමට", en: "you all" },
  { id: "obapaula", label: "ඔබ ඇතුළු පවුලේ සියලු දෙනාට", si: "ඔබ ඇතුළු පවුලේ සියලු දෙනාට", en: "you and your whole family" },
];

export function getPrefix(id: string | null | undefined): PrefixDef {
  return PREFIXES.find((p) => p.id === id) ?? PREFIXES.find((p) => p.id === "dear")!;
}

export function getAddress(id: string | null | undefined): AddressDef {
  return ADDRESSES.find((a) => a.id === id) ?? ADDRESSES[0];
}

/** "ඔබ සැමට" -> "ඔබ සැමගේ", "ඔබට" -> "ඔබගේ" */
export function siPossessive(address: AddressDef): string {
  return address.si.replace(/ට$/, "ගේ");
}

/** Collapse whitespace so "  Sanjaya   Perera " becomes "Sanjaya Perera". */
export function cleanName(name: string): string {
  return name.replace(/\s+/g, " ").trim();
}

export function buildGuestLink(baseUrl: string, name: string, prefixId: PrefixId, addressId: AddressId): string {
  const base = baseUrl.replace(/\/+$/, "");
  return `${base}/${encodeURIComponent(cleanName(name))}?p=${prefixId}&a=${addressId}`;
}

export type Guest = { name: string; prefix: PrefixDef; address: AddressDef };

/** Read the guest from the current URL: /{guestName}?p={prefixId}&a={addressId}. */
export function readGuestFromUrl(): Guest | null {
  const segment = window.location.pathname.split("/").filter(Boolean)[0];
  if (!segment) return null;
  let name: string;
  try {
    name = cleanName(decodeURIComponent(segment));
  } catch {
    return null;
  }
  if (!name || name.length > 80) return null;
  const params = new URLSearchParams(window.location.search);
  return { name, prefix: getPrefix(params.get("p")), address: getAddress(params.get("a")) };
}

export function buildMessage(
  lang: "si" | "en",
  name: string,
  prefixId: PrefixId,
  addressId: AddressId,
  link: string,
): string {
  const p = getPrefix(prefixId);
  const a = getAddress(addressId);
  const n = cleanName(name);

  if (lang === "en") {
    return `Dear ${p.en(n)} ❤️

With joyful hearts, we warmly invite ${a.en} to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${COUPLE.groom.en} & ${COUPLE.bride.en}`;
  }

  return `ආදරණීය ${p.si(n)} ❤️

සතුටින් පිරි හදවත් සමඟින්, අප දෙදෙනාගේ නව ජීවිත ගමන ආරම්භ කරන, අපගේ ජීවිතයේ සුවිශේෂීම දිනය සමරන්නට ${a.si} ආදරයෙන් ආරාධනා කරමු.

අපගේ විවාහ ආරාධනාව සහ සියලු විස්තර පහත සබැඳිය හරහා බලන්න 🌐:

${link}

${siPossessive(a)} පැමිණීම අපට මහත් සතුටක් වන අතර, මෙම සුන්දර මොහොත එක්ව සැමරීමට ලැබීම අපට මහත් ගෞරවයකි.

ආදරයෙන්,
❤️ ${COUPLE.groom.si} & ${COUPLE.bride.si}`;
}

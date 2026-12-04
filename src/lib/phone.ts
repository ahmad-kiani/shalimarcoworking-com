// Phone numbers on the enquiry form. Shared by the form (instant check) and /api/enquiry (final check).
// Pakistani mobiles must be complete: 03XX XXXXXXX, 3XX XXXXXXX, +92 3XX XXXXXXX or 0092 3XX XXXXXXX.
// Anything else needs a leading + or 00 and 8 to 15 digits, so visitors with foreign numbers can still enquire.

// The number as international digits without the +, e.g. "923001234567", or null if it isn't a usable number.
export function whatsappDigits(input: string): string | null {
  const raw = input.trim();
  if (!/^\+?[\d\s().-]+$/.test(raw)) return null;
  let d = raw.replace(/\D/g, "");
  let international = raw.startsWith("+");
  if (!international && d.startsWith("00")) {
    d = d.slice(2);
    international = true;
  }
  if (international) {
    if (d.startsWith("92")) return /^923\d{9}$/.test(d) ? d : null;
    return /^[1-9]\d{7,14}$/.test(d) ? d : null;
  }
  if (/^03\d{9}$/.test(d)) return `92${d.slice(1)}`;
  if (/^3\d{9}$/.test(d)) return `92${d}`;
  if (/^923\d{9}$/.test(d)) return d;
  return null;
}

// For showing back to the visitor and in the inbox: "+92 300 1234567", or "+<digits>" for other countries.
export function formatWhatsapp(digits: string) {
  return digits.startsWith("92") ? `+92 ${digits.slice(2, 5)} ${digits.slice(5)}` : `+${digits}`;
}

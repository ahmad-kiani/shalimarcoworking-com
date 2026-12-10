import { chatLink, tourLink } from "@/content/site";

// Meta Pixel helpers. The base code is in components/MetaPixel.tsx; these send the two conversion events.
export const metaPixelId = "3075360152805852";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

// A completed enquiry form. Called only once the server has accepted it. The enquiry id goes to Meta as the event
// id, so the same enquiry is never counted as two leads.
export function trackLead(interest: string | undefined, enquiryId: string) {
  if (typeof window !== "undefined" && window.fbq) {
    window.fbq("track", "Lead", interest ? { content_name: interest } : {}, { eventID: `lead-${enquiryId}` });
  }
}

// A click that opens WhatsApp.
export function trackContact() {
  if (typeof window !== "undefined" && window.fbq) {
    window.fbq("track", "Contact");
  }
}

// Our own short links that redirect straight to a WhatsApp chat (see next.config.ts).
const whatsappPaths = [tourLink, chatLink];

// True only for a link that opens a WhatsApp chat: wa.me, WhatsApp's "send" links, the whatsapp: app scheme, or one
// of our short links. Ordinary pages, including whatsapp.com pages such as its privacy policy, don't count.
export function isWhatsAppLink(a: HTMLAnchorElement) {
  let url: URL;
  try {
    url = new URL(a.href, location.href);
  } catch {
    return false;
  }
  if (url.protocol === "whatsapp:") return true;
  const host = url.hostname.toLowerCase();
  if (host === "wa.me") return true;
  if ((host === "api.whatsapp.com" || host === "web.whatsapp.com") && url.pathname.startsWith("/send")) return true;
  return url.origin === location.origin && whatsappPaths.includes(url.pathname.replace(/\/$/, ""));
}

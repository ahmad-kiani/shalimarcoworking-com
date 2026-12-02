import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import { gutter } from "@/components/styles";
import { contact, site } from "@/content/site";

// Landing page for the Meta enquiry ad: the site menu and offer banner, the home page's "Visit Shalimar"
// section exactly as it is there, then the site footer. "Book a tour" in the menu scrolls to the form.
// Kept out of search results.
export const metadata: Metadata = {
  title: "Visit Shalimar Coworking | Blue Area, Islamabad",
  description: "Send an enquiry to book a tour of Shalimar Coworking at ATS Centre, Blue Area, Islamabad.",
  robots: { index: false, follow: false },
};

const container = `mx-auto max-w-7xl ${gutter}`;
const directionsLink = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.mapQuery)}&destination_place_id=${site.mapPlaceId}`;

export default function BookATourPage() {
  return (
    <>
      <Header alwaysSolid tourHref="#enquiry" />

      <main id="content" tabIndex={-1} className="outline-none">
        {/* The top padding first clears the fixed offer banner and menu (6.5rem tall, 7.75rem from lg). */}
        <section className="bg-ink pt-[calc(10rem+env(safe-area-inset-top))] pb-20 text-cream sm:pt-[calc(11rem+env(safe-area-inset-top))] sm:pb-28 lg:pt-[calc(12.75rem+env(safe-area-inset-top))]">
          <div className={`${container} grid gap-10 sm:gap-14 lg:grid-cols-[5fr_6fr] lg:gap-20`}>
            <div>
              <p className="flex items-center gap-4 text-xs font-medium tracking-[0.3em] text-brass uppercase">
                <span className="h-px w-8 bg-brass" aria-hidden="true" />
                {contact.eyebrow}
              </p>
              <h1 className="mt-6 font-serif text-[2.25rem] leading-[1.05] min-[360px]:text-[2.6rem] sm:text-5xl">{contact.title}</h1>
              <p className="mt-6 text-balance! text-cream/70">{contact.visit}</p>
              {/* Laptops: the details sit beside the form. Phones and tablets get the compact card below the form instead. */}
              <ul className="mt-8 grid gap-5 sm:mt-10 sm:gap-7 max-lg:hidden">
                {[
                  {
                    icon: "pin",
                    label: "Address",
                    value: site.address[0],
                    sub: site.address[1],
                    link: { label: "Get directions", href: directionsLink, external: true },
                  },
                  { icon: "clock", label: "Hours", value: site.hours[0], sub: site.hours[1] },
                  { icon: "phone", label: "Phone", value: site.phone, link: { label: "Call us", href: `tel:${site.phoneHref}` } },
                  { icon: "mail", label: "Email", value: site.email, link: { label: "Email us", href: `mailto:${site.email}` } },
                ].map((d) => (
                  <li key={d.label} className="flex gap-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brass/12 text-brass">
                      <Icon name={d.icon} className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold tracking-[0.2em] text-brass uppercase">{d.label}</p>
                      <p className="mt-1.5 leading-relaxed [overflow-wrap:anywhere] max-[359px]:text-[0.9375rem]">{d.value}</p>
                      {d.sub && <p className="text-cream/60">{d.sub}</p>}
                      {d.link && (
                        <a
                          href={d.link.href}
                          {...(d.link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="mt-1 -mb-2 inline-flex min-h-11 items-center gap-1.5 text-sm text-brass-light underline-offset-4 hover:underline"
                        >
                          {d.link.label}
                          <Icon name="arrowRight" className="size-3.5" />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            {/* "Book a tour" in the menu scrolls here. The page's scroll-padding already clears the fixed menu;
                scroll-mt adds a little air (on laptops, exactly the gap the form already has, so it doesn't move).
                The wrapper is a grid so the form still stretches to the height of the details, as on the home page. */}
            <div id="enquiry" className="grid scroll-mt-6 lg:scroll-mt-20">
              <ContactForm />
            </div>

            {/* Phones and tablets: the form comes straight after the heading so it's on the first screen, and the
                address and hours follow in one compact card with one-tap buttons for directions, a call or an email. */}
            <div className="rounded-sm border border-cream/12 p-5 sm:p-7 lg:hidden">
              <ul className="grid gap-4 sm:grid-cols-2 sm:gap-8">
                {[
                  { icon: "pin", label: "Address", value: site.address[0], sub: site.address[1] },
                  { icon: "clock", label: "Hours", value: site.hours[0], sub: site.hours[1] },
                ].map((d) => (
                  <li key={d.label} className="flex gap-3.5">
                    <Icon name={d.icon} className="mt-0.5 size-5 shrink-0 text-brass" />
                    <p className="leading-relaxed">
                      <span className="sr-only">{d.label}: </span>
                      {d.value}
                      <span className="block text-cream/60">{d.sub}</span>
                    </p>
                  </li>
                ))}
              </ul>
              <ul className="mt-5 grid grid-cols-3 gap-2 border-t border-cream/12 pt-4 sm:mt-7 sm:pt-5">
                {[
                  { icon: "pin", label: "Directions", name: "Directions (opens Google Maps)", href: directionsLink, external: true },
                  { icon: "phone", label: "Call", name: `Call ${site.phone}`, href: `tel:${site.phoneHref}` },
                  { icon: "mail", label: "Email", name: `Email ${site.email}`, href: `mailto:${site.email}` },
                ].map((a) => (
                  <li key={a.label}>
                    <a
                      href={a.href}
                      aria-label={a.name}
                      {...(a.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="flex flex-col items-center gap-2 rounded-sm py-2 text-[0.8125rem] font-medium text-cream/85 transition-colors active:bg-cream/5"
                    >
                      <span className="grid size-12 place-items-center rounded-full bg-brass/12 text-brass ring-1 ring-brass/25 ring-inset">
                        <Icon name={a.icon} className="size-5" />
                      </span>
                      {a.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

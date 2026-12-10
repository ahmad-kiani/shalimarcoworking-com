"use client";

import { useEffect } from "react";
import Script from "next/script";
import { isWhatsAppLink, metaPixelId, trackContact } from "@/lib/meta-pixel";

// Meta Pixel base code, loaded once from the root layout so it covers every page. It records the first PageView;
// the pixel also records the in-site navigations itself (it watches the browser history), so nothing else fires one.
// It also sends a Contact event whenever any WhatsApp link on the site is clicked: one listener for the whole page,
// so every WhatsApp button and link is covered, including ones added later, without touching each one.
export default function MetaPixel() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // Left click, or middle click (opens in a new tab). Right-click menus don't count.
      if (e.type === "auxclick" && e.button !== 1) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (a instanceof HTMLAnchorElement && isWhatsAppLink(a)) trackContact();
    };
    // Capture phase, so it still runs if a component stops the click from bubbling.
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);

  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${metaPixelId}');
fbq('track','PageView');`}
      </Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img height="1" width="1" style={{ display: "none" }} alt="" src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`} />
      </noscript>
    </>
  );
}

import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import Script from "next/script";

const cormorant = Cormorant_Garamond({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BATARA | Luxury Indonesian Menswear",
  description:
    "Crafted for the Modern Nobleman. Luxury Indonesian menswear rooted in heritage, designed for the contemporary gentleman.",
  keywords: ["Indonesian menswear", "luxury fashion", "batik", "tenun", "lookbook"],
  openGraph: {
    title: "BATARA | Luxury Indonesian Menswear",
    description: "Crafted for the Modern Nobleman",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${cormorant.variable} ${inter.variable}`}>
      <head>
        {/* TikTok Pixel - Paste your TikTok Pixel ID below */}
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`
            // !function (w, d, t) {
            //   w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
            //   ttq.load('YOUR_TIKTOK_PIXEL_ID');
            //   ttq.page();
            // }(window, document, 'ttq');
          `}
        </Script>

        {/* Meta Pixel (Facebook) - Paste your Meta Pixel ID below */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            // !function(f,b,e,v,n,t,s)
            // {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            // n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            // if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            // n.queue=[];t=b.createElement(e);t.async=!0;
            // t.src=v;s=b.getElementsByTagName(e)[0];
            // s.parentNode.insertBefore(t,s)}(window, document,'script',
            // 'https://connect.facebook.net/en_US/fbevents.js');
            // fbq('init', 'YOUR_META_PIXEL_ID');
            // fbq('track', 'PageView');
          `}
        </Script>

        {/* Google Analytics - Paste your GA4 Measurement ID below */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            // window.dataLayer = window.dataLayer || [];
            // function gtag(){dataLayer.push(arguments);}
            // gtag('js', new Date());
            // gtag('config', 'G-XXXXXXXXXX');
          `}
        </Script>
      </head>
      <body className="min-h-screen bg-navy text-ivory font-[family-name:var(--font-body)] antialiased">
        {children}
      </body>
    </html>
  );
}

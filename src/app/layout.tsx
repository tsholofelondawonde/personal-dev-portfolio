
import type { ReactNode } from "react";
import type { Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { Navbar } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Toaster } from "@/components/ui/toaster";
import { PostHogProvider } from "@/components/providers/posthog-provider";
import { GSAPProvider } from "@/components/providers/gsap-provider";
import { EasterEggsInit } from "@/components/providers/easter-eggs-init";
import { CookieConsentBanner } from "@/components/consent/cookie-consent-banner";
import { fontDisplay, fontSans, fontMono } from "@/lib/fonts";
import { generateSEOMetadata, getSiteUrl } from "@/lib/seo/metadata";
import { 
  generateOrganizationSchema, 
  generateWebsiteSchema, 
  generatePersonSchema,
  generateJSONLD 
} from "@/lib/seo/structured-data";
import { personalInfo } from "@/components/data/content";

interface LayoutProps {
  children: ReactNode;
}

export const metadata = generateSEOMetadata({
  description: personalInfo.bio,
  canonicalUrl: getSiteUrl(),
});

// Tell the browser up front that the site supports both schemes, so native UI
// (form controls, scrollbars, the page canvas) matches before CSS loads, and
// tint the mobile browser bar to the page background.
export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f5f6" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d0f" },
  ],
};

export default function Layout({ children }: LayoutProps) {
  const siteUrl = getSiteUrl();
  
  // Validate and sanitize Google Analytics ID
  const validateGAId = (gaId: string | undefined): string | null => {
    if (!gaId) return null;
    
    // Google Analytics ID format: G-XXXXXXXXXX (GA4) or UA-XXXXXXXXX-X (Universal Analytics)
    const gaIdPattern = /^(G-[A-Z0-9]{10}|UA-\d{4,10}-\d{1,4})$/;
    
    // Validate format and ensure no special characters that could lead to XSS
    if (gaIdPattern.test(gaId.trim())) {
      return gaId.trim();
    }
    
    // Log warning in development but don't expose in production
    if (process.env.NODE_ENV === 'development') {
      console.warn('Invalid Google Analytics ID format. Expected G-XXXXXXXXXX or UA-XXXXXXXXX-X');
    }
    
    return null;
  };
  
  const validGAId = validateGAId(process.env.NEXT_PUBLIC_GA_ID);
  
  // Generate structured data schemas
  const organizationSchema = generateOrganizationSchema({
    name: personalInfo.name,
    description: personalInfo.bio,
    url: siteUrl,
    email: personalInfo.email || undefined,
    socialLinks: personalInfo.socialLinks,
  });

  const websiteSchema = generateWebsiteSchema({
    name: personalInfo.name,
    url: siteUrl,
    description: personalInfo.bio,
  });

  const personSchema = generatePersonSchema({
    name: personalInfo.name,
    jobTitle: personalInfo.title,
    description: personalInfo.bio,
    url: siteUrl,
    email: personalInfo.email || undefined,
    socialLinks: personalInfo.socialLinks,
  });

  return (
    <html lang="en" suppressHydrationWarning className={`${fontDisplay.variable} ${fontSans.variable} ${fontMono.variable}`}>
      <head>
        {/* Theme no-flash + embed detection — must run before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
var t=localStorage.getItem('theme');
var d=t==='dark'||((t===null||t==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);
var c=document.documentElement.classList;
d?c.add('dark'):c.remove('dark');
if(window.self!==window.top)c.add('embedded');
}catch(e){}})();`,
          }}
        />
        {/* Google Analytics - Only render if valid GA ID is present */}
        {validGAId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${validGAId}`}
              strategy="afterInteractive"
            />
            <Script
              id="google-analytics"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${validGAId}');
                `,
              }}
            />
          </>
        )}
      </head>
      <body>
        {/* Global SVG Noise Overlay */}
        <svg
          aria-hidden="true"
          focusable="false"
          className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.05]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <filter id="noiseFilter">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilter)" />
        </svg>

        {/* Structured Data - Organization Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: generateJSONLD(organizationSchema) }}
        />
        
        {/* Structured Data - Website Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: generateJSONLD(websiteSchema) }}
        />
        
        {/* Structured Data - Person Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: generateJSONLD(personSchema) }}
        />

        <PostHogProvider>
          <GSAPProvider>
            <EasterEggsInit />
            <div className="min-h-screen flex flex-col">
              {/* Skip link: first tab stop, lets keyboard users bypass the nav */}
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:outline focus:outline-2 focus:outline-primary mono-label"
              >
                Skip to main content
              </a>
              <Navbar />
              <main id="main-content" tabIndex={-1} className="flex-1 pt-0 focus:outline-none">
                {children}
              </main>
              <Footer />
              <Toaster />
              <CookieConsentBanner />
            </div>
          </GSAPProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}

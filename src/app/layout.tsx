import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import { ROOT_DOMAIN } from "@/config/domains";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(`https://${ROOT_DOMAIN}`),
  title: {
    default: "YHK Group · Building Brands. Creating Opportunities.",
    template: "%s · YHK Group",
  },
  description:
    "Parent company uniting creative services, digital products, e-commerce retail, and future ventures under one cohesive multi-subdomain brand architecture.",
  openGraph: {
    type: "website",
    siteName: "YHK Group",
    title: "YHK Group · Building Brands. Creating Opportunities.",
    description:
      "Parent company uniting creative services, digital products, e-commerce retail, and future ventures under one cohesive multi-subdomain brand architecture.",
  },
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var stored = localStorage.getItem('yhk-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sora.variable} ${inter.variable}`}
    >
      <body className="min-h-screen bg-white text-[#0F172A] antialiased transition-colors duration-300 dark:bg-[#0B1120] dark:text-white">
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {children}
        <Analytics />
      </body>
    </html>
  );
}

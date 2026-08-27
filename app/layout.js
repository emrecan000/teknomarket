import { Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { ToastProvider } from "@/context/ToastContext";
import Navbar from "@/components/Navbar";
import dynamic from "next/dynamic";
const CartDrawer = dynamic(() => import("@/components/CartDrawer"));
import ToastContainer from "@/components/ToastContainer";
const inter = Inter({ subsets: ["latin"], variable: "--font-body" });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
});
import { auth } from "@/auth";
export const metadata = {
  title: "teknomarket",
  description: "online store for electronics and gadgets",
};
export default async function RootLayout({ children }) {
  const session = await auth();
  return (
    <html lang="en" className={`${inter.variable} ${plexMono.variable}`} data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fakestoreapi.com" />
        <link rel="dns-prefetch" href="https://fakestoreapi.com" />
      </head>
      <body className="lowercase">
        <div className="aurora-bg" />
        <ToastProvider>
          <CartProvider>
            <Navbar session={session} />
            <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 relative z-10">
              {children}
            </main>
            <CartDrawer />
            <ToastContainer />
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
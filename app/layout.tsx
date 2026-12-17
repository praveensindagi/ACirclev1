import type { Metadata } from "next";
import "./globals.css";
import "./muse.css";

export const metadata: Metadata = { title: "Royality · Amour Estilo", description: "Royalty portal for Amour Estilo" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("royality:theme");if(t)document.documentElement.dataset.theme=t}catch(e){}` }} />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500&family=Inter:wght@200;300;400;500&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

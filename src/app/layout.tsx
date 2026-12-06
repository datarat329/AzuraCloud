import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AzuraCloud",
  description: "Sistema de gestión comercial para Isneli",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

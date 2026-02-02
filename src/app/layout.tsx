// src/app/layout.tsx
import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({ 
    subsets: ["latin"],
    weight: ["400", "600", "700", "800", "900"],
    variable: "--font-nunito",
});

export const metadata: Metadata = {
    title: "Safari Ceria - Belajar Sambil Bermain",
    description: "Aplikasi edukasi interaktif untuk anak TK",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="id">
            <body className={`${nunito.className} ${nunito.variable}`}>
                {children}
            </body>
        </html>
    );
}

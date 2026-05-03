import "./globals.css";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Ameer Muaviya | Full-Stack Web Developer",
  description:
    "Portfolio of Ameer Muaviya, a full-stack web developer focused on scalable products, Shopify GraphQL workflows, automation systems, and modern web experiences.",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}

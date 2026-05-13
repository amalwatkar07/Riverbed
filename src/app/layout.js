import { Nunito, Crimson_Pro } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";

const nunito = Nunito({
  variable: "--font-body-loaded",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const crimsonPro = Crimson_Pro({
  variable: "--font-display-loaded",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata = {
  title: "Riverbed — Where Stories Come Alive",
  description:
    "A creative writing and interactive reading platform. Write with stickers, read with wonder. Riverbed transforms storytelling into an immersive, tactile experience.",
  keywords: [
    "creative writing",
    "interactive reading",
    "storytelling platform",
    "fan fiction",
    "short stories",
    "articles",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${nunito.variable} ${crimsonPro.variable}`}>
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

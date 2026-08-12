import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SETEC WebSocket Chat Demo",
  description:
    "Real-time chat demo built for the SETEC Institute WebSocket & Real-Time Communication presentation.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

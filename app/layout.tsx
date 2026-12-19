import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ping2Bell — City-Wide Lost & Found Recovery Agent",
  description:
    "Text-first lost-and-found recovery agent for travelers. Powered by Linq, Nebius Token Factory, and Shelled AI.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          backgroundColor: "#0a0a0a",
          color: "#f5f5f5",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        }}
      >
        {children}
      </body>
    </html>
  );
}

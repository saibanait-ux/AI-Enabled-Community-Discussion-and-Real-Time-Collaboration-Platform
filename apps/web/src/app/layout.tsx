import "./globals.css";

export const metadata = {
  title: "AI Community Hub",
  description: "AI-enabled discussions and real-time collaboration"
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

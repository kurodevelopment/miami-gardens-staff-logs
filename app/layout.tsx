import "./globals.css";

export const metadata = {
  title: "Miami Gardens Staff Logs",
  description: "Miami Gardens staff logging portal"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

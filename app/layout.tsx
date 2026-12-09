import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TravelProject Admin",
  description: "ระบบจัดการข้อมูลสถานที่ท่องเที่ยวและรีวิว",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className="antialiased bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
import type { Metadata } from "next";
import "./globals.css";
import "./store-panels.css";

export const metadata: Metadata = {
  title: "LUMIÈRE — คัดสรรสิ่งดี ให้ทุกวันพิเศษ",
  description: "แฟชั่น ของแต่งบ้าน และไลฟ์สไตล์ที่คัดสรรมาเพื่อคุณ",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="th"><body>{children}</body></html>;
}

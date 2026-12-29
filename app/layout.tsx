import type { Metadata } from "next";
import "./globals.css";
import "../public/blog/covers.css";
import "./particles.css";

const title = "Bofan Zhu";
const description = "Computer Science at UESTC. Research, projects and blog posts on long-horizon agents, agent failure, and robotic manipulation.";

export const metadata: Metadata = {
  metadataBase: new URL("https://takamatsu-hikaru.github.io"),
  title,
  description,
  icons: { icon: "/hikaru-avatar-2026.jpg", shortcut: "/hikaru-avatar-2026.jpg" },
  openGraph: { title, description, type: "website", images: [{url: "/hikaru-avatar-2026.jpg", width: 940, height: 940, alt: "Hikaru"}] },
  twitter: { card: "summary", title, description, images: ["/hikaru-avatar-2026.jpg"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}

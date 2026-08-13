import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const incoming = await headers();
  const host = incoming.get("x-forwarded-host") ?? incoming.get("host") ?? "localhost:3000";
  const protocol = incoming.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https");
  const image = `${protocol}://${host}/og.png`;

  return {
    title: "SOMNIA · Dream Cartographer",
    description: "记录梦境，让记忆在星图中彼此回应。一个沉浸式梦境知识图谱。",
    icons: { icon: "/favicon.png", shortcut: "/favicon.png" },
    openGraph: {
      title: "SOMNIA · Dream Cartographer",
      description: "记录梦境，让记忆在星图中彼此回应。",
      type: "website",
      images: [{ url: image, width: 1672, height: 941, alt: "SOMNIA Dream Cartographer 梦境星图" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "SOMNIA · Dream Cartographer",
      description: "记录梦境，让记忆在星图中彼此回应。",
      images: [image],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next"
import "./globals.css";

export const metadata: Metadata = {
  title: "筋トレ＆食事管理アプリ",
  description: "筋力トレーニングの記録をもとにAIがアドバイスを行うWebアプリケーション",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
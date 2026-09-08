import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: '核椅 Nuclear Chair · AI 公司生存实验',
  description:
    '烧钱、发模型，把竞争对手炸回椅子里。24 个月的 AI 公司经营游戏。',
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

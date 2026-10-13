import { redirect } from 'next/navigation';

// トップページはダッシュボードへ（未ログインならダッシュボード側で /login へ移動する）
export default function Home() {
  redirect('/dashboard');
}

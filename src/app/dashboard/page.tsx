import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import DashboardClient from './DashboardClient';

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-gray-500">読み込み中...</p>}>
      <Dashboard />
    </Suspense>
  );
}

// ログイン確認とデータ取得はリクエストごとにサーバーで行う
async function Dashboard() {
  // ここから先はリクエスト時だけ実行する（Supabase の認証処理が内部で Date.now() を使うため）
  await connection();

  const supabase = await createClient();

  // ログイン確認
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  // 自分のトレーニング記録を取得
  const { data: workouts } = await supabase
    .from('workouts')
    .select(`
      *,
      workout_sets (*)
    `)
    .order('date', { ascending: false });

  // 本日の日付（日本時間, YYYY-MM-DD）
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date());

  return (
    <DashboardClient
      initialWorkouts={workouts ?? []}
      userEmail={user.email ?? ''}
      today={today}
    />
  );
}

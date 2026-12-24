'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';

export async function createWorkout(formData: FormData) {
  const supabase = await createClient();

  // ログイン中のユーザー情報を取得
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('認証されていません');
  }

  const date = formData.get('date') as string;
  const memo = formData.get('memo') as string;
  const exerciseName = formData.get('exercise_name') as string;

  // フォームから送られてきた配列データを取得
  const weights = formData.getAll('weight') as string[];
  const reps = formData.getAll('reps') as string[];

  // 1. workouts テーブルにセッションを挿入
  const { data: workoutData, error: workoutError } = await supabase
    .from('workouts')
    .insert([
      { user_id: user.id, date, memo }
    ])
    .select()
    .single();

  if (workoutError) {
    console.error('Workout Error:', workoutError);
    throw new Error('トレーニングの保存に失敗しました');
  }

  // 2. 入力されたセット数分だけデータを組み立てて一括挿入
  const setsToInsert = weights.map((w, index) => ({
    workout_id: workoutData.id,
    exercise_name: exerciseName,
    weight: Number(w),
    reps: Number(reps[index]),
    set_number: index + 1,
  })).filter(set => set.weight > 0 && set.reps > 0); // 空欄のセットは除外

  if (setsToInsert.length > 0) {
    const { error: setError } = await supabase
      .from('workout_sets')
      .insert(setsToInsert);

    if (setError) {
      console.error('Set Error:', setError);
      throw new Error('セット情報の保存に失敗しました');
    }
  }

  // ダッシュボードのキャッシュを更新して再描画
  revalidatePath('/dashboard');
}

export async function deleteWorkout(workoutId: string) {
  const supabase = await createClient();

  // ログイン確認
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error('認証されていません');
  }

  // workouts テーブルから削除（自分のデータであることも確認）
  const { error } = await supabase
    .from('workouts')
    .delete()
    .eq('id', workoutId)
    .eq('user_id', user.id);

  if (error) {
    console.error('Delete Error:', error);
    throw new Error('トレーニングの削除に失敗しました');
  }

  // ダッシュボードのキャッシュを更新
  revalidatePath('/dashboard');
}
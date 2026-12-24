'use server';

import { createClient } from '@/utils/supabase/server';
import { ApiError, GoogleGenAI, type GenerateContentParameters } from '@google/genai';

const ai = new GoogleGenAI();

// 混雑（503）や回数制限（429）は一時的なので、少し待って再試行する
async function generateWithRetry(params: GenerateContentParameters, maxAttempts = 4) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err) {
      const retryable = err instanceof ApiError && (err.status === 503 || err.status === 429);
      if (!retryable || attempt >= maxAttempts) throw err;
      await new Promise(resolve => setTimeout(resolve, 1000 * 2 ** (attempt - 1))); // 1秒, 2秒, 4秒
    }
  }
}

// 1. 初回のアドバイス生成
export async function getWorkoutAdvice() {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return 'ログインしていないため、アドバイスを生成できません。';
  }

  const { data: workouts, error } = await supabase
    .from('workouts')
    .select(`
      date,
      memo,
      workout_sets (
        exercise_name,
        weight,
        reps,
        set_number
      )
    `)
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .limit(5);

  if (error || !workouts || workouts.length === 0) {
    return 'まだトレーニング履歴がありません。まずは記録をつけてみましょう！';
  }

  const historyText = workouts.map(w => {
    const sets = w.workout_sets?.map(s => `  - ${s.exercise_name}: ${s.weight}kg × ${s.reps}回 (第${s.set_number}セット)`).join('\n');
    return `日付: ${w.date} ${w.memo ? `(メモ: ${w.memo})` : ''}\n${sets}`;
  }).join('\n\n');

  const prompt = `
あなたはプロのパーソナルトレーナーです。以下のユーザーの直近のトレーニング履歴を分析し、次回のトレーニングに向けた具体的なアドバイス、重量設定の提案を、親しみやすくモチベーションの上がるトーンで日本語で簡潔に提案してください。

【ユーザーの直近のトレーニング履歴】
${historyText}
  `.trim();

  try {
    const response = await generateWithRetry({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });
    return response.text || 'アドバイスを生成できませんでした。';
  } catch (err) {
    console.error('Gemini API Error:', err);
    if (err instanceof ApiError && err.status === 503) return 'AIが混み合っています。少し時間をおいてもう一度お試しください。';
    return 'AIからのアドバイス取得中にエラーが発生しました。';
  }
}

// 2. チャット形式での追加質問対応
export async function sendChatToAI(messages: { role: 'user' | 'model'; text: string }[]) {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return 'ログインしていないため、アドバイスを生成できません。';
  }
  
  try {
    
    // 過去のメッセージ履歴をGeminiの形式に変換
    const formattedHistory = messages.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }],
    }));

    const response = await generateWithRetry({
      model: 'gemini-3.8-flash',
      contents: formattedHistory,
    });

    return response.text || '返答を生成できませんでした。';
  } catch (err) {
    console.error('Gemini Chat Error:', err);
    if (err instanceof ApiError && err.status === 503) return 'AIが混み合っています。少し時間をおいてもう一度お試しください。';
    return '通信中にエラーが発生しました。';
  }
}
'use client';

import { useState } from 'react';
import { createWorkout } from '@/actions/workout';
import { deleteWorkout } from '@/actions/workout';
import AITrainerChat from '@/components/AITrainerChat';

// 型定義
type WorkoutSetInput = {
  weight: string;
  reps: string;
};

export default function DashboardClient({
  initialWorkouts,
  userEmail,
  today,
}: {
  initialWorkouts: any[];
  userEmail: string;
  today: string;
}) {
  const [sets, setSets] = useState<WorkoutSetInput[]>([
    { weight: '', reps: '' },
    { weight: '', reps: '' },
    { weight: '', reps: '' },
  ]);

  // セット行を追加する関数
  const addSetRow = () => {
    setSets([...sets, { weight: '', reps: '' }]);
  };

  // セット行を削除する関数
  const removeSetRow = (index: number) => {
    if (sets.length === 1) return; // 最低1行は残す
    setSets(sets.filter((_, i) => i !== index));
  };

  // 入力値変更用
  const handleSetChange = (index: number, field: 'weight' | 'reps', value: string) => {
    const newSets = [...sets];
    newSets[index][field] = value;
    setSets(newSets);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* ヘッダー */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">筋トレ＆食事管理ダッシュボード</h1>
            <p className="text-sm text-gray-500 mt-1">ようこそ、{userEmail} さん</p>
          </div>
        </div>

        {/* 記録入力フォーム */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">今日のトレーニングを記録</h2>
          <form action={createWorkout} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">日付</label>
                <input
                  type="date"
                  name="date"
                  defaultValue={today}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">種目名</label>
                <input
                  type="text"
                  name="exercise_name"
                  placeholder="例: ベンチプレス"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* 動的なセット入力欄 */}
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center">
                <label className="block text-sm font-medium text-gray-700">セットごとの重量・回数</label>
                <button
                  type="button"
                  onClick={addSetRow}
                  className="text-xs text-blue-600 hover:text-blue-800 font-semibold bg-blue-50 px-2.5 py-1 rounded-md transition-colors"
                >
                  ＋ セットを追加
                </button>
              </div>

              {sets.map((set, index) => (
                <div key={index} className="flex items-center space-x-2 bg-gray-50 p-3 rounded-xl border border-gray-200">
                  <span className="text-sm font-bold text-gray-600 w-16">#{index + 1}</span>
                  <div className="flex-1">
                    <input
                      type="number"
                      step="0.5"
                      name="weight"
                      value={set.weight}
                      onChange={(e) => handleSetChange(index, 'weight', e.target.value)}
                      placeholder="重量 (kg)"
                      required
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex-1">
                    <input
                      type="number"
                      name="reps"
                      value={set.reps}
                      onChange={(e) => handleSetChange(index, 'reps', e.target.value)}
                      placeholder="回数 (reps)"
                      required
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  {sets.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSetRow(index)}
                      className="text-gray-400 hover:text-red-500 p-1 rounded"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">メモ（任意）</label>
              <input
                type="text"
                name="memo"
                placeholder="例: 調子よかった、余裕あり"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors shadow-sm"
            >
              トレーニングを保存する
            </button>
          </form>
        </div>

        {/* 記録一覧 */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">これまでの記録</h2>
          {initialWorkouts && initialWorkouts.length > 0 ? (
           <div className="space-y-4">
              {initialWorkouts.map((workout) => (
               <div key={workout.id} className="border border-gray-100 rounded-xl p-4 bg-gray-50/50 space-y-2 relative">

                 {/* 日付とメモ、そして削除ボタン */}
                 <div className="flex justify-between items-center text-sm text-gray-500">
                    <span className="font-medium text-gray-700">📅 {workout.date}</span>
                    <div className="flex items-center space-x-3">
                      {workout.memo && <span className="italic text-gray-400">メモ: {workout.memo}</span>}
              
                     {/* 削除ボタン（Server Actionsを呼び出すフォーム） */}
                      <form action={deleteWorkout.bind(null, workout.id)}>
                        <button
                         type="submit"
                         className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors"
                         title="この記録を削除"
                        >
                          削除
                        </button>
                     </form>
                    </div>
                  </div>

                 <div className="space-y-1">
                    {workout.workout_sets?.map((set: any) => (
                     <div key={set.id} className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-gray-200/60 text-sm">
                       <span className="font-medium text-gray-800">{set.exercise_name} (第{set.set_number}セット)</span>
                        <span className="text-gray-600">
                          <strong className="text-blue-600">{set.weight} kg</strong> × {set.reps} 回
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            
          ) : (
          <p className="text-sm text-gray-500 text-center py-6">まだトレーニングの記録がありません。上のフォームから記録を追加してみましょう！</p>
          )}
        {/* AIトレーナーチャットセクション */}
        <AITrainerChat />
        </div>

      </div>
    </div>
  );
}
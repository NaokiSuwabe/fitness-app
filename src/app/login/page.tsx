'use client';

import { useState } from 'react';
import { login, signup } from '@/actions/auth';

export default function LoginPage() {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (action: (formData: FormData) => Promise<{ error?: string } | void>, formData: FormData) => {
    setLoading(true);
    setErrorMsg(null);
    const result = await action(formData);
    if (result?.error) {
      setErrorMsg(result.error);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-md">
        <h1 className="text-2xl font-bold text-center">筋トレ＆食事管理アプリ</h1>
        
        {errorMsg && (
          <div className="p-3 text-sm text-red-700 bg-red-100 rounded-lg">
            {errorMsg}
          </div>
        )}

        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">メールアドレス</label>
            <input
              name="email"
              type="email"
              required
              className="w-full mt-1 p-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">パスワード</label>
            <input
              name="password"
              type="password"
              required
              className="w-full mt-1 p-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex space-x-4 pt-2">
            <button
              formAction={async (formData) => handleSubmit(login, formData)}
              disabled={loading}
              className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition font-medium"
            >
              ログイン
            </button>
            <button
              formAction={async (formData) => handleSubmit(signup, formData)}
              disabled={loading}
              className="w-full py-2 px-4 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition font-medium"
            >
              新規登録
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
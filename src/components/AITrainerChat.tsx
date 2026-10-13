'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { getWorkoutAdvice, sendChatToAI } from '@/actions/ai';

type Message = {
  role: 'user' | 'model';
  text: string;
};

export default function AITrainerChat() {
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [chatStarted, setChatStarted] = useState(false);

  // 初回のアドバイス生成
  const handleStartAdvice = async () => {
    setLoading(true);
    try {
      const advice = await getWorkoutAdvice();
      setMessages([{ role: 'model', text: advice }]);
      setChatStarted(true);
    } catch (err) {
      console.error(err);
      setMessages([{ role: 'model', text: 'エラーが発生しました。もう一度お試しください。' }]);
    } finally {
      setLoading(false);
    }
  };

  // チャット形式の追加質問送信
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || loading) return;

    const userText = inputMessage;
    setInputMessage('');
    const newMessages: Message[] = [...messages, { role: 'user', text: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      // 過去の会話履歴をAIに渡して返答をもらう
      const reply = await sendChatToAI(newMessages);
      setMessages([...newMessages, { role: 'model', text: reply }]);
    } catch (err) {
      console.error(err);
      setMessages([...newMessages, { role: 'model', text: '返答の取得に失敗しました。' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">🤖 AIパーソナルトレーナー</h2>
          <p className="text-xs text-gray-500 mt-0.5">あなたの直近の記録を分析してアドバイスやメニューを提案します</p>
        </div>
        {!chatStarted && (
          <button
            type="button"
            onClick={handleStartAdvice}
            disabled={loading}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold rounded-xl transition-all shadow-sm disabled:opacity-50"
          >
            {loading ? '分析中...' : '💡 AIアドバイスをもらう'}
          </button>
        )}
      </div>

      {/* チャット・アドバイス履歴表示エリア */}
      {chatStarted && (
        <div className="space-y-4 pt-2 border-t border-gray-100">
          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none whitespace-pre-wrap'
                        : 'bg-gray-50 text-gray-800 border border-gray-200/60 rounded-bl-none'
                    }`}>
                    {msg.role === 'user' ? (
                        // ユーザーの入力はそのままテキストとして表示
                        msg.text
                    ) : (
                        // AIからの返答はマークダウンとして綺麗にレンダリング
                        <div className="markdown-body space-y-2">
                        <ReactMarkdown
                            components={{
                                // リストや見出しのスタイルを綺麗に整える調整
                                ul: ({node, ...props}) => <ul className="list-disc pl-4 space-y-1" {...props} />,
                                ol: ({node, ...props}) => <ol className="list-decimal pl-4 space-y-1" {...props} />,
                                h3: ({node, ...props}) => <h3 className="font-bold text-base mt-2 mb-1" {...props} />,
                                strong: ({node, ...props}) => <strong className="font-semibold text-blue-600" {...props} />,
                            }}
                        >
                            {msg.text}
                        </ReactMarkdown>
                      </div>
                    )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-50 text-gray-400 p-3 rounded-2xl text-sm border border-gray-200/60 animate-pulse">
                  AIが考えています...
                </div>
              </div>
            )}
          </div>

          {/* 追加の質問入力フォーム */}
          <form onSubmit={handleSendMessage} className="flex gap-2 pt-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="例: 次回のスクワットの重量はどう設定すべき？"
              disabled={loading}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading || !inputMessage.trim()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50"
            >
              送信
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
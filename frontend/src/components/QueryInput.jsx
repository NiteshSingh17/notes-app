import { useState, useCallback } from 'react';

export default function QueryInput({ onQuery, loading }) {
  const [question, setQuestion] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (question.trim() && !loading) {
      onQuery(question.trim());
    }
  };

  const handleChange = useCallback((e) => {
    setQuestion(e.target.value);
  }, []);

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5">
      <h2 className="text-lg font-semibold text-slate-800 mb-4">Ask a Question</h2>
      <form onSubmit={handleSubmit}>
        <div className="flex gap-2">
          <input
            type="text"
            value={question}
            onChange={handleChange}
            placeholder="What would you like to know?"
            maxLength={1000}
            className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Searching...
              </span>
            ) : (
              'Ask'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

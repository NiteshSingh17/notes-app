import { useState, useRef, useEffect, useCallback } from 'react';

export default function IngestForm({ onAdd, onError }) {
  const [tab, setTab] = useState('note');
  const [content, setContent] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const successTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
    };
  }, []);

  const validateUrl = (value) => {
    try {
      const parsed = new URL(value);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (tab === 'note' && !content.trim()) {
      setError('Please enter some content');
      setLoading(false);
      return;
    }

    if (tab === 'url' && !validateUrl(url.trim())) {
      setError('Please enter a valid HTTP or HTTPS URL');
      setLoading(false);
      return;
    }

    try {
      if (tab === 'note') {
        await onAdd({ type: 'note', content: content.trim() });
        setContent('');
      } else {
        await onAdd({ type: 'url', url: url.trim() });
        setUrl('');
      }
      setSuccess(true);
      successTimeoutRef.current = setTimeout(() => setSuccess(false), 2000);
    } catch (err) {
      setError(err.message);
      if (onError) onError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5">
      <h2 className="text-lg font-semibold text-slate-800 mb-4">Add Content</h2>

      <div className="flex gap-1 mb-4 bg-slate-100 rounded-md p-1">
        <button
          onClick={() => { setTab('note'); setError(null); setSuccess(false); }}
          className={`flex-1 py-1.5 text-sm font-medium rounded transition-colors ${
            tab === 'note'
              ? 'bg-white text-slate-800 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Note
        </button>
        <button
          onClick={() => { setTab('url'); setError(null); setSuccess(false); }}
          className={`flex-1 py-1.5 text-sm font-medium rounded transition-colors ${
            tab === 'url'
              ? 'bg-white text-slate-800 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          URL
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {tab === 'note' ? (
          <div className="mb-3">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste or type your note..."
              rows={5}
              maxLength={10000}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-400"
            />
            <div className="text-xs text-slate-400 mt-1 text-right">
              {content.length.toLocaleString()} / 10,000
            </div>
          </div>
        ) : (
          <div className="mb-3">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/article"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-400"
            />
          </div>
        )}

        {error && (
          <p className="text-sm text-red-600 mb-3">{error}</p>
        )}
        {success && (
          <p className="text-sm text-green-600 mb-3">Added successfully</p>
        )}

        <button
          type="submit"
          disabled={loading || (tab === 'note' ? !content.trim() : !url.trim())}
          className="w-full py-2 px-4 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Adding...' : tab === 'note' ? 'Add Note' : 'Fetch & Add URL'}
        </button>
      </form>
    </div>
  );
}

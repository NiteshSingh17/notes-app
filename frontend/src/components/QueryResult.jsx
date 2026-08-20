const safeHref = (url) => {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return url;
    }
  } catch {}
  return undefined;
};

export default function QueryResult({ answer, sources, loading, error }) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-slate-200 p-5">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-slate-100 rounded w-3/4" />
          <div className="h-4 bg-slate-100 rounded w-full" />
          <div className="h-4 bg-slate-100 rounded w-5/6" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-red-200 p-5">
        <div className="flex items-center gap-2 mb-2">
          <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-sm font-medium text-red-800">Error</h3>
        </div>
        <p className="text-sm text-red-600">{error}</p>
      </div>
    );
  }

  if (!answer) {
    return (
      <div className="bg-white rounded-lg border border-slate-200 p-5 text-center text-slate-400 text-sm">
        Ask a question to get an answer based on your saved content.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-4">
      <div>
        <h3 className="text-sm font-medium text-slate-500 mb-2">Answer</h3>
        <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{answer}</div>
      </div>

      {sources && sources.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-500 mb-2">
            Sources ({sources.length})
          </h3>
          <div className="space-y-2">
            {sources.map((source, i) => (
              <div
                key={`${source.itemId}-${i}`}
                className="bg-slate-50 rounded-md p-3 border border-slate-100"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-slate-400">[{i + 1}]</span>
                  <span
                    className={`inline-block px-1.5 py-0.5 text-xs font-medium rounded ${
                      source.sourceType === 'note'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    {source.sourceType}
                  </span>
                  {safeHref(source.sourceUrl) && (
                    <a
                      href={safeHref(source.sourceUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-500 hover:underline truncate"
                    >
                      {source.sourceUrl}
                    </a>
                  )}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {source.chunkPreview}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

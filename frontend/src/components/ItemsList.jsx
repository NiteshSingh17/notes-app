import { useState } from 'react';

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

function ItemCard({ item, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const meta = (() => {
    try { return JSON.parse(item.metadata || '{}'); } catch { return {}; }
  })();

  const preview = (item.content || '').substring(0, 150);
  const timestamp = item.created_at
    ? new Date(item.created_at).toLocaleDateString(undefined, {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
      })
    : '';

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(item.id);
    } catch {
      setDeleting(false);
      setConfirming(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 transition hover:shadow-sm">
      <div className="flex items-start justify-between gap-2 mb-2">
        <span
          className={`inline-block px-2 py-0.5 text-xs font-medium rounded ${
            item.type === 'note'
              ? 'bg-amber-50 text-amber-700'
              : 'bg-blue-50 text-blue-700'
          }`}
        >
          {item.type}
        </span>
        <span className="text-xs text-slate-400 whitespace-nowrap">{timestamp}</span>
      </div>

      <p className="text-sm text-slate-600 leading-relaxed mb-3 whitespace-pre-wrap">
        {preview}{preview.length < (item.content || '').length ? '...' : ''}
      </p>

      {item.type === 'url' && meta.originalUrl && safeHref(meta.originalUrl) && (
        <a
          href={safeHref(meta.originalUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-blue-500 hover:underline truncate block mb-3"
        >
          {meta.originalUrl}
        </a>
      )}

      <div className="flex justify-end">
        {confirming ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Delete?</span>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-xs px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50 transition-colors"
            >
              {deleting ? '...' : 'Yes'}
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded hover:bg-slate-200 transition-colors"
            >
              No
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="text-xs text-slate-400 hover:text-red-500 transition-colors"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}

export default function ItemsList({ items, loading, onDelete, hasMore, onLoadMore }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-lg border border-slate-200 p-4 animate-pulse">
            <div className="h-4 bg-slate-100 rounded w-16 mb-3" />
            <div className="h-3 bg-slate-100 rounded w-full mb-2" />
            <div className="h-3 bg-slate-100 rounded w-3/4" />
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-10 text-slate-400 text-sm">
        No items yet. Add a note or URL above.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} onDelete={onDelete} />
      ))}
      {hasMore && (
        <button
          onClick={onLoadMore}
          className="w-full py-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
        >
          Load more...
        </button>
      )}
    </div>
  );
}

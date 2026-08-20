import IngestForm from './components/IngestForm';
import ItemsList from './components/ItemsList';
import QueryInput from './components/QueryInput';
import QueryResult from './components/QueryResult';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider, useToast } from './components/Toast';
import { useItems } from './hooks/useItems';
import { useQuery } from './hooks/useQuery';

function AppContent() {
  const toast = useToast();
  const { items, loading: itemsLoading, addItem, removeItem, hasMore, loadMore } = useItems(toast);
  const { answer, sources, loading: queryLoading, error: queryError, askQuestion } = useQuery(toast);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <h1 className="text-xl font-bold text-slate-800">AI Knowledge</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Save notes and URLs, then ask questions over your content
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <IngestForm onAdd={addItem} onError={toast} />
            <ItemsList
              items={items}
              loading={itemsLoading}
              onDelete={removeItem}
              hasMore={hasMore}
              onLoadMore={loadMore}
            />
          </div>

          <div className="space-y-6">
            <QueryInput onQuery={askQuestion} loading={queryLoading} />
            <QueryResult
              answer={answer}
              sources={sources}
              loading={queryLoading}
              error={queryError}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </ErrorBoundary>
  );
}

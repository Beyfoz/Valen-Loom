import { createRoot } from 'react-dom/client';
import './index.css';
import './services/registerOffline';

// Branch *before* importing App: the lab must never initialize the live store,
// read ordinary progress, trigger autosaves or enqueue an AI request.
const root = createRoot(document.getElementById('root')!);
const entry = import.meta.env.DEV && new URLSearchParams(location.search).get('debug') === '1'
  ? import('./dev/StoryLab')
  : import('./App');

void entry.then(({ default: View }) => root.render(<View />)).catch(error => {
  console.error('Vaelen Loom: entry load failed', error);
  root.render(<div role="alert" className="p-6 text-amber-100">
    <p>Не удалось загрузить игру. Проверьте подключение к серверу и повторите попытку.</p>
    <button className="mt-4 underline" onClick={() => location.reload()}>Повторить</button>
  </div>);
});

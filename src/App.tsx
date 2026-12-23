import { useEffect } from 'react';
import { useDb } from './lib/db';
import { useRoute } from './lib/router';
import { useT } from './i18n';
import { useGame } from './store/game';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { Footer } from './components/Footer';
import { DropsFeed } from './components/DropsFeed';
import { SvgDefs } from './components/Icons';
import { Home } from './pages/Home';
import { CasePage } from './pages/CasePage';
import { Enhance } from './pages/Enhance';
import { Inventory } from './pages/Inventory';
import { Daily } from './pages/Daily';
import { Profile } from './pages/Profile';
import { Menu } from './pages/Menu';

export function App() {
  const route = useRoute();
  const t = useT();
  const { status, load } = useDb();
  const lang = useGame((s) => s.settings.lang);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  let page: React.ReactNode;
  switch (route.name) {
    case 'case': page = <CasePage id={route.id} />; break;
    case 'enhance': page = <Enhance />; break;
    case 'inventory': page = <Inventory />; break;
    case 'daily': page = <Daily />; break;
    case 'profile': page = <Profile />; break;
    case 'menu': page = <Menu />; break;
    default: page = <Home />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SvgDefs />
      <Header />
      {route.name === 'home' && <DropsFeed />}
      {status === 'error' ? (
        <div className="wrap py-16 text-center">
          <p className="font-bold">{t('loadError')}</p>
          <button type="button" className="btn-primary mt-5" onClick={() => { useDb.setState({ status: 'idle' }); void load(); }}>{t('retry')}</button>
        </div>
      ) : (
        <main className="flex-1" aria-busy={status !== 'ready'}>
          {status !== 'ready' && <p className="sr-only" role="status">{t('loading')}</p>}
          {page}
        </main>
      )}
      <Footer />
      <BottomNav />
    </div>
  );
}

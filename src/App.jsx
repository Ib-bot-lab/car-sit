import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import Nav from './components/Nav';
import Footer from './components/Footer';
import Preloader from './components/Preloader';
import Cursor from './components/Cursor';
import Home from './pages/Home';
import Inventory from './pages/Inventory';
import CarDetail from './pages/CarDetail';
import Sell from './pages/Sell';
import Financing from './pages/Financing';
import About from './pages/About';
import Contact from './pages/Contact';
import Garage from './pages/Garage';
import { Faq, Legal, NotFound } from './pages/Misc';
import { useStore } from './context/Store';
import { useSmoothScroll, scrollToTop, ScrollTrigger } from './lib/motion';
import { waLink } from './lib/format';
import { ADMIN_PATH } from './config';

const Admin = lazy(() => import('./admin/Admin'));

const TITLES = {
  '/cars': 'Inventory', '/sell': 'Sell your car', '/financing': 'Financing', '/about': 'About',
  '/contact': 'Contact', '/garage': 'Your garage', '/faq': 'FAQ', '/privacy': 'Privacy', '/terms': 'Terms',
};

function PublicSite() {
  const { settings } = useStore();
  const loc = useLocation();
  const [ready, setReady] = useState(false);
  const done = useCallback(() => setReady(true), []);
  useSmoothScroll(true);

  // Fonts and images change element heights after first paint; re-measure scroll animations when they settle.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  useEffect(() => {
    scrollToTop();
    document.title = TITLES[loc.pathname] ? `${TITLES[loc.pathname]} — ${settings.name}` : `${settings.name} — ${settings.tagline}`;
    const t = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => clearTimeout(t);
  }, [loc.pathname, settings.name, settings.tagline]);

  return (
    <>
      {!ready && <Preloader onDone={done} name={settings.name} />}
      {ready && <div className="curtain" key={loc.pathname} />}
      <Cursor />
      <Nav />
      <main>
        <Routes>
          <Route path="/" element={<Home ready={ready} />} />
          <Route path="/cars" element={<Inventory />} />
          <Route path="/cars/:id" element={<CarDetail />} />
          <Route path="/sell" element={<Sell />} />
          <Route path="/financing" element={<Financing />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/garage" element={<Garage />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/privacy" element={<Legal kind="privacy" />} />
          <Route path="/terms" element={<Legal kind="terms" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <a className="wa-float" href={waLink(settings.whatsapp, `Hi ${settings.name}!`)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
        <MessageCircle size={26} />
      </a>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route
        path={`${ADMIN_PATH}/*`}
        element={
          <Suspense fallback={<div style={{ minHeight: '100svh', display: 'grid', placeItems: 'center' }}><span className="spin" /></div>}>
            <Admin />
          </Suspense>
        }
      />
      <Route path="/*" element={<PublicSite />} />
    </Routes>
  );
}

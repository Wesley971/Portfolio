import { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import { BASE_PATH } from './config';
import HomePage from '../src/components/HomePage/HomePage';
import ProjectsPage from './components/ProjectsPage/ProjectsPage';
import ProjectDetails from './components/ProjectDetails/ProjectDetails';
import ContactPage from '../src/components/ContactPage/ContactPage';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import Loader from './components/Loader/Loader';

// Transition orchestrée entre les routes : un volet balaye l'écran pendant
// que le contenu de la nouvelle route se substitue à l'ancienne. Respecte
// prefers-reduced-motion en basculant instantanément dans ce cas.
const RouteTransition = () => {
    const location = useLocation();
    const [displayLocation, setDisplayLocation] = useState(location);
    const [phase, setPhase] = useState('idle');
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return undefined;
        }
        if (location.pathname === displayLocation.pathname) {
            return undefined;
        }

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) {
            setDisplayLocation(location);
            return undefined;
        }

        setPhase('closing');
        const closeTimer = setTimeout(() => {
            setDisplayLocation(location);
            setPhase('opening');
        }, 380);

        return () => clearTimeout(closeTimer);
    }, [location, displayLocation]);

    useEffect(() => {
        if (phase !== 'opening') {
            return undefined;
        }
        const openTimer = setTimeout(() => setPhase('idle'), 420);
        return () => clearTimeout(openTimer);
    }, [phase]);

    return (
        <>
            <div className={`route-shutter route-shutter--${phase}`} aria-hidden="true" />
            <Routes location={displayLocation}>
                <Route path="/" element={<HomePage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:id" element={<ProjectDetails />} />
                <Route path="/contact" element={<ContactPage />} />
            </Routes>
        </>
    );
};

const App = () => {
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(false);
        }, 2000); // Simule un délai de chargement de 2 secondes

        return () => clearTimeout(timer);
    }, []);

    return (
        <Router basename={BASE_PATH}>
            <div className="content-wrapper">
                {!loading && <Header />}
                <main className="main-content">
                    {loading ? <Loader /> : <RouteTransition />}
                </main>
                {!loading && <Footer />}
            </div>
        </Router>
    );
};

export default App;

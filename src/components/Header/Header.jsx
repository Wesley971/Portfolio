import { NavLink } from 'react-router-dom';

const Header = () => {
    return (
        <header className="rail">
            <div className="rail-brand">
                <NavLink to="/" className="rail-wordmark">Wesley Abdoul</NavLink>
                <span className="rail-role">Développeur front-end</span>
            </div>

            <nav className="rail-nav" aria-label="Navigation principale">
                <ul>
                    <li>
                        <NavLink to="/" end>
                            <span className="dot" aria-hidden="true"></span>
                            Accueil
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/projects">
                            <span className="dot" aria-hidden="true"></span>
                            Projets
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/contact">
                            <span className="dot" aria-hidden="true"></span>
                            Contact
                        </NavLink>
                    </li>
                </ul>
            </nav>

            <div className="rail-status">
                <span className="status-dot" aria-hidden="true"></span>
                Disponible
            </div>
        </header>
    );
};

export default Header;

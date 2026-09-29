import { Outlet } from 'react-router-dom';
import Header from './Header';
import './Layout.css';

/**
 * Layout Component
 * Main layout wrapper with header
 */
function Layout() {
    return (
        <div className="layout">
            <Header />
            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}

export default Layout;

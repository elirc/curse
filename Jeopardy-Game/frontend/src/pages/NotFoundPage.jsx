import { Link } from 'react-router-dom';
import './NotFoundPage.css';

/**
 * 404 Not Found Page
 */
function NotFoundPage() {
    return (
        <div className="container">
            <div className="not-found-page animate-fadeIn">
                <h1 className="error-code">404</h1>
                <h2>Page Not Found</h2>
                <p>The page you're looking for doesn't exist.</p>
                <Link to="/" className="btn btn-primary">
                    Return Home
                </Link>
            </div>
        </div>
    );
}

export default NotFoundPage;

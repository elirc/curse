import './LoadingSpinner.css';

/**
 * Loading Spinner Component
 */
function LoadingSpinner({ message = 'Loading...' }) {
    return (
        <div className="loading-spinner">
            <div className="spinner"></div>
            <p className="loading-message">{message}</p>
        </div>
    );
}

export default LoadingSpinner;

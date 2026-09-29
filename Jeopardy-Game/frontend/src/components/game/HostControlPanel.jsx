import './HostControlPanel.css';

/**
 * Host Control Panel Component
 * Controls for the game host
 */
function HostControlPanel({ players, onEndGame }) {
    return (
        <div className="host-control-panel">
            <div className="control-section">
                <h3>Host Controls</h3>
                <div className="control-buttons">
                    <button
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                            if (confirm('Are you sure you want to end the game?')) {
                                onEndGame();
                            }
                        }}
                    >
                        End Game
                    </button>
                </div>
            </div>
        </div>
    );
}

export default HostControlPanel;

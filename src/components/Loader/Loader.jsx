const Loader = () => {
    return (
        <div className="loader-container" role="status" aria-live="polite">
            <p className="loader-line">
                <span className="loader-prompt" aria-hidden="true">&gt;</span>
                initialisation du portfolio
                <span className="loader-cursor" aria-hidden="true">_</span>
            </p>
        </div>
    );
};

export default Loader;

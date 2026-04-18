import "./Loader.css";

function Loader({ text = "Loading..." }) {
  return (
    <div className="loader-container">
      
      {/* Spinner */}
      <div className="loader-spinner"></div>

      {/* Optional text */}
      <p className="loader-text">{text}</p>

    </div>
  );
}

export default Loader;
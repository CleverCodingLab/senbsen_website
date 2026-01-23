import senbsenLogo from "@/assets/Logo Senbsen.png";

const LoadingScreen = () => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        background: '#0f1419',
        zIndex: 9999
      }}
    >
      {/* Logo */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '3rem' }}>
        <img
          src={senbsenLogo}
          alt="Senbsen Logo"
          style={{ width: '15rem', height: 'auto', marginBottom: '1rem' }}
        />
      </div>

      {/* Loading Animation */}
      <div
        className="textWrapper"
        style={{
          height: 'fit-content',
          minWidth: '3rem',
          width: 'fit-content',
          fontSize: '2rem',
          fontWeight: 700,
          letterSpacing: '0.25ch',
          position: 'relative',
          zIndex: 0,
          color: 'white'
        }}
      >
        <p className="text">Loading...</p>
        <div
          className="invertbox"
          style={{
            position: 'absolute',
            height: '100%',
            aspectRatio: '1/1',
            left: 0,
            top: 0,
            borderRadius: '20%',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'invert(100%)',
            animation: 'move 2s ease-in-out infinite'
          }}
        />
      </div>
    </div>
  );
};

export default LoadingScreen;

// Add CSS animations as a style tag
const style = document.createElement('style');
style.textContent = `
  @keyframes move {
    50% {
      left: calc(100% - 3rem);
    }
  }
`;

// Only add styles if they haven't been added already
if (!document.querySelector('style[data-loading-screen]')) {
  style.setAttribute('data-loading-screen', 'true');
  document.head.appendChild(style);
}

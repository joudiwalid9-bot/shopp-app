export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap spread">
        <span className="brand" style={{ fontSize: '1rem' }}>
          <span className="brandmark" aria-hidden="true">
            T
          </span>
          Tag
        </span>
        <span className="mono" style={{ fontSize: '0.8rem' }}>
          Picked by hand · cash on delivery · {new Date().getFullYear()}
        </span>
      </div>
    </footer>
  );
}

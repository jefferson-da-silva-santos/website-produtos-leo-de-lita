const Footer = () => {
  return (
    <div className="group-footer">
      <footer className="group-footer__footer">
        <nav
          aria-label="Produtos"
          style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "12px 32px", padding: "8px 0 20px" }}
        >
          <a href="/bolacha-tipo-maragogi/">Bolacha tipo Maragogi</a>
          <a href="/torradinhas-de-alho-cebola-e-queijo/">Torradinhas de alho, cebola e queijo</a>
          <a href="/sequilhos-artesanais/">Sequilhos artesanais</a>
        </nav>
        <p style={{ margin: 0, textAlign: "center" }}>
          <a href="#">&copy; Direitos reservados</a>
        </p>
      </footer>
    </div>
  );
};

export default Footer;
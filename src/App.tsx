import { useState } from "react";

const benefits = [
  { number: "01", icon: "✳", title: "Nódulos de acupressão", text: "Pontos de contato projetados para proporcionar uma sensação de massagem na região do pescoço." },
  { number: "02", icon: "⌁", title: "Aquecimento", text: "Recurso de aquecimento para deixar seus momentos de descanso ainda mais aconchegantes." },
  { number: "03", icon: "↟", title: "Elevação ajustável", text: "Estrutura com sistema inflável para ajudar a ajustar a posição conforme sua preferência." },
  { number: "04", icon: "〰", title: "Vibração", text: "Função vibratória para complementar a experiência de relaxamento." },
];

const modes = [
  { id: "blue", name: "Modo suave", color: "#73a9ff", description: "Uma experiência visual suave para seus momentos de pausa." },
  { id: "green", name: "Modo relax", color: "#8ed6a1", description: "Uma opção para criar um clima tranquilo no seu espaço." },
  { id: "red", name: "Modo intenso", color: "#f08b79", description: "Uma opção de demonstração com iluminação em tom quente." },
];

const faqs = [
  { q: "Quais são as dimensões do produto?", a: "O travesseiro mede aproximadamente 41 × 27,8 × 15 cm." },
  { q: "Qual é o material?", a: "O produto utiliza espuma viscoelástica (memory foam), conforme as informações do anúncio do fornecedor." },
  { q: "Como é feita a alimentação?", a: "A alimentação é feita por cabo plug-in. Confira a compatibilidade da tomada e as instruções que acompanham o produto antes de usar." },
  { q: "O produto substitui tratamento médico?", a: "Não. O produto é apresentado como um acessório de bem-estar e relaxamento. Não substitui avaliação, diagnóstico ou tratamento realizado por profissional de saúde." },
];

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

function App() {
  const [activeMode, setActiveMode] = useState("blue");
  const [quantity, setQuantity] = useState(1);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const selectedMode = modes.find((mode) => mode.id === activeMode)!;

  const goToOffer = () => document.getElementById("oferta")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="site-shell">
      <div className="announcement"><span className="announcement-dot" /> NEWPRODUCTS <span className="announcement-divider">/</span> BEM-ESTAR NO SEU DIA A DIA</div>
      <header className="navbar">
        <a className="brand" href="#inicio" aria-label="NewProducts - início">new<span>products</span><i>.</i></a>
        <nav aria-label="Navegação principal">
          <a href="#beneficios">Benefícios</a>
          <a href="#tecnologia">Tecnologia</a>
          <a href="#detalhes">Detalhes</a>
          <a href="#faq">Dúvidas</a>
        </nav>
        <button className="nav-cta" onClick={goToOffer}>Conhecer produto <Arrow /></button>
      </header>

      <main>
        <section className="hero section-wrap" id="inicio">
          <div className="hero-copy">
            <div className="eyebrow"><span /> TECNOLOGIA ERGONÔMICA 3 EM 1</div>
            <h1>Seu momento de<br /><em>pausa</em> começa<br />pelo pescoço.</h1>
            <p className="hero-lead">Conheça uma nova forma de incluir conforto e relaxamento na sua rotina com o travesseiro massageador cervical PAQIN.</p>
            <div className="hero-actions">
              <button className="primary-btn" onClick={goToOffer}>Quero conhecer <Arrow /></button>
              <a className="text-link" href="#beneficios">Descobrir benefícios <span>↓</span></a>
            </div>
            <div className="trust-row"><span className="trust-icon">✦</span><span>Um cuidado a mais na sua rotina</span><i /> <span>Design ergonômico</span></div>
          </div>
          <div className="hero-visual">
            <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
            <div className="visual-glow" />
            <div className="product-placeholder">
              <div className="placeholder-symbol">＋</div>
              <strong>FOTO REAL DO PAQIN</strong>
              <span>Substituir por imagem oficial do produto</span>
              <small>Imagem principal · proporção 4:3</small>
            </div>
            <div className="floating-note"><span className="note-mark">✳</span><div><b>4 funções</b><small>em uma experiência</small></div></div>
            <div className="visual-caption">PAQIN <span>—</span> CERVICAL MASSAGER</div>
          </div>
          <div className="hero-bottom"><span>01 / 04</span><div className="hero-line"><i /></div><span>CONFORTO EM FOCO</span></div>
        </section>

        <section className="intro-strip">
          <p>UM NOVO JEITO DE <strong>DESACELERAR.</strong></p>
          <span>Pequenas pausas também fazem diferença.</span>
        </section>

        <section className="benefits section-wrap" id="beneficios">
          <div className="section-heading">
            <div><div className="eyebrow"><span /> FEITO PARA SUA PAUSA</div><h2>Quatro recursos.<br /><em>Uma experiência.</em></h2></div>
            <p>Conheça os recursos que compõem o massageador cervical PAQIN e descubra como eles podem fazer parte dos seus momentos de descanso.</p>
          </div>
          <div className="benefit-grid">
            {benefits.map((item) => <article className="benefit-card" key={item.number}>
              <div className="benefit-top"><span>{item.number}</span><div>{item.icon}</div></div>
              <h3>{item.title}</h3><p>{item.text}</p><div className="card-rule" />
            </article>)}
          </div>
        </section>

        <section className="technology" id="tecnologia">
          <div className="technology-inner section-wrap">
            <div className="technology-copy">
              <div className="eyebrow"><span /> EXPERIÊNCIA PERSONALIZÁVEL</div>
              <h2>Seu conforto.<br /><em>Seu ritmo.</em></h2>
              <p>Explore a demonstração dos indicadores luminosos. Selecione uma opção para visualizar a mudança de cor.</p>
              <div className="mode-list" role="group" aria-label="Demonstração dos modos de luz">
                {modes.map((mode) => <button key={mode.id} className={activeMode === mode.id ? "mode-option active" : "mode-option"} onClick={() => setActiveMode(mode.id)} aria-pressed={activeMode === mode.id}>
                  <span className="mode-dot" style={{ background: mode.color }} /><span>{mode.name}</span><span className="mode-arrow">↗</span>
                </button>)}
              </div>
              <p className="mode-description" aria-live="polite">{selectedMode.description}</p>
              <small className="disclaimer">Demonstração visual ilustrativa. Consulte o manual do produto para conhecer as funções e os modos reais.</small>
            </div>
            <div className="light-demo" style={{ "--mode-color": selectedMode.color } as React.CSSProperties}>
              <div className="demo-ring ring-a" /><div className="demo-ring ring-b" />
              <div className="demo-core"><div className="demo-light" /><span>PAQIN</span><small>LIGHT INDICATOR</small></div>
              <div className="demo-label"><i /> {selectedMode.name.toUpperCase()}</div>
            </div>
          </div>
        </section>

        <section className="details section-wrap" id="detalhes">
          <div className="details-heading"><div className="eyebrow"><span /> INFORMAÇÕES DO PRODUTO</div><h2>Detalhes que<br /><em>importam.</em></h2></div>
          <div className="spec-list">
            <div className="spec-row"><span>01</span><p>Dimensões</p><strong>41 × 27,8 × 15 cm</strong></div>
            <div className="spec-row"><span>02</span><p>Material</p><strong>Espuma viscoelástica (Memory Foam)</strong></div>
            <div className="spec-row"><span>03</span><p>Alimentação</p><strong>Cabo plug-in</strong></div>
            <div className="spec-row"><span>04</span><p>Certificação informada</p><strong>CE — conforme anúncio do fornecedor</strong></div>
          </div>
          <p className="spec-note">As informações acima foram organizadas com base nos dados fornecidos do anúncio. Consulte a embalagem e o manual que acompanham o produto para instruções completas.</p>
        </section>

        <section className="offer-section" id="oferta">
          <div className="offer-card">
            <div className="offer-visual"><div className="offer-orb" /><div className="offer-placeholder"><span>PAQIN</span><small>INSERIR FOTO OFICIAL</small></div><div className="offer-stamp">NEW<br />PRODUCTS</div></div>
            <div className="offer-content">
              <div className="eyebrow"><span /> CONHEÇA O PAQIN</div>
              <h2>Reserve um tempo<br />para <em>você.</em></h2>
              <p>Um acessório pensado para acompanhar seus momentos de descanso e bem-estar.</p>
              <label className="quantity-label" htmlFor="quantity">Quantidade</label>
              <div className="quantity-control"><button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Diminuir quantidade">−</button><output id="quantity" aria-live="polite">{quantity}</output><button onClick={() => setQuantity((q) => Math.min(10, q + 1))} aria-label="Aumentar quantidade">＋</button></div>
              <button className="primary-btn offer-btn" onClick={() => window.alert("Configure aqui o link de compra ou checkout da NewProducts.")}>Tenho interesse <Arrow /></button>
              <small className="offer-footnote">Consulte disponibilidade, preço e condições de compra.</small>
            </div>
          </div>
        </section>

        <section className="faq section-wrap" id="faq">
          <div className="faq-heading"><div className="eyebrow"><span /> PERGUNTAS FREQUENTES</div><h2>Ficou com<br /><em>dúvidas?</em></h2><p>Reunimos algumas informações para ajudar você a conhecer melhor o produto.</p></div>
          <div className="faq-list">
            {faqs.map((faq, index) => <article className={openFaq === index ? "faq-item open" : "faq-item"} key={faq.q}>
              <button onClick={() => setOpenFaq(openFaq === index ? null : index)} aria-expanded={openFaq === index}><span>{faq.q}</span><i>{openFaq === index ? "−" : "+"}</i></button>
              {openFaq === index && <p>{faq.a}</p>}
            </article>)}
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand" href="#inicio">new<span>products</span><i>.</i></a>
        <p>Mais praticidade para o seu dia a dia.</p>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} NewProducts. Todos os direitos reservados.</span><a href="#inicio">Voltar ao topo ↑</a></div>
      </footer>
    </div>
  );
}

export default App;
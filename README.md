# NewProducts — Massageador

Landing page original em HTML, CSS e JavaScript, com modelo 3D procedural em Three.js, animações de rolagem e interação por arraste.

## Executar localmente

```bash
npm install
npm run dev
```

## Build de produção

```bash
npm run build
npm run preview
```

O Vite usa o `index.html` da raiz como entrada. Os arquivos `style.css`, `model.js` e `app.js` são carregados pela página. O Three.js é carregado pela CDN.

## Antes de publicar

- Adicionar a foto oficial do produto como `produto.png` na raiz (a página oculta a área da foto se o arquivo não existir).
- Preencher preço, preço anterior, parcelas e link de checkout no objeto `CONFIG` no início de `app.js`.
- Conferir as informações e as condições comerciais antes de anunciar.

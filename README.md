# Catálogo online: demonstração Carvalho Labs

Site estático (HTML, CSS e JavaScript puros) com catálogo, carrinho e envio do pedido pelo WhatsApp.

## Como personalizar para um cliente
Abra `script.js` e edite o bloco `CONFIG` e a lista `PRODUCTS` no topo do arquivo:
- `storeName`: nome da loja
- `whatsapp`: número com código do país e DDD, só dígitos (ex.: `5511999999999`)
- `PRODUCTS`: nome, categoria, preço, cor do cartão e tamanhos de cada produto

## Como publicar no GitHub Pages
1. Crie um repositório e envie estes arquivos para a raiz.
2. Em **Settings > Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.
3. Aguarde alguns minutos: o link aparece na mesma tela.

## Estrutura
- `index.html`: estrutura da página
- `style.css`: visual
- `script.js`: catálogo, carrinho e mensagem do WhatsApp
- `assets/`: logo da Carvalho Labs

# MEND — portfólio

Portfólio de **Henrique Mendelini Elvira** · *Design & Illustration*.

Site estático (HTML, CSS e JavaScript puros, sem etapa de build), pronto para o GitHub Pages.

## Páginas

| Arquivo | O que é |
| --- | --- |
| `index.html` | Landing page: herói com o logo que se monta, sobre, habilidades, caixa de ferramentas arrastável, a marca, gancho dos trabalhos e chamada para contato. |
| `trabalhos.html` | Trabalhos em camadas: cada projeto é uma folha que sobe por cima da anterior ao rolar. |
| `contato.html` | Formulário funcional (via [FormSubmit](https://formsubmit.co)) + contatos diretos. |
| `processo.html` | "Em breve": o processo de criação da marca. |

## Estrutura

```
assets/
  css/tokens.css      ← cores, tipografia, espaços (gerado do design system)
  css/components.css  ← botões, títulos em par, etiquetas, molduras, campos…
  css/site.css        ← layout das páginas
  js/main.js          ← comum: menu, header, revelações, paralaxe, cursor que desenha
  js/home.js          ← landing: logo que segue o mouse, física das ferramentas, paleta
  js/trabalhos.js     ← camadas e trilho lateral
  js/contato.js       ← validação e envio do formulário
  img/                ← logos e ícones da marca em SVG
```

## Editando o conteúdo

- Textos marcados com **sublinhado amarelo** (`class="todo"`) são provisórios: troque e remova a classe.
- **Foto:** em `index.html`, procure "Sua foto aqui" e troque o bloco por `<img src="assets/img/henrique.jpg" alt="…">`.
- **Trabalhos:** em `trabalhos.html`, cada `<section class="layer">` é um projeto. A cor de fundo é `--lc` no atributo `style`.
- **Movimento:** tudo respeita "reduzir movimento" do sistema operacional.

## Formulário de contato

Usa o FormSubmit para enviar ao e-mail `mend_designstudio@gmail.com` (troque em `assets/js/contato.js` e no `action` do formulário, se mudar).
**Na primeira mensagem enviada, o FormSubmit manda um e-mail de ativação para esse endereço — clique em "Activate Form" uma vez.** Depois disso, as mensagens chegam normalmente.

## Fonte

A marca usa Gilroy (comercial). O site usa **Outfit** (Google Fonts) como substituta. Com a licença webfont da Gilroy, adicione os arquivos e troque `--font-sans` em `tokens.css`.

## Publicar no GitHub Pages

Settings → Pages → *Deploy from a branch* → `main` / `(root)`.

# ofhs.com.br

Site pessoal de Raquel Lemos, publicado pelo GitHub Pages no domínio `ofhs.com.br`.

## Como o site é organizado

| Arquivo | O que é | Edita direto? |
|---|---|---|
| `site.js` | Todos os textos (PT, EN, ES, no objeto `T`) e o comportamento da página | Sim |
| `_build/template.html` | Layout e estilos da página | Sim |
| `_build/build.js` | Gera as páginas finais a partir dos dois arquivos acima | Raramente |
| `index.html`, `en/index.html`, `es/index.html`, `sitemap.xml`, `llms.txt` | Páginas geradas, com o texto já dentro do HTML | **Não**: são sobrescritas |
| `retrato.jpg` | Retrato, já sem metadados (EXIF) | Só para trocar a foto |
| `og-pt.jpg`, `og-en.jpg`, `og-es.jpg` | Imagens de prévia dos links (1200x627), geradas por `node _build/og.js` (precisa do Playwright) | Não: gere de novo se mudar o título ou a foto |

As páginas saem prontas, com todo o texto no HTML, para que qualquer buscador (Google, Bing, DuckDuckGo, buscadores com IA) e as prévias do LinkedIn e do WhatsApp leiam o conteúdo sem precisar rodar JavaScript.

## Para mudar um texto ou o layout

1. Edite `site.js` (textos) ou `_build/template.html` (layout).
2. Gere as páginas de novo, na raiz do repositório (precisa só do Node.js, sem instalar nada):

   ```sh
   node _build/build.js
   ```

3. Faça o commit de tudo, inclusive das páginas geradas.

Se pular o passo 2, o site continua mostrando o texto antigo.

## Idiomas

- `/` em português, `/en/` em inglês, `/es/` em espanhol. Cada versão tem URL própria e aparece separada nos buscadores.
- O seletor PT/EN/ES leva para a versão escolhida e guarda a preferência. Na próxima visita à página inicial, a pessoa vai direto para o idioma que escolheu. Links diretos para `/en/` e `/es/` sempre abrem no idioma do link.

## Pedido de CV

O CV não fica para download. Em "Solicitar CV", na seção de contato, a pessoa informa nome, e-mail, empresa e posição; o botão abre o e-mail dela com um pedido pronto para você. Nada passa por serviço externo nem fica guardado no site.

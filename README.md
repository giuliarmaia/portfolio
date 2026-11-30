# Portfólio — Giulia Maia

Primeira versão funcional do portfólio em HTML, CSS e JavaScript.

## Arquivos
- `index.html`: estrutura das páginas e seções.
- `styles.css`: identidade visual responsiva.
- `script.js`: navegação, carregamento do conteúdo e páginas de projeto.
- `content/site.json`: textos e contatos.
- `content/projects.json`: projetos por categoria.
- `assets/giulia-avatar.png`: avatar recortado.

## Personalização antes de publicar
1. Abra `content/site.json` e substitua `seuemail@exemplo.com` pelo e-mail profissional correto.
2. Revise o texto de apresentação e a seção Sobre.
3. Troque as capas de demonstração pelos arquivos reais e atualize os caminhos em `content/projects.json`.
4. Remova ou substitua os projetos de exemplo antes de publicar.

## Testar localmente
Abra a pasta no VS Code e use a extensão Live Server, ou rode:
`python -m http.server 8000`
Depois acesse `http://localhost:8000`.

## Publicar gratuitamente
1. Crie um repositório público no GitHub.
2. Envie o conteúdo desta pasta para a raiz do repositório.
3. Em Settings > Pages, escolha Deploy from a branch, branch `main`, pasta `/root`.
4. Salve e aguarde a publicação.

## CMS
O arquivo `.pages.yml` é um ponto de partida para configurar o Pages CMS (pagescms.org) conectado ao repositório GitHub. A integração exige conectar sua conta GitHub e validar o esquema de conteúdo no painel. O CMS edita os arquivos JSON; o site lê `content/site.json` e `content/projects.json`.

**Importante:** este é um primeiro protótipo. Antes da publicação definitiva, precisamos validar o fluxo do CMS e autenticação, revisar o arquivo de configuração com a interface atual do Pages CMS e inserir seus projetos e contatos reais.

# Script Studio — PWA

Primeira versão funcional de protótipo para celular.

## Como testar
1. Extraia a pasta `ScriptStudio_PWA`.
2. Publique os arquivos em um host HTTPS estático (por exemplo, GitHub Pages).
3. Abra o endereço no Chrome do Android.
4. Use o menu do Chrome → **Adicionar à tela inicial** ou **Instalar app**.

Service workers e instalação PWA exigem HTTPS (ou localhost). Abrir `index.html` diretamente como arquivo não habilita a instalação/offline.

## Recursos incluídos
- Biblioteca em grade.
- Pastas e subpastas (pasta criada dentro da pasta aberta).
- Criar roteiros, renomear, excluir e mover para uma pasta.
- Capas personalizadas.
- Editor de tela livre com blocos de texto e imagens arrastáveis.
- Negrito e título H1.
- Salvamento local automático no navegador.
- Cache básico para abrir offline após a primeira visita.

## Limitações desta versão
- Os dados ficam no armazenamento local do navegador/dispositivo. Não há sincronização em nuvem.
- Imagens são comprimidas para reduzir espaço, mas muitas imagens podem ocupar bastante armazenamento.
- A movimentação de blocos é básica; o texto não flui automaticamente ao redor das imagens nesta primeira versão.
- O protótipo ainda precisa de testes em diferentes aparelhos e navegadores.
- Para evitar perder dados, faça cópias/exportações antes de limpar os dados do navegador. A exportação ainda não está implementada.

## Personalização
Edite `styles.css`, `app.js`, `index.html` e `manifest.webmanifest`.

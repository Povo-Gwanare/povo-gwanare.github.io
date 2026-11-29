# Painel de administração do Povo Gwanaré

## Acesso
Entre em https://app.pagescms.org/ e escolha "Sign in with GitHub". Autorize o Pages CMS a acessar a organização **Povo-Gwanare** e o repositório **povo-gwanare.github.io**. Se o repositório não aparecer, abra a instalação do Pages CMS nas configurações da sua conta/organização GitHub e habilite esse repositório.

## O que editar
- **Geral do site e imagens**: textos principais da página inicial, e-mail, Instagram, logo, fotografia principal, foto e biografia do autor.
- **Dicionário · verbetes e correções**: use "Add item" para criar uma operação de adicionar, corrigir ou excluir. O arquivo original com os 11.411 verbetes permanece preservado. As operações são aplicadas pelo site por cima da base.
- **Páginas · adicionar novos blocos de conteúdo**: permite acrescentar uma seção nova a qualquer página sem editar HTML. Escolha a página, marque para publicar, informe título e texto.
- **Páginas do site · editor avançado**: abre o HTML da página. É para ajustes estruturais; prefira os campos e blocos acima para alterações editoriais comuns.

## Como adicionar um verbete
1. Abra "Dicionário · verbetes e correções" e clique em "Add item".
2. Em "Operação", escolha "Adicionar verbete".
3. Selecione a direção correta: Tupyjó → Português ou Português → Tupyjó.
4. Preencha palavra, classe gramatical (se houver), definição/tradução e página da obra (se souber).
5. Salve. O Pages CMS cria um commit; o GitHub Pages publica a atualização automaticamente depois do processamento.

## Como corrigir um verbete
1. Pesquise a palavra no site para copiar a grafia atual.
2. No painel, adicione um item com operação "Corrigir verbete existente".
3. Escolha a mesma direção e informe a palavra atual no campo "Palavra atual".
4. Preencha apenas os campos que deseja alterar. Se a palavra aparece mais de uma vez, informe também a definição atual para identificar exatamente o registro.
5. Salve.

## Como excluir um verbete
Adicione um item com operação "Excluir verbete", direção e palavra atual. Se houver duplicatas, use também "Definição atual".

## Como acrescentar informação a uma página
Abra "Páginas · adicionar novos blocos de conteúdo", clique em "Add item", escolha a página, título e texto. O texto é simples, com parágrafos separados por uma linha em branco. Marque "Publicar este bloco?" e salve.

## Colaboradores
No plano gratuito, você pode convidar colaboradores por e-mail pelo menu Collaborators do projeto; eles não precisam ter conta no GitHub. O plano Pro é necessário para criar funções personalizadas e restringir permissões por página, coleção ou branch. Como o conteúdo do repositório é público, não use o painel para guardar dados privados.

## Imagens
No campo de imagem, escolha um arquivo existente ou envie uma nova imagem pela biblioteca. O CMS guarda a nova imagem na pasta assets do repositório e atualiza o campo de configuração.

## Publicação e segurança
Cada salvamento é um commit no GitHub. O Pages CMS não publica o site por conta própria; o GitHub Pages publica com base no repositório. O repositório é público, portanto os conteúdos do site e os arquivos editoriais nele armazenados também são públicos. Não coloque senhas, dados privados ou anotações confidenciais no painel. O campo de observação editorial não aparece no site, mas fica armazenado em um repositório público: não use para informação sensível.

## Regra de grafia
O título institucional deve continuar **Povo Gwanaré**. Nos textos editoriais, preserve **Guanaré** de acordo com a regra do projeto. Não altere o título do projeto ao editar conteúdos.

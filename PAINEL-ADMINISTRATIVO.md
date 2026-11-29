# Painel administrativo do Povo Gwanaré

## Acesso
Entre em https://app.pagescms.org/ e escolha "Sign in with GitHub". Abra a organização **Povo-Gwanare** e o repositório **povo-gwanare.github.io**. Se a configuração parecer antiga, feche a aba do CMS e abra novamente o projeto para recarregar o arquivo `.pages.yml`.

## Adicionar verbetes ao dicionário
1. No menu do Pages CMS, abra **Dicionário · adicionar verbetes**.
2. Clique em **Adicionar verbete** ou **New entry**.
3. Em **Sentido do dicionário**, escolha:
   - **Tupyjó → Português**: a palavra será em Tupyjó e o significado/tradução em português.
   - **Português → Tupyjó**: a palavra será em português e o significado/tradução em Tupyjó.
4. Preencha **Palavra** e **Significado / tradução**. A classe gramatical e a página da obra são opcionais.
5. Salve/publice a entrada. O Pages CMS cria um commit no GitHub.
6. Depois que a publicação do GitHub Pages terminar, o novo verbete aparecerá na pesquisa do site. No celular, atualize a página; se necessário, feche e abra novamente o navegador.

Cada verbete é guardado em um arquivo JSON próprio na pasta `data/dictionary-entries`. O site consulta essa pasta e acrescenta os registros à base original sem reescrever os 11.411 registros do dicionário principal.

## Como corrigir ou retirar um novo verbete
Abra **Dicionário · adicionar verbetes**, localize a entrada na lista e edite-a para corrigir os campos. Para removê-la, use a opção de excluir a entrada. A remoção de um arquivo criado nessa coleção retira somente esse acréscimo; não apaga verbetes da obra-base.

## Importante sobre verbetes que já fazem parte da obra
A coleção foi desenhada para cadastrar novos registros sem alterar a base original. Não use a função de excluir uma entrada dessa coleção para tentar excluir um registro original da obra, pois ela só remove cadastros adicionais. Correções ou exclusões da base original exigem uma operação editorial separada.

## Geral do site e imagens
Em **Geral do site e imagens**, altere os textos configurados da página inicial, o e-mail, Instagram, logotipo, fotografia principal, foto e biografia do autor.

## Páginas · adicionar novos blocos de conteúdo
Use essa área para acrescentar uma nova seção a uma página. Escolha a página, marque para publicar e informe título e texto. Os blocos são acrescentados ao final do conteúdo já existente.

## Páginas do site · editor avançado
Esta seção permite editar o HTML integral das páginas. Use apenas para alterações estruturais. Para atualizações comuns, prefira os campos e blocos do CMS.

## Colaboradores
Os colaboradores autorizados no Pages CMS podem preencher os formulários e salvar alterações no repositório. Como o repositório do site é público, os conteúdos cadastrados também ficam públicos. Não salve senhas, dados pessoais privados nem notas confidenciais no painel.

## Regra de grafia
O título institucional e a marca devem continuar **Povo Gwanaré**. Nos textos editoriais, preserve **Guanaré** quando essa for a grafia apresentada na obra original.

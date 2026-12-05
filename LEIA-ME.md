# Jogos da Kira: como pôr online (grátis)

Segue por ordem. Os nomes dos botões nos painéis podem mudar um pouco.

## Passo 1: publicar o site (GitHub + Cloudflare Pages)
1. Cria conta em github.com e um repositório novo, por exemplo `jogos-da-kira`.
2. Carrega **o conteúdo** desta pasta para o repositório (o `index.html` fica na raiz; mantém as pastas).
3. Cria conta em dash.cloudflare.com > Workers & Pages > Create > Pages > Connect to Git.
4. Escolhe o repositório. Framework: None. Build command: vazio. Output directory: `/`.
5. Ficas com um endereço `https://NOME.pages.dev`. Guarda-o.

Usa a ligação ao Git: arrastar ficheiros para o painel não ativa o aviso de live.

## Passo 2: aviso de live
1. Em dev.twitch.tv/console, regista uma aplicação (a conta precisa de 2FA ativo).
   - OAuth Redirect URL: o endereço de callback do Supabase (passo 3); se ainda não o tens, usa o endereço do site e acrescenta o outro depois.
2. Copia o Client ID e cria um Client Secret.
3. No Cloudflare, no teu projeto > Settings > Variables and Secrets, cria:
   - `TWITCH_CLIENT_ID`
   - `TWITCH_CLIENT_SECRET` (tipo Secret)
4. Faz um novo deploy. `https://NOME.pages.dev/api/live` deve mostrar `{"live":false}` ou `true`.

## Passo 3: login e ranking (Supabase)
1. Cria um projeto grátis em supabase.com.
2. SQL Editor: cola o ficheiro `supabase/schema.sql` e carrega em Run.
3. Authentication > URL Configuration: em Site URL e Redirect URLs mete `https://NOME.pages.dev/`.
4. Authentication > Providers > **Twitch**: ativa, cola o Client ID e Secret da Twitch. Copia o Callback URL que lá aparece e adiciona-o na aplicação da Twitch.
5. Authentication > Providers > **Discord**: em discord.com/developers cria uma aplicação, em OAuth2 adiciona o mesmo Callback URL e cola o Client ID e Secret no Supabase.
6. Em Project Settings > API, copia o Project URL e a chave **publishable / anon** para o `config.js`. Faz commit.

**Nunca** ponhas o Client Secret nem a chave `service_role` / `secret` nos ficheiros do site.

## Amigos e notificações
Funcionam depois do passo 3. Se já tinhas corrido o `schema.sql` antigo, corre o novo.
- Botão **Amigos**: procurar por nome ou código e enviar pedido (também dá para adicionar na tabela do ranking).
- **Sininho**: aceitar ou recusar pedidos e ver novidades (pedido aceite, amigo ultrapassou-te).
- As notificações atualizam a cada 30 segundos, com o site aberto.
- Quem tem sessão iniciada pode ser encontrado pelo nome por outros utilizadores com sessão.

## Instalar como app
- Android (Chrome): menu > Instalar aplicação.
- iPhone (Safari): Partilhar > Adicionar ao ecrã principal.

## A saber
- O projeto grátis do Supabase pausa após 1 semana sem atividade; reativa-se no painel.
- As pontuações são calculadas no browser, por isso é possível fazer batota. O servidor só recusa valores impossíveis.
- O ranking mostra o nome da conta Twitch/Discord, e o Supabase guarda o email da conta. Avisa a comunidade.
- Conquistas e XP ficam guardados em cada aparelho.
- No ranking do Wordle conta a melhor pontuação (6 = acertar à primeira).

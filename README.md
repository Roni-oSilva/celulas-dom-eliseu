# Encontre sua Célula — Igreja do Evangelho Pleno

Plataforma web para as pessoas de Dom Eliseu – PA encontrarem uma célula perto de casa e falarem com a liderança.

**Stack:** React 18 · TypeScript · Vite · Tailwind CSS · componentes no estilo shadcn/ui · Framer Motion · Leaflet + OpenStreetMap · Supabase (banco, login e fotos) · Lucide Icons.

---

## O que tem

**Site público**
- `/` — Home com topo animado, seção "Mais do que um encontro, uma família", estatísticas automáticas, "Como funciona", chamada para a célula ideal e CTA.
- `/mapa` — Mapa interativo com busca, filtros (bairro, dia, horário, público, faixa etária), **"Perto de mim"** (só pede a localização depois de o visitante tocar e confirmar, com a opção de escolher o bairro ou digitar o endereço), marcador especial da igreja e card de cada célula sem sair do mapa. No celular, a lista e o card abrem num painel que desliza de baixo.
- `/celula-ideal` — Recomendação em 4 passos (bairro, dia, horário, perfil). Ordena por compatibilidade e distância e mostra uma mensagem acolhedora com o contato da igreja quando nenhuma célula combina.
- `/celula/:id` — Página completa da célula com foto, mapa, WhatsApp, rota e compartilhamento.

**Painel** (`/admin`, só para administradores)
- Dashboard: total de células, ativas, bairros, visualizações do mapa, cliques em contato e em rota, gráfico de 30 dias, células mais procuradas e cadastros incompletos.
- Células: cadastrar, editar, excluir, ativar/desativar, enviar foto, marcar o local no mapa (busca de endereço, clique no mapa, arrastar o pino ou "Estou aqui") e ver a prévia de como a célula aparece no mapa.
- Igreja: nome, endereço, telefone, WhatsApp, Instagram, horários de culto, logo e localização fixa da sede.

**Privacidade:** o WhatsApp do líder só fica público quando o administrador marca **"O líder autorizou divulgar o WhatsApp"**. Sem essa autorização, o número fica só no banco e o botão "Quero participar" leva ao WhatsApp da igreja. O bloqueio acontece no próprio banco (view `public_cells`), não só na tela.

**Células cadastradas:** as 27 células enviadas pela igreja estão em `src/data/seed.ts` (encontros às quintas, 19h30). As coordenadas foram buscadas no OpenStreetMap pela rua, sem o número da casa, então os pinos são aproximados. Seis endereços não foram encontrados e aparecem como "localização a confirmar" até alguém marcar o local no painel. Ao configurar o Supabase, rode também `supabase/seed.sql` para levar essas células ao banco.

**Mapa:** visual no estilo Apple Maps, feito com o OpenFreeMap (gratuito e sem chave), sem pontos de interesse nem aeroporto. Se ele não carregar, o site usa o OpenStreetMap.

---

**Animações:** transição suave entre páginas; topo da home com fundo pontilhado e brilhos que acompanham o mouse e a rolagem; faixa com os valores da igreja (Comunhão, Acolhimento, Unidade…); títulos que surgem palavra por palavra; cards com brilho que segue o cursor; linha do “Como funciona” que se desenha na rolagem; pinos que “caem” no mapa; botões com brilho e efeito magnético; barra de progresso de leitura. Quem ativou “reduzir movimento” no celular ou no computador vê o site sem animações.

## 1. Rodar no computador

```bash
npm install
npm run dev
```

Abra http://localhost:5173.

Sem o Supabase configurado, o site roda em **modo local de teste**: o painel funciona por inteiro, mas os dados ficam só naquele navegador. Na primeira entrada em `/admin`, você cria uma senha local. Use esse modo só para testar.

## 2. Configurar o Supabase (para publicar de verdade)

1. Crie um projeto em https://supabase.com.
2. Vá em **SQL Editor → New query**, cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**. Isso cria as tabelas, as regras de segurança (RLS), a view pública e o bucket de fotos `media`.
3. Em **Authentication → Users → Add user**, crie o usuário administrador (e-mail e senha).
4. No SQL Editor, rode o comando abaixo trocando o e-mail:
   ```sql
   insert into public.admins (user_id, role)
   select id, 'admin' from auth.users where email = 'seu-email@exemplo.com';
   ```
5. Copie `.env.example` para `.env` e preencha com os dados de **Project Settings → API**:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
6. Rode `npm run dev` de novo e entre em `/admin` com o e-mail e a senha.

> Recomendado: em **Authentication → Providers → Email**, desative "Allow new users to sign up" para que ninguém crie conta por conta própria. Mesmo que alguém crie, a pessoa não consegue alterar nada se não estiver na tabela `admins`.

## 3. Primeiros passos no painel

1. **Igreja** → envie a logo, preencha o WhatsApp e marque a localização da sede no mapa. Salve.
2. **Nova célula** → preencha os dados e marque o local. Ela aparece no mapa na hora.
3. Para pausar uma célula sem apagar, use o botão de ativar/desativar.

## 4. Publicar na Vercel

1. Suba o projeto para o GitHub.
2. Na Vercel: **New Project →** escolha o repositório (o framework Vite é detectado sozinho).
3. Em **Environment Variables**, adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
4. Deploy. O `vercel.json` já cuida das rotas (`/mapa`, `/admin` etc.).

---

## Estrutura

```
src/
  components/
    admin/LocationPicker.tsx   seletor de local (busca, clique, arrastar)
    home/                      mapa do hero e contador animado
    layout/                    cabeçalho, rodapé, logo
    map/                       mapa base, ícones, card da célula, filtros, "perto de mim"
    ui/                        botão, campos, chips, diálogos (estilo shadcn/ui)
  hooks/                       dados públicos, login do admin, toasts
  lib/
    api.ts                     acesso a dados (Supabase ou modo local)
    match.ts                   filtros e recomendação
    geo.ts                     busca de endereço (Nominatim/OSM) e geolocalização
  pages/                       páginas públicas e do painel
supabase/schema.sql            banco, RLS, view pública e storage
```

## Observações

- **Mapa:** usa os blocos padrão do OpenStreetMap, que são gratuitos para uso moderado. Se o tráfego crescer muito, troque a URL do `TileLayer` em `src/components/map/BaseMap.tsx` por um provedor como MapTiler, Stadia ou Mapbox.
- **Busca de endereço:** usa o Nominatim (OSM). Ruas de cidades menores às vezes não estão cadastradas lá. Nesse caso, basta clicar no mapa para marcar o local.
- **Estatísticas:** contam visualizações do mapa, células abertas, cliques em contato e rota, buscas e uso do "perto de mim". O sistema não grava nenhuma localização nem dado pessoal do visitante.
- O ponto central de Dom Eliseu em `src/lib/utils.ts` serve só para enquadrar o mapa quando ainda não há nada cadastrado.

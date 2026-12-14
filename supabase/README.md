# Supabase

Esta pasta reserva o lugar das migrations e, nas fases seguintes, das Edge Functions.

O cliente do aplicativo fica em `src/lib/supabase` e recebe somente a URL e a chave publicável do projeto exclusivo.

Nesta etapa:

- a URL e a chave publicável ficam no `.env` local, ignorado pelo Git;
- não há SQL clínico;
- nenhuma migration foi aplicada;
- nenhuma tabela, usuário ou bucket foi criado por este aplicativo;
- a chave `service_role` não deve ser copiada para o app.

O diretório `supabase/migrations` permanece vazio de propósito.

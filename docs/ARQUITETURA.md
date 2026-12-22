# Arquitetura

## Decisão atual

O aplicativo é **React Native com Expo SDK 58, TypeScript e Expo Router**. As rotas ficam em `src/app/`. Componentes, hooks e regras ficam fora dessa pasta.

O cliente Supabase fica em `src/lib/supabase`, limitado à URL e à chave publicável do projeto exclusivo `bxqgbsunyphlfbcmmrki`. O cliente recusa `sb_secret_` e `service_role`. Tabelas clínicas, Storage privado e Edge Functions continuam fora da Fase 2.

A autenticação, a sessão e o vínculo com a clínica são reais. Pacientes, prontuário, fotos, termos e assinaturas da Fase 2 são composição visual com dados fictícios.

## Por que esta forma

- Expo Router coloca as rotas em arquivos e evita uma configuração paralela.
- `Stack.Protected` separa entrada, bloqueio, indisponibilidade e área autenticada.
- TypeScript estrito cobre sessão, configuração pública e layout.
- O layout muda pelo lado menor: abaixo de 768 dp é celular; a partir de 768 dp é tablet.
- SQLite clínico não está instalado. Sem cifra e gestão de chaves, rascunho clínico não é gravado no aparelho.
- A prova Autentique permanece em `scripts/autentique-poc/`. O aplicativo não importa essa pasta.

## Fluxo atual

```text
src/app/_layout.tsx
  -> AuthProvider
    -> confirma sessão e vínculo com a clínica
    -> Stack.Protected
      -> /entrar, /recuperar-senha
      -> /acesso-bloqueado
      -> /indisponivel
      -> (app) com cinco abas
```

A sessão nativa usa SecureStore com `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. Na web de desenvolvimento a sessão usa o armazenamento local do navegador.

## Árvore

```text
src/app/                  rotas do Expo Router
src/components/v2/        Início, perfil, login e lockup Clinical Minimal
src/components/clinical/  vistas que recebem modelos tipados
src/components/demonstracao/  composição visual ainda usada pelas rotas autenticadas
src/components/ui/        peças do Design System
src/components/shell/     barra inferior e trilho do tablet
src/features/auth/        sessão, papéis e recuperação desligada
src/features/clinical/    caminhos e modelos
src/features/demonstracao/  fixtures e apresentadores
src/lib/                  layout e cliente Supabase
tests/                    testes unitários
docs/                     produto, arquitetura, requisitos e auditoria
scripts/autentique-poc/   prova isolada da Fase 1.5
supabase/migrations/      identidade e vínculo com clínica, sem dado clínico
```

## O que já existe

- Login, sessão, papéis e proteção de rotas.
- Frontend autenticado completo da Fase 2, com dados fictícios.
- Cliente Supabase público, sem persistência clínica.

## O que continua plano

- Cadastro real de paciente e responsável, com RLS.
- Anamnese, evolução, procedimento, lote, odontograma e mapa ligados ao banco.
- Foto em Storage privado.
- Termo, OTP, assinatura e Autentique no produto, depois da Fase 4.5.
- PDF, SHA-256, QR e auditoria real.
- Rascunho offline cifrado.

## Limites conscientes

- Não foram geradas as pastas `ios/` e `android/`. O Expo as produz por prebuild quando houver build nativo.
- O bundle Android e o bundle iOS podem ser gerados localmente. Isso não substitui teste em aparelho.
- Shadcn UI e Radix não se aplicam a este aplicativo React Native.
- pnpm é o único gerenciador. O Metro sobe na porta 3000.

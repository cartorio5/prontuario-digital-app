# Serviços

O cliente inicial do Supabase fica em `src/lib/supabase`. Esta pasta continua reservada para serviços desacoplados de autenticação, prontuário, armazenamento e sincronização. Ainda não há serviço clínico aqui.

Nenhum serviço daqui pode receber a chave `service_role`. Consultas clínicas sensíveis, quando existirem, passam por validação no servidor, não por acesso direto e irrestrito no aplicativo.

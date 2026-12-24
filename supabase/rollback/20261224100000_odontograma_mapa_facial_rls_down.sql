-- Desfaz somente o bloco 4 da Fase 3.
-- Recusa o rollback se já existir marca de odontograma ou nota de mapa facial.

do $$
begin
  if current_user in ('anon', 'authenticated', 'authenticator', 'service_role') then
    raise exception 'rollback nao pode rodar com o papel do aplicativo';
  end if;

  if (to_regclass('public.odontograma_marcas') is not null and exists (select 1 from public.odontograma_marcas))
     or (to_regclass('public.mapa_facial_notas') is not null and exists (select 1 from public.mapa_facial_notas)) then
    raise exception 'rollback recusado porque ja existe registro visual';
  end if;
end
$$;

drop function if exists public.registrar_nota_mapa_facial(uuid, uuid, text, text, boolean);
drop function if exists public.registrar_marca_odontograma(uuid, uuid, text, text, boolean);
drop trigger if exists mapa_facial_proteger on public.mapa_facial_notas;
drop trigger if exists odontograma_proteger on public.odontograma_marcas;
drop table if exists public.mapa_facial_notas;
drop table if exists public.odontograma_marcas;
drop function if exists private.proteger_esquema_visual();

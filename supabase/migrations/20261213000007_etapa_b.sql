-- Etapa (b): conversão gramas ↔ beads na view de cores e custo médio dos acabamentos.

-- v_cor_estoque ganha a coluna beads_por_grama (efetiva: da cor ou do padrão do tamanho)
create or replace view beads.v_cor_estoque with (security_invoker) as
select c.id as cor_id, c.loja_id, c.nome, c.hex, c.marca, c.tamanho,
       coalesce(m.saldo, 0) as estoque_beads,
       round(coalesce(m.saldo, 0) / coalesce(c.beads_por_grama,
             case c.tamanho when '5mm' then cfg.beads_por_grama_5mm else cfg.beads_por_grama_2_6mm end), 1) as estoque_g,
       coalesce(p.valor / nullif(p.qtd, 0), 0) as custo_por_bead,
       c.estoque_minimo,
       coalesce(m.saldo, 0) < c.estoque_minimo as estoque_baixo,
       coalesce(c.beads_por_grama,
                case c.tamanho when '5mm' then cfg.beads_por_grama_5mm else cfg.beads_por_grama_2_6mm end) as beads_por_grama,
       c.codigo_fabricante,
       c.ativo
from beads.cor c
join beads.configuracao cfg on cfg.loja_id = c.loja_id
left join (select cor_id, sum(qtd) saldo from beads.movimento_bead group by cor_id) m on m.cor_id = c.id
left join (select cor_id, sum(valor_pago) valor, sum(qtd_beads) qtd from beads.compra_bead group by cor_id) p on p.cor_id = c.id;

-- Custo unitário do acabamento = média ponderada das compras (mesma regra das beads)
create function beads.tg_acabamento_custo() returns trigger
language plpgsql set search_path = '' as $$
declare v_id bigint := coalesce(new.acabamento_id, old.acabamento_id);
begin
  if coalesce(new.origem, old.origem) <> 'compra' then return null; end if;
  update beads.acabamento a
     set custo_unitario = s.custo
    from (select sum(valor_pago) / nullif(sum(qtd), 0) as custo
            from beads.movimento_acabamento
           where acabamento_id = v_id and origem = 'compra' and valor_pago is not null) s
   where a.id = v_id and s.custo is not null;
  return null;
end $$;

create trigger acabamento_custo
after insert or update or delete on beads.movimento_acabamento
for each row execute function beads.tg_acabamento_custo();

-- Compras de acabamento com preço unitário (histórico com link do anúncio)
create view beads.v_compra_acabamento with (security_invoker) as
select m.id, m.loja_id, m.acabamento_id, a.nome as acabamento, m.data, m.qtd, m.valor_pago,
       round(m.valor_pago / nullif(m.qtd, 0), 4) as preco_unit, m.link_anuncio
from beads.movimento_acabamento m join beads.acabamento a on a.id = m.acabamento_id
where m.origem = 'compra';

grant select on beads.v_compra_acabamento to authenticated;
revoke execute on function beads.tg_acabamento_custo() from public, anon;

-- =====================================================================
-- CÉLULAS ENVIADAS PELA IGREJA (dez/2026) — rode DEPOIS do schema.sql
-- Encontros às quintas, 19h30. Coordenadas aproximadas (rua), buscadas no OpenStreetMap.
-- latitude/longitude null = localização a confirmar no painel.
-- =====================================================================

insert into public.cells
  (name, neighborhood, address, reference_point, latitude, longitude, location_approx, leader_name, meeting_day, meeting_time, target_audience, age_group)
values
  ('Virtuosa', 'Centro', 'Rua Duque de Caxias, 32', null, -4.2864053, -47.5557095, true, 'Tuany', 4, '19:30', 'Mulheres', 'Jovens casadas e Adultas'),
  ('Nova Vida', 'Bartolomeu', 'Rua José de Alencar, 70', null, -4.3066902, -47.5528416, true, 'Natália', 4, '19:30', 'Mulheres', 'Jovens casadas e Adultas'),
  ('Leão de Judá', 'PDS', 'Rua Tiradentes, 262', null, -4.2863318, -47.5532088, true, 'Adjane', 4, '19:30', 'Mulheres', 'Adultas'),
  ('Uma Nova História', 'Centro', 'Rua Gonçalves Dias, 692', null, -4.2999479, -47.5523987, true, 'Adailton', 4, '19:30', 'Homens', 'Adultos'),
  ('Habitação', 'Liberdade', 'Rua Valdemar Henrique, 102', null, -4.3064603, -47.5510234, true, 'Kleiton', 4, '19:30', 'Homens', 'Adolescentes e Jovens'),
  ('Florescer', 'Centro', 'Rua Gonçalves Dias, 692', null, -4.3003079, -47.5521909, true, 'Simone', 4, '19:30', 'Crianças', 'Crianças'),
  ('Restituição', 'Centro', 'Rua Duque de Caxias, 802', null, -4.2865711, -47.5554812, true, 'Rita', 4, '19:30', 'Mulheres', 'Adultas e Senhoras'),
  ('Morada', 'Vitória', 'Rua Bragança, nº 14', null, -4.2800208, -47.5527128, true, 'Jackson', 4, '19:30', 'Homens', 'Jovens'),
  ('Fábrica de Campeões', 'Paricá', 'Rua Imbuia, quadra 12, lote 39, nº 1239', null, null, null, false, 'Maurin', 4, '19:30', 'Homens', 'Adultos'),
  ('IDE', 'Planalto', 'Rua Felinto Müller, 322', null, -4.3022008, -47.5590024, true, 'Lucas', 4, '19:30', 'Homens', 'Jovens'),
  ('Remanescente', 'Vitória', 'Rua São Francisco, nº 2', null, -4.2806993, -47.5533307, true, 'Jaíre', 4, '19:30', 'Homens', 'Adolescentes e Jovens'),
  ('Átrios do Senhor', 'Chinesa', 'Rua Jatobá, 131', null, -4.2896468, -47.5481109, true, 'Flávio', 4, '19:30', 'Homens', 'Adultos'),
  ('Ágape', 'Centro', 'Rua Duque de Caxias, nº 243', null, -4.2868395, -47.5555684, true, 'Carol', 4, '19:30', 'Mulheres', 'Adolescentes e Jovens'),
  ('Célula Débora', 'Bom Jardim', 'Rua Castro Alves, 593', null, -4.2849363, -47.5540695, true, 'Dulci', 4, '19:30', 'Mulheres', 'Adultas'),
  ('Parousia', 'Centro', 'Rua Duque de Caxias, nº 571', 'Portão vermelho, ao lado do Max Phone', -4.2868395, -47.5558506, true, 'Andrely', 4, '19:30', 'Mulheres', 'Jovens'),
  ('Metanoia', 'Esplanada', 'Rua Duque de Caxias, 311', null, -4.2865711, -47.5559378, true, 'Junior', 4, '19:30', 'Homens', 'Adolescentes e Jovens'),
  ('Célula Yahweh', 'Jardim Flor do Ipê', 'Avenida Antônio Jesus de Oliveira, nº 991', null, null, null, false, 'Diego', 4, '19:30', 'Homens', 'Jovens e Adultos'),
  ('À Espreita do Senhor', 'Eldorado 2', 'Eldorado 2, quadra 33, lote 15', null, null, null, false, 'Junior Oliveira', 4, '19:30', 'Homens', 'Jovens e Adultos'),
  ('Caminho de Emaús', 'Flor do Ipê', 'Avenida JK de Oliveira', 'Na Igreja do Evangelho Pleno', -4.3139481, -47.5541041, true, 'Iago', 4, '19:30', 'Crianças', 'Crianças'),
  ('Pérolas do Reino', 'Centro', 'Rua Gonçalves Dias, 692', null, -4.3003079, -47.5526065, true, 'Cícera', 4, '19:30', 'Crianças', 'Crianças'),
  ('Atalaias', 'Eldorado 1', 'Eldorado 1, quadra 12, lote 23', 'Próximo à Igreja Assembleia', null, null, false, 'Roberta', 4, '19:30', 'Mulheres', 'Jovens e Mulheres'),
  ('Enraizadas', 'Flor do Ipê', 'Avenida JK de Oliveira', 'Na Igreja do Evangelho Pleno, próxima à Câmara Municipal', -4.3139481, -47.5545197, true, 'Claudia Fernanda', 4, '19:30', 'Mulheres', 'Jovens'),
  ('Despertar', 'Chinesa', 'Rua Dom Pedro, nº 159', 'No fundo da oficina Papagaio Motos', -4.2866269, -47.5448501, true, 'Bianca', 4, '19:30', 'Mulheres', 'Jovens'),
  ('Colheita', 'Eldorado 1', 'Eldorado 1, quadra 08, lote 27', 'Próximo ao Carimbo', null, null, false, 'Leyla', 4, '19:30', 'Mulheres', 'Jovens adultas'),
  ('Redenção', 'Bartolomeu', 'Rua José Bartolomeu, nº 612', null, -4.3093465, -47.5396768, true, 'Abraão', 4, '19:30', 'Homens', 'Adultos'),
  ('Videira', 'Industrial', 'Rua Luís Gualberto Pimentel, nº 7', 'Atrás da Igreja ICEL', null, null, false, 'Pra. Izabelly', 4, '19:30', 'Mulheres', 'Jovens e adultas'),
  ('Renovo', 'Planalto', 'Rua Belém', 'Escola Ana Facheti, em frente ao Bita', -4.296843, -47.5614034, true, 'Samuel', 4, '19:30', 'Homens', 'Jovens');

-- Endereço da igreja (localização aproximada: Av. JK de Oliveira, Flor do Ipê). Ajuste no painel se precisar.
update public.churches
set address = 'Avenida JK de Oliveira, próxima à Câmara Municipal — Bairro Flor do Ipê, Dom Eliseu – PA',
    latitude = -4.3138281, longitude = -47.5543119;

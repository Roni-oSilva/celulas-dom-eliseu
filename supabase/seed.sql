-- =====================================================================
-- CÉLULAS ENVIADAS PELA IGREJA (dez/2026) — rode DEPOIS do schema.sql
-- Endereços exatamente como nas imagens. Encontros às quintas, 19h30.
-- A localização de cada uma é marcada no painel: Admin → Posicionar no mapa.
-- =====================================================================

insert into public.cells
  (name, neighborhood, address, leader_name, meeting_day, meeting_time, target_audience, age_group)
values
  ('Virtuosa', 'Centro', 'Rua Duque de Caxias, 32, Centro', 'Tuany', 4, '19:30', 'Mulheres', 'Jovens casadas e Adultas'),
  ('Nova Vida', 'Bartolomeu', 'Rua José de Alencar, 70, Bartolomeu', 'Natália', 4, '19:30', 'Mulheres', 'Jovens casadas e Adultas'),
  ('Leão de Judá', 'PDS', 'Rua Tiradentes, 262, PDS', 'Adjane', 4, '19:30', 'Mulheres', 'Adultas'),
  ('Uma Nova História', 'Centro', 'Gonçalves Dias, 692, Centro', 'Adailton', 4, '19:30', 'Homens', 'Adultos'),
  ('Habitação', 'Liberdade', 'Rua Valdemar Henrique, 102, Liberdade', 'Kleiton', 4, '19:30', 'Homens', 'Adolescentes e Jovens'),
  ('Florescer', 'Centro', 'Gonçalves Dias, 692, Centro', 'Simone', 4, '19:30', 'Crianças', 'Crianças'),
  ('Restituição', 'Centro', 'Rua Duque de Caxias, 802, Centro', 'Rita', 4, '19:30', 'Mulheres', 'Adultas e Senhoras'),
  ('Morada', 'Vitória', 'Rua Bragança, nº 14, Bairro Vitória', 'Jackson', 4, '19:30', 'Homens', 'Jovens'),
  ('Fábrica de Campeões', 'Paricá', 'Rua Imbuia, quadra 12, lote 39, Bairro Paricá, nº 1239', 'Maurin', 4, '19:30', 'Homens', 'Adultos'),
  ('IDE', 'Planalto', 'Felinto Müller, 322, Planalto', 'Lucas', 4, '19:30', 'Homens', 'Jovens'),
  ('Remanescente', 'Vitória', 'Rua Santa Francisco, nº 2, Bairro Vitória', 'Jaíre', 4, '19:30', 'Homens', 'Adolescentes e Jovens'),
  ('Átrios do Senhor', 'Chinesa', 'Rua Jatobá, 131, Chinesa', 'Flávio', 4, '19:30', 'Homens', 'Adultos'),
  ('Ágape', 'Centro', 'Rua Duque de Caxias, nº 243, Centro', 'Carol', 4, '19:30', 'Mulheres', 'Adolescentes e Jovens'),
  ('Célula Débora', 'Bom Jardim', 'Rua Castro Alves, 593, Bom Jardim', 'Dulci', 4, '19:30', 'Mulheres', 'Adultas'),
  ('Parousia', 'Centro', 'Rua Duque de Caxias, nº 571, Centro — Portão vermelho, ao lado do Max Phone', 'Andrely', 4, '19:30', 'Mulheres', 'Jovens'),
  ('Metanoia', 'Esplanada', 'Rua Duque de Caxias, 311, Esplanada', 'Junior', 4, '19:30', 'Homens', 'Adolescentes e Jovens'),
  ('Célula Yahweh', 'Jardim Flor do Ipê', 'Avenida Antônio Jesus de Oliveira, Bairro Jardim Flor do Ipê, nº 991', 'Diego', 4, '19:30', 'Homens', 'Jovens e Adultos'),
  ('À Espreita do Senhor', 'Elorado 2', 'Elorado 2, quadra 33, lote 15', 'Junior Oliveira', 4, '19:30', 'Homens', 'Jovens e Adultos'),
  ('Caminho de Emaús', 'Flor do Ypê', 'Avenida JK de Oliveira, próxima, Bairro Flor do Ypê, Igreja do Evangelho Pleno', 'Iago', 4, '19:30', 'Crianças', 'Crianças'),
  ('Pérolas do Reino', 'Centro', 'Gonçalves Dias, 692, Centro', 'Cícera', 4, '19:30', 'Crianças', 'Crianças'),
  ('Atalaias', 'Elorado 1', 'Elorado 1, quadra 12, lote 23, próximo à Igreja Assembleia', 'Roberta', 4, '19:30', 'Mulheres', 'Jovens e Mulheres'),
  ('Enraizadas', 'Flor do Ypê', 'Avenida JK de Oliveira, próxima à Câmara Municipal, Bairro Flor do Ypê, Igreja do Evangelho Pleno', 'Claudia Fernanda', 4, '19:30', 'Mulheres', 'Jovens'),
  ('Despertar', 'Chinesa', 'Bairro Chinesa, Rua Dom Pedro, nº 159, no fundo da oficina Papagaio Motos', 'Bianca', 4, '19:30', 'Mulheres', 'Jovens'),
  ('Colheita', 'Eldorado 1', 'Eldorado 1, quadra 08, lote 27, próximo ao Carimbo', 'Leyla', 4, '19:30', 'Mulheres', 'Jovens adultas'),
  ('Redenção', 'Bartolomeu', 'Rua José Bartolomeu, nº 612, Bartolomeu', 'Abraão', 4, '19:30', 'Homens', 'Adultos'),
  ('Videira', 'Industrial', 'Rua Luís Gualberto Pimentel, nº 7, Bairro Industrial, atrás da Igreja ICEL', 'Pra. Izabelly', 4, '19:30', 'Mulheres', 'Jovens e adultas'),
  ('Renovo', 'Planalto', 'Bairro Planalto, Rua Belém, Escola Ana Facheti, em frente ao Bita', 'Samuel', 4, '19:30', 'Homens', 'Jovens');

update public.churches
set address = 'Avenida JK de Oliveira, próxima à Câmara Municipal, Bairro Flor do Ypê';

-- ============================================================
-- 0007 · Cartas impresas de diciembre 2026: plantillas, vínculos y precios
-- Toma los precios de los PDF del diseñador como precios actuales,
-- agrega los productos que estaban en la carta impresa y no en Butter,
-- y vincula cada precio impreso con su producto (por ID).
-- Ejecutar una vez en Supabase > SQL Editor, después del 0006.
-- ============================================================

-- bur-22
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'BUR-0057', 'Lomos', 'LOMO BUR22', 27000, 57 from public.cartas where slug = 'bur-22' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'BUR-0058', 'Cervezas', 'CHACHINGO GOLDEN ALE', 5600, 58 from public.cartas where slug = 'bur-22' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'BUR-0059', 'Cervezas', 'CHACHINGO PORTER APA BLONDE', 5700, 59 from public.cartas where slug = 'bur-22' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'BUR-0060', 'Cervezas', 'CHACHINGO IPA AAA', 5900, 60 from public.cartas where slug = 'bur-22' on conflict (carta_id, codigo) do nothing;
update public.carta_productos p set precio = v.precio from (values ('BUR-0057', 27000), ('BUR-0012', 14800), ('BUR-0013', 14800), ('BUR-0010', 19500), ('BUR-0014', 17600), ('BUR-0015', 15200), ('BUR-0011', 17600), ('BUR-0005', 11700), ('BUR-0006', 11700), ('BUR-0001', 29900), ('BUR-0002', 47700), ('BUR-0004', 15600), ('BUR-0003', 15600), ('BUR-0008', 16000), ('BUR-0007', 18400), ('BUR-0009', 14500), ('BUR-0020', 3700), ('BUR-0019', 3700), ('BUR-0027', 3700), ('BUR-0021', 3700), ('BUR-0058', 5600), ('BUR-0059', 5700), ('BUR-0060', 5900), ('BUR-0045', 5500), ('BUR-0049', 5300), ('BUR-0051', 5800), ('BUR-0052', 5000), ('BUR-0053', 5300), ('BUR-0029', 5400), ('BUR-0046', 5300), ('BUR-0034', 5800), ('BUR-0041', 5300)) as v(codigo, precio), public.cartas c where c.slug = 'bur-22' and p.carta_id = c.id and p.codigo = v.codigo and p.precio is distinct from v.precio;

-- chachingo-aristides
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHA-0311', 'Lomos', 'LOMO CANCHERO COMPLETO PARA COMPARTIR', 47800, 311 from public.cartas where slug = 'chachingo-aristides' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHA-0312', 'Lomos', 'LOMO CANCHERO SIMPLE PARA COMPARTIR', 34000, 312 from public.cartas where slug = 'chachingo-aristides' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHA-0313', 'Lomos', 'CHORIPAN CANCHERO', 11300, 313 from public.cartas where slug = 'chachingo-aristides' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHA-0314', 'Platos Principales', 'MILANESA NAPOLITANA DE TERNERA O POLLO', 28100, 314 from public.cartas where slug = 'chachingo-aristides' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHA-0315', 'Platos Principales', 'MILANESA DE TERNERA CON FIDEOS', 26700, 315 from public.cartas where slug = 'chachingo-aristides' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHA-0316', 'Platos Principales', 'PASTEL DE PAPA (RECETA DE LA ABUELA) PARA COMPARTIR', 53200, 316 from public.cartas where slug = 'chachingo-aristides' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHA-0317', 'Cafeteria', 'AMERICANO', 4700, 317 from public.cartas where slug = 'chachingo-aristides' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHA-0318', 'Cafeteria', 'CORTADO', 5100, 318 from public.cartas where slug = 'chachingo-aristides' on conflict (carta_id, codigo) do nothing;
update public.carta_productos p set precio = v.precio from (values ('CHA-0007', 34800), ('CHA-0009', 29200), ('CHA-0001', 16400), ('CHA-0008', 15800), ('CHA-0010', 15000), ('CHA-0006', 14200), ('CHA-0002', 14100), ('CHA-0005', 19200), ('CHA-0036', 36100), ('CHA-0033', 28800), ('CHA-0035', 25400), ('CHA-0034', 22100), ('CHA-0004', 3900), ('CHA-0003', 3900), ('CHA-0011', 19400), ('CHA-0012', 19400), ('CHA-0311', 47800), ('CHA-0312', 34000), ('CHA-0031', 30100), ('CHA-0030', 27600), ('CHA-0027', 19000), ('CHA-0028', 18900), ('CHA-0029', 17500), ('CHA-0313', 11300), ('CHA-0032', 11200), ('CHA-0096', 20200), ('CHA-0095', 20200), ('CHA-0019', 28100), ('CHA-0017', 28100), ('CHA-0314', 28100), ('CHA-0020', 27300), ('CHA-0015', 27300), ('CHA-0315', 26700), ('CHA-0014', 61400), ('CHA-0316', 53200), ('CHA-0023', 37500), ('CHA-0025', 27000), ('CHA-0024', 25200), ('CHA-0013', 22500), ('CHA-0099', 11100), ('CHA-0098', 11100), ('CHA-0097', 11100), ('CHA-0133', 4800), ('CHA-0130', 3700), ('CHA-0129', 3700), ('CHA-0137', 3700), ('CHA-0022', 71400), ('CHA-0100', 5400), ('CHA-0104', 4500), ('CHA-0317', 4700), ('CHA-0102', 4500), ('CHA-0105', 4700), ('CHA-0318', 5100), ('CHA-0120', 2200), ('CHA-0122', 1300), ('CHA-0115', 2900), ('CHA-0118', 2900), ('CHA-0117', 2900), ('CHA-0119', 3600), ('CHA-0091', 4000), ('CHA-0090', 6300), ('CHA-0121', 2800), ('CHA-0124', 2400), ('CHA-0125', 12500), ('CHA-0107', 4700), ('CHA-0111', 4700), ('CHA-0112', 4700), ('CHA-0109', 19100), ('CHA-0110', 13900), ('CHA-0113', 12300), ('CHA-0106', 10100), ('CHA-0114', 8700), ('CHA-0108', 7400)) as v(codigo, precio), public.cartas c where c.slug = 'chachingo-aristides' and p.carta_id = c.id and p.codigo = v.codigo and p.precio is distinct from v.precio;

-- chachingo-dalvian
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHD-0330', 'Lomos', 'LOMO CANCHERO COMPLETO PARA COMPARTIR', 47800, 330 from public.cartas where slug = 'chachingo-dalvian' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHD-0331', 'Lomos', 'LOMO CANCHERO SIMPLE PARA COMPARTIR', 34000, 331 from public.cartas where slug = 'chachingo-dalvian' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHD-0332', 'Lomos', 'CHORIPAN CANCHERO', 11300, 332 from public.cartas where slug = 'chachingo-dalvian' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHD-0333', 'Platos Principales', 'MILANESA DE TERNERA CON FIDEOS', 26700, 333 from public.cartas where slug = 'chachingo-dalvian' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHD-0334', 'Platos Principales', 'PASTEL DE PAPA (RECETA DE LA ABUELA) PARA COMPARTIR', 53200, 334 from public.cartas where slug = 'chachingo-dalvian' on conflict (carta_id, codigo) do nothing;
update public.carta_productos p set precio = v.precio from (values ('CHD-0007', 34800), ('CHD-0009', 29200), ('CHD-0001', 16400), ('CHD-0008', 15800), ('CHD-0010', 15000), ('CHD-0006', 14200), ('CHD-0002', 14100), ('CHD-0005', 19200), ('CHD-0042', 36100), ('CHD-0039', 28800), ('CHD-0041', 25400), ('CHD-0040', 22100), ('CHD-0004', 3900), ('CHD-0003', 3900), ('CHD-0016', 19400), ('CHD-0017', 19400), ('CHD-0330', 47800), ('CHD-0331', 34000), ('CHD-0037', 30100), ('CHD-0036', 27600), ('CHD-0033', 19000), ('CHD-0034', 18900), ('CHD-0035', 17500), ('CHD-0332', 11300), ('CHD-0038', 11200), ('CHD-0102', 20200), ('CHD-0101', 20200), ('CHD-0021', 28100), ('CHD-0023', 28100), ('CHD-0026', 27300), ('CHD-0025', 27300), ('CHD-0333', 26700), ('CHD-0019', 61400), ('CHD-0334', 53200), ('CHD-0029', 37500), ('CHD-0031', 27000), ('CHD-0030', 25200), ('CHD-0018', 22500), ('CHD-0107', 11100), ('CHD-0105', 11100), ('CHD-0104', 11100), ('CHD-0151', 4800), ('CHD-0148', 3700), ('CHD-0146', 3700), ('CHD-0155', 3700), ('CHD-0028', 71400), ('CHD-0109', 5400), ('CHD-0117', 4500), ('CHD-0108', 4700), ('CHD-0114', 4500), ('CHD-0119', 4700), ('CHD-0134', 2200), ('CHD-0136', 1300), ('CHD-0129', 2900), ('CHD-0132', 2900), ('CHD-0131', 2900), ('CHD-0133', 3600), ('CHD-0097', 4000), ('CHD-0096', 6300), ('CHD-0135', 2800), ('CHD-0137', 2400), ('CHD-0138', 12500), ('CHD-0113', 5100), ('CHD-0112', 6800), ('CHD-0111', 6300), ('CHD-0118', 6800), ('CHD-0116', 6300), ('CHD-0121', 4700), ('CHD-0125', 4700), ('CHD-0126', 4700), ('CHD-0123', 19100), ('CHD-0124', 13900), ('CHD-0127', 12300), ('CHD-0120', 10100), ('CHD-0128', 8700), ('CHD-0122', 7400)) as v(codigo, precio), public.cartas c where c.slug = 'chachingo-dalvian' and p.carta_id = c.id and p.codigo = v.codigo and p.precio is distinct from v.precio;

-- chachingo-palmares
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHP-0259', 'Lomos', 'LOMO CANCHERO COMPLETO PARA COMPARTIR', 47800, 259 from public.cartas where slug = 'chachingo-palmares' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHP-0260', 'Lomos', 'LOMO CANCHERO SIMPLE PARA COMPARTIR', 34000, 260 from public.cartas where slug = 'chachingo-palmares' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHP-0261', 'Lomos', 'CHORIPAN CANCHERO', 11300, 261 from public.cartas where slug = 'chachingo-palmares' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHP-0262', 'Platos Principales', 'MILANESA NAPOLITANA DE TERNERA O POLLO', 28100, 262 from public.cartas where slug = 'chachingo-palmares' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHP-0263', 'Platos Principales', 'MILANESA DE TERNERA CON FIDEOS', 26700, 263 from public.cartas where slug = 'chachingo-palmares' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHP-0264', 'Platos Principales', 'PASTEL DE PAPA (RECETA DE LA ABUELA) PARA COMPARTIR', 53200, 264 from public.cartas where slug = 'chachingo-palmares' on conflict (carta_id, codigo) do nothing;
update public.carta_productos p set precio = v.precio from (values ('CHP-0007', 34800), ('CHP-0009', 29200), ('CHP-0001', 16400), ('CHP-0008', 15800), ('CHP-0010', 15000), ('CHP-0006', 14200), ('CHP-0002', 14100), ('CHP-0005', 19200), ('CHP-0036', 36100), ('CHP-0033', 28800), ('CHP-0035', 25400), ('CHP-0034', 22100), ('CHP-0004', 3900), ('CHP-0003', 3900), ('CHP-0011', 19400), ('CHP-0012', 19400), ('CHP-0259', 47800), ('CHP-0260', 34000), ('CHP-0031', 30100), ('CHP-0030', 27600), ('CHP-0027', 19000), ('CHP-0028', 18900), ('CHP-0029', 17500), ('CHP-0261', 11300), ('CHP-0032', 11200), ('CHP-0095', 20200), ('CHP-0094', 20200), ('CHP-0019', 28100), ('CHP-0017', 28100), ('CHP-0262', 28100), ('CHP-0020', 27300), ('CHP-0015', 27300), ('CHP-0263', 26700), ('CHP-0014', 61400), ('CHP-0264', 53200), ('CHP-0023', 37500), ('CHP-0025', 27000), ('CHP-0024', 25200), ('CHP-0013', 22500), ('CHP-0098', 11100), ('CHP-0097', 11100), ('CHP-0096', 11100), ('CHP-0134', 4800), ('CHP-0131', 3700), ('CHP-0130', 3700), ('CHP-0138', 3700), ('CHP-0022', 71400), ('CHP-0100', 5400), ('CHP-0105', 4500), ('CHP-0099', 4700), ('CHP-0103', 4500), ('CHP-0106', 4700), ('CHP-0102', 5100), ('CHP-0121', 2200), ('CHP-0123', 1300), ('CHP-0116', 2900), ('CHP-0119', 2900), ('CHP-0118', 2900), ('CHP-0120', 3600), ('CHP-0090', 4000), ('CHP-0089', 6300), ('CHP-0122', 2800), ('CHP-0125', 2400), ('CHP-0126', 12500), ('CHP-0108', 4700), ('CHP-0112', 4700), ('CHP-0113', 4700), ('CHP-0110', 19100), ('CHP-0111', 13900), ('CHP-0114', 12300), ('CHP-0107', 10100), ('CHP-0115', 8700), ('CHP-0109', 7400)) as v(codigo, precio), public.cartas c where c.slug = 'chachingo-palmares' and p.carta_id = c.id and p.codigo = v.codigo and p.precio is distinct from v.precio;

-- chachingo-lujan
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHL-0291', 'Lomos', 'LOMO CANCHERO COMPLETO PARA COMPARTIR', 47800, 291 from public.cartas where slug = 'chachingo-lujan' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHL-0292', 'Lomos', 'LOMO CANCHERO SIMPLE PARA COMPARTIR', 34000, 292 from public.cartas where slug = 'chachingo-lujan' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHL-0293', 'Lomos', 'CHORIPAN CANCHERO', 11300, 293 from public.cartas where slug = 'chachingo-lujan' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHL-0294', 'Platos Principales', 'MILANESA NAPOLITANA DE TERNERA O POLLO', 28100, 294 from public.cartas where slug = 'chachingo-lujan' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHL-0295', 'Platos Principales', 'MILANESA DE TERNERA CON FIDEOS', 26700, 295 from public.cartas where slug = 'chachingo-lujan' on conflict (carta_id, codigo) do nothing;
update public.carta_productos p set precio = v.precio from (values ('CHL-0291', 47800), ('CHL-0292', 34000), ('CHL-0050', 30100), ('CHL-0049', 27600), ('CHL-0046', 19000), ('CHL-0047', 18900), ('CHL-0048', 17500), ('CHL-0293', 11300), ('CHL-0051', 11200), ('CHL-0013', 34800), ('CHL-0015', 29200), ('CHL-0001', 16400), ('CHL-0014', 15800), ('CHL-0016', 15000), ('CHL-0012', 14200), ('CHL-0002', 14100), ('CHL-0011', 19200), ('CHL-0055', 36100), ('CHL-0052', 28800), ('CHL-0054', 25400), ('CHL-0053', 22100), ('CHL-0005', 3900), ('CHL-0004', 3900), ('CHL-0033', 19400), ('CHL-0034', 19400), ('CHL-0039', 28100), ('CHL-0037', 28100), ('CHL-0294', 28100), ('CHL-0040', 27300), ('CHL-0035', 27300), ('CHL-0295', 26700), ('CHL-0043', 37500), ('CHL-0044', 27000), ('CHL-0042', 71400), ('CHL-0115', 20200), ('CHL-0114', 20200), ('CHL-0118', 11100), ('CHL-0117', 11100), ('CHL-0116', 11100), ('CHL-0158', 4800), ('CHL-0155', 3700), ('CHL-0153', 3700), ('CHL-0162', 3700), ('CHL-0120', 5400), ('CHL-0125', 4500), ('CHL-0119', 4700), ('CHL-0123', 4500), ('CHL-0126', 4700), ('CHL-0122', 5100), ('CHL-0140', 2200), ('CHL-0142', 1300), ('CHL-0136', 2900), ('CHL-0138', 2900), ('CHL-0137', 2900), ('CHL-0139', 3600), ('CHL-0110', 4000), ('CHL-0109', 6300), ('CHL-0141', 2800), ('CHL-0144', 2400), ('CHL-0145', 12500), ('CHL-0128', 4700), ('CHL-0132', 4700), ('CHL-0133', 4700), ('CHL-0130', 19100), ('CHL-0131', 13900), ('CHL-0134', 12300), ('CHL-0127', 10100), ('CHL-0135', 8700), ('CHL-0129', 7400)) as v(codigo, precio), public.cartas c where c.slug = 'chachingo-lujan' and p.carta_id = c.id and p.codigo = v.codigo and p.precio is distinct from v.precio;

-- chachingo-circuito
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHC-0225', 'Lomos', 'LOMO CANCHERO COMPLETO PARA COMPARTIR', 47800, 225 from public.cartas where slug = 'chachingo-circuito' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHC-0226', 'Lomos', 'LOMO CANCHERO SIMPLE PARA COMPARTIR', 34000, 226 from public.cartas where slug = 'chachingo-circuito' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHC-0227', 'Lomos', 'CHORIPAN CANCHERO', 11300, 227 from public.cartas where slug = 'chachingo-circuito' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHC-0228', 'Platos Principales', 'MILANESA NAPOLITANA DE TERNERA O POLLO', 28100, 228 from public.cartas where slug = 'chachingo-circuito' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHC-0229', 'Platos Principales', 'MILANESA DE TERNERA CON FIDEOS', 26700, 229 from public.cartas where slug = 'chachingo-circuito' on conflict (carta_id, codigo) do nothing;
insert into public.carta_productos (carta_id, codigo, categoria, nombre, precio, orden) select id, 'CHC-0230', 'Cafeteria', 'CORTADO', 5100, 230 from public.cartas where slug = 'chachingo-circuito' on conflict (carta_id, codigo) do nothing;
update public.carta_productos p set precio = v.precio from (values ('CHC-0225', 47800), ('CHC-0226', 34000), ('CHC-0029', 30100), ('CHC-0028', 27600), ('CHC-0025', 19000), ('CHC-0026', 18900), ('CHC-0027', 17500), ('CHC-0227', 11300), ('CHC-0030', 11200), ('CHC-0007', 34800), ('CHC-0009', 29200), ('CHC-0001', 16400), ('CHC-0008', 15800), ('CHC-0010', 15000), ('CHC-0006', 14200), ('CHC-0002', 14100), ('CHC-0005', 19200), ('CHC-0034', 36100), ('CHC-0031', 28800), ('CHC-0033', 25400), ('CHC-0032', 22100), ('CHC-0004', 3900), ('CHC-0003', 3900), ('CHC-0011', 19400), ('CHC-0012', 19400), ('CHC-0017', 28100), ('CHC-0016', 28100), ('CHC-0228', 28100), ('CHC-0018', 27300), ('CHC-0014', 27300), ('CHC-0229', 26700), ('CHC-0021', 37500), ('CHC-0022', 27000), ('CHC-0020', 71400), ('CHC-0042', 20200), ('CHC-0041', 20200), ('CHC-0045', 11100), ('CHC-0044', 11100), ('CHC-0043', 11100), ('CHC-0085', 4800), ('CHC-0082', 3700), ('CHC-0080', 3700), ('CHC-0089', 3700), ('CHC-0047', 5400), ('CHC-0051', 4500), ('CHC-0046', 4700), ('CHC-0049', 4500), ('CHC-0052', 4700), ('CHC-0230', 5100), ('CHC-0067', 2200), ('CHC-0069', 1300), ('CHC-0062', 2900), ('CHC-0065', 2900), ('CHC-0064', 2900), ('CHC-0066', 3600), ('CHC-0037', 4000), ('CHC-0036', 6300), ('CHC-0068', 2800), ('CHC-0071', 2400), ('CHC-0072', 12500), ('CHC-0054', 4700), ('CHC-0058', 4700), ('CHC-0059', 4700), ('CHC-0056', 19100), ('CHC-0057', 13900), ('CHC-0060', 12300), ('CHC-0053', 10100), ('CHC-0061', 8700), ('CHC-0055', 7400)) as v(codigo, precio), public.cartas c where c.slug = 'chachingo-circuito' and p.carta_id = c.id and p.codigo = v.codigo and p.precio is distinct from v.precio;

-- plantilla bur22-a4 → bur-22
insert into public.carta_plantillas (carta_id, nombre, archivo, formato, orden) select id, 'Carta A4', 'bur22-a4', 'A4', 1 from public.cartas where slug = 'bur-22' on conflict (carta_id, archivo) do nothing;
insert into public.plantilla_precios (plantilla_id, marca, pagina, original, nombre_impreso, producto_id, digitos_faltantes, x, y)
select t.id, v.marca, v.pagina, v.original, v.nombre, p.id, v.faltan, v.x, v.y
from public.carta_plantillas t join public.cartas c on c.id = t.carta_id and c.slug = 'bur-22'
cross join (values
  ('#BA001', 1, '$27.000', 'LOMO BUR22', 'BUR-0057', '', 77.9, 746.2),
  ('#BA002', 1, '$14.800', 'LA DIABLA', 'BUR-0012', '', 261.2, 525.6),
  ('#BA003', 1, '$14.800', 'LA YANKEE', 'BUR-0013', '', 445.9, 526.0),
  ('#BA004', 1, '$19.500', 'ACONCAGUA', 'BUR-0010', '', 77.5, 525.6),
  ('#BA005', 1, '$17.600', 'NEW YORK', 'BUR-0014', '', 262.7, 303.4),
  ('#BA006', 1, '$15.200', 'TERCER TIEMPO', 'BUR-0015', '', 446.5, 303.4),
  ('#BA007', 1, '$17.600', 'BUR22', 'BUR-0011', '', 78.0, 303.4),
  ('#BA008', 1, '$11.700', 'AROS DE CEBOLLA', 'BUR-0005', '', 262.5, 746.2),
  ('#BA009', 1, '$11.700', 'NUGGETS', 'BUR-0006', '', 447.2, 746.2),
  ('#BA010', 2, '$29.900', '2 BUR TERCER TIEMPO', 'BUR-0001', '', 285.6, 556.0),
  ('#BA011', 2, '$47.700', '2 LOMOS BUR22', 'BUR-0002', '', 230.6, 619.9),
  ('#BA012', 2, '$15.600', 'COMBO YANKEE', 'BUR-0004', '', 224.8, 686.9),
  ('#BA013', 2, '$15.600', 'COMBO LA DIABLA', 'BUR-0003', '', 533.5, 156.5),
  ('#BA014', 2, '$16.000', 'PAPAS CON HUEVO', 'BUR-0008', '', 235.1, 362.8),
  ('#BA015', 2, '$18.400', 'PAPAS CON CHEDDAR', 'BUR-0007', '', 234.9, 509.2),
  ('#BA016', 2, '$14.500', 'PAPAS FRITAS CLASICAS', 'BUR-0009', '', 235.2, 214.4),
  ('#BA017', 2, '$3.700', 'AGUA ECO DE LOS ANDES', 'BUR-0020', '', 533.5, 124.5),
  ('#BA018', 2, '$3.700', 'AGUA CON GAS ECO DE LOS ANDES', 'BUR-0019', '', 533.5, 140.5),
  ('#BA019', 2, '$3.700', 'GASEOSA LINEA PEPSI', 'BUR-0027', '', 533.5, 156.5),
  ('#BA020', 2, '$3.700', 'AGUA SABORIZADA H2OH', 'BUR-0021', '', 533.5, 172.5),
  ('#BA021', 2, '$5.600', 'CHACHINGO GOLDEN ALE', 'BUR-0058', '', 533.5, 210.5),
  ('#BA022', 2, '$5.700', 'CHACHINGO PORTER APA BLONDE', 'BUR-0059', '', 533.5, 226.5),
  ('#BA023', 2, '$5.900', 'CHACHINGO IPA AAA', 'BUR-0060', '', 533.5, 242.5),
  ('#BA024', 2, '$5.500', 'PATAGONIA BOHEMIAN AMBER 24.7', 'BUR-0045', '', 533.5, 404.5),
  ('#BA025', 2, '$5.300', 'STELLA ARTOIS CLASICA 330', 'BUR-0049', '', 533.5, 318.5),
  ('#BA026', 2, '$5.800', 'STELLA ARTOIS NOIRE 473', 'BUR-0051', '', 533.5, 334.5),
  ('#BA027', 2, '$5.000', 'STELLA ARTOIS SIN ALCOHOL 330', 'BUR-0052', '', 533.5, 350.5),
  ('#BA028', 2, '$5.300', 'STELLA ARTOIS SIN ALCOHOL 473', 'BUR-0053', '', 533.5, 366.5),
  ('#BA029', 2, '$5.400', 'ANDES ORIGEN IPA NEGRA ROJA RUBIA', 'BUR-0029', '', 533.5, 404.5),
  ('#BA030', 2, '$5.300', 'QUILMES CLASICA 473', 'BUR-0046', '', 533.5, 442.5),
  ('#BA031', 2, '$5.800', 'CORONA CLASICA 330', 'BUR-0034', '', 533.5, 480.5),
  ('#BA032', 2, '$5.300', 'CORONA CERO', 'BUR-0041', '', 533.5, 496.5),
  ('#BA033', 2, '$3.700', 'AGUA ECO DE LOS ANDES', 'BUR-0020', '', 533.5, 124.5),
  ('#BA034', 2, '$3.700', 'AGUA CON GAS ECO DE LOS ANDES', 'BUR-0019', '', 533.5, 496.5),
  ('#BA035', 2, '$3.700', 'GASEOSA LINEA PEPSI', 'BUR-0027', '', 533.5, 156.5),
  ('#BA036', 2, '$3.700', 'AGUA SABORIZADA H2OH', 'BUR-0021', '', 533.5, 172.5),
  ('#BA037', 2, '$5.600', 'CHACHINGO GOLDEN ALE', 'BUR-0058', '', 533.5, 210.5),
  ('#BA038', 2, '$5.700', 'CHACHINGO PORTER APA BLONDE', 'BUR-0059', '', 533.5, 226.5),
  ('#BA039', 2, '$5.900', 'CHACHINGO IPA AAA', 'BUR-0060', '', 533.5, 242.5),
  ('#BA040', 2, '$5.500', 'PATAGONIA BOHEMIAN AMBER 24.7', 'BUR-0045', '', 533.5, 280.5),
  ('#BA041', 2, '$5.300', 'STELLA ARTOIS CLASICA 330', 'BUR-0049', '', 533.5, 318.5),
  ('#BA042', 2, '$5.800', 'STELLA ARTOIS NOIRE 473', 'BUR-0051', '', 533.5, 334.5),
  ('#BA043', 2, '$5.000', 'STELLA ARTOIS SIN ALCOHOL 330', 'BUR-0052', '', 533.5, 350.5),
  ('#BA044', 2, '$5.300', 'STELLA ARTOIS SIN ALCOHOL 473', 'BUR-0053', '', 533.5, 366.5),
  ('#BA045', 2, '$5.400', 'ANDES ORIGEN IPA NEGRA ROJA RUBIA', 'BUR-0029', '', 533.5, 404.5),
  ('#BA046', 2, '$5.300', 'QUILMES CLASICA 473', 'BUR-0046', '', 533.5, 442.5),
  ('#BA047', 2, '$5.800', 'CORONA CLASICA 330', 'BUR-0034', '', 533.5, 480.5),
  ('#BA048', 2, '$5.300', 'CORONA CERO', 'BUR-0041', '', 533.5, 496.5)
) as v(marca, pagina, original, nombre, codigo, faltan, x, y)
left join public.carta_productos p on p.carta_id = c.id and p.codigo = v.codigo
where t.archivo = 'bur22-a4'
on conflict (plantilla_id, marca) do nothing;

-- plantilla chachingo-b4 → chachingo-aristides
insert into public.carta_plantillas (carta_id, nombre, archivo, formato, orden) select id, 'Carta B4', 'chachingo-b4', 'B4', 1 from public.cartas where slug = 'chachingo-aristides' on conflict (carta_id, archivo) do nothing;
insert into public.plantilla_precios (plantilla_id, marca, pagina, original, nombre_impreso, producto_id, digitos_faltantes, x, y)
select t.id, v.marca, v.pagina, v.original, v.nombre, p.id, v.faltan, v.x, v.y
from public.carta_plantillas t join public.cartas c on c.id = t.carta_id and c.slug = 'chachingo-aristides'
cross join (values
  ('#CB001', 1, '$34.800', 'PICADA DEL 10', 'CHA-0007', '', 449.9, 88.3),
  ('#CB002', 1, '$29.200', 'RABAS', 'CHA-0009', '', 449.9, 133.3),
  ('#CB003', 1, '$16.400', 'BASTONES DE QUESO', 'CHA-0001', '', 449.9, 166.3),
  ('#CB004', 1, '$15.800', 'PROVOLETA', 'CHA-0008', '', 449.9, 199.3),
  ('#CB005', 1, '$15.000', 'TORTILLA RELLENA', 'CHA-0010', '', 449.9, 234.3),
  ('#CB006', 1, '$14.200', 'PAPAS CLÁSICAS', 'CHA-0006', '', 449.9, 267.3),
  ('#CB007', 1, '$14.100', 'BUÑUELOS DE ACELGA', 'CHA-0002', '', 449.9, 286.3),
  ('#CB008', 1, '$19.200', 'PAPAS CHACHINGO', 'CHA-0005', '', 449.9, 319.3),
  ('#CB009', 1, '$36.100', 'PIZZA SERRANA', 'CHA-0036', '', 449.9, 387.0),
  ('#CB010', 1, '$28.800', 'PIZZA ESPECIAL', 'CHA-0033', '', 449.9, 419.0),
  ('#CB011', 1, '$25.400', 'PIZZA NAPOLITANA', 'CHA-0035', '', 449.9, 449.0),
  ('#CB012', 1, '$22.100', 'PIZZA MOZZARELLA', 'CHA-0034', '', 449.9, 479.0),
  ('#CB013', 1, '$3.900', 'EMPANADA MENDOCINA', 'CHA-0004', '', 449.9, 514.0),
  ('#CB014', 1, '$3.900', 'EMPANADA DE JAMÓN Y QUESO', 'CHA-0003', '', 449.9, 546.0),
  ('#CB015', 1, '$19.400', 'ENSALADA CAESAR', 'CHA-0011', '', 453.6, 612.6),
  ('#CB016', 1, '$19.400', 'ENSALADA DEL DÍA', 'CHA-0012', '', 454.0, 647.6),
  ('#CB017', 1, '$47.800', 'LOMO CANCHERO COMPLETO PARA COMPARTIR', 'CHA-0311', '', 908.6, 194.3),
  ('#CB018', 1, '$34.000', 'LOMO CANCHERO SIMPLE PARA COMPARTIR', 'CHA-0312', '', 908.6, 243.3),
  ('#CB019', 1, '$30.100', 'LOMO GUACAMOLE', 'CHA-0031', '', 908.6, 278.3),
  ('#CB020', 1, '$27.600', 'LOMO CLÁSICO', 'CHA-0030', '', 908.6, 313.3),
  ('#CB021', 1, '$19.000', 'HAMBURGUESA AMERICANA', 'CHA-0027', '', 908.6, 348.3),
  ('#CB022', 1, '$18.900', 'HAMBURGUESA CLÁSICA', 'CHA-0028', '', 908.6, 383.3),
  ('#CB023', 1, '$17.500', 'HAMBURGUESA VEGETARIANA', 'CHA-0029', '', 908.6, 418.3),
  ('#CB024', 1, '$11.300', 'CHORIPAN CANCHERO', 'CHA-0313', '', 908.6, 453.3),
  ('#CB025', 1, '$11.200', 'TOSTADO DE JAMÓN Y QUESO EN PAN CIABATTA', 'CHA-0032', '', 908.6, 488.3),
  ('#CB026', 2, '$20.200', 'COMBO INFANTIL', 'CHA-0096', '', 910.7, 95.4),
  ('#CB027', 2, '$20.200', 'COMBO CHICKEN', 'CHA-0095', '', 910.7, 130.4),
  ('#CB028', 2, '$28.100', 'MILANESA A CABALLO DE TERNERA', 'CHA-0019', '', 444.0, 455.5),
  ('#CB029', 2, '$28.100', 'MILANESA ESPECIAL DE TERNERA', 'CHA-0017', '', 444.0, 488.5),
  ('#CB030', 2, '$28.100', 'MILANESA NAPOLITANA DE TERNERA O POLLO', 'CHA-0314', '', 444.0, 533.5),
  ('#CB031', 2, '$27.300', 'MILANESA ESPECIAL DE POLLO', 'CHA-0020', '', 444.0, 566.5),
  ('#CB032', 2, '$27.300', 'MILANESA A CABALLO DE POLLO', 'CHA-0015', '', 444.0, 611.5),
  ('#CB033', 2, '$26.700', 'MILANESA DE TERNERA CON FIDEOS', 'CHA-0315', '', 444.0, 644.5),
  ('#CB034', 2, '$61.400', 'LASAGNA FAMILIAR PARA COMPARTIR', 'CHA-0014', '', 449.6, 145.4),
  ('#CB035', 2, '$53.200', 'PASTEL DE PAPA (RECETA DE LA ABUELA) PARA COMPARTIR', 'CHA-0316', '', 449.6, 178.4),
  ('#CB036', 2, '$37.500', 'OJO DE BIFE CHACHINGO', 'CHA-0023', '', 450.0, 211.4),
  ('#CB037', 2, '$27.000', 'SORRENTINOS DE JAMÓN Y QUESO', 'CHA-0025', '', 450.0, 244.4),
  ('#CB038', 2, '$25.200', 'RAVIOLES CABUTIA (RECETA DE MAMÁ)', 'CHA-0024', '', 450.0, 277.4),
  ('#CB039', 2, '$22.500', 'CANELONES DE VERDURA', 'CHA-0013', '', 450.0, 310.4),
  ('#CB040', 2, '$11.100', 'TORTA BALCARCE', 'CHA-0099', '', 911.1, 221.0),
  ('#CB041', 2, '$11.100', 'FLAN CLÁSICO MIXTO', 'CHA-0098', '', 911.1, 242.0),
  ('#CB042', 2, '$11.100', 'CREPE DI GELATO', 'CHA-0097', '', 911.1, 277.0),
  ('#CB043', 2, '$4.800', 'LIMONADA(cid:31)', 'CHA-0133', '', 909.9, 370.2),
  ('#CB044', 2, '$3.700', 'H2O', 'CHA-0130', '', 909.9, 391.2),
  ('#CB045', 2, '$3.700', 'AGUA ECO CON/SIN GAS', 'CHA-0129', '', 909.9, 412.2),
  ('#CB046', 2, '$3.700', 'GASEOSA LÍNEA PEPSI', 'CHA-0137', '', 909.9, 433.2),
  ('#CB047', 2, '$71.400', 'NMILANESA XL PARA COMPARTIR', 'CHA-0022', '', 449.7, 364.9)
) as v(marca, pagina, original, nombre, codigo, faltan, x, y)
left join public.carta_productos p on p.carta_id = c.id and p.codigo = v.codigo
where t.archivo = 'chachingo-b4'
on conflict (plantilla_id, marca) do nothing;

-- plantilla chachingo-b4 → chachingo-dalvian
insert into public.carta_plantillas (carta_id, nombre, archivo, formato, orden) select id, 'Carta B4', 'chachingo-b4', 'B4', 1 from public.cartas where slug = 'chachingo-dalvian' on conflict (carta_id, archivo) do nothing;
insert into public.plantilla_precios (plantilla_id, marca, pagina, original, nombre_impreso, producto_id, digitos_faltantes, x, y)
select t.id, v.marca, v.pagina, v.original, v.nombre, p.id, v.faltan, v.x, v.y
from public.carta_plantillas t join public.cartas c on c.id = t.carta_id and c.slug = 'chachingo-dalvian'
cross join (values
  ('#CB001', 1, '$34.800', 'PICADA DEL 10', 'CHD-0007', '', 449.9, 88.3),
  ('#CB002', 1, '$29.200', 'RABAS', 'CHD-0009', '', 449.9, 133.3),
  ('#CB003', 1, '$16.400', 'BASTONES DE QUESO', 'CHD-0001', '', 449.9, 166.3),
  ('#CB004', 1, '$15.800', 'PROVOLETA', 'CHD-0008', '', 449.9, 199.3),
  ('#CB005', 1, '$15.000', 'TORTILLA RELLENA', 'CHD-0010', '', 449.9, 234.3),
  ('#CB006', 1, '$14.200', 'PAPAS CLÁSICAS', 'CHD-0006', '', 449.9, 267.3),
  ('#CB007', 1, '$14.100', 'BUÑUELOS DE ACELGA', 'CHD-0002', '', 449.9, 286.3),
  ('#CB008', 1, '$19.200', 'PAPAS CHACHINGO', 'CHD-0005', '', 449.9, 319.3),
  ('#CB009', 1, '$36.100', 'PIZZA SERRANA', 'CHD-0042', '', 449.9, 387.0),
  ('#CB010', 1, '$28.800', 'PIZZA ESPECIAL', 'CHD-0039', '', 449.9, 419.0),
  ('#CB011', 1, '$25.400', 'PIZZA NAPOLITANA', 'CHD-0041', '', 449.9, 449.0),
  ('#CB012', 1, '$22.100', 'PIZZA MOZZARELLA', 'CHD-0040', '', 449.9, 479.0),
  ('#CB013', 1, '$3.900', 'EMPANADA MENDOCINA', 'CHD-0004', '', 449.9, 514.0),
  ('#CB014', 1, '$3.900', 'EMPANADA DE JAMÓN Y QUESO', 'CHD-0003', '', 449.9, 546.0),
  ('#CB015', 1, '$19.400', 'ENSALADA CAESAR', 'CHD-0016', '', 453.6, 612.6),
  ('#CB016', 1, '$19.400', 'ENSALADA DEL DÍA', 'CHD-0017', '', 454.0, 647.6),
  ('#CB017', 1, '$47.800', 'LOMO CANCHERO COMPLETO PARA COMPARTIR', 'CHD-0330', '', 908.6, 194.3),
  ('#CB018', 1, '$34.000', 'LOMO CANCHERO SIMPLE PARA COMPARTIR', 'CHD-0331', '', 908.6, 243.3),
  ('#CB019', 1, '$30.100', 'LOMO GUACAMOLE', 'CHD-0037', '', 908.6, 278.3),
  ('#CB020', 1, '$27.600', 'LOMO CLÁSICO', 'CHD-0036', '', 908.6, 313.3),
  ('#CB021', 1, '$19.000', 'HAMBURGUESA AMERICANA', 'CHD-0033', '', 908.6, 348.3),
  ('#CB022', 1, '$18.900', 'HAMBURGUESA CLÁSICA', 'CHD-0034', '', 908.6, 383.3),
  ('#CB023', 1, '$17.500', 'HAMBURGUESA VEGETARIANA', 'CHD-0035', '', 908.6, 418.3),
  ('#CB024', 1, '$11.300', 'CHORIPAN CANCHERO', 'CHD-0332', '', 908.6, 453.3),
  ('#CB025', 1, '$11.200', 'TOSTADO DE JAMÓN Y QUESO EN PAN CIABATTA', 'CHD-0038', '', 908.6, 488.3),
  ('#CB026', 2, '$20.200', 'COMBO INFANTIL', 'CHD-0102', '', 910.7, 95.4),
  ('#CB027', 2, '$20.200', 'COMBO CHICKEN', 'CHD-0101', '', 910.7, 130.4),
  ('#CB028', 2, '$28.100', 'MILANESA A CABALLO DE TERNERA', 'CHD-0021', '', 444.0, 455.5),
  ('#CB029', 2, '$28.100', 'MILANESA ESPECIAL DE TERNERA', 'CHD-0023', '', 444.0, 488.5),
  ('#CB030', 2, '$28.100', 'MILANESA NAPOLITANA DE TERNERA O POLLO', 'CHD-0021', '', 444.0, 533.5),
  ('#CB031', 2, '$27.300', 'MILANESA ESPECIAL DE POLLO', 'CHD-0026', '', 444.0, 566.5),
  ('#CB032', 2, '$27.300', 'MILANESA A CABALLO DE POLLO', 'CHD-0025', '', 444.0, 611.5),
  ('#CB033', 2, '$26.700', 'MILANESA DE TERNERA CON FIDEOS', 'CHD-0333', '', 444.0, 644.5),
  ('#CB034', 2, '$61.400', 'LASAGNA FAMILIAR PARA COMPARTIR', 'CHD-0019', '', 449.6, 145.4),
  ('#CB035', 2, '$53.200', 'PASTEL DE PAPA (RECETA DE LA ABUELA) PARA COMPARTIR', 'CHD-0334', '', 449.6, 178.4),
  ('#CB036', 2, '$37.500', 'OJO DE BIFE CHACHINGO', 'CHD-0029', '', 450.0, 211.4),
  ('#CB037', 2, '$27.000', 'SORRENTINOS DE JAMÓN Y QUESO', 'CHD-0031', '', 450.0, 244.4),
  ('#CB038', 2, '$25.200', 'RAVIOLES CABUTIA (RECETA DE MAMÁ)', 'CHD-0030', '', 450.0, 277.4),
  ('#CB039', 2, '$22.500', 'CANELONES DE VERDURA', 'CHD-0018', '', 450.0, 310.4),
  ('#CB040', 2, '$11.100', 'TORTA BALCARCE', 'CHD-0107', '', 911.1, 221.0),
  ('#CB041', 2, '$11.100', 'FLAN CLÁSICO MIXTO', 'CHD-0105', '', 911.1, 242.0),
  ('#CB042', 2, '$11.100', 'CREPE DI GELATO', 'CHD-0104', '', 911.1, 277.0),
  ('#CB043', 2, '$4.800', 'LIMONADA(cid:31)', 'CHD-0151', '', 909.9, 370.2),
  ('#CB044', 2, '$3.700', 'H2O', 'CHD-0148', '', 909.9, 391.2),
  ('#CB045', 2, '$3.700', 'AGUA ECO CON/SIN GAS', 'CHD-0146', '', 909.9, 412.2),
  ('#CB046', 2, '$3.700', 'GASEOSA LÍNEA PEPSI', 'CHD-0155', '', 909.9, 433.2),
  ('#CB047', 2, '$71.400', 'NMILANESA XL PARA COMPARTIR', 'CHD-0028', '', 449.7, 364.9)
) as v(marca, pagina, original, nombre, codigo, faltan, x, y)
left join public.carta_productos p on p.carta_id = c.id and p.codigo = v.codigo
where t.archivo = 'chachingo-b4'
on conflict (plantilla_id, marca) do nothing;

-- plantilla chachingo-b4 → chachingo-palmares
insert into public.carta_plantillas (carta_id, nombre, archivo, formato, orden) select id, 'Carta B4', 'chachingo-b4', 'B4', 1 from public.cartas where slug = 'chachingo-palmares' on conflict (carta_id, archivo) do nothing;
insert into public.plantilla_precios (plantilla_id, marca, pagina, original, nombre_impreso, producto_id, digitos_faltantes, x, y)
select t.id, v.marca, v.pagina, v.original, v.nombre, p.id, v.faltan, v.x, v.y
from public.carta_plantillas t join public.cartas c on c.id = t.carta_id and c.slug = 'chachingo-palmares'
cross join (values
  ('#CB001', 1, '$34.800', 'PICADA DEL 10', 'CHP-0007', '', 449.9, 88.3),
  ('#CB002', 1, '$29.200', 'RABAS', 'CHP-0009', '', 449.9, 133.3),
  ('#CB003', 1, '$16.400', 'BASTONES DE QUESO', 'CHP-0001', '', 449.9, 166.3),
  ('#CB004', 1, '$15.800', 'PROVOLETA', 'CHP-0008', '', 449.9, 199.3),
  ('#CB005', 1, '$15.000', 'TORTILLA RELLENA', 'CHP-0010', '', 449.9, 234.3),
  ('#CB006', 1, '$14.200', 'PAPAS CLÁSICAS', 'CHP-0006', '', 449.9, 267.3),
  ('#CB007', 1, '$14.100', 'BUÑUELOS DE ACELGA', 'CHP-0002', '', 449.9, 286.3),
  ('#CB008', 1, '$19.200', 'PAPAS CHACHINGO', 'CHP-0005', '', 449.9, 319.3),
  ('#CB009', 1, '$36.100', 'PIZZA SERRANA', 'CHP-0036', '', 449.9, 387.0),
  ('#CB010', 1, '$28.800', 'PIZZA ESPECIAL', 'CHP-0033', '', 449.9, 419.0),
  ('#CB011', 1, '$25.400', 'PIZZA NAPOLITANA', 'CHP-0035', '', 449.9, 449.0),
  ('#CB012', 1, '$22.100', 'PIZZA MOZZARELLA', 'CHP-0034', '', 449.9, 479.0),
  ('#CB013', 1, '$3.900', 'EMPANADA MENDOCINA', 'CHP-0004', '', 449.9, 514.0),
  ('#CB014', 1, '$3.900', 'EMPANADA DE JAMÓN Y QUESO', 'CHP-0003', '', 449.9, 546.0),
  ('#CB015', 1, '$19.400', 'ENSALADA CAESAR', 'CHP-0011', '', 453.6, 612.6),
  ('#CB016', 1, '$19.400', 'ENSALADA DEL DÍA', 'CHP-0012', '', 454.0, 647.6),
  ('#CB017', 1, '$47.800', 'LOMO CANCHERO COMPLETO PARA COMPARTIR', 'CHP-0259', '', 908.6, 194.3),
  ('#CB018', 1, '$34.000', 'LOMO CANCHERO SIMPLE PARA COMPARTIR', 'CHP-0260', '', 908.6, 243.3),
  ('#CB019', 1, '$30.100', 'LOMO GUACAMOLE', 'CHP-0031', '', 908.6, 278.3),
  ('#CB020', 1, '$27.600', 'LOMO CLÁSICO', 'CHP-0030', '', 908.6, 313.3),
  ('#CB021', 1, '$19.000', 'HAMBURGUESA AMERICANA', 'CHP-0027', '', 908.6, 348.3),
  ('#CB022', 1, '$18.900', 'HAMBURGUESA CLÁSICA', 'CHP-0028', '', 908.6, 383.3),
  ('#CB023', 1, '$17.500', 'HAMBURGUESA VEGETARIANA', 'CHP-0029', '', 908.6, 418.3),
  ('#CB024', 1, '$11.300', 'CHORIPAN CANCHERO', 'CHP-0261', '', 908.6, 453.3),
  ('#CB025', 1, '$11.200', 'TOSTADO DE JAMÓN Y QUESO EN PAN CIABATTA', 'CHP-0032', '', 908.6, 488.3),
  ('#CB026', 2, '$20.200', 'COMBO INFANTIL', 'CHP-0095', '', 910.7, 95.4),
  ('#CB027', 2, '$20.200', 'COMBO CHICKEN', 'CHP-0094', '', 910.7, 130.4),
  ('#CB028', 2, '$28.100', 'MILANESA A CABALLO DE TERNERA', 'CHP-0019', '', 444.0, 455.5),
  ('#CB029', 2, '$28.100', 'MILANESA ESPECIAL DE TERNERA', 'CHP-0017', '', 444.0, 488.5),
  ('#CB030', 2, '$28.100', 'MILANESA NAPOLITANA DE TERNERA O POLLO', 'CHP-0262', '', 444.0, 533.5),
  ('#CB031', 2, '$27.300', 'MILANESA ESPECIAL DE POLLO', 'CHP-0020', '', 444.0, 566.5),
  ('#CB032', 2, '$27.300', 'MILANESA A CABALLO DE POLLO', 'CHP-0015', '', 444.0, 611.5),
  ('#CB033', 2, '$26.700', 'MILANESA DE TERNERA CON FIDEOS', 'CHP-0263', '', 444.0, 644.5),
  ('#CB034', 2, '$61.400', 'LASAGNA FAMILIAR PARA COMPARTIR', 'CHP-0014', '', 449.6, 145.4),
  ('#CB035', 2, '$53.200', 'PASTEL DE PAPA (RECETA DE LA ABUELA) PARA COMPARTIR', 'CHP-0264', '', 449.6, 178.4),
  ('#CB036', 2, '$37.500', 'OJO DE BIFE CHACHINGO', 'CHP-0023', '', 450.0, 211.4),
  ('#CB037', 2, '$27.000', 'SORRENTINOS DE JAMÓN Y QUESO', 'CHP-0025', '', 450.0, 244.4),
  ('#CB038', 2, '$25.200', 'RAVIOLES CABUTIA (RECETA DE MAMÁ)', 'CHP-0024', '', 450.0, 277.4),
  ('#CB039', 2, '$22.500', 'CANELONES DE VERDURA', 'CHP-0013', '', 450.0, 310.4),
  ('#CB040', 2, '$11.100', 'TORTA BALCARCE', 'CHP-0098', '', 911.1, 221.0),
  ('#CB041', 2, '$11.100', 'FLAN CLÁSICO MIXTO', 'CHP-0097', '', 911.1, 242.0),
  ('#CB042', 2, '$11.100', 'CREPE DI GELATO', 'CHP-0096', '', 911.1, 277.0),
  ('#CB043', 2, '$4.800', 'LIMONADA(cid:31)', 'CHP-0134', '', 909.9, 370.2),
  ('#CB044', 2, '$3.700', 'H2O', 'CHP-0131', '', 909.9, 391.2),
  ('#CB045', 2, '$3.700', 'AGUA ECO CON/SIN GAS', 'CHP-0130', '', 909.9, 412.2),
  ('#CB046', 2, '$3.700', 'GASEOSA LÍNEA PEPSI', 'CHP-0138', '', 909.9, 433.2),
  ('#CB047', 2, '$71.400', 'NMILANESA XL PARA COMPARTIR', 'CHP-0022', '', 449.7, 364.9)
) as v(marca, pagina, original, nombre, codigo, faltan, x, y)
left join public.carta_productos p on p.carta_id = c.id and p.codigo = v.codigo
where t.archivo = 'chachingo-b4'
on conflict (plantilla_id, marca) do nothing;

-- plantilla chachingo-lujan-circuito-b4 → chachingo-lujan
insert into public.carta_plantillas (carta_id, nombre, archivo, formato, orden) select id, 'Carta B4', 'chachingo-lujan-circuito-b4', 'B4', 1 from public.cartas where slug = 'chachingo-lujan' on conflict (carta_id, archivo) do nothing;
insert into public.plantilla_precios (plantilla_id, marca, pagina, original, nombre_impreso, producto_id, digitos_faltantes, x, y)
select t.id, v.marca, v.pagina, v.original, v.nombre, p.id, v.faltan, v.x, v.y
from public.carta_plantillas t join public.cartas c on c.id = t.carta_id and c.slug = 'chachingo-lujan'
cross join (values
  ('#CL001', 1, '$47.800', 'LOMO CANCHERO COMPLETO PARA COMPARTIR', 'CHL-0291', '', 908.6, 194.3),
  ('#CL002', 1, '$34.000', 'LOMO CANCHERO SIMPLE PARA COMPARTIR', 'CHL-0292', '', 908.6, 243.3),
  ('#CL003', 1, '$30.100', 'LOMO GUACAMOLE', 'CHL-0050', '', 908.6, 278.3),
  ('#CL004', 1, '$27.600', 'LOMO CLÁSICO', 'CHL-0049', '', 908.6, 313.3),
  ('#CL005', 1, '$19.000', 'HAMBURGUESA AMERICANA', 'CHL-0046', '', 908.6, 348.3),
  ('#CL006', 1, '$18.900', 'HAMBURGUESA CLÁSICA', 'CHL-0047', '', 908.6, 383.3),
  ('#CL007', 1, '$17.500', 'HAMBURGUESA VEGETARIANA', 'CHL-0048', '', 908.6, 418.3),
  ('#CL008', 1, '$11.300', 'CHORIPAN CANCHERO', 'CHL-0293', '', 908.6, 453.3),
  ('#CL009', 1, '$11.200', 'TOSTADO DE JAMÓN Y QUESO EN PAN CIABATTA', 'CHL-0051', '', 908.6, 488.3),
  ('#CL010', 1, '$34.800', 'PICADA DEL 10', 'CHL-0013', '', 449.9, 88.3),
  ('#CL011', 1, '$29.200', 'RABAS', 'CHL-0015', '', 449.9, 133.3),
  ('#CL012', 1, '$16.400', 'BASTONES DE QUESO', 'CHL-0001', '', 449.9, 166.3),
  ('#CL013', 1, '$15.800', 'PROVOLETA', 'CHL-0014', '', 449.9, 199.3),
  ('#CL014', 1, '$15.000', 'TORTILLA RELLENA', 'CHL-0016', '', 449.9, 234.3),
  ('#CL015', 1, '$14.200', 'PAPAS CLÁSICAS', 'CHL-0012', '', 449.9, 267.3),
  ('#CL016', 1, '$14.100', 'BUÑUELOS DE ACELGA', 'CHL-0002', '', 449.9, 286.3),
  ('#CL017', 1, '$19.200', 'PAPAS CHACHINGO', 'CHL-0011', '', 449.9, 319.3),
  ('#CL018', 1, '$36.100', 'PIZZA SERRANA', 'CHL-0055', '', 449.9, 387.0),
  ('#CL019', 1, '$28.800', 'PIZZA ESPECIAL', 'CHL-0052', '', 449.9, 419.0),
  ('#CL020', 1, '$25.400', 'PIZZA NAPOLITANA', 'CHL-0054', '', 449.9, 449.0),
  ('#CL021', 1, '$22.100', 'PIZZA MOZZARELLA', 'CHL-0053', '', 449.9, 479.0),
  ('#CL022', 1, '$3.900', 'EMPANADA MENDOCINA', 'CHL-0005', '', 449.9, 514.0),
  ('#CL023', 1, '$3.900', 'EMPANADA DE JAMÓN Y QUESO', 'CHL-0004', '', 449.9, 546.0),
  ('#CL024', 1, '$19.400', 'ENSALADA CAESAR', 'CHL-0033', '', 453.6, 612.6),
  ('#CL025', 1, '$19.400', 'ENSALADA DEL DÍA', 'CHL-0034', '', 454.0, 647.6),
  ('#CL026', 2, '$28.100', 'MILANESA A CABALLO DE TERNERA', 'CHL-0039', '', 444.0, 427.9),
  ('#CL027', 2, '$28.100', 'MILANESA ESPECIAL DE TERNERA', 'CHL-0037', '', 444.0, 465.9),
  ('#CL028', 2, '$28.100', 'MILANESA NAPOLITANA DE TERNERA O POLLO', 'CHL-0294', '', 444.0, 515.9),
  ('#CL029', 2, '$27.300', 'MILANESA ESPECIAL DE POLLO', 'CHL-0040', '', 444.0, 553.9),
  ('#CL030', 2, '$27.300', 'MILANESA A CABALLO DE POLLO', 'CHL-0035', '', 444.0, 603.9),
  ('#CL031', 2, '$26.700', 'MILANESA DE TERNERA CON FIDEOS', 'CHL-0295', '', 444.0, 641.9),
  ('#CL032', 2, '$37.500', 'OJO DE BIFE CHACHINGO', 'CHL-0043', '', 450.0, 212.8),
  ('#CL033', 2, '$27.000', 'SORRENTINOS DE JAMÓN Y QUESO', 'CHL-0044', '', 450.0, 250.8),
  ('#CL034', 2, '$71.400', 'MILANESA XL PARA COMPARTIR', 'CHL-0042', '', 449.7, 316.0),
  ('#CL035', 2, '$20.200', 'COMBO INFANTIL', 'CHL-0115', '', 910.7, 95.4),
  ('#CL036', 2, '$20.200', 'COMBO CHICKEN', 'CHL-0114', '', 910.7, 130.4),
  ('#CL037', 2, '$11.100', 'TORTA BALCARCE', 'CHL-0118', '', 911.1, 221.0),
  ('#CL038', 2, '$11.100', 'FLAN CLÁSICO MIXTO', 'CHL-0117', '', 911.1, 242.0),
  ('#CL039', 2, '$11.100', 'CREPE DI GELATO', 'CHL-0116', '', 911.1, 277.0),
  ('#CL040', 2, '$4.800', 'LIMONADA(cid:31)', 'CHL-0158', '', 909.9, 370.2),
  ('#CL041', 2, '$3.700', 'H2O', 'CHL-0155', '', 909.9, 391.2),
  ('#CL042', 2, '$3.700', 'AGUA ECO CON/SIN GAS', 'CHL-0153', '', 909.9, 412.2),
  ('#CL043', 2, '$3.700', 'GASEOSA LÍNEA PEPSI', 'CHL-0162', '', 909.9, 433.2)
) as v(marca, pagina, original, nombre, codigo, faltan, x, y)
left join public.carta_productos p on p.carta_id = c.id and p.codigo = v.codigo
where t.archivo = 'chachingo-lujan-circuito-b4'
on conflict (plantilla_id, marca) do nothing;

-- plantilla chachingo-lujan-circuito-b4 → chachingo-circuito
insert into public.carta_plantillas (carta_id, nombre, archivo, formato, orden) select id, 'Carta B4', 'chachingo-lujan-circuito-b4', 'B4', 1 from public.cartas where slug = 'chachingo-circuito' on conflict (carta_id, archivo) do nothing;
insert into public.plantilla_precios (plantilla_id, marca, pagina, original, nombre_impreso, producto_id, digitos_faltantes, x, y)
select t.id, v.marca, v.pagina, v.original, v.nombre, p.id, v.faltan, v.x, v.y
from public.carta_plantillas t join public.cartas c on c.id = t.carta_id and c.slug = 'chachingo-circuito'
cross join (values
  ('#CL001', 1, '$47.800', 'LOMO CANCHERO COMPLETO PARA COMPARTIR', 'CHC-0225', '', 908.6, 194.3),
  ('#CL002', 1, '$34.000', 'LOMO CANCHERO SIMPLE PARA COMPARTIR', 'CHC-0226', '', 908.6, 243.3),
  ('#CL003', 1, '$30.100', 'LOMO GUACAMOLE', 'CHC-0029', '', 908.6, 278.3),
  ('#CL004', 1, '$27.600', 'LOMO CLÁSICO', 'CHC-0028', '', 908.6, 313.3),
  ('#CL005', 1, '$19.000', 'HAMBURGUESA AMERICANA', 'CHC-0025', '', 908.6, 348.3),
  ('#CL006', 1, '$18.900', 'HAMBURGUESA CLÁSICA', 'CHC-0026', '', 908.6, 383.3),
  ('#CL007', 1, '$17.500', 'HAMBURGUESA VEGETARIANA', 'CHC-0027', '', 908.6, 418.3),
  ('#CL008', 1, '$11.300', 'CHORIPAN CANCHERO', 'CHC-0227', '', 908.6, 453.3),
  ('#CL009', 1, '$11.200', 'TOSTADO DE JAMÓN Y QUESO EN PAN CIABATTA', 'CHC-0030', '', 908.6, 488.3),
  ('#CL010', 1, '$34.800', 'PICADA DEL 10', 'CHC-0007', '', 449.9, 88.3),
  ('#CL011', 1, '$29.200', 'RABAS', 'CHC-0009', '', 449.9, 133.3),
  ('#CL012', 1, '$16.400', 'BASTONES DE QUESO', 'CHC-0001', '', 449.9, 166.3),
  ('#CL013', 1, '$15.800', 'PROVOLETA', 'CHC-0008', '', 449.9, 199.3),
  ('#CL014', 1, '$15.000', 'TORTILLA RELLENA', 'CHC-0010', '', 449.9, 234.3),
  ('#CL015', 1, '$14.200', 'PAPAS CLÁSICAS', 'CHC-0006', '', 449.9, 267.3),
  ('#CL016', 1, '$14.100', 'BUÑUELOS DE ACELGA', 'CHC-0002', '', 449.9, 286.3),
  ('#CL017', 1, '$19.200', 'PAPAS CHACHINGO', 'CHC-0005', '', 449.9, 319.3),
  ('#CL018', 1, '$36.100', 'PIZZA SERRANA', 'CHC-0034', '', 449.9, 387.0),
  ('#CL019', 1, '$28.800', 'PIZZA ESPECIAL', 'CHC-0031', '', 449.9, 419.0),
  ('#CL020', 1, '$25.400', 'PIZZA NAPOLITANA', 'CHC-0033', '', 449.9, 449.0),
  ('#CL021', 1, '$22.100', 'PIZZA MOZZARELLA', 'CHC-0032', '', 449.9, 479.0),
  ('#CL022', 1, '$3.900', 'EMPANADA MENDOCINA', 'CHC-0004', '', 449.9, 514.0),
  ('#CL023', 1, '$3.900', 'EMPANADA DE JAMÓN Y QUESO', 'CHC-0003', '', 449.9, 546.0),
  ('#CL024', 1, '$19.400', 'ENSALADA CAESAR', 'CHC-0011', '', 453.6, 612.6),
  ('#CL025', 1, '$19.400', 'ENSALADA DEL DÍA', 'CHC-0012', '', 454.0, 647.6),
  ('#CL026', 2, '$28.100', 'MILANESA A CABALLO DE TERNERA', 'CHC-0017', '', 444.0, 427.9),
  ('#CL027', 2, '$28.100', 'MILANESA ESPECIAL DE TERNERA', 'CHC-0016', '', 444.0, 465.9),
  ('#CL028', 2, '$28.100', 'MILANESA NAPOLITANA DE TERNERA O POLLO', 'CHC-0228', '', 444.0, 515.9),
  ('#CL029', 2, '$27.300', 'MILANESA ESPECIAL DE POLLO', 'CHC-0018', '', 444.0, 553.9),
  ('#CL030', 2, '$27.300', 'MILANESA A CABALLO DE POLLO', 'CHC-0014', '', 444.0, 603.9),
  ('#CL031', 2, '$26.700', 'MILANESA DE TERNERA CON FIDEOS', 'CHC-0229', '', 444.0, 641.9),
  ('#CL032', 2, '$37.500', 'OJO DE BIFE CHACHINGO', 'CHC-0021', '', 450.0, 212.8),
  ('#CL033', 2, '$27.000', 'SORRENTINOS DE JAMÓN Y QUESO', 'CHC-0022', '', 450.0, 250.8),
  ('#CL034', 2, '$71.400', 'MILANESA XL PARA COMPARTIR', 'CHC-0020', '', 449.7, 316.0),
  ('#CL035', 2, '$20.200', 'COMBO INFANTIL', 'CHC-0042', '', 910.7, 95.4),
  ('#CL036', 2, '$20.200', 'COMBO CHICKEN', 'CHC-0041', '', 910.7, 130.4),
  ('#CL037', 2, '$11.100', 'TORTA BALCARCE', 'CHC-0045', '', 911.1, 221.0),
  ('#CL038', 2, '$11.100', 'FLAN CLÁSICO MIXTO', 'CHC-0044', '', 911.1, 242.0),
  ('#CL039', 2, '$11.100', 'CREPE DI GELATO', 'CHC-0043', '', 911.1, 277.0),
  ('#CL040', 2, '$4.800', 'LIMONADA(cid:31)', 'CHC-0085', '', 909.9, 370.2),
  ('#CL041', 2, '$3.700', 'H2O', 'CHC-0082', '', 909.9, 391.2),
  ('#CL042', 2, '$3.700', 'AGUA ECO CON/SIN GAS', 'CHC-0080', '', 909.9, 412.2),
  ('#CL043', 2, '$3.700', 'GASEOSA LÍNEA PEPSI', 'CHC-0089', '', 909.9, 433.2)
) as v(marca, pagina, original, nombre, codigo, faltan, x, y)
left join public.carta_productos p on p.carta_id = c.id and p.codigo = v.codigo
where t.archivo = 'chachingo-lujan-circuito-b4'
on conflict (plantilla_id, marca) do nothing;

-- plantilla chachingo-cafe-a4 → chachingo-aristides
insert into public.carta_plantillas (carta_id, nombre, archivo, formato, orden) select id, 'Cafetería A4 (frente y dorso)', 'chachingo-cafe-a4', 'A4', 2 from public.cartas where slug = 'chachingo-aristides' on conflict (carta_id, archivo) do nothing;
insert into public.plantilla_precios (plantilla_id, marca, pagina, original, nombre_impreso, producto_id, digitos_faltantes, x, y)
select t.id, v.marca, v.pagina, v.original, v.nombre, p.id, v.faltan, v.x, v.y
from public.carta_plantillas t join public.cartas c on c.id = t.carta_id and c.slug = 'chachingo-aristides'
cross join (values
  ('#CC001', 2, '$ 5.400', 'CAFE CON LECHE', 'CHA-0100', '3689', 101.6, 219.8),
  ('#CC002', 2, '$ 4.500', 'RISTRETTO', 'CHA-0104', '3689', 101.4, 126.2),
  ('#CC003', 2, '$ 4.700', 'AMERICANO', 'CHA-0317', '3689', 101.9, 172.7),
  ('#CC004', 2, '$ 4.500', 'ESPRESSO', 'CHA-0102', '3689', 222.4, 126.4),
  ('#CC005', 2, '$ 4.700', 'INFUSION', 'CHA-0105', '3689', 222.3, 219.0),
  ('#CC006', 2, '$ 5.100', 'CORTADO', 'CHA-0318', '3689', 222.5, 171.7),
  ('#CC007', 2, '$2.200', 'CROISSANT', 'CHA-0120', '', 262.0, 385.8),
  ('#CC008', 2, '$1.300', 'TORTITA', 'CHA-0122', '', 262.0, 402.0),
  ('#CC009', 2, '$2.900', 'ALFAJOR DEL DIA', 'CHA-0115', '', 260.8, 337.5),
  ('#CC010', 2, '$2.900', 'BUDIN DE LIMON', 'CHA-0118', '', 260.8, 353.6),
  ('#CC011', 2, '$2.900', 'BROWNIE', 'CHA-0117', '', 260.8, 369.7),
  ('#CC012', 2, '$3.600', 'CROISSANT CON JAMON Y QUESO', 'CHA-0119', '', 261.0, 321.3),
  ('#CC013', 2, '$11.200', 'TOSTADO DE JAMON Y QUESO', 'CHA-0032', '', 256.7, 305.2),
  ('#CC014', 2, '$4.000', 'ALFAJOR DE MAICENA SIN TACC', 'CHA-0091', '', 260.7, 497.2),
  ('#CC015', 2, '$6.300', 'ALFAJOR DE CACAO CHOCOLATE NEGRO SIN TACC', 'CHA-0090', '', 260.7, 481.7),
  ('#CC016', 2, '$2.800', 'MEDIALUNA SIN TACC', 'CHA-0121', '', 260.9, 512.8),
  ('#CC017', 2, '$2.400', 'TORTITA RASPADA SIN TACC', 'CHA-0124', '', 261.2, 529.0),
  ('#CC018', 2, '$12.500', 'TOSTADO DE JAMON Y QUESO SIN TACC', 'CHA-0125', '', 257.9, 466.0),
  ('#CC019', 2, '$4.700', 'COMBO CROISSANT', 'CHA-0107', '', 548.3, 420.4),
  ('#CC020', 2, '$4.700', 'COMBO TORTITA', 'CHA-0111', '', 548.3, 463.3),
  ('#CC021', 2, '$4.700', 'COMBO TOSTADAS', 'CHA-0112', '', 548.3, 506.3),
  ('#CC022', 2, '$19.100', 'COMBO HUEVOS REVUELTOS PARA 2', 'CHA-0109', '', 545.3, 85.5),
  ('#CC023', 2, '$13.900', 'COMBO INDIVIDUAL HUEVOS REVUELTOS', 'CHA-0110', '', 544.4, 150.2),
  ('#CC024', 2, '$12.300', 'COMBO TOSTADO', 'CHA-0113', '', 544.7, 204.9),
  ('#CC025', 2, '$10.100', 'COMBO AVOCADO', 'CHA-0106', '', 545.0, 258.2),
  ('#CC026', 2, '$8.700', 'COMBO YOGURT', 'CHA-0114', '', 548.2, 313.3),
  ('#CC027', 2, '$7.400', 'COMBO DULCE', 'CHA-0108', '', 548.3, 366.6)
) as v(marca, pagina, original, nombre, codigo, faltan, x, y)
left join public.carta_productos p on p.carta_id = c.id and p.codigo = v.codigo
where t.archivo = 'chachingo-cafe-a4'
on conflict (plantilla_id, marca) do nothing;

-- plantilla chachingo-cafe-a4 → chachingo-palmares
insert into public.carta_plantillas (carta_id, nombre, archivo, formato, orden) select id, 'Cafetería A4 (frente y dorso)', 'chachingo-cafe-a4', 'A4', 2 from public.cartas where slug = 'chachingo-palmares' on conflict (carta_id, archivo) do nothing;
insert into public.plantilla_precios (plantilla_id, marca, pagina, original, nombre_impreso, producto_id, digitos_faltantes, x, y)
select t.id, v.marca, v.pagina, v.original, v.nombre, p.id, v.faltan, v.x, v.y
from public.carta_plantillas t join public.cartas c on c.id = t.carta_id and c.slug = 'chachingo-palmares'
cross join (values
  ('#CC001', 2, '$ 5.400', 'CAFE CON LECHE', 'CHP-0100', '3689', 101.6, 219.8),
  ('#CC002', 2, '$ 4.500', 'RISTRETTO', 'CHP-0105', '3689', 101.4, 126.2),
  ('#CC003', 2, '$ 4.700', 'AMERICANO', 'CHP-0099', '3689', 101.9, 172.7),
  ('#CC004', 2, '$ 4.500', 'ESPRESSO', 'CHP-0103', '3689', 222.4, 126.4),
  ('#CC005', 2, '$ 4.700', 'INFUSION', 'CHP-0106', '3689', 222.3, 219.0),
  ('#CC006', 2, '$ 5.100', 'CORTADO', 'CHP-0102', '3689', 222.5, 171.7),
  ('#CC007', 2, '$2.200', 'CROISSANT', 'CHP-0121', '', 262.0, 385.8),
  ('#CC008', 2, '$1.300', 'TORTITA', 'CHP-0123', '', 262.0, 402.0),
  ('#CC009', 2, '$2.900', 'ALFAJOR DEL DIA', 'CHP-0116', '', 260.8, 337.5),
  ('#CC010', 2, '$2.900', 'BUDIN DE LIMON', 'CHP-0119', '', 260.8, 353.6),
  ('#CC011', 2, '$2.900', 'BROWNIE', 'CHP-0118', '', 260.8, 369.7),
  ('#CC012', 2, '$3.600', 'CROISSANT CON JAMON Y QUESO', 'CHP-0120', '', 261.0, 321.3),
  ('#CC013', 2, '$11.200', 'TOSTADO DE JAMON Y QUESO', 'CHP-0032', '', 256.7, 305.2),
  ('#CC014', 2, '$4.000', 'ALFAJOR DE MAICENA SIN TACC', 'CHP-0090', '', 260.7, 497.2),
  ('#CC015', 2, '$6.300', 'ALFAJOR DE CACAO CHOCOLATE NEGRO SIN TACC', 'CHP-0089', '', 260.7, 481.7),
  ('#CC016', 2, '$2.800', 'MEDIALUNA SIN TACC', 'CHP-0122', '', 260.9, 512.8),
  ('#CC017', 2, '$2.400', 'TORTITA RASPADA SIN TACC', 'CHP-0125', '', 261.2, 529.0),
  ('#CC018', 2, '$12.500', 'TOSTADO DE JAMON Y QUESO SIN TACC', 'CHP-0126', '', 257.9, 466.0),
  ('#CC019', 2, '$4.700', 'COMBO CROISSANT', 'CHP-0108', '', 548.3, 420.4),
  ('#CC020', 2, '$4.700', 'COMBO TORTITA', 'CHP-0112', '', 548.3, 463.3),
  ('#CC021', 2, '$4.700', 'COMBO TOSTADAS', 'CHP-0113', '', 548.3, 506.3),
  ('#CC022', 2, '$19.100', 'COMBO HUEVOS REVUELTOS PARA 2', 'CHP-0110', '', 545.3, 85.5),
  ('#CC023', 2, '$13.900', 'COMBO INDIVIDUAL HUEVOS REVUELTOS', 'CHP-0111', '', 544.4, 150.2),
  ('#CC024', 2, '$12.300', 'COMBO TOSTADO', 'CHP-0114', '', 544.7, 204.9),
  ('#CC025', 2, '$10.100', 'COMBO AVOCADO', 'CHP-0107', '', 545.0, 258.2),
  ('#CC026', 2, '$8.700', 'COMBO YOGURT', 'CHP-0115', '', 548.2, 313.3),
  ('#CC027', 2, '$7.400', 'COMBO DULCE', 'CHP-0109', '', 548.3, 366.6)
) as v(marca, pagina, original, nombre, codigo, faltan, x, y)
left join public.carta_productos p on p.carta_id = c.id and p.codigo = v.codigo
where t.archivo = 'chachingo-cafe-a4'
on conflict (plantilla_id, marca) do nothing;

-- plantilla chachingo-cafe-a4 → chachingo-lujan
insert into public.carta_plantillas (carta_id, nombre, archivo, formato, orden) select id, 'Cafetería A4 (frente y dorso)', 'chachingo-cafe-a4', 'A4', 2 from public.cartas where slug = 'chachingo-lujan' on conflict (carta_id, archivo) do nothing;
insert into public.plantilla_precios (plantilla_id, marca, pagina, original, nombre_impreso, producto_id, digitos_faltantes, x, y)
select t.id, v.marca, v.pagina, v.original, v.nombre, p.id, v.faltan, v.x, v.y
from public.carta_plantillas t join public.cartas c on c.id = t.carta_id and c.slug = 'chachingo-lujan'
cross join (values
  ('#CC001', 2, '$ 5.400', 'CAFE CON LECHE', 'CHL-0120', '3689', 101.6, 219.8),
  ('#CC002', 2, '$ 4.500', 'RISTRETTO', 'CHL-0125', '3689', 101.4, 126.2),
  ('#CC003', 2, '$ 4.700', 'AMERICANO', 'CHL-0119', '3689', 101.9, 172.7),
  ('#CC004', 2, '$ 4.500', 'ESPRESSO', 'CHL-0123', '3689', 222.4, 126.4),
  ('#CC005', 2, '$ 4.700', 'INFUSION', 'CHL-0126', '3689', 222.3, 219.0),
  ('#CC006', 2, '$ 5.100', 'CORTADO', 'CHL-0122', '3689', 222.5, 171.7),
  ('#CC007', 2, '$2.200', 'CROISSANT', 'CHL-0140', '', 262.0, 385.8),
  ('#CC008', 2, '$1.300', 'TORTITA', 'CHL-0142', '', 262.0, 402.0),
  ('#CC009', 2, '$2.900', 'ALFAJOR DEL DIA', 'CHL-0136', '', 260.8, 337.5),
  ('#CC010', 2, '$2.900', 'BUDIN DE LIMON', 'CHL-0138', '', 260.8, 353.6),
  ('#CC011', 2, '$2.900', 'BROWNIE', 'CHL-0137', '', 260.8, 369.7),
  ('#CC012', 2, '$3.600', 'CROISSANT CON JAMON Y QUESO', 'CHL-0139', '', 261.0, 321.3),
  ('#CC013', 2, '$11.200', 'TOSTADO DE JAMON Y QUESO', 'CHL-0051', '', 256.7, 305.2),
  ('#CC014', 2, '$4.000', 'ALFAJOR DE MAICENA SIN TACC', 'CHL-0110', '', 260.7, 497.2),
  ('#CC015', 2, '$6.300', 'ALFAJOR DE CACAO CHOCOLATE NEGRO SIN TACC', 'CHL-0109', '', 260.7, 481.7),
  ('#CC016', 2, '$2.800', 'MEDIALUNA SIN TACC', 'CHL-0141', '', 260.9, 512.8),
  ('#CC017', 2, '$2.400', 'TORTITA RASPADA SIN TACC', 'CHL-0144', '', 261.2, 529.0),
  ('#CC018', 2, '$12.500', 'TOSTADO DE JAMON Y QUESO SIN TACC', 'CHL-0145', '', 257.9, 466.0),
  ('#CC019', 2, '$4.700', 'COMBO CROISSANT', 'CHL-0128', '', 548.3, 420.4),
  ('#CC020', 2, '$4.700', 'COMBO TORTITA', 'CHL-0132', '', 548.3, 463.3),
  ('#CC021', 2, '$4.700', 'COMBO TOSTADAS', 'CHL-0133', '', 548.3, 506.3),
  ('#CC022', 2, '$19.100', 'COMBO HUEVOS REVUELTOS PARA 2', 'CHL-0130', '', 545.3, 85.5),
  ('#CC023', 2, '$13.900', 'COMBO INDIVIDUAL HUEVOS REVUELTOS', 'CHL-0131', '', 544.4, 150.2),
  ('#CC024', 2, '$12.300', 'COMBO TOSTADO', 'CHL-0134', '', 544.7, 204.9),
  ('#CC025', 2, '$10.100', 'COMBO AVOCADO', 'CHL-0127', '', 545.0, 258.2),
  ('#CC026', 2, '$8.700', 'COMBO YOGURT', 'CHL-0135', '', 548.2, 313.3),
  ('#CC027', 2, '$7.400', 'COMBO DULCE', 'CHL-0129', '', 548.3, 366.6)
) as v(marca, pagina, original, nombre, codigo, faltan, x, y)
left join public.carta_productos p on p.carta_id = c.id and p.codigo = v.codigo
where t.archivo = 'chachingo-cafe-a4'
on conflict (plantilla_id, marca) do nothing;

-- plantilla chachingo-cafe-a4 → chachingo-circuito
insert into public.carta_plantillas (carta_id, nombre, archivo, formato, orden) select id, 'Cafetería A4 (frente y dorso)', 'chachingo-cafe-a4', 'A4', 2 from public.cartas where slug = 'chachingo-circuito' on conflict (carta_id, archivo) do nothing;
insert into public.plantilla_precios (plantilla_id, marca, pagina, original, nombre_impreso, producto_id, digitos_faltantes, x, y)
select t.id, v.marca, v.pagina, v.original, v.nombre, p.id, v.faltan, v.x, v.y
from public.carta_plantillas t join public.cartas c on c.id = t.carta_id and c.slug = 'chachingo-circuito'
cross join (values
  ('#CC001', 2, '$ 5.400', 'CAFE CON LECHE', 'CHC-0047', '3689', 101.6, 219.8),
  ('#CC002', 2, '$ 4.500', 'RISTRETTO', 'CHC-0051', '3689', 101.4, 126.2),
  ('#CC003', 2, '$ 4.700', 'AMERICANO', 'CHC-0046', '3689', 101.9, 172.7),
  ('#CC004', 2, '$ 4.500', 'ESPRESSO', 'CHC-0049', '3689', 222.4, 126.4),
  ('#CC005', 2, '$ 4.700', 'INFUSION', 'CHC-0052', '3689', 222.3, 219.0),
  ('#CC006', 2, '$ 5.100', 'CORTADO', 'CHC-0230', '3689', 222.5, 171.7),
  ('#CC007', 2, '$2.200', 'CROISSANT', 'CHC-0067', '', 262.0, 385.8),
  ('#CC008', 2, '$1.300', 'TORTITA', 'CHC-0069', '', 262.0, 402.0),
  ('#CC009', 2, '$2.900', 'ALFAJOR DEL DIA', 'CHC-0062', '', 260.8, 337.5),
  ('#CC010', 2, '$2.900', 'BUDIN DE LIMON', 'CHC-0065', '', 260.8, 353.6),
  ('#CC011', 2, '$2.900', 'BROWNIE', 'CHC-0064', '', 260.8, 369.7),
  ('#CC012', 2, '$3.600', 'CROISSANT CON JAMON Y QUESO', 'CHC-0066', '', 261.0, 321.3),
  ('#CC013', 2, '$11.200', 'TOSTADO DE JAMON Y QUESO', 'CHC-0030', '', 256.7, 305.2),
  ('#CC014', 2, '$4.000', 'ALFAJOR DE MAICENA SIN TACC', 'CHC-0037', '', 260.7, 497.2),
  ('#CC015', 2, '$6.300', 'ALFAJOR DE CACAO CHOCOLATE NEGRO SIN TACC', 'CHC-0036', '', 260.7, 481.7),
  ('#CC016', 2, '$2.800', 'MEDIALUNA SIN TACC', 'CHC-0068', '', 260.9, 512.8),
  ('#CC017', 2, '$2.400', 'TORTITA RASPADA SIN TACC', 'CHC-0071', '', 261.2, 529.0),
  ('#CC018', 2, '$12.500', 'TOSTADO DE JAMON Y QUESO SIN TACC', 'CHC-0072', '', 257.9, 466.0),
  ('#CC019', 2, '$4.700', 'COMBO CROISSANT', 'CHC-0054', '', 548.3, 420.4),
  ('#CC020', 2, '$4.700', 'COMBO TORTITA', 'CHC-0058', '', 548.3, 463.3),
  ('#CC021', 2, '$4.700', 'COMBO TOSTADAS', 'CHC-0059', '', 548.3, 506.3),
  ('#CC022', 2, '$19.100', 'COMBO HUEVOS REVUELTOS PARA 2', 'CHC-0056', '', 545.3, 85.5),
  ('#CC023', 2, '$13.900', 'COMBO INDIVIDUAL HUEVOS REVUELTOS', 'CHC-0057', '', 544.4, 150.2),
  ('#CC024', 2, '$12.300', 'COMBO TOSTADO', 'CHC-0060', '', 544.7, 204.9),
  ('#CC025', 2, '$10.100', 'COMBO AVOCADO', 'CHC-0053', '', 545.0, 258.2),
  ('#CC026', 2, '$8.700', 'COMBO YOGURT', 'CHC-0061', '', 548.2, 313.3),
  ('#CC027', 2, '$7.400', 'COMBO DULCE', 'CHC-0055', '', 548.3, 366.6)
) as v(marca, pagina, original, nombre, codigo, faltan, x, y)
left join public.carta_productos p on p.carta_id = c.id and p.codigo = v.codigo
where t.archivo = 'chachingo-cafe-a4'
on conflict (plantilla_id, marca) do nothing;

-- plantilla chachingo-cafe-dalvian-a4 → chachingo-dalvian
insert into public.carta_plantillas (carta_id, nombre, archivo, formato, orden) select id, 'Cafetería A4 (frente y dorso)', 'chachingo-cafe-dalvian-a4', 'A4', 2 from public.cartas where slug = 'chachingo-dalvian' on conflict (carta_id, archivo) do nothing;
insert into public.plantilla_precios (plantilla_id, marca, pagina, original, nombre_impreso, producto_id, digitos_faltantes, x, y)
select t.id, v.marca, v.pagina, v.original, v.nombre, p.id, v.faltan, v.x, v.y
from public.carta_plantillas t join public.cartas c on c.id = t.carta_id and c.slug = 'chachingo-dalvian'
cross join (values
  ('#CD001', 2, '$ 5.400', 'CAFE CON LECHE', 'CHD-0109', '9', 101.6, 199.8),
  ('#CD002', 2, '$ 4.500', 'RISTRETTO', 'CHD-0117', '9', 101.4, 121.2),
  ('#CD003', 2, '$ 4.700', 'AMERICANO', 'CHD-0108', '9', 101.9, 159.7),
  ('#CD004', 2, '$ 4.500', 'ESPRESSO', 'CHD-0114', '9', 222.4, 121.4),
  ('#CD005', 2, '$ 4.700', 'INFUSION', 'CHD-0119', '9', 222.3, 199.1),
  ('#CD006', 2, '$2.200', 'CROISSANT', 'CHD-0134', '', 262.0, 412.1),
  ('#CD007', 2, '$1.300', 'TORTITA', 'CHD-0136', '', 262.0, 424.3),
  ('#CD008', 2, '$2.900', 'ALFAJOR DEL DIA', 'CHD-0129', '', 260.8, 375.6),
  ('#CD009', 2, '$2.900', 'BUDIN DE LIMON', 'CHD-0132', '', 260.8, 387.7),
  ('#CD010', 2, '$2.900', 'BROWNIE', 'CHD-0131', '', 260.8, 399.9),
  ('#CD011', 2, '$3.600', 'CROISSANT CON JAMON Y QUESO', 'CHD-0133', '', 261.0, 363.4),
  ('#CD012', 2, '$11.200', 'TOSTADO DE JAMON Y QUESO', 'CHD-0038', '', 256.7, 351.2),
  ('#CD013', 2, '$4.000', 'ALFAJOR DE MAICENA SIN TACC', 'CHD-0097', '', 260.7, 504.7),
  ('#CD014', 2, '$6.300', 'ALFAJOR DE CACAO CHOCOLATE NEGRO SIN TACC', 'CHD-0096', '', 260.7, 492.6),
  ('#CD015', 2, '$2.800', 'MEDIALUNA SIN TACC', 'CHD-0135', '', 260.9, 516.9),
  ('#CD016', 2, '$2.400', 'TORTITA RASPADA SIN TACC', 'CHD-0137', '', 261.2, 529.0),
  ('#CD017', 2, '$12.500', 'TOSTADO DE JAMON Y QUESO SIN TACC', 'CHD-0138', '', 257.9, 480.5),
  ('#CD018', 2, '$ 5.100', 'CORTADO', 'CHD-0113', '9', 222.5, 161.7),
  ('#CD019', 2, '$ 6.800', 'CAPPUCCINO', 'CHD-0112', '9', 101.8, 282.2),
  ('#CD020', 2, '$ 6.300', 'MACCHIATO', 'CHD-0111', '9', 222.1, 243.0),
  ('#CD021', 2, '$ 6.800', 'SUBMARINO', 'CHD-0118', '9', 222.2, 282.6),
  ('#CD022', 2, '$ 6.300', 'LAGRIMA', 'CHD-0116', '9', 101.6, 242.1),
  ('#CD023', 2, '$4.700', 'COMBO CROISSANT', 'CHD-0121', '', 548.3, 420.4),
  ('#CD024', 2, '$4.700', 'COMBO TORTITA', 'CHD-0125', '', 548.3, 463.3),
  ('#CD025', 2, '$4.700', 'COMBO TOSTADAS', 'CHD-0126', '', 548.3, 506.3),
  ('#CD026', 2, '$19.100', 'COMBO HUEVOS REVUELTOS PARA 2', 'CHD-0123', '', 545.3, 85.5),
  ('#CD027', 2, '$13.900', 'COMBO INDIVIDUAL HUEVOS REVUELTOS', 'CHD-0124', '', 544.4, 150.2),
  ('#CD028', 2, '$12.300', 'COMBO TOSTADO', 'CHD-0127', '', 544.7, 204.9),
  ('#CD029', 2, '$10.100', 'COMBO AVOCADO', 'CHD-0120', '', 545.0, 258.2),
  ('#CD030', 2, '$8.700', 'COMBO YOGURT', 'CHD-0128', '', 548.2, 313.3),
  ('#CD031', 2, '$7.400', 'COMBO DULCE', 'CHD-0122', '', 548.3, 366.6)
) as v(marca, pagina, original, nombre, codigo, faltan, x, y)
left join public.carta_productos p on p.carta_id = c.id and p.codigo = v.codigo
where t.archivo = 'chachingo-cafe-dalvian-a4'
on conflict (plantilla_id, marca) do nothing;

# A

## A1
### a)

db.despachos.find({
  patio: "P5",
  carga: "Combustivel",
  registrado_em: { $gte: new Date("2026-04-01") }
}).sort({ peso_kg: -1 }).limit(15).explain("executionStats")

> Status   
stage: 'COLLSCAN'
stage: 'SORT'
nReturned: 15
executionTimeMillis: 184
totalDocsExamined: 400000
totalKeysExamined: 0

### b)

db.despachos.createIndex(
  { patio: 1, carga: 1, registrado_em: 1, peso_kg: -1 },
  { name: "idx_a1_ordem_filtro" }
)

db.despachos.find({
  patio: "P5",
  carga: "Combustivel",
  registrado_em: { $gte: new Date("2026-04-01") }
}).sort({ peso_kg: -1 }).limit(15).explain("executionStats")

> Status 
stage: 'IXSCAN'
stage: 'FETCH'
stage: 'SORT'
nReturned: 15
executionTimeMillis: 18
totalDocsExamined: 15
totalKeysExamined: 14030

### c)

Removendo índice anterior:

db.despachos.dropIndex("idx_a1_filtro")

Consulta com índice ESR:

db.despachos.createIndex(
  { patio: 1, carga: 1, peso_kg: -1, registrado_em: 1, },
  { name: "idx_a1_esr" }
)

db.despachos.find({
  patio: "P5",
  carga: "Combustivel",
  registrado_em: { $gte: new Date("2026-04-01") }
}).sort({ peso_kg: -1 }).limit(15).explain("executionStats")

> Status

 stage: 'LIMIT'
 stage: 'FETCH'
 stage: 'IXSCAN'
 nReturned: 15
 executionTimeMillis: 4
 totalDocsExamined: 15
 totalKeysExamined: 21

 ### d)

> Status a)
   stage: 'SORT'
 { stage: 'COLLSCAN', nReturned: 15, executionTimeMillis: 184, totalDocsExamined: 400000, totalKeysExamined: 0 }

> Status b)
   stage: 'SORT'
   stage: 'FETCH''
 { stage: 'IXSCAN', nReturned: 15, executionTimeMillis: 18, totalDocsExamined: 15, totalKeysExamined: 14030 }

> Status c)
   stage: 'LIMIT'
   stage: 'FETCH'
 { stage: 'IXSCAN', nReturned: 15, executionTimeMillis: 4, totalDocsExamined: 15, totalKeysExamined: 21 }

 > Resposta:

A principal diferença está na ordem dos parâmetros da B-Tree. Na b), o peso acaba não ficado na ordem geral devido ao intervalo das datas, como consequência, o Mongo precisa rodar um SORT na memória. Já na c), como o registrado_em fica em último, o índice já vem na ordem decrescente de peso, assim não precisando do SORT.




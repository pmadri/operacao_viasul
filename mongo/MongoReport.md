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
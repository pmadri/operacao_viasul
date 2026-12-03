# A

## A1
### a)

1. Sem índice:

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

1. Com indíce: 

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

1. Removendo índice anterior:

db.despachos.dropIndex("idx_a1_filtro")

2. Consulta com índice ESR:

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

1. Resposta:

A principal diferença está na ordem dos parâmetros da B-Tree. Na b), o peso acaba não ficado na ordem geral devido ao intervalo das datas, como consequência, o Mongo precisa rodar um SORT na memória. Já na c), como o registrado_em fica em último, o índice já vem na ordem decrescente de peso, assim não precisando do SORT.

## A2

1. Consulta sem índice:

db.despachos.find({
  posicao: {
    $nearSphere: {
      $geometry: {
        type: "Point",
        coordinates: [-51.1690, -23.3210]
      },
      $maxDistance: 350
    }
  }
}).limit(12)

> Erro: 

Uncaught:
MongoServerError[NoQueryExecutionPlans]: error enumerating plans for query: ns=viasul.despachos limit=12Tree: GEONEAR  field=posicao maxdist=350 isNearSphere=0
Sort: {}
Proj: {}
 planner returned error :: caused by :: unable to find index for $geoNear query

2. Criação do índice 2dsphere e execução com .explain("executionStats")

db.despachos.createIndex(
  { posicao: "2dsphere" },
  { name: "idx_posicao_2dsphere" }
)

db.despachos.find({
  posicao: {
    $nearSphere: {
      $geometry: {
        type: "Point",
        coordinates: [-51.1690, -23.3210]
      },
      $maxDistance: 350
    }
  }
}).limit(12).explain("executionStats")

3. Removendo índice:

db.despachos.dropIndex("idx_a2_posicao_2dsphere")

4. Explicação de cada etapa do plano

Estágio geoespacial (2dsphere / GEO_NEAR_2DSPHERE): olha o mapa/índice em posicao para achar quem está a até 300 metros do ponto do incidente e já coloca do mais perto para o mais longe.

FETCH: pega o documento completo de cada posição encontrada para mostrar os dados da movimentação.

LIMIT: para assim que entregar no máximo 12 resultados.

## A3

1. Ver os dados e o tipo de documento de coletado_em

db.telemetria.findOne()
typeof db.telemetria.findOne().coletado_em
db.telemetria.getIndexes()

2. Comando para criar o índice TTL corretamente

db.telemetria.createIndex(
  { registrado_em: 1 },
  { expireAfterSeconds: 3888000, name: "idx_a3_ttl_coletado_em" }
)

3. Causa Raiz

> Resposta:

A thread de expiração TTL do MongoDB só calcula o vencimento em campos indexados cujo valor seja do tipo BSON Date. Quando o valor é String, o MongoDB não converte texto para data e ignora o documento sem gerar erro, fazendo com que nenhum alerta antigo seja removido.

4. Removendo índice:

db.telemtria.dropIndex("idx_a3_ttl_coletado_em")

## A4

1. Criar o índice que cobre a consulta

db.despachos.createIndex(
  { operacao: 1, patio: 1, vagao: 1 },
  { name: "idx_a4_coberta" }
)

2. Rodar a consulta com _id: 0 e explain("executionStats")

db.despachos.find(
  { operacao: "triagem", patio: "P5" },
  { _id: 0, vagao: 1 }
).explain("executionStats")

3. Remover _id: 0 da projeção e rodar o explain("executionStats") novamente

db.despachos.find(
  { operacao: "triagem", patio: "P5" },
  { vagao: 1 }
).explain("executionStats")

4. Limpeza ao concluir a A4

db.despachos.dropIndex("idx_a4_coberta")

5. Explicação

> Resposta:

Ao remover _id: 0, a consulta deixa de ser coberta pelo índice. No explain("executionStats"), aparece o estágio FETCH acima do IXSCAN, a projeção muda de PROJECTION_COVERED para PROJECTION_SIMPLE e o contador totalDocsExamined deixa de ser 0, passando a refletir a leitura dos documentos na coleção.

Pois No MongoDB, o campo _id é retornado por padrão em toda consulta, a menos que seja explicitamente omitido (_id: 0). Como o índice { operacao: 1, patio: 1, vagao: 1 } armazena apenas esses três campos e não contém _id, o otimizador não consegue satisfazer a projeção { vagao: 1 } (que exige _id + vagao) somente lendo as chaves do índice, obrigando o servidor a buscar os documentos completos no disco/memória via FETCH.


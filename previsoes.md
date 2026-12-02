# Previsões MongoDB

## A

## A1
### a) 

A consulta não possui nenhum indíce, vai ler o banco de dados inteiro até achar os dados desejados, configura como COLLSCAN

### b)

Ao adicionar o índice, ele vai ordenar primeira por patio, depois por carga, depois registrado_em e por fim por peso, de forma decrescente, configura como IXSCAN


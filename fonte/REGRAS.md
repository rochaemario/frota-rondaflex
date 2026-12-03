# Fonte do app Controle de Frota — regras para qualquer conversa com o Claude

Esta pasta guarda a fonte de onde o app publicado (index.html, shim.js, sw.js...) e gerado.
O app publicado na raiz do repositorio e SEMPRE gerado a partir daqui; nunca edite index.html direto.

## Antes de mudar ou publicar
1. Busque o repositorio e confira se a ultima versao publicada e a mesma que voce tem.
   Se alguem publicou por fora (outro chat), incorpore a mudanca na fonte ANTES de publicar.
   Publicar sem isso apaga o trabalho do outro chat.
2. Mexa no app por UM chat de cada vez.
3. Nada e aplicado sem o usuario dizer "Execute" ou "xx". Sempre manter a opcao de desfazer.

## Como restaurar a fonte numa conversa nova
- `fonte/frota.html.txt` -> `/home/claude/frota.html`
- `fonte/pwa/` -> `/home/claude/pwa/` (build.py e src/)
- `fonte/publicar.sh` -> `/home/claude/publicar.sh`
- Clonar o repositorio em `/home/claude/frota-rondaflex`

## Publicar
`/home/claude/publicar.sh vNNN "mensagem"` — confere mudancas de fora, gera, guarda a fonte e cria o ramo versao-vNNN.

## Desfazer ("voltar vNNN")
Cada versao publicada tem um ramo `versao-vNNN` no repositorio, com a fonte junto.
Para voltar: pegar `fonte/` desse ramo, restaurar e publicar como nova versao.

## Teste (descontinuado em 03/12/2026, v450)
- O app de teste (/teste) foi descontinuado. No site so fica um aviso que limpa o app de teste do aparelho e leva ao oficial.
- Copia completa do teste como estava: ramo `teste-arquivado`. Os dados com prefixo teste/ continuam no Supabase (nao apagados).
- publicar.sh nao precisa mais restaurar teste/: o build gera so o aviso.
- O codigo de teste dentro do app (OS_TESTE, Atualizar copia, Levar para o oficial) so liga com dados teste/ e fica parado.

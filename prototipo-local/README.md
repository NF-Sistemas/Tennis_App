# Protótipo funcional · MatchPoint

Protótipo para a apresentação da Etapa 1. Roda um servidor local com login de professor e aluno, e as ações de um aparecem na tela do outro em até 3 segundos.

Não substitui o app da Etapa 2 (Flutter + Supabase). Os dados ficam só na memória: ao fechar o servidor, tudo volta ao estado inicial.

## Como rodar

Precisa do **Node.js 18 ou mais novo**. Não tem `npm install`.

- **Windows:** dois cliques em `Iniciar.bat` (abre o navegador sozinho).
- **Terminal:** `node server.js` e abra http://localhost:3000

## Usuários de teste

| Perfil | E-mail | Senha |
|---|---|---|
| Professor (Carlos) | professor@matchpoint.app | prof123 |
| Aluno (João) | aluno@matchpoint.app | aluno123 |

A tela de login também tem botões para entrar direto com cada um.

**Para apresentar com os dois ao mesmo tempo**, ligue o "Modo apresentação" no painel lateral (ou abra com `?duo=1`): os dois celulares aparecem lado a lado, cada um com o próprio login.

**Tema escuro:** botão no painel lateral ou no Perfil. Usa o azul do brandbook.

## Organização das telas

Segue as referências que o cliente mandou: torneios e ranking por classe ficam na frente, e aulas e turma ficam em "Mais".

- **Aluno:**
  - Início: posição na classe, próximo torneio e próxima aula.
  - Torneios.
  - Rankings: masculino/feminino, da 1ª à 5ª classe.
  - Jogadores: perfil com histórico e confronto direto.
  - Mais: agenda, turma e desafios, avaliação, registrar resultado e perfil.
- **Professor:**
  - Início: lista de presença e o que falta resolver.
  - Torneios: criar, aprovar inscrições, gerar a chave, lançar placar e encerrar.
  - Rankings.
  - Alunos.
  - Mais: aulas, partidas e disputas, e perfil.

## Versão para o navegador (GitHub Pages)

`node gerar-site.js` cria a pasta `site/`, com as mesmas telas e regras, sem servidor e sem senhas. Os dados são fictícios e ficam só naquele navegador. A pasta `site/` é o conteúdo da branch `gh-pages`.

## Roteiro sugerido para a apresentação

1. **Aluno:** confirma presença na próxima aula → **Professor:** a lista de presença atualiza sozinha.
2. **Aluno:** confirma o placar que o Pedro registrou → o Ranking atualiza (vitória +10).
3. **Professor → Partidas:** valida o placar em disputa entre João e Maria → o ranking do aluno muda.
4. **Professor → Alunos → João:** dá notas de 1 a 5 nos fundamentos → **Aluno → Desempenho** mostra a avaliação.
5. **Professor → Aulas:** cria uma aula → aparece na **Agenda** do aluno.
6. **Aluno → Início → Entrar em outra turma:** `XYZ789` (expirado, dá erro) e `INI456` (entra na Iniciante B).
7. **Aluno → Jogadores:** desafia um colega da turma. Para quem não é da turma, o botão não aparece.
8. **Aluno → Início:** inscreve-se no Open de Verão → **Professor → Torneios:** aprova a inscrição → o aluno vê "Inscrição aprovada".
9. **Professor → Torneios → Copa Primavera:** lança o placar da final e encerra → **Aluno → Rankings:** os pontos entram na classe.

Agenda, Turma, Desempenho e Partidas agora ficam em **Mais**.

Para voltar ao começo, use "Reiniciar demonstração" no canto superior direito da página (no computador) ou no Perfil (no celular).

## Regras de negócio implementadas

- **RN01:** pelo código de convite a entrada é direta. O código vale 7 dias e pode ser revogado.
- **RN04:** desafio só entre alunos da mesma turma.
- **RN05:** o adversário tem 24h para confirmar ou contestar. Sem resposta, o placar é confirmado automaticamente. Se houver contestação, o professor decide.
- **RN06:** confirmar ou cancelar presença até 4h antes. Quem não confirmou aparece como "Status incerto".
- **RN07:** limite de 1 a 6 alunos por aula.
- **RN08 e RN09:** vitória +10, derrota 0. Só contam partidas confirmadas.
- **RN10:** o professor pode lançar o placar direto.
- **Inscrição em torneio:**
  - O aluno só se inscreve dentro do prazo, na classe e na categoria do torneio, e se houver vaga.
  - O professor aprova cada inscrição.
- **Chave do torneio:**
  - A chave usa os 8 (ou 4) melhores do ranking entre os aprovados: 1º x 8º, 4º x 5º, 3º x 6º e 2º x 7º.
  - Só dá para encerrar o torneio depois de lançar o placar da final.
- **Ranking por classe:** campeão 100, vice 60, semifinal 35, quartas 20, somados por classe e sexo.
- **RNF06:** cada perfil só executa as próprias ações, e o servidor recusa as dos outros.

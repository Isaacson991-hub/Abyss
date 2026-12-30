# ABYSS — The Lost Soul (PC)

Shell Electron para Windows, Linux e macOS. Usa exatamente o mesmo bundle `www/` do Android e do PWA, por isso a lógica do jogo não é duplicada.

## Preparar e executar

```bash
npm run build:www        # na raiz: gera www/ a partir do projeto
cd pc
npm install              # instala Electron (não é dependência do jogo)
npm start
```

## Janela e controles

- Janela 1280×853 (proporção 3:2 do canvas), redimensionável, mínimo 960×640.
- `F11` alterna ecrã completo. `F12` abre as ferramentas de programador só em modo de desenvolvimento.
- Teclado: WASD move, setas atiram, Espaço = Dash, Q/E = ativo, F/Enter = interagir, M/Tab = mapa, ESC/P = pausa, Shift = correr.
- Rato: opção "Mirar com Mouse (Desktop)" nas Configurações.
- Save: `localStorage` do Electron, guardado na pasta de dados da aplicação (persistente entre sessões). É compatível com o save web porque usa o mesmo formato e chaves.
- Links externos abrem no navegador do sistema; a janela não navega para fora do jogo.

## Empacotar instaladores

O shell está pronto para `electron-builder` ou `electron-forge` (não incluído). Adicione-o como dependência de desenvolvimento em `pc/` e aponte `files`/`extraResources` para `../www`. Os instaladores não foram gerados nesta VM porque não há ambiente gráfico nem Electron instalado.

## Limitações verificadas

- Sintaxe de `main.cjs` e `preload.cjs` verificada com `node --check`.
- Execução gráfica, atalhos e persistência de save no Electron **não** foram testados nesta VM.

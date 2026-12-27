# ABYSS — The Lost Soul: build Android (Capacitor)

O jogo web é empacotado como app Android com **Capacitor 7** (WebView local, offline).
Nenhum APK foi compilado nesta máquina de desenvolvimento: não existem `java`, Android SDK, Gradle nem `ANDROID_HOME` aqui. O APK é produzido pelo workflow `.github/workflows/android.yml` (GitHub Actions) ou numa máquina com os requisitos abaixo.

## Estrutura

| Ficheiro | Função |
|---|---|
| `manifest.webmanifest`, `sw.js`, `icons/` | PWA offline (app shell em cache, ícone, orientação horizontal) |
| `capacitor.config.json` | `appId: com.isaacson.abyss`, `appName`, `webDir: www` |
| `package.json` | Dependências `@capacitor/core`, `@capacitor/android`, `@capacitor/cli` e scripts |
| `tools/build-www.cjs` | Copia o jogo (HTML, JS, manifest, SW, ícones) para `www/` |
| `tools/patch-android.cjs` | Aplica landscape (`sensorLandscape`), fullscreen, cutout e ícones no projecto gerado |
| `.github/workflows/android.yml` | Instala Node 22 + Java 21, gera o projecto Android, compila `assembleDebug` e publica o APK como artefacto |

## GitHub Actions (recomendado)

1. Fazer push para `main` ou abrir **Actions → Android APK → Run workflow**.
2. Aguardar o job `build-apk`.
3. Descarregar o artefacto **`abyss-the-lost-soul-debug-apk`** (contém `app-debug.apk`).

O primeiro run do workflow (commit `7d1b438`, run #1) terminou com o estado **passing** e produziu o artefacto `abyss-the-lost-soul-debug-apk` (não foi descarregado nem instalado nesta máquina).

O APK de debug é instalável directamente (`adb install app-debug.apk` ou transferência para o telefone com "instalar de fontes desconhecidas").

## Build local

Requisitos: Node 22+, JDK 21, Android SDK (platform 35 + build-tools) e `ANDROID_HOME`/`ANDROID_SDK_ROOT` configurados.

```bash
npm install
npm run build:www
npx cap add android
npx cap sync android
node tools/patch-android.cjs
cd android && ./gradlew assembleDebug
# saída: android/app/build/outputs/apk/debug/app-debug.apk
```

Depois de alterações ao jogo web, basta `npm run apk:debug`.

## Actualizações do jogo

O bundle em `www/` é uma cópia estática. Sempre que `index.html` ou `js/` mudarem, correr `npm run build:www` (o workflow já o faz). O service worker (`sw.js`) usa cache `abyss-lost-soul-v1`; para forçar nova cache numa release, mudar a constante `CACHE`.

## Release assinado (não automatizado)

O workflow gera apenas APK **debug**. Para publicar na Play Store:

```bash
keytool -genkey -v -keystore abyss-release.jks -alias abyss -keyalg RSA -keysize 2048 -validity 10000
cd android && ./gradlew assembleRelease   # requer signingConfig em android/app/build.gradle
```

Guardar a keystore fora do repositório ( secrets do GitHub / variáveis de ambiente).

## Limitações desta entrega

- **Não existe APK guardado no repositório**: o APK é gerado pelo workflow (run #1 concluído com sucesso) e fica como artefacto do GitHub Actions, não versionado.
- A orientação landscape, o fullscreen e os ícones são aplicados por `tools/patch-android.cjs` no passo de build; não há projecto `android/` versionado.
- Não foi possível testar num dispositivo/emulador Android real nesta máquina.

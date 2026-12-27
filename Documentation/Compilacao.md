# Compilação da versão 1.0.0

Execute os comandos a partir da raiz em Linux x64 com Bash, Python 3.10+, zip, unzip e curl. A compilação usada nesta versão foi em Debian 13. As ferramentas de compilação ficam fora do repositório.

## Arquitetura

O núcleo JavaScript em Source/Shared/core.js concentra formato, catálogo, análise, pontuação e importação. O controlador ui.js mantém estado, histórico, temas, textos bilíngues e navegação. Os módulos em Source/Activate e Source/Inspector fornecem atividades próprias. A interface usa HTML, CSS e SVG sem bibliotecas de execução adicionais. O mesmo código atende às duas plataformas e reduz diferenças de validação.

Build/bundle.py gera os efeitos sonoros sintéticos e incorpora as imagens, o áudio e os módulos em dois HTMLs independentes. Execute `python3 Build/bundle.py` para atualizar Web. Os scripts das duas plataformas fazem essa etapa automaticamente. Para alterar um ícone, mantenha o PNG Android, o ICO multirresolução e a ilustração WebP em Assets com os nomes existentes.

## Windows

O aplicativo Win32 em C++20 usa WebView2 para a interface local e o seletor do Windows para salvar arquivos. O carregador x64 do SDK é incorporado. O runtime permanece uma dependência do sistema. Os avisos de distribuição estão em WebView2-LICENSE.txt e WebView2-NOTICE.txt.

Instale os pacotes Debian `g++-mingw-w64-x86-64-posix` e `binutils-mingw-w64-x86-64`. Use o SDK WebView2 1.0.2903.40.

```bash
sdk=$(mktemp -d)
curl -fL https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg -o "$sdk/web.zip"
unzip -q "$sdk/web.zip" -d "$sdk/web"
export WEBVIEW2="$sdk/web/build/native"
bash Build/windows.sh
```

A saída fica em Windows. Para distribuição com identidade verificada, assine os executáveis com um certificado do editor depois dos testes nativos.

## Android

Use JDK 21, Android SDK Platform 35 e Build Tools 35.0.0. O script executa o compilador do JDK, D8, AAPT2, zipalign e apksigner. O app em Java usa WebView local e o seletor de documentos do Android. Ajuste os caminhos para o SDK instalado. Gere um certificado próprio uma única vez e mantenha-o em local privado fora da árvore de código.

```bash
export ANDROID_JAR="$ANDROID_HOME/platforms/android-35/android.jar"
export BUILD_TOOLS="$ANDROID_HOME/build-tools/35.0.0"
export KBS_KEYSTORE="$HOME/kbs-signing.p12"
keytool -genkeypair -alias kbs -storetype PKCS12 -keystore "$KBS_KEYSTORE" -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=KBS"
read -rsp "Senha do certificado " KBS_PASS
export KBS_PASS
bash Build/android.sh
unset KBS_PASS
```

A saída fica em Android. A chave privada de teste usada nesta entrega não faz parte do projeto. Para manter atualizações compatíveis, use o mesmo certificado próprio nas futuras versões e incremente o versionCode. Não publique certificados privados nem senhas.

## Validação

Use Node.js 20+, Python, Playwright, Chromium e pefile. Para um Chromium já instalado, defina CHROMIUM com o caminho absoluto do executável. Os testes dos pacotes precisam de BUILD_TOOLS.

```bash
python3 -m pip install playwright pefile
python3 -m playwright install chromium --only-shell
node Tests/core.cjs
python3 Tests/ui.py
python3 Tests/reopen.py
python3 Tests/packages.py
sha256sum Windows/*.exe Android/*.apk > SHA256SUMS.txt
```

Os hashes mudam com assinaturas e metadados de compilação. Os pacotes não são reproduzíveis byte a byte com outras chaves.

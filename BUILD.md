# Compilação da versão 2.0.0

Use a raiz do [código da 2.0.0](https://github.com/mega-gerson4/Key-Bulin-Sindon/tree/v2.0.0) em Linux x64. A branch principal contém a apresentação. Para obter os fontes com Git, execute o comando abaixo.

```sh
git clone --branch v2.0.0 --depth 1 https://github.com/mega-gerson4/Key-Bulin-Sindon.git
cd Key-Bulin-Sindon
```

O catálogo em `Resources/keys.json` é a única origem dos quatro exemplos. `bundle.py` confere o formato, monta os exemplos públicos e incorpora o catálogo, ícone, estilos e lógica em dois documentos locais. A saída fica em `out/`. Não execute as duas compilações em paralelo, pois elas atualizam os mesmos exemplos.

## Windows

A janela Win32 usa C++20 e WebView2 para combinar os diálogos de arquivos do sistema com uma interface local escalável. Os recursos do EXE incluem a página, o carregador x64 e os avisos da Microsoft. O computador precisa do Runtime WebView2. Na primeira execução o aplicativo grava os componentes locais e o perfil em `%LOCALAPPDATA%\KBS2-Activate` ou `%LOCALAPPDATA%\KBS2-Inspector`.

Use Bash, Python 3.10+, GNU binutils MinGW-w64 e `g++-mingw-w64-x86-64-posix` (GCC 14 no build publicado). Extraia o pacote [Microsoft.Web.WebView2 1.0.2903.40](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.2903.40) fora do repositório. Ajuste o caminho absoluto abaixo para a pasta que contém `include` e `x64`.

```sh
export WEBVIEW2="$HOME/sdk/WebView2/build/native"
bash windows.sh
```

## Android

A tela usa Java e widgets do Android. A navegação inferior, o teclado, a seleção de documentos e a área de transferência são nativos. O código busca a função de cada aplicativo pelo identificador do pacote. Os dados persistem em SharedPreferences privadas. Apenas o Activate usa `ACCESS_NETWORK_STATE`. Nenhum APK solicita `INTERNET` nem acesso geral ao armazenamento.

Use Bash, Python 3.10+, zip, JDK 21 completo, Android SDK Platform 35 e Build Tools 35.0.0 para Linux. `Javac.java` aciona o compilador do JDK. Os scripts usam Java 8 como alvo para o D8. O mínimo é API 26. O certificado de teste usado na distribuição não acompanha os fontes. Para uma compilação própria, crie um keystore fora do repositório uma única vez, com a mesma senha para a chave e o arquivo. Guarde-o para assinar atualizações. Uma assinatura diferente impede atualizar uma instalação existente com o mesmo nome de pacote.

```bash
export ANDROID_HOME="$HOME/Android/Sdk"
export BUILD_TOOLS="$ANDROID_HOME/build-tools/35.0.0"
export ANDROID_JAR="$ANDROID_HOME/platforms/android-35/android.jar"
export KBS_KEYSTORE="$HOME/kbs-local.p12"
test -f "$KBS_KEYSTORE" || keytool -genkeypair -alias kbs -keyalg RSA -keysize 3072 -validity 10000 -storetype PKCS12 -keystore "$KBS_KEYSTORE"
read -rs -p 'Senha do keystore ' KBS_PASS
export KBS_PASS
bash android.sh
unset KBS_PASS
```

## Testes e empacotamento

Instale as dependências de teste em ambiente Python isolado. Baixe [org.json 20240303](https://repo.maven.apache.org/maven2/org/json/json/20240303/json-20240303.jar) para a JVM de testes. No Android o sistema já oferece org.json. Com ambas as compilações prontas e as variáveis acima configuradas, execute na ordem abaixo.

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install playwright pefile
python3 -m playwright install chromium
export JSON_JAR="$HOME/sdk/json-20240303.jar"
python3 Tests/desktop.py
mkdir -p out/tests
java Javac.java -cp "$JSON_JAR" -d out/tests Android/Codes.java Tests/CodeTest.java
java -cp "out/tests:$JSON_JAR" app.kbs.CodeTest
python3 Tests/desktop.py
python3 package.py
```

Para usar um Chromium já instalado, defina `CHROMIUM` com o caminho do executável. A segunda passagem importa o resultado criado pela JVM. `package.py` executa `Tests/packages.py`, valida os pacotes e cria seis arquivos em `out/release/`. Os hashes de novas compilações podem mudar por causa das assinaturas e datas.

## Especificação do .key

Documento JSON em UTF-8 com limite de 8 KiB. O campo `user` contém até 80 unidades UTF-16, sem controles de U+0000 até U+001F. Os exemplos públicos usam string vazia. `key` deve coincidir com um dos quatro valores do catálogo, em maiúsculas e com quatro traços.

```json
{"type":"KBS-DEMO","version":2,"user":"Luna","key":"KBS1-LU4R-AZ12-VE7A-0001"}
```

É um formato didático sem autenticação de identidade ou proteção contra edição. O nome associa visualmente o resultado à atividade.

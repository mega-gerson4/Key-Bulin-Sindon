# Key Bulin Sindon · 2.0.0

Simulador gratuito de licenciamento digital para Windows e Android, em português e inglês. No **KBS Inspector**, digite um apelido e gere um código de exemplo. No **KBS Activate**, use esse código para comparar uma ativação local com uma consulta online simulada.

> [!WARNING]
> **Uso exclusivamente educacional.** Os quatro códigos são fictícios e só funcionam no KBS. Eles não ativam o Windows, o Android nem programas de terceiros. Não insira chaves reais.

## Downloads e compatibilidade

Cada ZIP contém **Inspector e Activate**. Escolha o pacote do seu dispositivo na [Release 2.0.0](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/tag/v2.0.0).

| Dispositivo | Requisitos da versão 2.0.0 | Pacote |
| --- | --- | --- |
| PC x64 | Windows 10 ou 11 de 64 bits com [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) atualizado | [KeyBulinSindon-Windows.zip](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/download/v2.0.0/KeyBulinSindon-Windows.zip) |
| Celular ou tablet | Android 8.0 (API 26) ou superior | [KeyBulinSindon-Android.zip](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/download/v2.0.0/KeyBulinSindon-Android.zip) |

**Windows** — Confira **Configurações → Sistema → Sobre → Tipo de sistema**. Extraia o ZIP e abra o EXE desejado. Para Windows 10 de 32 bits, a edição x86 anterior continua na [Release 1.0](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/tag/v1.0).

**Android** — Confira **Configurações → Sobre o telefone → Versão do Android**. Extraia o ZIP e abra os APKs individualmente. A interface usa controles nativos do Android. Os dois APKs declaram API mínima 26 e alvo 35. Android 6 e 7 estão abaixo do mínimo. Os pacotes 2.0 têm identificadores próprios e podem coexistir com a versão anterior, sem migrar o histórico.

**Estado dos testes** — Os EXEs não têm assinatura de editor. Os APKs usam um certificado de teste. A interface de desktop foi exercitada no Chromium em Linux e a lógica Java foi testada na JVM. A instalação e a operação nativa nos sistemas de destino ainda precisam de validação. Consulte o [relatório de testes](https://github.com/mega-gerson4/Key-Bulin-Sindon/blob/v2.0.0/TESTES.md).

## Experimente em dois minutos

1. No **Inspector**, digite um apelido e selecione **Gerar**. Cada acionamento traz o próximo exemplo, voltando ao primeiro depois do quarto. O apelido identifica o resultado na tela.
2. Escolha **Copiar**. No **Activate**, digite o apelido, selecione **Colar**, mantenha **Offline** e pressione **Ativar**.
3. Para transferir o nome junto com o código, use **Exportar .key** no Inspector e **Importar .key** no Activate. Confira os campos antes de ativar.
4. Selecione **Redefinir ativação** para começar outra demonstração. Em **Online**, escolha **Simular indisponibilidade** e tente ativar. Depois use **Restaurar serviço** e repita.

No modo **Offline**, o Activate compara a entrada com o catálogo do dispositivo. **Online** consulta o indicador de rede do sistema e encena as etapas de conexão, consulta e resposta. O serviço é fictício e o KBS não envia o nome nem a chave. Sem rede, é possível voltar a **Offline**.

## Quatro exemplos públicos

| Arquivo | Código fictício |
| --- | --- |
| [Demo01.key](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/download/v2.0.0/Demo01.key) | `KBS1-LU4R-AZ12-VE7A-0001` |
| [Demo02.key](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/download/v2.0.0/Demo02.key) | `KBS2-NEV3-PR48-BR1L-0002` |
| [Demo03.key](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/download/v2.0.0/Demo03.key) | `KBS3-S0L9-AM56-RA1O-0003` |
| [Demo04.key](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/download/v2.0.0/Demo04.key) | `KBS4-M4RE-VD78-OND4-0004` |

Os exemplos já vêm nos dois aplicativos. Os arquivos públicos deixam o nome em branco. Ao digitar, use 20 letras ou números. O Activate converte letras para maiúsculas e insere os quatro traços. Para substituir um arquivo da versão 1.0, baixe o exemplo correspondente acima.

## Histórico, preferências e privacidade

Cada aplicativo guarda até 100 registros locais. Em **Histórico**, pesquise por nome ou código, reutilize um exemplo ou exclua registros. Limpar os campos ou apagar o histórico preserva a licença ativa. Para removê-la, use **Redefinir ativação**.

Em **Preferências** no Windows ou **Ajustes** no Android, escolha o idioma, tema automático, claro ou escuro, texto ampliado, alto contraste e animações. No Android há também resposta tátil opcional. Restaurar as preferências mantém o histórico.

O nome é apenas uma identificação visual. A exportação inclui esse nome em texto aberto. Use um apelido, especialmente se for compartilhar o arquivo. A extensão `.key` identifica um formato próprio do KBS. O seletor de arquivos do sistema permite escolher o local de salvamento.

| Atalho do Windows | Ação |
| --- | --- |
| Enter em um campo | Gerar ou ativar |
| Ctrl + O / Ctrl + S | Importar ou exportar um exemplo |
| Ctrl + H | Abrir o histórico |
| Ctrl + vírgula | Abrir as preferências |
| Esc | Fechar a confirmação ou voltar ao início |

## Código e documentação

- [Código-fonte 2.0.0](https://github.com/mega-gerson4/Key-Bulin-Sindon/tree/v2.0.0) · [Compilação e formato do arquivo](https://github.com/mega-gerson4/Key-Bulin-Sindon/blob/v2.0.0/BUILD.md) · [Mudanças](https://github.com/mega-gerson4/Key-Bulin-Sindon/blob/v2.0.0/CHANGELOG.md)
- [Relatório e roteiro de testes](https://github.com/mega-gerson4/Key-Bulin-Sindon/blob/v2.0.0/TESTES.md) · [Termos de uso](https://github.com/mega-gerson4/Key-Bulin-Sindon/blob/v2.0.0/LICENSE)
- [Versão 1.0 e documentação anterior](https://github.com/mega-gerson4/Key-Bulin-Sindon/tree/v1.0)

<details>
<summary>Conferir a integridade dos downloads com SHA-256</summary>

No PowerShell, execute `Get-FileHash .\KeyBulinSindon-Windows.zip -Algorithm SHA256`. Para outro arquivo, substitua o nome no comando.

| Arquivo | SHA-256 |
| --- | --- |
| Demo01.key | `0a41c9c663546f1e632934cb8387acf19c1f9bb822724ab4239c275f967b22d7` |
| Demo02.key | `a0e75ebc9fcf106ef064d85d511fd66ce78cfb70e03cc74cdffefe8a5486c1c0` |
| Demo03.key | `0d9ef8947f9d97296d49e6d74f90eae2704496023d94263b2a6f9e886d21242d` |
| Demo04.key | `3ac43b37ee1ecc7ce77947002f7dc952e22e99e180a2fcf6489794c4571b3adc` |
| KeyBulinSindon-Android.zip | `031e126d06e3c8c5e129fda7f9f23a7e8773f905977ccb48c1ff1925b1c07253` |
| KeyBulinSindon-Windows.zip | `9c57fbe9220f0ccc2e333d619974ed9f4b4ca91d3cca38a2bd350b289d7fea0b` |

</details>

## English

Each ZIP contains both apps. Choose Windows 10/11 x64 with WebView2 Runtime or Android 8.0+ (API 26). Open **Preferências** or **Ajustes → Idioma → English**. In Inspector, enter a nickname and select **Generate**. Copy the code or export a `.key` file. In Activate, enter the nickname and paste the code or import the file, then select **Activate**. Only four fictional samples are accepted. Online mode simulates a service locally. Exported files include the nickname. Native device testing is pending.

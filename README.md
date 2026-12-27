# Key Bulin Sindon • 1.0

Simulador educacional gratuito em português e inglês. Use o **Activate** para simular a ativação de uma licença e o **Inspector** para conferir os cinco grupos de uma chave, contar letras e números e identificar erros de formatação. Cada aplicativo tem cinco níveis de desafios, histórico e progresso próprios.

> [!WARNING]
> **Uso exclusivamente educacional.** O KBS aceita apenas as quatro chaves fictícias deste projeto. Elas não ativam nem desbloqueiam programas de terceiros.

## Downloads e compatibilidade

Cada ZIP contém **Activate e Inspector**. Baixe apenas o pacote do seu dispositivo na [Release 1.0](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/tag/v1.0).

| Dispositivo | Sistema previsto | Download |
| --- | --- | --- |
| Celular ou tablet Android | Android 8.0 ou superior, com Android System WebView atualizado | [Android · ZIP](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/download/v1.0/Key-Bulin-Sindon-Android.zip) |
| PC de 64 bits | Windows 10 ou 11 x64 | [Windows 64 bits · ZIP](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/download/v1.0/Key-Bulin-Sindon-Windows-x64.zip) |
| PC de 32 bits | Windows 10 x86 | [Windows 32 bits · ZIP](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/download/v1.0/Key-Bulin-Sindon-Windows-x86.zip) |

No Windows, veja **Configurações → Sistema → Sobre → Tipo de sistema**. Se aparecer “sistema operacional de 64 bits” em um PC x64, escolha o ZIP de 64 bits. O Windows 11 exige um [processador de 64 bits](https://learn.microsoft.com/pt-br/windows/whats-new/windows-11-requirements).

No Android, confira **Configurações → Sobre o telefone → Versão do Android**. Os dois APKs exigem pelo menos [Android 8.0 (API 26)](https://developer.android.com/about/versions/oreo/android-8.0?hl=pt-br). Android 6 e 7 ficam abaixo desse mínimo.

## Instalação

- **Windows** — Extraia o ZIP e abra o EXE do aplicativo desejado. É necessário ter o [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) instalado.
- **Android** — Extraia o ZIP no gerenciador de arquivos e abra cada APK que deseja instalar. Os dois aplicativos podem ser usados separadamente.

**Versão de testes.** Os EXEs não têm assinatura de editor e os APKs usam um certificado de teste. A interface foi testada no Chromium em Linux. A instalação e a execução nativa em Windows e Android ainda precisam de validação. A versão interna dos aplicativos é 1.0.0.

## Experimente em dois minutos

1. Abra o **Activate**, mantenha **Offline** e digite um apelido.
2. Escolha **Demo 01** e pressione **Ativar licença**. Confira o estado em **Minha licença**.
3. Use **Exportar .key** e guarde o arquivo com a extensão sugerida. Esse arquivo inclui o nome digitado.
4. Abra o **Inspector**, importe o arquivo e toque em **Analisar chave**. Confira cinco grupos, 20 letras e números ao todo e 24 caracteres com as barras.
5. Para estudar indisponibilidade, volte ao Activate, escolha **Online simulado** e **Simular falha**. Tente ativar e compare o resultado depois de voltar ao modo offline.

## Exemplos públicos

| Arquivo | Chave fictícia |
| --- | --- |
| [Demo01.key](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/download/v1.0/Demo01.key) | `KBS1/LU4R/AZ12/VE7A/0001` |
| [Demo02.key](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/download/v1.0/Demo02.key) | `KBS2/NEV3/PR48/BR1L/0002` |
| [Demo03.key](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/download/v1.0/Demo03.key) | `KBS3/S0L9/AM56/RA1O/0003` |
| [Demo04.key](https://github.com/mega-gerson4/Key-Bulin-Sindon/releases/download/v1.0/Demo04.key) | `KBS4/M4RE/VD78/OND4/0004` |

Os quatro exemplos já vêm nos aplicativos. Para testar a importação, baixe um arquivo acima e selecione **Importar .key**. A extensão identifica o formato próprio do KBS. O modo online simula a resposta de um serviço localmente, sem enviar seu nome ou a chave.

## Documentação

- [Instalação, uso e privacidade](https://github.com/mega-gerson4/Key-Bulin-Sindon/blob/v1.0/Documentation/Instalacao.md)
- [Código-fonte da versão 1.0](https://github.com/mega-gerson4/Key-Bulin-Sindon/tree/v1.0) e [instruções de compilação](https://github.com/mega-gerson4/Key-Bulin-Sindon/blob/v1.0/Documentation/Compilacao.md)
- [Relatório de testes da versão inicial](https://github.com/mega-gerson4/Key-Bulin-Sindon/blob/v1.0/Documentation/Testes.md) e [histórico da versão](https://github.com/mega-gerson4/Key-Bulin-Sindon/blob/v1.0/CHANGELOG.md)

A versão x86 foi compilada a partir do código da versão 1.0. O ZIP de 32 bits inclui as alterações de compilação e as instruções na pasta `Documentacao`. Essa edição usa pastas de dados com o prefixo `KBS-x86-` para manter os arquivos do WebView2 separados da edição x64.

<details>
<summary>Verificar a integridade dos ZIPs com SHA-256</summary>

| Pacote | SHA-256 |
| --- | --- |
| Key-Bulin-Sindon-Android.zip | `3b5bc7758386aca2f356a29f7d5cdc0b58c0015a577080a0fd0c59a947d32512` |
| Key-Bulin-Sindon-Windows-x64.zip | `40ff248d29c7f6745bb66fed158cc8bc6ab2668471ed6c67a44f9c76cb7303d8` |
| Key-Bulin-Sindon-Windows-x86.zip | `254ff523fda03d153337bd778d5d1a576b474ccbb0b3dd94757137720e055adc` |

</details>

## English

Choose **Configurações → Idioma → English**. Each ZIP includes both apps. Select Android 8.0 or later, Windows 10/11 x64, or Windows 10 x86. Use a nickname and a sample in Activate, export the file and open it in Inspector. The four fictional keys work only in this educational simulator. Native testing is still pending.

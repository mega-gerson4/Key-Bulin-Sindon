# Key Bulin Sindon • 1.0.0

Simulador educacional gratuito em português e inglês. Experimente uma ativação fictícia e confira como os caracteres se organizam. Cada aplicativo traz cinco níveis de lógica, histórico e progresso próprios.

| Aplicativo | Windows 10 / 11 x64 | Android 8 ou superior |
| --- | --- | --- |
| **Activate** • simule a ativação | [EXE](Windows/KeyBulinSindon_Activate.exe) | [APK](Android/KeyBulinSindon_Activate.apk) |
| **Inspector** • analise os grupos | [EXE](Windows/KeyBulinSindon_Inspector.exe) | [APK](Android/KeyBulinSindon_Inspector.apk) |

**Versão para testes.** Os EXEs precisam do Microsoft Edge WebView2 Runtime e não têm assinatura de editor. Os APKs têm assinatura de teste e precisam do WebView do sistema atualizado. As interfaces passaram por testes no Chromium em Linux. A execução nativa em Windows e Android continua pendente.

## Experimente em dois minutos

1. Abra o **Activate**, mantenha **Offline** e digite um apelido.
2. Escolha **Demo 01** e pressione **Ativar licença**. Confira o estado em **Minha licença**.
3. Use **Exportar .key** e guarde o arquivo com a extensão sugerida. Esse arquivo inclui o nome digitado.
4. Abra o **Inspector**, importe o arquivo e toque em **Analisar chave**. Confira cinco grupos, 20 letras e números ao todo e 24 caracteres com as barras.
5. Para estudar indisponibilidade, volte ao Activate, escolha **Online simulado** e **Simular falha**. Tente ativar e compare o resultado depois de voltar ao modo offline.

## Exemplos públicos

| Arquivo | Chave fictícia |
| --- | --- |
| [Demo01.key](Demo-Keys/Demo01.key) | `KBS1/LU4R/AZ12/VE7A/0001` |
| [Demo02.key](Demo-Keys/Demo02.key) | `KBS2/NEV3/PR48/BR1L/0002` |
| [Demo03.key](Demo-Keys/Demo03.key) | `KBS3/S0L9/AM56/RA1O/0003` |
| [Demo04.key](Demo-Keys/Demo04.key) | `KBS4/M4RE/VD78/OND4/0004` |

Somente esses exemplos são aceitos. A extensão `.key` identifica o formato do KBS neste projeto. Os aplicativos não ativam programas de terceiros.

## Documentação

- [Instalação, uso e privacidade](Documentation/Instalacao.md)
- [Arquitetura e compilação](Documentation/Compilacao.md)
- [Relatório de testes e verificações pendentes](Documentation/Testes.md)
- [SHA-256 dos pacotes](SHA256SUMS.txt) e [histórico da versão](CHANGELOG.md)

## English

Choose **Configurações → Idioma → English**. Use a nickname and one of the four samples in Activate. Export the file and import it in Inspector. Both applications work locally. Online mode simulates a service and sends no license information. These test builds have not been run on native Windows or Android devices yet.

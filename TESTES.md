# Verificação · KBS 2.0.0

Ambiente de execução dos testes — Linux x64, Chromium Headless Shell 156 via Playwright, OpenJDK 21 e ferramentas do Android SDK 35. O [guia de compilação](BUILD.md) inclui os comandos para reproduzir a sequência.

| Verificação executada | Resultado |
| --- | --- |
| Compilação cruzada dos EXEs e leitura com pefile | Ambos PE x64, subsistema gráfico, versão 2.0.0, ícones e manifesto presentes. Os documentos incorporados coincidiram byte a byte com os testados. Carregador WebView2 x64 e avisos conferidos. |
| Compilação, apksigner, zipalign e aapt2 | Ambos APKs com assinatura de teste v2 e v3 válida, alinhamento verificado, versão 2.0.0, mínimo 26, alvo 35, ícone, atividade inicial, DEX e catálogo. Sem permissão INTERNET. |
| Desktop no Chromium | As duas interfaces abriram sem exceções capturadas. Geração dos quatro exemplos e retorno ao primeiro, nome obrigatório, limpar, copiar, colar, exportar, importar, ativar e redefinir passaram. |
| Rejeições no desktop | Entrada curta, símbolo, barras, traços deslocados, excesso, código desconhecido, tipo de arquivo, conteúdo inválido, UTF-8 inválido, versão antiga e tamanho acima de 8 KiB foram rejeitados. |
| Rede simulada | Offline aprovou com o navegador desconectado. Online mostrou falta de rede, falha provocada, recuperação e três etapas até a aprovação. |
| Navegação e dados | Busca, reutilização, exclusão individual, cancelamento e limpeza do histórico, Sobre, português e inglês, texto ampliado, contraste, animações, temas e restauração passaram. Preferências e ativação persistiram ao fechar e reabrir páginas no mesmo perfil. |
| Layout de desktop | Sem rolagem horizontal do documento nas telas exercitadas nas larguras 344, 510, 645, 801, 992 e 1400 px. Revisão visual das duas telas principais a 995 × 690. |
| Interoperabilidade | A JVM leu os quatro exemplos e um arquivo gerado pelo Inspector desktop. O Activate desktop leu o arquivo reexportado pela lógica Java. Foram verificados acentos, aspas, validação, controles, formato e limite de tamanho. |
| Distribuição | Dois ZIPs com dois binários cada, comparados aos originais, mais quatro JSONs .key individuais. |

## Limites e roteiro para os dispositivos

O teste de desktop usa as páginas locais, o download do Chromium e uma ponte simulada para conferir a mensagem de salvamento do WebView2. A JVM executa `Codes.java` com org.json de teste. As telas Android e os diálogos nativos não foram executados. Não houve instalação ou medição de consumo em Windows ou Android.

1. Em PCs Windows 10 e 11 x64, iniciar ambos os EXEs com WebView2. Testar redimensionamento, DPI, foco com Tab, Enter, Esc, Ctrl+O, Ctrl+S, Ctrl+H e Ctrl+vírgula. Cancelar e repetir a seleção de arquivos.
2. Em Android 8.0 e 15, testar os dois APKs em celular e tablet, rotação, teclado, leitor de tela, resposta tátil, modo escuro, toque e seletor de documentos.
3. Transferir um .key entre os dois sistemas. Desativar a rede e comparar os modos. Encerrar e reabrir os processos. Conferir isolamento do histórico, restauração e exclusão. Testar pasta sem permissão de gravação.

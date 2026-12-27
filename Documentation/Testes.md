# Relatório de testes • 1.0.0

Execução em 27/12/2026, Debian 13 x64. Ferramentas usadas incluem Chromium Headless Shell 156.0.8078.79, Playwright, Node.js, MinGW-w64 GCC 14, JDK 21 e Android Build Tools 35. Os ensaios foram feitos localmente.

| Verificação executada | Resultado |
| --- | --- |
| Tests/core.cjs | Aprovado. Quatro exemplos distintos, grupos e contagens, prefixos incompletos, símbolos, barras, tamanho, chave desconhecida, formato do arquivo, leitura e escrita, limites de pontos. |
| Tests/ui.py nos dois HTMLs finais | Aprovado. Inicialização, navegação, digitação, exclusão, preenchimento automático, nome com caracteres especiais, validações, indicador de processamento, leitura de quatro exemplos e recusa de arquivo inválido. |
| Activate no Chromium | Aprovado. Ativação offline com rede desconectada, rejeição online sem rede, falha simulada, restauração, sucesso, histórico e redefinição. |
| Inspector no Chromium | Aprovado. Cinco grupos, contagem de letras e dígitos, total com barras, cópia e limpeza. |
| Exportação no navegador | Aprovado. Download JSON recuperado e reimportado. Testes com substitutos JavaScript das duas pontes nativas conferiram o conteúdo encaminhado. |
| Exercícios | Aprovado. Dez questões, erro intencional no primeiro nível de cada aplicativo, relógio, 1.490 pontos por aplicativo, reabertura e reinício. |
| Preferências | Aprovado. Alternância de idiomas, tema automático, claro e escuro, desativação de sons e animações, limpeza e restauração. |
| Responsividade | Aprovado no Chromium. A largura da tela inicial foi verificada em 320, 360, 390, 740, 741, 825, 990, 991 e 1.280 pixels CSS sem rolagem horizontal. Inspeção visual em 1.190 × 850 e 390 × 845. |
| Tests/reopen.py | Aprovado. Simulação de toque em 390 × 844, encerramento do Chromium e reabertura com o mesmo perfil. Histórico, inglês, tema escuro e licença ativa persistiram. |
| Tests/packages.py • EXEs | Aprovado. Dois PE32+ x64 GUI com recursos de ícone, versão, manifesto, carregador x64 e HTML idêntico ao testado. |
| Tests/packages.py • APKs | Aprovado. Pacotes distintos com DEX, ícones, atividade inicial, API mínima 26, alvo 35, permissões esperadas, HTML idêntico ao testado, integridade ZIP, zipalign e apksigner. Verificação detalhada na compilação confirmou assinaturas v2 e v3. |

## Verificações ainda pendentes

Não houve instalação ou execução dos quatro binários em seus sistemas de destino. Nenhum resultado de interface em navegador comprova o comportamento dos componentes nativos.

- Windows 10 e 11 x64 com WebView2 atualizado. Verificar primeira abertura, persistência em nova sessão, foco de teclado, redimensionamento com DPI alto, copiar e salvar, cancelar e sobrescrever arquivos.
- Android com WebView atualizado, incluindo API 26 e 35. Instalar os dois APKs, abrir e fechar, girar, testar teclado virtual, áreas de sistema, seletor de documentos, cancelamento, botão Voltar, mudança real de rede e retomada após encerramento.
- Transferir nos dois sentidos um .key criado no dispositivo e comparar nome e exemplo. Verificar também nomes Unicode e recusa de arquivos acima de 8 KiB.
- Conferir som audível, leitor de tela, tempo de abertura, memória e fluidez em aparelhos reais. Não foram aferidos valores de desempenho.
- Antes de distribuir como versão estável, validar em dispositivos, substituir o certificado Android de teste por uma identidade controlada pelo mantenedor e avaliar assinatura do editor no Windows.

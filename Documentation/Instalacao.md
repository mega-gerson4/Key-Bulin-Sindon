# Instalação e uso

## Windows 10 e 11 de 64 bits

1. Confira o SHA-256 do EXE com `Get-FileHash .\KeyBulinSindon_Activate.exe` no PowerShell ou substitua o nome pelo executável do Inspector. Compare com `SHA256SUMS.txt`.
2. Verifique se o Microsoft Edge WebView2 Runtime está instalado. Se necessário, obtenha o runtime da [Microsoft](https://developer.microsoft.com/microsoft-edge/webview2/).
3. Abra o EXE do aplicativo desejado. O KBS não solicita privilégios de administrador. Os pacotes de teste não têm Authenticode. Se o sistema impedir a execução, respeite as políticas do dispositivo.
4. Use Tab para navegar, Enter para enviar e Escape para sair de uma tela secundária. A janela pode ser redimensionada. Em janelas estreitas, o menu vai para o rodapé.

O EXE grava o HTML incorporado, o carregador WebView2 e o perfil local em `%LOCALAPPDATA%\KBS-Activate` ou `%LOCALAPPDATA%\KBS-Inspector`. Para remover todos os dados de um aplicativo, feche-o, guarde as exportações desejadas e remova o EXE e apenas a pasta correspondente.

## Android

Use Android 8.0 ou posterior com Android System WebView atualizado. A versão mínima do sistema, isoladamente, não garante um mecanismo web moderno. Os identificadores são `app.kbs.activate` e `app.kbs.inspector`.

1. Baixe o APK escolhido e confira sua origem e o SHA-256.
2. Abra o arquivo no gerenciador do Android e siga as instruções do instalador conforme a política do aparelho. São compilações de teste distribuídas fora da loja.
3. Use **Mais** para estatísticas e informações. Acesse as preferências pelo ícone de ajustes. Para importar ou exportar, selecione um documento ou destino no seletor do sistema e preserve a extensão .key.

Os APKs estão assinados com um certificado de teste. Uma compilação futura com certificado diferente exige remover a anterior, o que pode apagar o histórico, o progresso e as preferências. A exportação guarda o exemplo e, no Activate, o nome. Ela não faz backup do histórico.

## Alternativa local

A pasta Web contém dois HTMLs autônomos. Abra Activate.html ou Inspector.html em um Chromium moderno para experimentar a interface sem instalação. O navegador controla os downloads, as permissões de cópia e o armazenamento em URLs locais. As preferências não migram entre aplicativos ou plataformas.

## Privacidade e exercícios

O modo offline compara os dados com os quatro exemplos internos. O online verifica um indicador de rede e simula uma resposta local. Ter uma interface de rede disponível não comprova acesso à internet. Nenhum servidor de validação é chamado. No Android, somente o Activate pede acesso ao estado da rede. Nenhum dos APKs solicita acesso à internet ou acesso geral aos arquivos.

A licença ativa contém o nome escolhido e a chave de demonstração. O histórico armazena os últimos 100 resultados por aplicativo. Chaves desconhecidas não são gravadas. Limpar o histórico também zera as estatísticas associadas a ele. Redefinir a ativação remove a licença local. Redefinir o progresso apaga apenas os exercícios. Restaurar configurações recupera o português, o tema automático, as animações, os sons e o modo offline.

Os níveis são livres. O primeiro acerto encerra o nível. A base de 100 pontos perde 10 por erro até o mínimo de 20. Multiplique a base pelo número do nível. O máximo é 1.500 pontos por aplicativo. O tempo conta em segundos com a questão aberta em primeiro plano.

Um arquivo KBS é JSON UTF-8 de até 8 KiB com os campos `type` igual a `KBS-DEMO`, `version` igual a 1, `key` da lista pública e `user` de até 256 unidades UTF-16, em uma linha. Use um apelido se for compartilhar o arquivo. Os dados não são sigilosos nem autenticados.

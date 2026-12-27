const activate = true;
function levels(t) {
  return [
    [
      t('Complete a sequência de pares.', 'Complete the sequence of pairs.'),
      'A1  B2  C3  D4  ?',
      ['D5', 'E5', 'E4', 'F6'],
      1,
      t('A letra e o número avançam uma posição.', 'The letter and number each advance one step.'),
    ],
    [
      t('Qual bloco mantém a alternância?', 'Which block follows the alternating rule?'),
      'XY12  YX23  XY34  ?',
      ['YX45', 'XY45', 'YX34', 'XY56'],
      0,
      t('Inverta as letras e some 11 ao número.', 'Swap the letters and add 11 to the number.'),
    ],
    [
      t(
        'Gire um caractere para a esquerda a cada passo.',
        'Rotate one character left at each step.',
      ),
      'AB12  B12A  12AB  ?',
      ['AB12', 'BA21', '2AB1', '21BA'],
      2,
      t('O primeiro caractere vai para o fim.', 'Move the first character to the end.'),
    ],
    [
      t(
        'Dobre o número e avance a letra em dois lugares.',
        'Double the number and advance the letter by two.',
      ),
      'A03  C06  E12  G24  ?',
      ['H48', 'I36', 'J48', 'I48'],
      3,
      t('G passa por H até I. O dobro de 24 é 48.', 'G skips H to reach I. Twice 24 is 48.'),
    ],
    [
      t(
        'Intercale duas séries. Nas posições ímpares, avance uma letra e dobre o número. Nas pares, volte duas letras e subtraia 3.',
        'Interleave two series. At odd positions advance one letter and double the number. At even positions go back two letters and subtract 3.',
      ),
      'A02  Z20  B04  X17  C08  ?  ?',
      ['W14 D16', 'V14 D16', 'V14 D12', 'V11 E16'],
      1,
      t(
        'A sexta posição continua X17 e a sétima continua C08.',
        'Position six follows X17 and seven follows C08.',
      ),
    ],
  ];
}

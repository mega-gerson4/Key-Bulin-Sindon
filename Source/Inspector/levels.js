const activate = false;
function levels(t) {
  return [
    [
      t('Quantas letras há no bloco?', 'How many letters are in the block?'),
      'L4M7',
      ['1', '2', '3', '4'],
      1,
      t('L e M são letras.', 'L and M are letters.'),
    ],
    [
      t(
        'Qual grupo foge do padrão letra, número, letra, número?',
        'Which group breaks the letter, digit, letter, digit pattern?',
      ),
      'A1B2 / C3D4 / E55F / G7H8',
      ['A1B2', 'C3D4', 'E55F', 'G7H8'],
      2,
      t('O terceiro caractere de E55F é um número.', 'The third character of E55F is a digit.'),
    ],
    [
      t('Escolha o reflexo exato da sequência.', 'Select the exact mirror of this sequence.'),
      'K3A9 / P8L1',
      ['1L8P / 9A3K', 'P8L1 / K3A9', '1L8P / K3A9', '9A3K / 1L8P'],
      0,
      t(
        'Inverta os grupos e os caracteres de cada um.',
        'Reverse both the groups and their contents.',
      ),
    ],
    [
      t(
        'Ordene os grupos pela soma dos dígitos, da menor para a maior.',
        'Sort the groups by ascending sum of digits.',
      ),
      'A2A7   B4B1   C3C4',
      ['ABC', 'CBA', 'BAC', 'BCA'],
      3,
      t('As somas de B, C e A são 5, 7 e 9.', 'B, C and A sum to 5, 7 and 9.'),
    ],
    [
      t(
        'Leia as colunas de cima para baixo, alternando a direção a cada coluna.',
        'Read columns starting top to bottom, reversing direction after each column.',
      ),
      'ABCD\n1234\nEFGH',
      ['A1E B2F C3G D4H', 'A1E F2B C3G H4D', 'E1A B2F G3C D4H', 'A1E F2B G3C H4D'],
      1,
      t('As colunas pares são lidas de baixo para cima.', 'Even columns are read bottom to top.'),
    ],
  ];
}

import type { TableExercise } from './tableExerciseTypes'

export const hdfsTableQuestions: readonly TableExercise[] = [
  {
    id: 'hdfs-read-backup',
    conceptId: 'hadoop-failures',
    prompt: 'DataNode A가 멈췄다. 재복제가 아직 시작되지 않았고 나머지 노드와 표에 적힌 그 노드들의 사본은 정상이다. 클라이언트가 B2를 어디서 읽을 수 있는가?',
    table: {
      caption: '장애 직전의 블록별 사본 위치',
      columns: ['블록', '사본 위치'],
      rows: [['B1', 'A, C'], ['B2', 'A, B'], ['B3', 'B, C']],
    },
    choices: [
      { text: 'DataNode A', reason: 'A에 B2 사본이 있었지만 지금은 응답하지 않는다.' },
      { text: 'DataNode B' },
      { text: 'DataNode C', reason: 'C에는 B1과 B3의 사본만 있다.' },
      { text: 'NameNode', reason: 'NameNode는 사본 위치를 알려 주고 블록 내용은 DataNode가 전송한다.' },
    ],
    correctIndex: 1,
    steps: [
      'B2 행을 보면 사본은 A와 B에 있다.',
      '멈춘 A를 제외하면 B가 남는다. 클라이언트는 DataNode B에서 B2를 직접 읽는다.',
    ],
  },
  {
    id: 'hdfs-full-file-order',
    conceptId: 'hadoop-read',
    prompt: '파일의 블록 순서는 B1 → B2 → B3이다. DataNode B가 멈췄고 아직 재복제하지 않았다. A와 C의 사본은 정상이다. 정상 사본이 여럿이면 클라이언트에 더 가까운 것을 우선 읽고, C가 A보다 가깝다. 블록별로 읽을 DataNode를 순서대로 고르시오.',
    table: {
      caption: '장애 직전의 DataNode별 보유 블록',
      columns: ['DataNode', '보유 블록'],
      rows: [['A', 'B1, B3'], ['B', 'B1, B2'], ['C', 'B2, B3']],
    },
    choices: [
      { text: 'A → C → A', reason: 'B3의 유효한 사본은 A와 C에 있고, 조건에 따라 가까운 C를 고른다.' },
      { text: 'C → C → A', reason: 'C에는 B1 사본이 없어 첫 블록을 읽을 수 없다.' },
      { text: 'A → B → C', reason: 'B2를 가진 B는 멈췄으므로 C에서 B2를 읽는다.' },
      { text: 'A → C → C' },
    ],
    correctIndex: 3,
    steps: [
      '멈춘 B 행을 제외하면 B1은 A에만, B2는 C에만 있다.',
      'B3은 A와 C에 남아 있으므로 가까운 C를 선택한다. 파일 순서대로 A → C → C에서 읽는다.',
    ],
  },
  {
    id: 'hdfs-nearest-valid-replica',
    conceptId: 'hadoop-read',
    prompt: '클라이언트에서 가까운 순서는 B → C → D → A다. B만 멈췄고 나머지 사본은 정상이다. 아직 재복제하지 않았다면 블록 P2의 유효한 사본 중 가장 가까운 것은 어디에 있는가?',
    table: {
      caption: '장애 직전의 블록별 사본 위치',
      columns: ['블록', '사본 위치'],
      rows: [['P1', 'A, B, C'], ['P2', 'A, B, D'], ['P3', 'B, C, D']],
    },
    choices: [
      { text: 'DataNode D' },
      { text: 'DataNode C', reason: 'C는 D보다 가깝지만 P2 사본이 없다.' },
      { text: 'DataNode A', reason: 'A의 P2 사본은 유효하지만 D보다 멀다.' },
      { text: 'DataNode B', reason: 'B가 가장 가깝지만 장애로 읽을 수 없다.' },
    ],
    correctIndex: 0,
    steps: [
      'P2는 A, B, D에 있다. 멈춘 B를 빼면 읽을 수 있는 후보는 A와 D다.',
      '거리 순서에서 D가 A보다 앞에 있으므로 D를 선택한다.',
    ],
  },
  {
    id: 'hdfs-incomplete-file',
    conceptId: 'hadoop-failures',
    prompt: '표는 장애 직전의 정상 사본이다. Y2는 재복제를 기다리는 중이라 A에 한 벌만 있었다. A만 멈췄고 아직 사본 배치가 바뀌지 않았다. 끝까지 읽을 수 있는 파일과 읽기 경로를 고르시오. 각 파일의 블록 순서는 1 → 2다.',
    table: {
      caption: '파일별 블록과 실제 사본 위치',
      columns: ['파일', '블록', '사본 위치'],
      rows: [['X', 'X1', 'A, B'], ['X', 'X2', 'A, C'], ['Y', 'Y1', 'A, D'], ['Y', 'Y2', 'A']],
    },
    choices: [
      { text: 'X만 끝까지 읽을 수 있고, X1 → X2를 B → D에서 읽는다.', reason: 'X2의 살아 있는 사본은 C에 있으며 D에는 Y1만 있다.' },
      { text: 'Y만 끝까지 읽을 수 있고, Y1 → Y2를 D → A에서 읽는다.', reason: 'Y2의 유일한 사본인 A가 멈춰 Y를 끝까지 읽을 수 없다.' },
      { text: 'X만 끝까지 읽을 수 있고, X1 → X2를 B → C에서 읽는다.' },
      { text: 'X와 Y를 모두 끝까지 읽을 수 있다.', reason: 'D에서 Y1을 읽을 수 있어도 Y2를 읽을 곳이 남아 있지 않다.' },
    ],
    correctIndex: 2,
    steps: [
      'A를 제외하면 X1은 B, X2는 C에 남는다. 두 블록을 순서대로 읽으면 X가 완성된다.',
      'Y1은 D에 남지만 Y2에는 접근할 수 없다. 파일을 끝까지 읽으려면 모든 블록의 유효한 사본이 하나 이상 필요하다.',
    ],
  },
  {
    id: 'hdfs-rack-read',
    conceptId: 'hadoop-topology',
    prompt: '클라이언트는 랙 1에 있고, 같은 랙에 정상 사본이 있으면 그쪽을 선택한다. A만 멈췄고 나머지 노드의 사본은 정상이다. 재복제하기 전 랙 2에서 읽어야 하는 블록과 DataNode를 빠짐없이 짝지은 것은?',
    table: {
      caption: '장애 직전의 랙과 DataNode별 보유 블록',
      columns: ['랙', 'DataNode', '보유 블록'],
      rows: [['랙 1', 'A', 'B2, B3'], ['랙 1', 'B', 'B1'], ['랙 2', 'C', 'B1, B3'], ['랙 2', 'D', 'B2']],
    },
    choices: [
      { text: 'B2는 D에서, B3은 C에서 읽는다.' },
      { text: 'B1은 C에서, B2는 D에서 읽는다.', reason: 'B1은 같은 랙의 B에서 읽을 수 있고, B3의 유일한 사본은 랙 2의 C에 남는다.' },
      { text: 'B3만 C에서 읽는다.', reason: 'B2도 랙 1의 사본을 잃어 랙 2의 D에서 읽어야 한다.' },
      { text: 'B2와 B3을 모두 D에서 읽는다.', reason: 'D는 B2를 보관하지만 B3은 C에 있다.' },
    ],
    correctIndex: 0,
    steps: [
      '랙 1에서 살아 있는 B에는 B1만 있어서 B1은 같은 랙에서 읽을 수 있다.',
      'B2의 남은 사본은 랙 2의 D에, B3의 남은 사본은 랙 2의 C에 있다.',
    ],
  },
  {
    id: 'hdfs-short-tail-after-outage',
    conceptId: 'hadoop-failures',
    prompt: 'C만 멈췄고 나머지 사본은 정상이다. 재복제 전에 B1 → B2 → B3 순서로 파일을 한 번 끝까지 읽을 때, 블록별 DataNode 순서와 실제 파일 내용의 크기를 고르시오.',
    table: {
      caption: '장애 직전의 전체 사본과 블록별 크기',
      columns: ['논리 블록', '크기', '사본 위치'],
      rows: [['B1', '4 MiB', 'C, D'], ['B2', '4 MiB', 'A, C'], ['B3', '1 MiB', 'B, C']],
    },
    choices: [
      { text: 'D → A → B, 12 MiB', reason: '마지막 블록 B3의 크기는 1 MiB라 읽는 내용은 4 + 4 + 1 MiB다.' },
      { text: 'C → A → B, 9 MiB', reason: 'C가 멈췄으므로 B1의 유효한 사본은 D에 있다.' },
      { text: 'D → A → B, 9 MiB' },
      { text: 'D → A → B, 18 MiB', reason: '파일을 읽을 때는 블록마다 정상 사본 한 벌의 내용만 필요하다.' },
    ],
    correctIndex: 2,
    steps: [
      'C를 제외하면 B1은 D에, B2는 A에, B3은 B에 남는다.',
      '각 블록에서 사본 한 벌의 내용만 읽으므로 4 + 4 + 1 = 9 MiB다.',
    ],
  },
  {
    id: 'hdfs-read-before-repair',
    conceptId: 'hadoop-failures',
    prompt: '모든 블록의 목표 복제 계수는 2다. C만 멈췄고 나머지 사본은 정상이다. NameNode가 B2의 새 사본을 만들 위치로 빈 DataNode D를 정했다. 재복제 전 클라이언트가 B2를 읽을 곳과 이후 복제 데이터의 이동 경로를 고르시오.',
    table: {
      caption: '장애 직전의 블록 배치',
      columns: ['블록', '사본 위치'],
      rows: [['B1', 'A, C'], ['B2', 'B, C'], ['B3', 'A, B']],
    },
    choices: [
      { text: 'B에서 읽기 · NameNode → D로 복제', reason: 'NameNode는 복제를 지시하고 실제 B2 내용은 B의 사본에서 전송된다.' },
      { text: 'D에서 읽기 · B → D로 복제', reason: '아직 D에는 사본이 없으므로 읽기는 B에서 먼저 할 수 있다.' },
      { text: 'A에서 읽기 · A → D로 복제', reason: 'A는 B1과 B3을 보관하지만 B2의 사본은 없다.' },
      { text: 'B에서 읽기 · B → D로 복제' },
    ],
    correctIndex: 3,
    steps: [
      'C가 멈추기 전 B2는 B와 C에 있었다. 재복제 전에도 남아 있는 B의 사본은 읽을 수 있다.',
      'NameNode의 지시에 따라 B가 D로 데이터를 보내면 B와 D에 사본 한 벌씩이 생긴다.',
    ],
  },
  {
    id: 'hdfs-resume-after-read-failure',
    conceptId: 'hadoop-read',
    prompt: '파일은 B1 → B2 순서다. A에서 B1의 앞 6 MiB를 읽어 검증한 직후 A가 멈췄다. 나머지 사본은 정상이고 재복제는 시작하지 않았다. 검증한 내용을 다시 받지 않는다면 남은 내용을 어디서 얼마나 받아야 하는가?',
    table: {
      caption: '장애 직전의 블록 크기와 사본 위치',
      columns: ['블록', '크기', '사본 위치'],
      rows: [['B1', '8 MiB', 'A, C'], ['B2', '3 MiB', 'A, D']],
    },
    choices: [
      { text: 'C에서 B1 전체 8 MiB, D에서 B2 전체 3 MiB', reason: '이미 검증한 B1의 앞 6 MiB를 보존하므로 B1의 남은 2 MiB만 받는다.' },
      { text: 'C에서 B1의 뒤 2 MiB, D에서 B2 전체 3 MiB' },
      { text: 'D에서 B1의 뒤 2 MiB, C에서 B2 전체 3 MiB', reason: 'B1의 살아 있는 사본은 C에, B2의 살아 있는 사본은 D에 있다.' },
      { text: 'C에서 B1의 뒤 2 MiB, C에서 B2 전체 3 MiB', reason: 'C에는 B1만 있고 B2의 살아 있는 사본은 D에 있다.' },
    ],
    correctIndex: 1,
    steps: [
      'B1의 전체 크기는 8 MiB이고 6 MiB를 받았다. 나머지 2 MiB는 A 대신 C의 B1 사본에서 읽는다.',
      '다음 블록 B2는 아직 읽지 않았다. A를 제외하면 D의 사본이 남으므로 D에서 3 MiB를 받는다.',
    ],
  },
]

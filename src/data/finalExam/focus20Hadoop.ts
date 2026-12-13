import type { FinalExamQuestion } from './index'

export const focus20Hadoop: readonly FinalExamQuestion[] = [
  {
    id: 'term-focus-hdfs-surviving-content',
    conceptId: 'hadoop-failures',
    prompt: '표의 파일은 B1 → B2 → B3 순서다. DataNode B만 멈췄고 다른 노드와 그 사본은 정상이다. 재복제 전, 파일을 끝까지 읽을 수 있는지와 동작 중인 노드에 남은 사본의 내용 용량 합계를 고르시오. 표에 없는 사본과 부가 용량은 제외한다.',
    table: {
      caption: '장애 직전의 블록 크기와 사본 위치',
      columns: ['블록', '크기', '사본 위치'],
      rows: [['B1', '64 MiB', 'A, B'], ['B2', '64 MiB', 'B, C'], ['B3', '3 MiB', 'A, C']],
    },
    options: [
      '끝까지 읽을 수 있다 · 131 MiB',
      '끝까지 읽을 수 없다 · 134 MiB',
      '끝까지 읽을 수 있다 · 134 MiB',
      '끝까지 읽을 수 있다 · 262 MiB',
    ],
    correctIndex: 2,
    steps: [
      'B를 빼면 B1은 A, B2는 C, B3은 A와 C에 있다. 각 블록에 살아 있는 사본이 하나 이상이므로 파일을 끝까지 읽을 수 있다.',
      '현재 저장된 내용의 합계는 64 + 64 + 3 + 3 = 134 MiB다. 파일을 한 번 읽을 때는 B3을 한 벌만 읽으므로 131 MiB를 읽는다.',
    ],
    optionReasons: [
      '131 MiB는 파일을 한 번 읽는 양으로, 남아 있는 B3의 두 번째 사본 3 MiB도 저장량에 더해야 한다.',
      'B1은 A, B2는 C, B3은 A 또는 C에서 읽을 수 있다.',
      undefined,
      '262 MiB는 장애 전 두 벌의 내용 용량으로, B에 있는 128 MiB를 빼야 한다.',
    ],
  },
  {
    id: 'term-focus-hdfs-packet-ack',
    conceptId: 'hadoop-write',
    prompt: 'HDFS 쓰기에서 한 패킷이 클라이언트 → D1 → D2 → D3 순서로 전달된다. D2가 D3에서 보낸 정상 확인 응답(ACK)을 방금 받았다. 중간 노드도 패킷을 정상 처리했다고 할 때, 이 패킷의 정상 ACK이 클라이언트까지 돌아가는 나머지 경로는?',
    options: [
      'D2 → D3 → 클라이언트',
      'D2 → D1 → 클라이언트',
      'D2 → NameNode → 클라이언트',
      'D1 → D2 → 클라이언트',
    ],
    correctIndex: 1,
    steps: [
      '패킷은 클라이언트 → D1 → D2 → D3 방향으로 전달됐다. ACK은 이 경로를 반대로 따라온다.',
      'D3 → D2 구간은 이미 지났으므로 남은 경로는 D2 → D1 → 클라이언트다. NameNode는 저장 대상을 정하는 데 관여한다.',
    ],
    optionReasons: [
      'D3는 ACK을 이미 D2에 보냈다. D2는 그보다 앞 노드인 D1으로 보낸다.',
      undefined,
      '패킷의 ACK은 DataNode 파이프라인을 따라 돌아온다.',
      '현재 ACK이 도착한 곳은 D2이고, 다음 목적지는 D1이다.',
    ],
  },
  {
    id: 'term-focus-hdfs-replicas-and-maps',
    conceptId: 'hadoop-splits',
    prompt: '같은 HDFS 파일을 읽는 작업 X와 Y의 조건이 표와 같다. 저장 상태는 그대로다. 저장된 전체 블록 사본 수와 두 작업의 논리 Map 태스크 수를 X, Y 순서대로 고르시오.',
    table: {
      caption: '파일 저장 상태와 작업별 입력 분할',
      columns: ['항목', '설정 또는 관측값'],
      rows: [['파일과 블록', '150 MiB · 블록 크기 64 MiB'], ['실제 복제 상태', '모든 블록의 사본 2개'], ['X의 InputFormat', '입력 스플릿 2개'], ['Y의 InputFormat', '입력 스플릿 4개']],
    },
    options: [
      '사본 6개 · X 2개 · Y 4개',
      '사본 3개 · X 2개 · Y 4개',
      '사본 6개 · X 3개 · Y 3개',
      '사본 6개 · X 4개 · Y 8개',
    ],
    correctIndex: 0,
    steps: [
      '파일은 64, 64, 22 MiB의 논리 블록 3개다. 각 블록의 사본이 2개씩 있으므로 총 사본은 6개다.',
      'Map 태스크는 입력 스플릿마다 하나씩 맡는다. X는 2개, Y는 4개이며 두 작업의 입력 분할은 파일의 사본 수를 바꾸지 않는다.',
    ],
    optionReasons: [
      undefined,
      '3은 논리 블록 수다. 각 논리 블록의 사본 두 벌을 세면 6개다.',
      '블록은 저장 단위이고, 작업별 Map 수는 표의 입력 스플릿 수를 따른다.',
      '사본은 저장·읽기용이다. 블록 사본이 두 벌이어도 입력 스플릿 하나당 논리 Map 태스크는 하나다.',
    ],
  },
  {
    id: 'term-focus-yarn-remote-read',
    conceptId: 'hadoop-yarn',
    prompt: 'Map 태스크 한 개를 지금 시작하려고 한다. 최소 메모리 3 GiB와 여유 가상 CPU 1개가 같은 노드에 필요하다. HDFS 입력 블록의 정상 사본과 자원 상태가 아래와 같고 원격 읽기는 가능하다. 지금 가능한 실행은?',
    table: {
      caption: '노드별 입력 사본과 여유 YARN 자원',
      columns: ['노드', '입력 블록 사본', '메모리', '가상 CPU'],
      rows: [['A', '있음', '4 GiB', '0개'], ['B', '있음', '2 GiB', '2개'], ['C', '없음', '4 GiB', '1개']],
    },
    options: [
      'A에서 실행하고 A의 사본을 읽는다.',
      'B에서 실행하고 B의 사본을 읽는다.',
      '사본이 있는 노드에만 태스크를 배정할 수 있으므로 기다린다.',
      'C에서 실행하고 A나 B의 사본을 원격으로 읽는다.',
    ],
    correctIndex: 3,
    steps: [
      'A는 가상 CPU가 없고 B는 메모리가 부족하다. 메모리와 가상 CPU 조건을 함께 충족하는 곳은 C다.',
      'C에서 YARN 컨테이너를 실행해 A 또는 B의 DataNode에서 HDFS 블록을 읽을 수 있다. 데이터 지역성은 가능한 경우에 활용한다.',
    ],
    optionReasons: [
      'A에는 사본과 메모리가 있지만 여유 가상 CPU가 없다.',
      'B에는 사본과 가상 CPU가 있지만 메모리가 3 GiB에 못 미친다.',
      'C에 자원이 있고 원격 읽기가 가능하므로 사본이 있는 노드의 빈자리를 기다릴 필요는 없다.',
      undefined,
    ],
  },
  {
    id: 'term-focus-hadoop-yarn-shuffle-settings',
    conceptId: 'hadoop-config',
    prompt: '하둡 실습에서 MapReduce의 실행 프레임워크를 YARN으로 선택하고, NodeManager에서 mapreduce_shuffle 보조 서비스를 켜려고 한다. 각각 어느 파일에서 설정하는가?',
    options: [
      'yarn-site.xml · mapred-site.xml',
      'core-site.xml · hdfs-site.xml',
      'mapred-site.xml · yarn-site.xml',
      'hdfs-site.xml · yarn-site.xml',
    ],
    correctIndex: 2,
    solutionTable: {
      caption: '실행 프레임워크와 셔플 서비스 설정',
      columns: ['파일 이름', '설정 키', '값'],
      rows: [
        ['mapred-site.xml', 'mapreduce.framework.name', 'yarn'],
        ['yarn-site.xml', 'yarn.nodemanager.aux-services', 'mapreduce_shuffle'],
      ],
    },
    steps: [
      '설정 파일은 값의 이름보다 어떤 구성요소를 설정하는지 보고 고른다. 여기서는 MapReduce 작업을 어디서 실행할지 정하므로 mapred-site.xml에 적는다. yarn은 그 실행 환경으로 YARN을 선택하는 값이다.',
      'yarn-site.xml은 YARN 구성요소의 동작을 설정한다. 여기에 mapreduce_shuffle을 NodeManager의 보조 서비스로 등록하면 Reducer가 Mapper의 중간 결과를 가져갈 수 있다.',
    ],
    optionReasons: [
      'MapReduce 실행 프레임워크와 NodeManager 보조 서비스의 설정 파일 순서가 바뀌었다.',
      'core-site.xml은 기본 파일시스템 주소를, hdfs-site.xml은 블록 크기와 복제 계수 등 HDFS 설정을 다룬다.',
      undefined,
      'yarn-site.xml은 보조 서비스에 맞지만, 실행 프레임워크는 mapred-site.xml에 지정한다.',
    ],
  },
  {
    id: 'term-focus-hadoop-benchmark-boundary',
    conceptId: 'hadoop-benchmark',
    prompt: '같은 입력 파일과 집계 규칙으로 WordCount를 실행했다. 시간은 입력 준비를 마친 뒤 실행 시작부터 종료까지 측정했다. 표에서 근거를 찾을 수 있는 판단은?',
    table: {
      caption: '로컬·YARN 실행별 소요 시간과 결과 검증',
      columns: ['실행', '경과 시간 (real)', '호출 명령의 CPU 시간 (user + sys)', '종료 및 집계 결과'],
      rows: [['로컬 파이프라인', '8초', '7초', '성공 · 검산 일치'], ['YARN 첫 실행', '6초', '1초', '실패 · 결과 없음'], ['YARN 재실행', '11초', '1초', '성공 · 검산 일치']],
    },
    options: [
      '이 입력의 정상 실행끼리 비교하면 로컬 실행의 경과 시간이 3초 짧다.',
      'YARN으로 실행하면 로컬보다 2초 빠르게 같은 결과를 얻는다.',
      'YARN 재실행의 경과 시간은 1초다.',
      '모든 입력 크기에서 로컬이 YARN보다 3초씩 빠르다고 결론 내릴 수 있다.',
    ],
    correctIndex: 0,
    steps: [
      '결과가 없던 YARN 첫 실행을 제외한다. 검산 결과가 일치한 로컬 실행과 YARN 재실행을 비교한다.',
      '경과 시간 real은 로컬 8초, YARN 재실행 11초다. 이 입력의 성공한 두 실행에서 관측한 차이는 3초다.',
    ],
    optionReasons: [
      undefined,
      '6초가 걸린 YARN 실행에는 검산 가능한 결과가 없었다.',
      '1초는 호출 명령에 기록된 CPU 시간 합계이고, 경과 시간은 11초다.',
      '표는 한 입력의 실행 기록이다. 입력 크기나 병렬도가 바뀌면 시간 차이도 달라질 수 있다.',
    ],
  },
]

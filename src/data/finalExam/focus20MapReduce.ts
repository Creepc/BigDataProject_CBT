import type { FinalExamQuestion } from './index'

export const focus20MapReduce: readonly FinalExamQuestion[] = [
  {
    id: 'term-focus-mr-completed-rentals',
    conceptId: 'mr-map',
    prompt: '이 작업은 지점별 완료 대여 수량만 더한다. Mapper는 완료 행만 내보내고, 지점 번호를 3으로 나눈 나머지가 Reducer 번호다. 11번 지점의 결과는 어디에 어떤 값으로 기록되는가?',
    table: {
      caption: 'Mapper 두 개가 각각 받은 대여 기록',
      columns: ['Mapper', '지점', '상태', '수량'],
      rows: [
        ['M0', '11', '완료', '4'],
        ['M0', '11', '취소', '3'],
        ['M1', '11', '완료', '6'],
        ['M1', '8', '완료', '5'],
      ],
    },
    options: ['Reducer 2 · (11, 2)', 'Reducer 2 · (11, 10)', 'Reducer 2 · (11, 15)', 'Reducer 1 · (11, 10)'],
    correctIndex: 1,
    steps: [
      'M0은 완료 행에서 (11, 4)를 내보내고 취소 행은 건너뛴다. M1은 (11, 6)과 (8, 5)를 내보낸다.',
      '11을 3으로 나눈 나머지는 2다. Reducer 2에서 키 11에 붙은 값끼리 더하면 4 + 6 = 10이다.',
    ],
    optionReasons: [
      '2는 완료 행 수다. 문제에서 요구한 것은 각 행에 기록된 대여 수량의 합이다.',
      undefined,
      '지점 8도 Reducer 2에 도착하지만, 키가 다르므로 수량 5는 따로 더한다.',
      '11 ÷ 3의 나머지는 2다.',
    ],
  },
  {
    id: 'term-focus-mr-streaming-diagnostic',
    conceptId: 'mr-streaming',
    prompt: 'Streaming의 Mapper 인터페이스가 stdout에 실제 탭으로 구분한 키·정수 값 한 쌍을 요구한다. Mapper가 정상 행에는 단어와 1 사이에 공백 두 칸을 넣고, 건너뛴 행에는 진행 로그를 stdout으로 내보낸다. 두 문제를 함께 해결하는 수정은?',
    options: [
      '공백 두 칸을 유지하고 진행 로그만 stderr로 보낸다.',
      '정상 행을 실제 탭으로 구분하고 진행 로그는 stdout에 유지한다.',
      '정상 행은 글자 그대로 역슬래시와 t를 사이에 넣어 stdout으로 보내고 진행 로그는 stderr로 보낸다.',
      '정상 행은 실제 탭으로 구분해 stdout으로 보내고 진행 로그는 stderr로 보낸다.',
    ],
    correctIndex: 3,
    steps: [
      '실제 탭을 써야 Streaming이 stdout에서 키와 값을 설정된 위치에서 분리한다.',
      '진행 로그를 stderr로 옮기면 중간 레코드 스트림에 로그 행이 섞이지 않는다.',
    ],
    optionReasons: [
      '공백 두 칸은 설정된 구분자인 탭 문자와 다르다.',
      'stdout의 진행 로그도 Streaming이 중간 레코드로 읽는다.',
      '역슬래시와 t 두 글자를 그대로 내보내면 탭 문자 하나로 구분되지 않는다.',
      undefined,
    ],
  },
  {
    id: 'term-focus-mr-combiner-mixed-call',
    conceptId: 'mr-combiner',
    prompt: '서비스별 최저 응답 시간을 구한다. 같은 키의 최솟값만 남기는 Combiner가 M0에서는 표의 두 값을 한 묶음으로 받아 한 번 실행되고 M1에서는 실행되지 않았다. Reducer가 API 키로 받는 값의 묶음과 최종값은? 순서는 무시한다.',
    table: {
      caption: 'Combiner 적용 전 API 키의 Mapper 출력',
      columns: ['Mapper', 'API 키의 응답 시간 (ms)'],
      rows: [
        ['M0', '180, 120'],
        ['M1', '90, 150'],
      ],
    },
    options: [
      '[120, 90, 150] · 90 ms',
      '[120, 90] · 90 ms',
      '[180, 120, 90, 150] · 90 ms',
      '[120, 90, 150] · 120 ms',
    ],
    correctIndex: 0,
    steps: [
      'M0의 Combiner는 180과 120에서 120을 남긴다. Combiner가 없는 M1에서는 90과 150이 둘 다 전달된다.',
      'Reducer는 세 값 중 가장 작은 90 ms를 출력한다. 부분 최솟값을 먼저 골라도 전체 최솟값을 구할 수 있다.',
    ],
    optionReasons: [
      undefined,
      'M1의 Combiner가 실행되지 않았으므로 150도 전달된다.',
      'M0의 180은 같은 묶음의 120과 비교해 Combiner에서 빠진다.',
      '출력은 Reducer가 받은 값 전체의 최솟값이므로 120보다 작은 90을 택한다.',
    ],
  },
  {
    id: 'term-focus-mr-inverted-index-splits',
    conceptId: 'mr-inverse',
    prompt: '검색용 역색인에서 단어마다 문서별 출현 횟수를 남긴다. 문서 ID는 전체 경로이고, 한 문서가 여러 Mapper에 나뉘어 들어갈 수 있다. ‘항구’의 최종 결과는?',
    table: {
      caption: 'Mapper가 센 문서 조각별 부분 횟수',
      columns: ['Mapper', '문서 ID', '단어', '횟수'],
      rows: [
        ['M0', 'A/info.txt', '항구', '2'],
        ['M1', 'A/info.txt', '항구', '1'],
        ['M2', 'B/info.txt', '항구', '4'],
        ['M2', 'B/info.txt', '연안', '2'],
      ],
    },
    options: [
      '항구 → 전체 7회',
      '항구 → info.txt 7회',
      '항구 → A/info.txt 3회, B/info.txt 4회',
      '항구 → A/info.txt 2회, B/info.txt 4회',
    ],
    correctIndex: 2,
    steps: [
      '키가 ‘항구’인 행을 모아 문서 ID별로 다시 구분한다. ‘연안’은 별도 키다.',
      'A/info.txt의 두 조각은 2 + 1 = 3회다. B/info.txt는 다른 문서이므로 4회를 따로 기록한다.',
    ],
    optionReasons: [
      '7회만 남기면 어느 문서에서 몇 번 나왔는지 알 수 없다.',
      '파일명만 쓰면 디렉터리가 다른 두 문서가 한 문서로 합쳐진다.',
      undefined,
      'A/info.txt는 같은 문서의 조각 두 개를 읽었으므로 M1의 1회도 더해야 한다.',
    ],
  },
  {
    id: 'term-focus-mr-verification-changed-key-count',
    conceptId: 'mr-verify',
    prompt: '같은 입력으로 단어별 출현 횟수를 구했다. 분산 작업은 성공했고 로컬 결과와 전체 횟수 합도 같다. 표의 비교 결과로 알 수 있는 것은?',
    table: {
      caption: '로컬 결과와 분산 작업의 각 결과 파일',
      columns: ['결과', '기록된 단어와 횟수'],
      rows: [
        ['로컬', '가방 4, 우산 3, 모자 2'],
        ['part-r-00000', '가방 4, 모자 3'],
        ['part-r-00001', '우산 2'],
      ],
    },
    options: [
      '두 쪽 모두 횟수 합이 9이므로 단어별 집계도 일치한다.',
      '횟수 합은 같지만 우산과 모자의 개별 횟수가 다르다.',
      '분산 결과에서는 우산 키가 누락되었다.',
      '분산 작업이 성공했으므로 로컬 결과가 틀렸다고 확정할 수 있다.',
    ],
    correctIndex: 1,
    steps: [
      '분산 결과를 파트 두 개에서 모두 읽으면 가방 4, 우산 2, 모자 3이다.',
      '합은 둘 다 9다. 같은 키끼리 비교하면 우산은 3과 2, 모자는 2와 3이라 결과가 다르다.',
    ],
    optionReasons: [
      '키별 횟수가 서로 바뀌어도 전체 합은 같을 수 있다.',
      undefined,
      '우산은 두 번째 파트에 2회로 기록되어 있다.',
      '작업 성공은 실행 결과를 뜻한다. 어느 출력이 정확한지는 입력과 로직을 검산해야 한다.',
    ],
  },
  {
    id: 'term-focus-mr-join-two-sources',
    conceptId: 'mr-join',
    prompt: '대여 기록과 같은 장비의 점검 기록을 연결한다. 두 Mapper는 장비 ID를 공통 키로 쓰고 출처를 표시한다. Reducer가 같은 장비의 대여 행과 점검 행을 가능한 모든 쌍으로 연결하면 장비 K7의 결과는?',
    table: {
      caption: '두 입력에서 나온 중간 레코드',
      columns: ['출처', '장비 키', '레코드 ID'],
      rows: [
        ['대여', 'K7', 'L1'],
        ['대여', 'K7', 'L2'],
        ['대여', 'K8', 'L3'],
        ['점검', 'K7', 'I1'],
        ['점검', 'K7', 'I2'],
        ['점검', 'K8', 'I3'],
      ],
    },
    options: [
      '(L1, I1), (L2, I2) · 2쌍',
      '(L1, I1), (L2, I2), (L3, I3) · 3쌍',
      '(L1, I1), (L1, I2), (L2, I1), (L2, I2), (L3, I3) · 5쌍',
      '(L1, I1), (L1, I2), (L2, I1), (L2, I2) · 4쌍',
    ],
    correctIndex: 3,
    steps: [
      'K7을 기준으로 모인 그룹에서 출처 표시를 보고 대여 L1·L2와 점검 I1·I2를 구분한다.',
      '대여 한 건마다 점검 두 건 모두와 연결되므로 2 × 2 = 4쌍이다. K8은 다른 키로 따로 처리한다.',
    ],
    optionReasons: [
      '위아래 순서대로 한 쌍씩 만드는 방식은 서로 교차하는 두 조합을 빠뜨린다.',
      'K7의 교차 조합이 빠졌고, K8의 결과가 포함되었다.',
      '네 쌍은 K7의 결과이지만 (L3, I3)는 장비 K8의 결과다.',
      undefined,
    ],
  },
]

# 파이썬 작업실

파이썬을 처음 배우는 수강생을 위한 웹 교안입니다. 웹에서 개념과 결과를 미리 보고, 직접 써 보는 실습은 Jupyter 노트북에서 합니다.

- 운영 사이트: https://python-lesson-web.vercel.app/
- 강의 00 · AI와 코딩(챕터 0-1~0-4): 실습 없음. 첫 주소는 `/#/lecture/ai`입니다.
- 강의 01 · 파이썬 시작하기(챕터 1-1~1-5): 설치 경로(VS Code · Anaconda · Colab) 선택, 첫 실행, 영수증 종합 실습. 1-3·1-4·1-5에서 실습 노트북으로 연결합니다.
- 강의 02 · 변수와 자료형(챕터 2-1~2-5): 변수, 자료형, 문자열 다루기, 형변환, 입력받는 영수증 종합 실습. 첫 주소는 `/#/lecture/variable`입니다. 각 챕터 첫 장면에서 실습 노트북으로 연결합니다.
- 강의 03 · 연산자(챕터 3-1~3-6): 지난 영수증을 나누고, 금액을 계산하고, 여러 조건을 비교합니다. 첫 주소는 `/#/lecture/operators`입니다.
- 강의 12 · 파이썬 라이브러리: 12-1 NumPy와 12-2 pandas에서 실습 노트북으로 연결합니다. pandas의 Series·DataFrame·CSV·결혼 건수 실습은 예시 버튼을 눌러 하나씩 확인합니다. 첫 주소는 `/#/lecture/library`입니다. 12-3 Matplotlib·Seaborn은 준비 중입니다. [강의 12 상세 문서](docs/chapters/chapter-12.md)
- 강의 04 · 조건문(챕터 4-1~4-5): 질문의 답으로 실행할 줄을 고릅니다. 첫 주소는 `/#/lecture/if`입니다. [강의 04 상세 문서](docs/chapters/chapter-04.md)
- 강의 05 · 리스트와 튜플(챕터 5-1~5-6): 여러 값을 한데 담아 꺼내고 고치고 정리하며, 지출 여러 건을 묶습니다. 첫 주소는 `/#/lecture/list`입니다. [강의 05 상세 문서](docs/chapters/chapter-05.md)
- 강의 06 · 반복문(챕터 6-1~6-5): 조건이 참인 동안, 또 값마다 같은 줄을 되풀이하며 식비 합계를 코드로 구합니다. 첫 주소는 `/#/lecture/while`입니다. [강의 06 상세 문서](docs/chapters/chapter-06.md)
- 강의 07 · 딕셔너리(챕터 7-1~7-6): 이름표로 값을 찾고, 같은 지출을 분류별로 집계합니다. 첫 주소는 `/#/lecture/dict`입니다. [강의 07 상세 문서](docs/chapters/chapter-07.md)
- 강의 08 · 함수(챕터 8-1~8-6): 자주 쓰는 일에 이름을 붙여 부르고, 같은 지출 집계를 함수로 정리합니다. 첫 주소는 `/#/lecture/function`입니다. [강의 08 상세 문서](docs/chapters/chapter-08.md)
- 강의 09 · 파일(챕터 9-1~9-6): 지출 기록을 파일에 저장해 커널을 다시 시작해도 이어서 집계합니다. 첫 주소는 `/#/lecture/file-write`입니다. [강의 09 상세 문서](docs/chapters/chapter-09.md)
- 강의 10 · 모듈과 클래스(챕터 10-1~10-6): 함수를 파일로 나눠 가져다 쓰고, 사람마다 지출 장부를 만듭니다. 첫 주소는 `/#/lecture/module`입니다. [강의 10 상세 문서](docs/chapters/chapter-10.md)
- 강의 13 · 실데이터 분석(챕터 13-1~13-9): 개발자 설문 49,191명의 자료를 확인하고 정리한 뒤 가설 세 개를 확인합니다. 첫 주소는 `/#/lecture/real-data`입니다. [강의 13 상세 문서](docs/chapters/chapter-13.md)
- 강의 11은 학습 지도(0-4)와 목차에 이름만 표시합니다.

## 실행

Node.js 24를 기준으로 개발합니다. 프로젝트 폴더에서 다음 명령을 실행합니다.

```sh
npm install
npm run dev
```

`npm run check`로 타입을 검사하고, `npm run build`로 배포 파일을 생성합니다. `npm run preview`는 빌드 결과를 확인하는 명령입니다.

## 문서

- [웹 교안 정리](docs/web-lesson-summary.md) · 강의별 구현 상태, 장면 상호작용, 전체 화면 B안
- [CLAUDE.md](CLAUDE.md): 강의 제작 순서, 강의안 작성과 교정, 실습 노트북, 화면·검증·배포 기준(모든 에이전트 공통)
- [AGENTS.md](AGENTS.md): Codex 등 다른 에이전트가 처음 읽는 안내(CLAUDE.md로 연결)
- [docs/chapters/](docs/chapters/): 강의별 범위, 주소, 장면 구성, 실습 파일 위치

## 배포

GitHub `main`에 푸시하면 Vercel이 배포합니다. 프레임워크는 Vite, 빌드 명령은 `npm run build`, 출력 폴더는 `dist`입니다.

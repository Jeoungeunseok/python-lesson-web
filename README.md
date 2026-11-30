# 파이썬 작업실

파이썬 입문 과정의 챕터 0입니다. 강의에서 자료와 처리 규칙을 바꿔 보고, 실습에서 지출 노트북의 예제를 한 문제씩 풉니다.

## 실행

Node.js 24를 기준으로 개발합니다. 프로젝트 폴더에서 다음 명령을 실행합니다.

```sh
npm install
npm run dev
```

`npm run check`로 타입을 검사하고, `npm run build`로 배포 파일을 생성합니다. `npm run preview`는 빌드 결과를 확인하는 명령입니다. 같이 제공되는 `python-workshop-preview.html`은 브라우저에서 바로 열 수 있는 단일 파일입니다.

## 강의와 실습

- 강의는 챕터 0의 다섯 절을 제공합니다. 카페 영수증 실험에서 예상 금액을 적고 결과를 보면 주문표가 이동하고 영수증이 출력됩니다. 수량과 환불은 한 번에 하나씩 바꿀 수 있고, 움직임은 일시정지하거나 다시 재생할 수 있습니다.
- 실습 문제와 검증 값은 챕터 0 노트북을 바탕으로 작성했습니다. 실습의 원본 노트북 링크는 Google Drive의 권한을 따릅니다. 문제 데이터는 앱 소스에 함께 있으며 Drive 파일 편집과 실시간으로 동기화되지 않습니다.
- 학습 목표의 완료 기록은 같은 브라우저와 사이트 주소에 저장됩니다. 입력 답변과 설명은 화면을 떠나면 초기화됩니다.
- Chapter 1은 기존 Notion 교안으로 연결됩니다. Chapter 2–11은 현재 학습 지도에 표시합니다.

## Vercel 연결

GitHub 저장소에 이 프로젝트를 올린 뒤 Vercel에서 가져옵니다. 프레임워크는 Vite, 빌드 명령은 `npm run build`, 출력 폴더는 `dist`입니다. 학습 페이지 주소는 `/#/lecture/cafe`, 첫 실습 주소는 `/#/practice/1`입니다.

[Chapter 0 교안](https://app.notion.com/p/3e25a500d531812b90e6edb16b4d2cda) · [실습 원본 노트북](https://drive.google.com/file/d/1z6zXQp-3mRSqLgzFt2pQWeEfZQnu8EXH/view)

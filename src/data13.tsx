import type { ReactNode } from 'react'

/* Lecture 13 shared data. Every number was printed from SO2025_Salary.csv / SO2025_Skills.csv
   (Stack Overflow Developer Survey 2025, ODbL) with pandas 2.2.3 by notebooks-src/lecture13/values.py. */

export const sixParts13 = [
  { no: '①', name: '읽고 확인', where: '13-1~2', code: 'read_csv · info' },
  { no: '②', name: '결측치', where: '13-3', code: 'fillna' },
  { no: '③', name: '이상치', where: '13-4', code: 'hold' },
  { no: '④', name: '계산', where: '13-5', code: '월급 열' },
  { no: '⑤', name: '그룹 비교', where: '13-6 · 13-8', code: 'groupby · pivot_table' },
  { no: '⑥', name: '관계·그림', where: '13-7', code: 'merge · corr' },
] as const

/** The persona whose questions the lecture answers (13-1), answered again in 13-9. 지우 is invented. */
export const persona13 = {
  name: '지우', note: '가상 인물',
  facts: [['상황', '부트캠프 수료 6개월 · 첫 직장을 찾는 중'], ['관심', '백엔드 개발 · Python과 SQL'], ['습관', 'AI 코딩 도구를 매일 사용'], ['목표', '어떤 직무로 가고, 무엇을 더 배울지 정하기']] as const,
  questions: [
    { ask: '어떤 직무가 많이 받을까? AI/ML 엔지니어로 가야 할까?', hypo: '직무에 따라 월급이 다르고, AI/ML 엔지니어가 가장 많이 받을 것이다.', where: '13-6' },
    { ask: '사용하는 언어가 많으면 월급도 많을까?', hypo: '사용하는 언어가 많을수록 월급이 많을 것이다.', where: '13-7' },
    { ask: 'AI 도구를 매일 쓰는 게 월급에 도움이 될까?', hypo: 'AI 도구를 매일 쓰는 개발자가 월급이 더 많을 것이다.', where: '13-8' },
  ],
} as const

/** The finished program, shown in 13-9. It runs on its own from a fresh kernel
    (checked 2026-12-29 with pandas 3.0.5): the last lines print 5위, 0.05 and the six-country table. */
export const previewCode = [
  'import numpy as np',
  'import pandas as pd',
  'salary_path = "data/SO2025_Salary.csv"',
  'skills_path = "data/SO2025_Skills.csv"',
  'data = pd.read_csv(salary_path, encoding="utf8").set_index("일련번호")',
  'skills = pd.read_csv(skills_path, encoding="euc-kr", index_col="일련번호")',
  'usd = (data["통화"] == "USD United States dollar") & (data["원래금액"] > 0)',
  'data["연봉"] = data["연봉"].fillna(data.loc[usd, "원래금액"])',
  'data["AI사용"] = data["AI사용"].fillna("무응답")',
  'data["거주국"] = data["거주국"].replace({"Republic of Korea": "South Korea"})',
  'age_upper = {"18-24 years old": 24, "25-34 years old": 34, "35-44 years old": 44,',
  '             "45-54 years old": 54, "55-64 years old": 64}',
  'age_max = data["나이"].map(age_upper)',
  'data.loc[data["연차"] > age_max, "연차"] = np.nan',
  'work = ["Employed", "Independent contractor, freelancer, or self-employed"]',
  'is_working = data["고용상태"].isin(work)',
  'is_developer = data["개발자구분"] == "I am a developer by profession"',
  'target = is_working & is_developer',
  'hold = data["연봉"].isna() | (data["연봉"] < 1000) | (data["연봉"] >= 999999)',
  'clean = data.loc[target & ~hold].copy()',
  'clean["월급"] = (clean["연봉"] / 12 * 1458).astype(int)',
  'job = clean.groupby("직무")["월급"].agg(["mean", "count"])',
  'job = job[job["count"] >= 150].sort_values("mean", ascending=False)',
  'job["순위"] = job["mean"].rank(ascending=False)',
  'print(job.loc["AI/ML engineer"])',
  'merged = pd.merge(clean, skills[["사용언어"]], left_index=True, right_index=True)',
  'merged["언어개수"] = merged["사용언어"].str.split(";").str.len()',
  'print(round(merged["언어개수"].corr(merged["월급"]), 2))',
  'answers = ["Yes, I use AI tools daily", "No, and I don\'t plan to"]',
  'top6 = clean["거주국"].value_counts().head(6).index',
  'six = clean[clean["거주국"].isin(top6) & clean["AI사용"].isin(answers)]',
  'print(six.pivot_table(index="거주국", columns="AI사용", values="월급", aggfunc="mean"))',
] as const
/** Lines of previewCode in each of the six parts. */
export const previewParts = [[0, 1, 2, 3, 4, 5], [6, 7, 8, 9], [10, 11, 12, 13, 14, 15, 16, 17, 18, 19], [20], [21, 22, 23, 24, 28, 29, 30, 31], [25, 26, 27]] as const

/** Jobs with 150 or more people in the analysis table (19,024 people who work as developers), mean monthly pay in 만 원, lowest first. */
export const jobPay: readonly (readonly [string, number, number])[] = [
  ['Developer, front-end', 971, 989], ['Developer, game or graphics', 992, 175], ['Developer, full-stack', 1056, 6905],
  ['Developer, desktop or enterprise applications', 1078, 1037], ['Developer, mobile', 1096, 705], ['Developer, embedded applications or devices', 1202, 699],
  ['Developer, back-end', 1218, 3687], ['Data engineer', 1228, 412], ['Data scientist', 1270, 212], ['DevOps engineer or professional', 1330, 480],
  ['Architect, software or solutions', 1428, 1338], ['AI/ML engineer', 1430, 294], ['Other (please specify):', 1456, 302],
  ['Cloud infrastructure engineer', 1649, 191], ['Engineering manager', 1839, 495], ['Senior executive (C-suite, VP, etc.)', 1917, 191],
]

/** Short Korean names for the job list (the full table is in chapter-13.md). */
export const jobKo: Readonly<Record<string, string>> = {
  'Developer, full-stack': '풀스택 개발자', 'Developer, back-end': '백엔드 개발자', 'Student': '학생',
  'Architect, software or solutions': '소프트웨어 아키텍트', 'Developer, front-end': '프론트엔드 개발자',
  'Developer, desktop or enterprise applications': '데스크톱·기업용 앱 개발자', 'Other (please specify):': '기타',
  'Developer, mobile': '모바일 개발자', 'Developer, embedded applications or devices': '임베디드 개발자',
  'Academic researcher': '학술 연구자', 'Engineering manager': '엔지니어링 매니저', 'DevOps engineer or professional': '데브옵스 엔지니어',
  'Data engineer': '데이터 엔지니어', 'AI/ML engineer': 'AI/ML 엔지니어', 'Data scientist': '데이터 과학자',
  'Senior executive (C-suite, VP, etc.)': '고위 임원', 'System administrator': '시스템 관리자', 'Retired': '은퇴',
  'Developer, game or graphics': '게임·그래픽스 개발자', 'Cloud infrastructure engineer': '클라우드 인프라 엔지니어',
  'Founder, technology or otherwise': '창업자', 'Cybersecurity or InfoSec professional': '사이버보안 전문가',
  'Data or business analyst': '데이터·비즈니스 분석가', 'Developer, QA or test': 'QA·테스트 개발자', 'Project manager': '프로젝트 매니저',
  'Applied scientist': '응용 과학자', 'Support engineer or analyst': '기술 지원 엔지니어', 'Developer, AI apps or physical AI': 'AI 앱·피지컬 AI 개발자',
  'Product manager': '프로덕트 매니저', 'Database administrator or engineer': '데이터베이스 관리자',
  'UX, Research Ops or UI design professional': 'UX·UI 디자인 전문가', 'Financial analyst or engineer': '금융 분석가·엔지니어',
}

/** A number with thousands separators for text (code and outputs keep plain digits). */
export const fmt = (value: number) => value.toLocaleString('ko-KR')

/** Small labelled value used across lecture 13 scenes. */
export function Stat({ label, value, tone, sub }: { label: ReactNode; value: ReactNode; tone?: 'good' | 'warn' | 'info' | 'bad'; sub?: ReactNode }) {
  return <div className="c13-stat" data-tone={tone}><span>{label}</span><b>{value}</b>{sub && <small>{sub}</small>}</div>
}

/** One line of code shown as the caption of a picture (lecture 13 shows pictures first, code second). */
export function CodeLine({ code, n }: { code: string; n?: number }) {
  return <p className="c13-code"><span aria-hidden="true">{n ? `[${n}]` : '>>>'}</span><code>{code}</code></p>
}

/** Stacks every state in one grid cell so the box keeps the size of the largest state. */
export function Swap({ show, children, className = '' }: { show: number; children: readonly ReactNode[]; className?: string }) {
  return <div className={'c13-swap ' + className}>{children.map((child, index) => <div key={index} className="c13-swap-item" data-on={index === show} aria-hidden={index !== show}>{child}</div>)}</div>
}

/** The code line of a step scene. Every step is stacked, so a longer step in the middle never pushes the note out of the stage. */
export function CodeSteps({ codes, beat }: { codes: readonly ReactNode[]; beat: number }) {
  return <Swap show={beat} className="c13-code-steps">{codes.map((code, index) => typeof code === 'string' ? <CodeLine key={index} code={code} /> : code)}</Swap>
}

import type { ReactNode } from 'react'

/* Lecture 13 shared data. Every number was printed from SO2025_Salary.csv / SO2025_Skills.csv
   (Stack Overflow Developer Survey 2025, ODbL) with pandas 2.2.3 by notebooks-src/lecture13/values.py. */

export const sixParts13 = [
  { no: '①', name: '읽고 확인', where: '13-1~2', code: 'read_csv · info' },
  { no: '②', name: '결측치', where: '13-3', code: 'fillna' },
  { no: '③', name: '이상치', where: '13-4', code: 'hold' },
  { no: '④', name: '계산', where: '13-5', code: '월급 열' },
  { no: '⑤', name: '묶어 비교', where: '13-6', code: 'groupby' },
  { no: '⑥', name: '관계·그림', where: '13-7', code: 'corr · plt' },
] as const

/** The finished program shown in 13-1 and again in 13-9. */
export const previewCode = [
  'data = pd.read_csv(salary_path, encoding="utf8").set_index("일련번호")',
  'skills = pd.read_csv(skills_path, encoding="euc-kr", index_col="일련번호")',
  'data["거주국"] = data["거주국"].replace({"Republic of Korea": "South Korea"})',
  'usd = (data["통화"] == "USD United States dollar") & (data["원래금액"] > 0)',
  'data["연봉"] = data["연봉"].fillna(data.loc[usd, "원래금액"])',
  'data["AI사용"] = data["AI사용"].fillna("무응답")',
  'age_max = data["나이"].map(age_upper)',
  'wrong = data["연차"] > age_max',
  'data.loc[wrong, "연차"] = np.nan',
  'hold = data["연봉"].isna() | (data["연봉"] < 1000) | (data["연봉"] >= 999999)',
  'clean = data.loc[~hold].copy()',
  'clean["월급"] = (clean["연봉"] / 12 * 1458).astype(int)',
  'job = clean.groupby("직무")["월급"].agg(["mean", "count"])',
  'job = job[job["count"] >= 150].sort_values("mean")',
  'clean["언어개수"] = skills["사용언어"].str.split(";").str.len()',
  'print(round(clean["언어개수"].corr(clean["월급"]), 2))',
  'plt.barh(job.index, job["mean"] / 10000)',
] as const
/** Lines of previewCode in each of the six parts. */
export const previewParts = [[0, 1, 2], [3, 4, 5], [6, 7, 8, 9, 10], [11], [12, 13], [14, 15, 16]] as const

/** Jobs with 150 or more people in the analysis table, mean monthly pay in 만 원, lowest first. */
export const jobPay: readonly (readonly [string, number, number])[] = [
  ['Student', 283, 331], ['Academic researcher', 664, 555], ['System administrator', 791, 232],
  ['Data or business analyst', 820, 178], ['Developer, QA or test', 847, 187], ['Developer, front-end', 935, 1085],
  ['Developer, game or graphics', 978, 194], ['Developer, full-stack', 1038, 7236], ['Developer, desktop or enterprise applications', 1061, 1103],
  ['Developer, mobile', 1083, 738], ['Other (please specify):', 1094, 779], ['Project manager', 1121, 153],
  ['Developer, embedded applications or devices', 1167, 755], ['Data scientist', 1177, 336], ['Data engineer', 1194, 477],
  ['Developer, back-end', 1209, 3847], ['DevOps engineer or professional', 1247, 683], ['AI/ML engineer', 1399, 335],
  ['Architect, software or solutions', 1427, 1601], ['Cybersecurity or InfoSec professional', 1469, 181], ['Founder, technology or otherwise', 1475, 183],
  ['Applied scientist', 1476, 158], ['Cloud infrastructure engineer', 1597, 255], ['Engineering manager', 1819, 705],
  ['Senior executive (C-suite, VP, etc.)', 1989, 304],
]

/** Short Korean names for the job list (the full table is in chapter-13.md). */
export const jobKo: Readonly<Record<string, string>> = {
  'Developer, full-stack': '풀스택 개발자', 'Developer, back-end': '백엔드 개발자', 'Student': '학생',
  'Architect, software or solutions': '소프트웨어·솔루션 아키텍트', 'Developer, front-end': '프론트엔드 개발자',
  'Developer, desktop or enterprise applications': '데스크톱·기업용 앱 개발자', 'Other (please specify):': '기타',
  'Developer, mobile': '모바일 개발자', 'Developer, embedded applications or devices': '임베디드 개발자',
  'Academic researcher': '학술 연구자', 'Engineering manager': '엔지니어링 매니저', 'DevOps engineer or professional': '데브옵스 엔지니어',
  'Data engineer': '데이터 엔지니어', 'AI/ML engineer': 'AI·머신러닝 엔지니어', 'Data scientist': '데이터 과학자',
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

import { brandUrl } from './flow'
import { Icon } from './icons'

/* Student practice notebooks kept in the course Google Drive (chapter1, chapter2 and
   chapter12, each in 절별_실습_1201; chapter3 in 절별_실습_1205; chapter4 in 절별_실습_1216; chapter5 in 절별_실습_1222; chapter6 in 절별_실습_1222; chapter7 in 절별_실습_1223; chapter8 and chapter9 in 절별_실습_1224; chapter10 in 절별_실습_1225; lecture 12 also keeps its data/ there;
   lecture 13 in its own 절별_실습_1210 with data/). Only the student
   copies are linked here; the 강사용 folder is never linked from the public site.
   Replacing a file in Drive gives it a new id, so update the id here when a
   notebook is uploaded again. */
export const notebooks = {
  setup: { file: '1-3_설치_확인.ipynb', id: '1yUtvftfHxPqIroRFtFWv32prbXy02xCP' },
  run: { file: '1-4_첫_실행.ipynb', id: '19HonPSXHUAJUFTBqFyMDTrX1fGw0WN_V' },
  receipt: { file: '1-5_영수증_종합실습.ipynb', id: '1ZHIsRfFU9fQfgJPPG9LMm0dSQ6KG82EZ' },
  variable: { file: '2-1_변수.ipynb', id: '1RhPPzNcJ1hAf2ko9GmJqvypU6R4JmmWH' },
  types: { file: '2-2_자료형.ipynb', id: '1w50a_062Y9-3Wk2cCEZOVjerJyypnJwu' },
  strings: { file: '2-3_문자열_다루기.ipynb', id: '1oBCzCpwuuCPths435UbkY1Vm83ZipBiU' },
  convert: { file: '2-4_형변환.ipynb', id: '1rVz1mWz3SpXCL2R_k04UB0kRxPuKjO0a' },
  receiptTool: { file: '2-5_종합_실습.ipynb', id: '1IlM-Z26dOL6Fbwx3Xf69TXAI2Vdxa9AT' },
  operators: { file: '3-1_산술_연산자.ipynb', id: '1iQLB8u7-_mmV_avo2i1BFdtrr2j5kQz2' },
  augmentedAssignment: { file: '3-2_복합_대입_연산자.ipynb', id: '1Sodz7REtvyq6TFOSAoD8EY80PUhvcJCk' },
  comparison: { file: '3-3_비교_연산자.ipynb', id: '1GxnwfL9fjA5cZeQR1gT9f5KNV68WvDvN' },
  logic: { file: '3-4_논리_연산자.ipynb', id: '1zXbn77k2hAHZpwk-csQJCzc6d2Hqcooj' },
  membership: { file: '3-5_in.ipynb', id: '1hOz9Uj6_DsaCR-jcqxYY9I4xXDzHP-HN' },
  receiptOperators: { file: '3-6_종합_실습.ipynb', id: '18m1vszbPNxEySexJBtUdNw_M56CoHejr' },
  ifStatement: { file: '4-1_if.ipynb', id: '1aic2HHiAv2ViZ16sXEMBNmP1_FEjexXD' },
  elseStatement: { file: '4-2_else.ipynb', id: '1_s7RCuhx-7rA5cIi-OX7wv1bvaHXvvR9' },
  elifStatement: { file: '4-3_elif.ipynb', id: '1a_7A8jLGdkrxIBY4KkprNKFUIRX7rrcJ' },
  conditionPatterns: { file: '4-4_조건_다듬기.ipynb', id: '1XjOzo188aFjG4NYLFwZrIG0vMX5L0Z3J' },
  receiptIf: { file: '4-5_종합_실습.ipynb', id: '1cC8Ypn_eISaG6LVXaRpAAZFYiyu1kaLz' },
  listMake: { file: '5-1_리스트_만들기.ipynb', id: '1H0vcs55w_FsLuAqQr9msrUQYxNiQaPyp' },
  listPick: { file: '5-2_꺼내기.ipynb', id: '1U87QmDOAOoueS9Rziwf8F7Oztpm4_pmK' },
  listEdit: { file: '5-3_바꾸고_늘리고_빼기.ipynb', id: '1ZZqaYImnzc_NafidYcaYuukbXb36ciH5' },
  listTools: { file: '5-4_찾고_세고_정리하기.ipynb', id: '1YALUdFXFZz_CxiM2Chr5H-Rue1YXkQVe' },
  tuple: { file: '5-5_튜플.ipynb', id: '1FLvCIyqD_DF8kOslVCqHhKLCkTvA_ehF' },
  expenseList: { file: '5-6_종합_실습.ipynb', id: '1_yls02du-pxITjPM1jPnEdmxBYRjN8CJ' },
  listCafe: { file: '선택_카페_메뉴판과_장바구니.ipynb', id: '1ahapta4YACMkjGl0DFYG1Com_QYqi6Ab' },
  whileLoop: { file: '6-1_while.ipynb', id: '1XQsA8nw3Q0TVOVjkXEFGlM5DwvOEKBT3' },
  breakContinue: { file: '6-2_break_continue.ipynb', id: '1IpQnnUNaKK6nLuTn_UVpfdrfR44QafJZ' },
  forLoop: { file: '6-3_for_range_enumerate.ipynb', id: '1KEen4mr2FRt8AploHdx2XL9UolzZuowL' },
  loopPatterns: { file: '6-4_반복의_세_가지_패턴.ipynb', id: '1lbNL5Cf0cmOwB9-WUF3zxUgLqDBnberq' },
  expenseTotal: { file: '6-5_종합_실습.ipynb', id: '13GbG1M-vtGnp5EOymHI1oz_Cq0A10ptY' },
  loopStop: { file: '선택_무한_반복_중단.ipynb', id: '1gEKPEdpL-RfBsyGTfyfqCpWrY7sfJXDu' },
  loopCafe: { file: '선택_카페_메뉴판과_영수증.ipynb', id: '181MWNnaMd-Ooj4TlkbR8RKTeqpsz1MCi' },
  dictMake: { file: '7-1_딕셔너리.ipynb', id: '1OIj5MO0zKuuZdHo5RNLan3XN7xRerql8' },
  dictEdit: { file: '7-2_넣고_빼고_묻기.ipynb', id: '1ILaCaRWqRk8nLLhEgl9LV-s0trcWliDN' },
  dictLoop: { file: '7-3_딕셔너리_돌기.ipynb', id: '1bO7usqrg62J5yRfao1d2lL0Tg1PdFRsI' },
  dictList: { file: '7-4_리스트와_함께.ipynb', id: '1Q8whhHdfrLtIafjiT_IpcvYIKN__rham' },
  setBasics: { file: '7-5_집합.ipynb', id: '1XOpCrrTxLCThqcsa3UIXJPpjlidRvHuG' },
  expenseDict: { file: '7-6_종합_실습.ipynb', id: '1jaSrGHvESkEIVrGuYnB4ptvLtOhV-6YJ' },
  dictCafe: { file: '선택_카페_가격표와_장바구니.ipynb', id: '1H-d2P1LRxi8B_hDLNLC-R57934vDqano' },
  fnMake: { file: '8-1_함수_만들고_부르기.ipynb', id: '1s0DElYh7vogMErjQR_YQ6VaitYoCevl9' },
  fnParams: { file: '8-2_매개변수와_인수.ipynb', id: '1zw5MVWd3cYmPd84HrbEDYpd_gejVhbFM' },
  fnReturn: { file: '8-3_return.ipynb', id: '1iFkABmkpmHzyeQNpLLzy_RgrbBlLW-ai' },
  fnScope: { file: '8-4_함수_안과_밖.ipynb', id: '1KAb8Ep1tlv-cOdanUGhd2Rbbap1MFB-e' },
  fnDocs: { file: '8-5_함수_설명서.ipynb', id: '19qlcU3q-iqVHN7yyozCN8ZJrLyGMaQT2' },
  fnExpense: { file: '8-6_종합_실습.ipynb', id: '1rLypQncF01fOGTbcmUOJCIJtJt0PIUnB' },
  fnCafe: { file: '선택_카페_할인.ipynb', id: '1gLMXIpEZ5Y_ywsG7_Ce6MgCEnUniWsLT' },
  fileWrite: { file: '9-1_파일_쓰기.ipynb', id: '1LWe1GKC_rWEtSrHnc_P7WgOhaTdZifrf' },
  fileWith: { file: '9-2_with.ipynb', id: '1aTisf-hiWjleEHDAI2rtp-1mKUXiRDR3' },
  fileRead: { file: '9-3_파일_읽기.ipynb', id: '1qgVw7KFEhXOyKiSJGugbHwLOK-FJRgEl' },
  fileAppend: { file: '9-4_이어_쓰기와_확인.ipynb', id: '19yhxnqLg0EXonzkE9TFuCdFP6vBIbtQU' },
  fileJson: { file: '9-5_JSON.ipynb', id: '1HQyBu5gEZuhDWeC903rQf-QzFAzHOWuI' },
  fileExpense: { file: '9-6_종합_실습.ipynb', id: '1YOVm-k32tSoSJD_9zp6AvsPfQfXOSUsG' },
  fileCafe: { file: '선택_카페_메뉴판과_주문_장부.ipynb', id: '1Tta88cwBNyRXLplYPJHFRyVX_ogndgge' },
  modImport: { file: '10-1_모듈.ipynb', id: '18GXxDxnRZZi70Aj3fMFgXqJVswS-Yyx-' },
  modMine: { file: '10-2_내_모듈.ipynb', id: '1rOgi-pOMlbB0E_kaiYjAjzMtrbMfn5I_' },
  modClass: { file: '10-3_클래스.ipynb', id: '1CSfa5Rv5GWGQTUAJdo5C7W-DoRPhifMM' },
  modMethod: { file: '10-4_메서드.ipynb', id: '1BIloQ0LSpxxZohK7riAYLZJbKWtucuXH' },
  modInherit: { file: '10-5_상속.ipynb', id: '12dJfu5m1IQfb6mk-4XrDVKYRRfn3jaIE' },
  modExpense: { file: '10-6_종합_실습.ipynb', id: '1irslyxjmFqCN_h73CpbtnHou8nBFZuka' },
  modCafe: { file: '선택_카페_주문서.ipynb', id: '18bt7Fy3N2byJ0A2UD95VFPqi-6P3_UFW' },
  install12: { file: '12-0_설치_확인.ipynb', id: '1B-f45snAOJm14NPGUekY2UpxeGOTjZTX' },
  library: { file: '12-1-1_라이브러리_가져오기.ipynb', id: '1_K5oZDVW0rx2MmUni5R8WG5BiBBw36zY' },
  array: { file: '12-1-2_배열_만들고_확인하기.ipynb', id: '12qbltoAIlXqkY2Lh6OL_WQaJFHwjPL46' },
  arrayMath: { file: '12-1-3_배열_연산과_숫자_파일.ipynb', id: '1OWhuGPnnY4apCDAYAzxBRsdEmnAcxtGA' },
  arraySelect: { file: '12-1-4_자리와_조건으로_고르기.ipynb', id: '1yg_2eA-HshRWpiCkYk1n3sRlp9ixnK-m' },
  numpyMovies: { file: '12-1-5_NumPy_실습_영화_관객_수.ipynb', id: '1W5J3CyUB9ACmXwkuDI5nH7MxNipNnq1q' },
  series: { file: '12-2-1_pandas_Series.ipynb', id: '16pDLNHInMcVmQxY2QMTt3lL421udb_zu' },
  dataframe: { file: '12-2-2_pandas_DataFrame.ipynb', id: '1F41koKDtDk9ZelI8_yaCwe2Zw5PqON-6' },
  csv: { file: '12-2-3_pandas_CSV_읽고_계산하기.ipynb', id: '1I_9VNSCQAUK2QNXFoUY1k4scsFkrxptg' },
  marriage: { file: '12-2-4_pandas_실습_결혼_건수_증감률.ipynb', id: '1oMkm_bBeOvj03PjdV_cE7e3R6fCT59j1' },
  matplotlib: { file: '12-3-1_Matplotlib_그래프.ipynb', id: '1GkIKdj2v9iZoq84CaYtPSbDBg5oukQaa' },
  seaborn: { file: '12-3-2_Seaborn_그래프.ipynb', id: '1ucn5PJBHBKdtHkjKUpNY9XPPX8Z3UcrC' },
  kobis: { file: '12-3-3_종합실습_KOBIS_영화_자료_시각화.ipynb', id: '11NujWwg5SPnDJCyAVgvPz86ifJFUu0JY' },
  realData13: { file: '13-1_실데이터_분석_시작.ipynb', id: '1iUbo1vNvb9ggC9nnkXevZ_ZElnX4d1O2' },
  inspect13: { file: '13-2_데이터_확인.ipynb', id: '1jfh8BUasFVfycNjIbuqrtXwrTKK-_-eF' },
  missing13: { file: '13-3_결측치.ipynb', id: '1_5j0xc67bLyIDLKQIMR7gahyikQZwFN3' },
  outliers13: { file: '13-4_이상치.ipynb', id: '1fZlyMkDT5ZllQDLx0ypgHnj_tU5rSX7R' },
  monthlyPay13: { file: '13-5_실습_월급과_그룹_평균.ipynb', id: '1KqwerkdnHh0wDgG3G1gmiDzGgJrsAX8o' },
  jobPay13: { file: '13-6_가설1_직무별_월급.ipynb', id: '13WyzJmTDLefcxbu9nJOuxn5st465Qo13' },
  langCount13: { file: '13-7_가설2_언어_수와_월급.ipynb', id: '1FcmBNJ_JP3sPtYxj-XDuySktKeuXdwhh' },
  aiUse13: { file: '13-8_가설3_AI_사용과_월급.ipynb', id: '1APyTlHXitSjIlnUXdi7tGYMkF8SGY_uj' },
  insight13: { file: '13-9_분석_결과_종합.ipynb', id: '1I08Npb20W1ICZXyJHIzhd20Dogte5WW0' },
} as const

export type NotebookKey = keyof typeof notebooks

export function NotebookLink({ notebook, note }: { notebook: NotebookKey; note?: string }) {
  const { file, id } = notebooks[notebook]
  return <section className="notebook-link" aria-label="실습 노트북">
    <h3><Icon name="notebook" size={17} />노트북으로 직접 해 보기</h3>
    <p className="notebook-file">{file}</p>
    <p className="notebook-note">{note ?? '화면에서 본 내용을 노트북 빈칸에 직접 써서 실행합니다.'}</p>
    <div className="notebook-actions">
      <a className="quiet" href={`https://colab.research.google.com/drive/${id}`} target="_blank" rel="noreferrer">
        <img src={brandUrl('colab')} alt="" />Colab에서 열기
      </a>
      <a className="quiet" href={`https://drive.google.com/uc?export=download&id=${id}`} target="_blank" rel="noreferrer">
        <Icon name="download" size={16} />내려받기
      </a>
    </div>
    <p className="notebook-hint">VS Code·Anaconda는 내려받은 파일을 <code className="inline-code keep">python-class</code> 폴더에 넣고 엽니다.</p>
  </section>
}

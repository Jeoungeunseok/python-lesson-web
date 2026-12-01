import { brandUrl } from './flow'
import { Icon } from './icons'

/* Student practice notebooks kept in the course Google Drive (chapter1, chapter2 and
   chapter12, each in 절별_실습_1201; lecture 12 also keeps its data/ there). Only the student
   copies are linked here; the 강사용 folder is never linked from the public site.
   Replacing a file in Drive gives it a new id, so update the id here when a
   notebook is uploaded again. */
export const notebooks = {
  setup: { file: '1-3_설치_확인.ipynb', id: '1yUtvftfHxPqIroRFtFWv32prbXy02xCP' },
  run: { file: '1-4_첫_실행.ipynb', id: '1Z-Ms-jHGyKMxGoo0mnhV56iQW_EchozP' },
  receipt: { file: '1-5_영수증_종합실습.ipynb', id: '1mBYE0GYlbUqbrSuewOD_Z5ViyDCkszIL' },
  variable: { file: '2-1_변수.ipynb', id: '1APz2QjgXsey3xxbUCBPu_dtuVwEdRoim' },
  types: { file: '2-2_자료형.ipynb', id: '1IHercm_hRGTt9jBWjixkC4kwxlPH-AZ6' },
  strings: { file: '2-3_문자열_다루기.ipynb', id: '1VBANXl0MsYeUl818XvjtSVFQlwQJZqP3' },
  convert: { file: '2-4_형변환.ipynb', id: '1rr41X6SVMDenNxreTJhTAZQF0V0puEIj' },
  receiptTool: { file: '2-5_종합_실습.ipynb', id: '1P27ovhmQZSjfyOhb7not26UZwX8SpHO2' },
  install12: { file: '12-0_설치_확인.ipynb', id: '1U08F0Rdxlzws_0AlD1yA8MD0wS5eLB1D' },
  library: { file: '12-1-1_라이브러리_가져오기.ipynb', id: '1-SGDqYkc8-T6ybgS49tA038OxuBO54Vr' },
  array: { file: '12-1-2_배열_만들고_확인하기.ipynb', id: '1bLQTmIL1sXUjleobzOW9KJeYXoDwGa7n' },
  arrayMath: { file: '12-1-3_배열_연산과_숫자_파일.ipynb', id: '1xeeKCU3RRrzcIUrp4tC6aNxksseNNyJp' },
  arraySelect: { file: '12-1-4_자리와_조건으로_고르기.ipynb', id: '1KiduorxsJjKpVcg41sRso3apnjh0tcro' },
  numpyMovies: { file: '12-1-5_NumPy_실습_영화_관객_수.ipynb', id: '1XchYCaclbs0hjBJ6O9aWoWOeyVYW8IQ0' },
  series: { file: '12-2-1_pandas_Series.ipynb', id: '1JjKushjCA13ux6yTYIXrUAqB-MDJY-U2' },
  dataframe: { file: '12-2-2_pandas_DataFrame.ipynb', id: '1FrbT7_5J587TC8SbmwG7UFrR7HDr6Sna' },
  csv: { file: '12-2-3_pandas_CSV_읽고_계산하기.ipynb', id: '1P_3Zj8GJEIL0406DEZ-_RRV49LxESo5n' },
  marriage: { file: '12-2-4_pandas_실습_결혼_건수_증감률.ipynb', id: '1BOidQDv08A-fQ0IOQt2lKySPBjoJFN_j' },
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

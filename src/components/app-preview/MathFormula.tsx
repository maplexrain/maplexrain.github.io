/**
 * 教学文档里的数学公式排版（放在 .note-preview .katex-display 容器内，使用原应用的朱砂混墨公式样式）。
 */
import type { ReactNode } from 'react'

function Fraction({ num, den }: { num: ReactNode; den: ReactNode }) {
  return (
    <span className="mx-1 inline-flex flex-col items-center align-middle" style={{ verticalAlign: 'middle' }}>
      <span className="px-1 leading-tight">{num}</span>
      <span className="my-[2px] h-[1px] w-full bg-current" style={{ minWidth: '100%' }} />
      <span className="px-1 leading-tight">{den}</span>
    </span>
  )
}

export default function MathFormula({ kind }: { kind: 'chain' | 'limit' | 'compose' }) {
  return (
    <div className="katex-display" data-formula={kind}>
      {kind === 'chain' && (
        <span>
          <Fraction num={<><i>d</i><i>y</i></>} den={<><i>d</i><i>x</i></>} />
          <span>=</span>
          <span className="mx-1">(</span>
          <Fraction num={<><i>d</i><i>y</i></>} den={<><i>d</i><i>u</i></>} />
          <span>)</span>
          <span className="mx-1.5">·</span>
          <span>(</span>
          <Fraction num={<><i>d</i><i>u</i></>} den={<><i>d</i><i>x</i></>} />
          <span>)</span>
        </span>
      )}

      {kind === 'limit' && (
        <span>
          <i>f</i>′(<i>x</i>) ={' '}
          <span className="mx-1 inline-flex flex-col items-center align-middle" style={{ verticalAlign: 'middle' }}>
            <span className="leading-none">lim</span>
            <span className="leading-none" style={{ fontSize: '0.66em', marginTop: '3px' }}>
              Δ<i>x</i>→0
            </span>
          </span>{' '}
          <span style={{ fontStyle: 'normal', fontSize: '0.95em' }}>[</span>
          <Fraction
            num={
              <>
                <i>f</i>(<i>x</i>+Δ<i>x</i>) − <i>f</i>(<i>x</i>)
              </>
            }
            den={<>Δ<i>x</i></>}
          />
          <span style={{ fontStyle: 'normal', fontSize: '0.95em' }}>]</span>
        </span>
      )}

      {kind === 'compose' && (
        <span>
          <i>u</i> = <i>g</i>(<i>x</i>),&nbsp;&nbsp;&nbsp;<i>y</i> = <i>f</i>(<i>u</i>)
          <span className="mx-3" style={{ fontStyle: 'normal' }}>⟹</span>
          <i>y</i> = <i>f</i>(<i>g</i>(<i>x</i>))
        </span>
      )}
    </div>
  )
}

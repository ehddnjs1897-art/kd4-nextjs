'use client'

import { useEffect, useRef, useState } from 'react'
import { analytics } from '@/lib/analytics'
import { openConsult } from '@/lib/consult-instant'
import { questions, match } from '@/lib/class-check'
import type { InstantClass } from '@/lib/join-instant'
import s from './ClassCheck.module.css'

export default function ClassCheck({ classes }: { classes: InstantClass[] }) {
  const [step, setStep] = useState(-1)
  const [answers, setAnswers] = useState<number[]>([])
  const panel = useRef<HTMLDivElement>(null)
  const launch = useRef<HTMLButtonElement>(null)
  const result = step === questions.length ? match(answers) : null
  const course = classes.find((c) => c.key === result?.key)
  function begin(source: string) {
    setAnswers([])
    setStep(0)
    analytics.custom('class_check_start', { source })
  }
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === '#checklist') begin('direct')
    }
    checkHash()
    window.addEventListener('hashchange', checkHash)
    return () => window.removeEventListener('hashchange', checkHash)
  }, [])
  useEffect(() => {
    if (step < 0) return
    panel.current?.querySelector('h2')?.focus({ preventScroll: true })
    panel.current?.scrollIntoView({ block: 'start' })
  }, [step])
  function close() {
    if (window.location.hash === '#checklist') {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
    }
    setStep(-1)
    requestAnimationFrame(() => launch.current?.focus())
  }
  function next() {
    if (answers[step] === undefined) return
    if (step === questions.length - 1) {
      const picked = match(answers)
      if (!picked) return
      analytics.custom('class_check_result', { class_key: picked.key })
    }
    setStep(step + 1)
  }
  return (
    <div className={s.wrap} id="checklist" ref={panel}>
      {step < 0 ? (
        <button type="button" ref={launch} className={s.launch} onClick={() => begin('join')}>
          <span className={s.copy}>
            <span className={s.meta}>5문항 · 약 1분</span>
            <span className={s.title}>나에게 맞는 수업 찾기</span>
          </span>
          <span className={s.arrow} aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 12h16m-7-7 7 7-7 7" />
            </svg>
          </span>
        </button>
      ) : (
        <div className={s.panel}>
          <div className={s.row}>
            <span>{result ? '추천 수업' : '수업 선택 체크리스트 · ' + (step + 1) + ' / 5'}</span>
            <button type="button" onClick={close}>
              목록으로
            </button>
          </div>
          {result && course ? (
            <>
              <h2 tabIndex={-1}>{course.nameKo ?? course.label}</h2>
              <p>{result.reason}</p>
              {result.evidence.map((answer) => (
                <blockquote key={answer}>“{answer}”</blockquote>
              ))}
              <button
                className={s.primary}
                type="button"
                aria-haspopup="dialog"
                onClick={() => openConsult(course.key, 'checklist_result')}
              >
                {course.label} 무료 상담 신청
              </button>
              <div className={s.row}>
                <button type="button" onClick={() => setStep(4)}>
                  답변 수정
                </button>
                <button type="button" onClick={() => begin('retry')}>
                  다시 하기
                </button>
              </div>
            </>
          ) : step < questions.length ? (
            <>
              {step === 0 && <p>지금 나에게 필요한 연기 훈련은 무엇일까?</p>}
              <h2 id="check-question" tabIndex={-1}>
                {questions[step][0]}
              </h2>
              <div role="radiogroup" aria-labelledby="check-question" key={step}>
                {questions[step][1].map(([answer], i) => (
                  <label key={answer} className={s.choice}>
                    <input
                      type="radio"
                      name="kd4-check"
                      checked={answers[step] === i}
                      onChange={() => {
                        const copy = [...answers]
                        copy[step] = i
                        setAnswers(copy)
                      }}
                    />
                    {answer}
                  </label>
                ))}
              </div>
              <div className={s.row}>
                <button type="button" onClick={() => (step ? setStep(step - 1) : close())}>
                  이전
                </button>
                <button
                  type="button"
                  className={s.primary}
                  disabled={answers[step] === undefined}
                  onClick={next}
                >
                  {step === 4 ? '추천 수업 보기' : '다음 질문'}
                </button>
              </div>
            </>
          ) : (
            <button type="button" onClick={() => openConsult('recommend', 'checklist_fallback')}>
              무료 상담으로 추천받기
            </button>
          )}
        </div>
      )}
    </div>
  )
}

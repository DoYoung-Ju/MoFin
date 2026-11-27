"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowLeftRight, ArrowRight, Bell, Check, ChevronRight, CircleHelp, CreditCard, Home, Landmark, LockKeyhole, PiggyBank, ScanLine, ShieldCheck, Sparkles, TrendingDown, Wallet, X } from "lucide-react"

type Tab = "home" | "subscriptions" | "planner"
type Persona = "young" | "midlife"
type InboxPhase = "open" | "out" | "closed"

const LIVING_BUDGET = 600_000
const EMERGENCY_START = 1_250_000
const EMERGENCY_TARGET = 2_000_000
const LIVING_START = 342_000
const SAFE_LIMIT_START = 28_500
const GOAL_YOUNG_BASE = 4_200_000
const GOAL_MID_BASE = 150_000_000
const GOAL_YOUNG_TARGET = 5_000_000
const CLINIC_AMOUNT = 65_000
const PAYMENT = 5_000
const ALLOC_EACH = 200_000

const subscriptions = [
  { name: "넷플릭스 스탠다드", detail: "매월 17일 · 다음 결제까지 5일", amount: 13500, mark: "N", color: "#e50914" },
  { name: "유튜브 프리미엄", detail: "매월 21일 · 다음 결제까지 9일", amount: 14900, mark: "▶", color: "#ff3535" },
  { name: "쿠팡 와우 멤버십", detail: "매월 25일 · 다음 결제까지 13일", amount: 7890, mark: "C", color: "#e9a821" },
  { name: "배민클럽", detail: "매월 28일 · 다음 결제까지 16일", amount: 3990, mark: "B", color: "#2ac1bc" },
]

const won = (value: number) => `${Math.round(value).toLocaleString("ko-KR")}원`
const comma = (value: number) => Math.round(value).toLocaleString("ko-KR")

export default function MuffinApp() {
  const [persona, setPersona] = useState<Persona>("young")
  const [tab, setTab] = useState<Tab>("home")
  const [enabled, setEnabled] = useState([true, true, true, true])
  const [inboxPhase, setInboxPhase] = useState<InboxPhase>("open")
  const [emergency, setEmergency] = useState(EMERGENCY_START)
  const [living, setLiving] = useState(LIVING_START)
  const [safeLimit, setSafeLimit] = useState(SAFE_LIMIT_START)
  const [rate, setRate] = useState(3.2)
  const [allocationApplied, setAllocationApplied] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [consent, setConsent] = useState(false)
  const [doneOpen, setDoneOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [payFlash, setPayFlash] = useState(0)
  const [emergencyFlash, setEmergencyFlash] = useState(false)
  const [goalFlash, setGoalFlash] = useState(false)

  const leaveTimer = useRef<number | null>(null)
  const toastTimer = useRef<number | null>(null)
  const emergencyReady = useRef(false)
  const goalReady = useRef(false)

  const subscriptionTotal = subscriptions.reduce((sum, item) => sum + item.amount, 0)
  const activeTotal = subscriptions.reduce((sum, item, index) => sum + (enabled[index] ? item.amount : 0), 0)
  const savedMonthly = subscriptionTotal - activeTotal
  const goalBase = persona === "young" ? GOAL_YOUNG_BASE : GOAL_MID_BASE
  const goalAmount = goalBase + savedMonthly + (allocationApplied ? ALLOC_EACH : 0)
  const isa = useMemo(() => emergency * (1 + rate / 100), [emergency, rate])
  const bank = useMemo(() => emergency * (1 + rate / 100 * (1 - 0.154)), [emergency, rate])

  useEffect(() => {
    if (!emergencyReady.current) {
      emergencyReady.current = true
      return
    }
    setEmergencyFlash(true)
    const id = window.setTimeout(() => setEmergencyFlash(false), 650)
    return () => window.clearTimeout(id)
  }, [emergency])

  useEffect(() => {
    if (!goalReady.current) {
      goalReady.current = true
      return
    }
    setGoalFlash(true)
    const id = window.setTimeout(() => setGoalFlash(false), 650)
    return () => window.clearTimeout(id)
  }, [goalAmount])

  useEffect(() => () => {
    if (leaveTimer.current) window.clearTimeout(leaveTimer.current)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
  }, [])

  function showToast(message: string) {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 4000)
  }

  function resolveInbox(action: "living" | "emergency" | "ignore") {
    if (inboxPhase !== "open") return
    if (action === "emergency") setEmergency((value) => Math.max(0, value - CLINIC_AMOUNT))
    if (action === "living") showToast("생활비 주머니에 반영 완료")
    setInboxPhase("out")
    if (leaveTimer.current) window.clearTimeout(leaveTimer.current)
    leaveTimer.current = window.setTimeout(() => setInboxPhase("closed"), 340)
  }

  function simulatePayment() {
    setTab("home")
    setLiving((value) => Math.max(0, value - PAYMENT))
    setSafeLimit((value) => Math.max(0, value - PAYMENT))
    setPayFlash((value) => value + 1)
    showToast("편의점 5,000원 결제 · 생활비와 오늘 안전 한도에서 차감됐어요")
  }

  function resetDemo() {
    if (leaveTimer.current) window.clearTimeout(leaveTimer.current)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    setEnabled([true, true, true, true])
    setInboxPhase("open")
    setEmergency(EMERGENCY_START)
    setLiving(LIVING_START)
    setSafeLimit(SAFE_LIMIT_START)
    setRate(3.2)
    setAllocationApplied(false)
    setSheetOpen(false)
    setConsent(false)
    setDoneOpen(false)
    setToast(null)
    setPayFlash(0)
  }

  function openSheet() {
    setConsent(false)
    setSheetOpen(true)
  }

  function approveAllocation() {
    if (!consent) return
    if (!allocationApplied) {
      setEmergency((value) => value + ALLOC_EACH)
      setAllocationApplied(true)
    }
    setSheetOpen(false)
    setDoneOpen(true)
  }

  return (
    <main className="muffin-stage">
      <div className="remote-spacer" aria-hidden="true" />
      <section className="phone" aria-label="머핀 자산관리 앱">
        <div className="phone-island" aria-hidden="true" />
        <header className="app-header">
          <div className="brand"><span className="brand-icon">m</span><div><div className="brand-name">머핀 <small>Money-Fintech</small></div><span className="welcome">내 돈의 든든한 습관</span></div></div>
          <div className="persona-switch" role="group" aria-label="시연 페르소나 선택">
            <button className={persona === "young" ? "selected" : ""} onClick={() => setPersona("young")}>2030 청년</button>
            <button className={persona === "midlife" ? "selected" : ""} onClick={() => setPersona("midlife")}>4050 중장년</button>
          </div>
        </header>

        {toast && <div className="app-toast" role="status">{toast}</div>}

        <div className="screen-scroll" key={tab}>
          {tab === "home" && (
            <HomeTab
              persona={persona}
              inboxPhase={inboxPhase}
              onResolve={resolveInbox}
              emergency={emergency}
              living={living}
              safeLimit={safeLimit}
              goalAmount={goalAmount}
              payFlash={payFlash}
              emergencyFlash={emergencyFlash}
              goalFlash={goalFlash}
              onCompareIsa={() => setTab("planner")}
            />
          )}
          {tab === "subscriptions" && <SubscriptionsTab enabled={enabled} setEnabled={setEnabled} activeTotal={activeTotal} savedMonthly={savedMonthly} />}
          {tab === "planner" && <PlannerTab persona={persona} emergency={emergency} setEmergency={setEmergency} rate={rate} setRate={setRate} isa={isa} bank={bank} goalAmount={goalAmount} />}
          <div className="screen-footnote">머핀은 더 나은 금융 습관을 위한 시연용 프로토타입입니다.</div>
        </div>

        {sheetOpen && (
          <div className="sheet-root">
            <button className="sheet-backdrop" aria-label="배분 비서 닫기" onClick={() => setSheetOpen(false)} />
            <div className="bottom-sheet" role="dialog" aria-modal="true" aria-labelledby="assistant-title">
              <div className="sheet-handle" aria-hidden="true" />
              <div className="assistant-head">
                <div className="assistant-avatar"><Sparkles size={17} /></div>
                <div><strong id="assistant-title">머핀 AI 배분 비서</strong><span>고객 승인 후에만 실행됩니다</span></div>
                <button className="icon-button" type="button" aria-label="닫기" onClick={() => setSheetOpen(false)}><X size={18} /></button>
              </div>
              <div className="assistant-message">
                <span className="assistant-avatar small"><Sparkles size={13} /></span>
                <p>이번 달 아낀 생활비와 구독 절감액 400,000원이 남았어요! 비상금(20만 원)과 중개형 ISA/청약 주머니(20만 원)로 자동 배분할까요?</p>
              </div>
              <div className="alloc-split">
                <span><ShieldCheck size={14} /> 비상금 주머니 <b>+200,000원</b></span>
                <span><PiggyBank size={14} /> 중개형 ISA/청약 <b>+200,000원</b></span>
              </div>
              <label className="consent-row">
                <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
                <span>[필수] 본 거래는 고객의 명시적 승인 후 제휴 금융기관(증권사/은행)을 통해 실행됨을 확인합니다.</span>
              </label>
              <button className="approve-btn" type="button" disabled={!consent} onClick={approveAllocation}>최종 승인 및 금융사 연결 실행</button>
            </div>
          </div>
        )}

        {doneOpen && (
          <div className="modal-root">
            <div className="done-modal" role="dialog" aria-modal="true" aria-labelledby="done-title">
              <div className="done-badge"><Check size={22} /></div>
              <p id="done-title">제휴 금융사 연결 및 주머니 배분이 완료되었습니다! (실제 통장 이체·연체 위험 0%)</p>
              <button type="button" onClick={() => setDoneOpen(false)}>확인</button>
            </div>
          </div>
        )}

        <button className="ai-fab" type="button" onClick={() => (sheetOpen ? setSheetOpen(false) : openSheet())} aria-expanded={sheetOpen}><Sparkles size={16} /> AI 배분 비서</button>
        <nav className="bottom-nav" aria-label="주요 메뉴">
          <NavButton active={tab === "home"} onClick={() => setTab("home")} icon={<Home />} label="홈" sub="예산 칸막이" />
          <NavButton active={tab === "subscriptions"} onClick={() => setTab("subscriptions")} icon={<CreditCard />} label="고정비·구독" sub="구독 스캐너" />
          <NavButton active={tab === "planner"} onClick={() => setTab("planner")} icon={<TrendingDown />} label="생애 플래너" sub="미래 준비" />
        </nav>
        <div className="home-indicator" aria-hidden="true"><span /></div>
      </section>

      <aside className="demo-remote" aria-label="발표 시연 리모컨">
        <strong>발표 시연 리모컨</strong>
        <span className="remote-note">휴대폰 프레임 밖 · 발표자 전용</span>
        <button className="remote-pay" type="button" onClick={simulatePayment}>💳 편의점 5,000원 결제 시뮬레이션</button>
        <button className="remote-reset" type="button" onClick={resetDemo}>🔄 데모 초기 상태로 리셋</button>
      </aside>
    </main>
  )
}

function NavButton({ active, onClick, icon, label, sub }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string; sub: string }) {
  return <button className={`nav-item ${active ? "active" : ""}`} type="button" onClick={onClick} aria-current={active ? "page" : undefined}>{icon}<span>{label}</span><small>{sub}</small></button>
}

function SectionTitle({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: string }) {
  return <div className="section-title">{eyebrow && <span>{eyebrow}</span>}<div><h2>{title}</h2>{action && <button className="text-link" type="button">{action}<ChevronRight size={15} /></button>}</div></div>
}

function HomeTab({ persona, inboxPhase, onResolve, emergency, living, safeLimit, goalAmount, payFlash, emergencyFlash, goalFlash, onCompareIsa }: {
  persona: Persona
  inboxPhase: InboxPhase
  onResolve: (action: "living" | "emergency" | "ignore") => void
  emergency: number
  living: number
  safeLimit: number
  goalAmount: number
  payFlash: number
  emergencyFlash: boolean
  goalFlash: boolean
  onCompareIsa: () => void
}) {
  const isYoung = persona === "young"
  const livingPercent = Math.max(0, Math.min(100, Math.round((living / LIVING_BUDGET) * 100)))
  const emergencyRatio = Math.max(0, Math.min(100, (emergency / EMERGENCY_TARGET) * 100))
  const goalPercent = Math.max(0, Math.min(100, Math.round((goalAmount / GOAL_YOUNG_TARGET) * 100)))
  const goalRemain = Math.max(0, GOAL_YOUNG_TARGET - goalAmount)

  return <div className="page-content home-content">
    <div className="safe-note"><span className="safe-icon"><LockKeyhole size={14} /></span><span>이번 달 고정비·OTT 구독료 <b>78만 원</b><br className="mobile-break" /> 선차감 완료</span><span className="safe-zero">연체 위험 0%</span></div>
    <section className="hero-card">
      <div className="hero-top"><div><span className="eyebrow-light">오늘 써도 되는 안전 한도</span><span className="hero-caption">이번 주 예산을 지키고 있어요</span></div><span className="payday-pill">월급일까지 D-12</span></div>
      <div key={payFlash} className={`hero-amount${payFlash ? " pulse" : ""}`}>{comma(safeLimit)}<span> 원</span></div>
      <div className="hero-divider" />
      <div className="hero-meta"><span>실가용 잔액</span><b key={`living-${payFlash}`} className={payFlash ? "pulse" : ""}>{comma(living)}원</b></div>
      <div className="hero-meta muted"><span>실제 통장 총잔액</span><span>1,122,000원</span></div>
      <div className="account-status"><span className="status-dot" />계좌 1개 유지 중</div>
      <div className="hero-spark" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /></div>
    </section>

    {inboxPhase !== "closed" && (
      <div className={`inbox-slot${inboxPhase === "out" ? " out" : ""}`}>
        <section className="inbox-card">
          <div className="inbox-title"><span className="bell-icon"><Bell size={16} /></span><div><strong>확인이 필요한 내역 1건</strong><small>10% 원터치 분류</small></div><span className="inbox-new">NEW</span></div>
          <p>11/10 지출된 <b>65,000원</b><br />서울내과, 어느 주머니에서 뺄까요?</p>
          <div className="inbox-actions">
            <button type="button" onClick={() => onResolve("living")}>생활비 유지</button>
            <button type="button" onClick={() => onResolve("emergency")}>비상금에서 차감</button>
            <button className="dismiss" type="button" onClick={() => onResolve("ignore")}>무시하기</button>
          </div>
        </section>
      </div>
    )}

    <SectionTitle eyebrow="MY POCKETS" title="내 통장 속 주머니" action="내역 보기" />
    <section className="pocket-card">
      <div className="pocket-icon living"><Wallet size={19} /></div>
      <div className="pocket-main">
        <div className="pocket-heading"><strong>생활비 주머니</strong><span className="pocket-percent">{livingPercent}% 남음</span></div>
        <div className="pocket-balance"><b key={`pocket-living-${payFlash}`} className={payFlash ? "pulse" : ""}>{comma(living)}원</b><span>/ {comma(LIVING_BUDGET)}원</span></div>
        <div className="progress-track"><span className="progress-fill green" style={{ width: `${livingPercent}%` }} /></div>
        <div className="progress-note"><span>이번 달 생활비 예산</span><span>목표 60만 원</span></div>
      </div>
    </section>
    <section className="pocket-card">
      <div className="pocket-icon emergency"><ShieldCheck size={19} /></div>
      <div className="pocket-main">
        <div className="pocket-heading"><strong>비상금 주머니</strong><span className="accumulating">꾸준히 쌓이는 중</span></div>
        <div className="pocket-balance"><b className={emergencyFlash ? "pulse" : ""}>{comma(emergency)}원</b><span>· 누적형</span></div>
        <div className="progress-track thick"><span className="progress-fill navy" style={{ width: `${emergencyRatio}%` }} /></div>
        <div className="progress-note"><span>목표 200만 원</span><span>{Math.round(emergencyRatio)}%</span></div>
        <button className="inflation-alert" type="button" onClick={onCompareIsa}><span className="warn-mark">⚠️</span> CPI 물가 가치하락 중 → ISA 비교</button>
      </div>
    </section>
    <section className="pocket-card persona-pocket">
      <div className={`pocket-icon ${isYoung ? "home-icon" : "retire-icon"}`}>{isYoung ? <Landmark size={19} /> : <PiggyBank size={19} />}</div>
      <div className="pocket-main">
        <div className="pocket-heading"><strong>{isYoung ? "청약·보증금 주머니" : "퇴직금·노후 보호 주머니"}</strong><span className="goal-label">{isYoung ? `목표 ${goalPercent}%` : "노후 준비 중"}</span></div>
        <div className="pocket-balance"><b className={goalFlash ? "pulse" : ""}>{comma(goalAmount)}원</b>{!isYoung && <span>· 셀프 월급날 월 250만 원</span>}</div>
        {isYoung && <>
          <div className="progress-track"><span className="progress-fill navy" style={{ width: `${goalPercent}%` }} /></div>
          <div className="progress-note"><span>보증금 목표까지 {comma(goalRemain)}원</span><span>{goalPercent}%</span></div>
        </>}
      </div>
    </section>
    <button className="account-link" type="button"><span className="link-icon"><ArrowLeftRight size={16} /></span><span><b>연결 계좌 관리</b><small>통장은 그대로, 머핀에서 똑똑하게</small></span><ChevronRight size={17} /></button>
  </div>
}

function SubscriptionsTab({ enabled, setEnabled, activeTotal, savedMonthly }: { enabled: boolean[]; setEnabled: React.Dispatch<React.SetStateAction<boolean[]>>; activeTotal: number; savedMonthly: number }) {
  return <div className="page-content subscriptions-content">
    <div className="page-intro"><span className="intro-icon"><ScanLine size={18} /></span><span className="intro-overline">FIXED COST SCANNER</span><h1>고정비, 잘 관리되고 있어요</h1><p>매월 나가는 돈을 한눈에 확인하고<br />필요 없는 구독은 가볍게 정리해요.</p></div>
    <section className="fixed-summary">
      <div><span>매월 고정비</span><b>71.8<span>만 원</span></b></div>
      <div className="summary-plus">+</div>
      <div><span>구독료</span><b key={activeTotal} className={savedMonthly > 0 ? "summary-drop" : ""}>{(activeTotal / 10000).toFixed(1)}<span>만 원</span></b></div>
      <div className="summary-foot">연간 구독료 <b key={`year-${activeTotal}`} className={savedMonthly > 0 ? "summary-drop" : ""}>{comma(activeTotal * 12)}원</b> · 자동 선차감 중</div>
    </section>
    {savedMonthly > 0 && <div className="save-banner" role="status">월 {comma(savedMonthly)}원 절약! 청약/노후 주머니 목표 달성일이 앞당겨집니다</div>}
    <section className="cashback-card"><span className="cashback-bulb">✦</span><div><strong>이번 달 알뜰 캐시백</strong><p>전기세·관리비가 예상보다 <b>12,000원</b> 적게 나와 생활비 주머니로 보너스 캐시백 되었어요!</p></div><span className="cashback-arrow"><ArrowRight size={16} /></span></section>
    <SectionTitle eyebrow="YOUR SUBSCRIPTIONS" title="구독 스캐너" action="전체 내역" />
    <div className="subscription-list">{subscriptions.map((item, index) => <div className={`subscription-row${enabled[index] ? "" : " is-off"}`} key={item.name}><div className="service-mark" style={{ background: item.color }}>{item.mark}</div><div className="subscription-info"><strong>{item.name}</strong><span>{item.detail}</span><b>{comma(item.amount)}원 <small>/월</small></b></div><button className={`switch ${enabled[index] ? "on" : ""}`} type="button" role="switch" aria-checked={enabled[index]} aria-label={`${item.name} 구독 ${enabled[index] ? "유지" : "해지"}`} onClick={() => setEnabled((current) => current.map((value, i) => i === index ? !value : value))}><span /></button></div>)}</div>
    <div className="savings-callout"><div className="savings-icon"><PiggyBank size={18} /></div><div><b>구독을 끄면 아낀 금액은?</b><span>해지한 구독료만큼 목표 주머니로 자동 이월돼요.</span></div><ChevronRight size={16} /></div>
    <div className="subscription-tip"><CircleHelp size={15} /><span>스위치를 꺼도 실제 결제가 취소되지는 않아요.<br />제휴 해지 페이지에서 마지막으로 확인해 주세요.</span></div>
  </div>
}

function PlannerTab({ persona, emergency, setEmergency, rate, setRate, isa, bank, goalAmount }: { persona: Persona; emergency: number; setEmergency: (value: number) => void; rate: number; setRate: (value: number) => void; isa: number; bank: number; goalAmount: number }) {
  const isYoung = persona === "young"
  return <div className="page-content planner-content"><div className="page-intro planner-intro"><span className="intro-icon"><TrendingDown size={18} /></span><span className="intro-overline">YOUR LIFE PLAN</span><h1>오늘의 선택이<br />내일의 여유가 되도록</h1><p>나에게 맞는 금융 계획을 비교해 보세요.</p></div>
    <section className="inflation-card"><div className="inflation-head"><div><span className="chart-overline">PURCHASING POWER</span><h2>물가와 함께 보는<br />내 돈의 가치</h2></div><span className="cpi-badge"><TrendingDown size={13} />CPI +2.7%</span></div><div className="mini-chart" aria-label="물가 상승에 따른 구매력 변화 비교"><div className="chart-y-labels"><span>100</span><span>95</span><span>90</span><span>85</span></div><div className="chart-plot"><div className="chart-grid"><i /><i /><i /><i /></div><div className="chart-line money-line"><span /><span /><span /><span /><span /><span /></div><div className="chart-line inflation-line"><span /><span /><span /><span /><span /><span /></div><div className="chart-x-labels"><span>지금</span><span>2년</span><span>4년</span><span>6년</span><span>8년</span><span>10년</span></div></div></div><div className="chart-legend"><span><i className="legend-navy" />현금 구매력</span><span><i className="legend-green" />물가 상승률</span></div><div className="inflation-foot"><span>현금으로만 가지고 있으면</span><b>10년 후 구매력 약 76%</b></div></section>
    <SectionTitle eyebrow="SMART CALCULATOR" title="내 비상금, 어디에 둘까요?" />
    <section className="calculator-card"><div className="calculator-heading"><span>내 비상금</span><span className="edit-chip">직접 조정 가능</span></div><div className="calculator-amount">{comma(emergency)}<span>원</span></div><input className="range-input" aria-label="비상금 금액 조정" type="range" min="300000" max="10000000" step="50000" value={Math.min(10000000, Math.max(300000, emergency))} onChange={(event) => setEmergency(Number(event.target.value))} /><div className="range-labels"><span>30만 원</span><span>1,000만 원</span></div><div className="rate-row"><span>예상 연 수익률</span><label><input type="number" min="0" max="10" step="0.1" value={rate} onChange={(event) => setRate(Math.max(0, Math.min(10, Number(event.target.value) || 0)))} aria-label="예상 연 수익률" />%</label></div><div className="calculator-results"><div className="result-row"><span><i className="result-dot gray" />일반 예적금 <small>15.4% 과세</small></span><b>{won(bank)}</b></div><div className="result-row isa-result"><span><i className="result-dot green" />중개형 ISA <small>비과세 가정</small></span><b>{won(isa)}</b></div><div className="tax-saving"><span>ISA 예상 차이</span><b>+{won(isa - bank)}</b><small>※ 연간 수익률 기준 단순 계산이며 실제 세후 수령액은 상품·가입 조건에 따라 달라질 수 있어요.</small></div></div></section>
    {isYoung ? <YoungPlan goalAmount={goalAmount} /> : <MidlifePlan />}
  </div>
}

function YoungPlan({ goalAmount }: { goalAmount: number }) {
  const percent = Math.max(0, Math.min(100, Math.round((goalAmount / GOAL_YOUNG_TARGET) * 100)))
  return <><SectionTitle eyebrow="HOUSING BRIEFING" title="서울·수도권 주택 공급" action="더 보기" /><div className="housing-card"><div className="housing-tag">청년안심주택 <span>서울 마포구</span></div><h3>마포 스테이 청년주택</h3><div className="housing-meta"><span><small>보증금</small><b>4,500만 원</b></span><span><small>내 청약 주머니</small><b>{percent}% 달성</b></span><span><small>신청 마감</small><b className="deadline">D-5</b></span></div><div className="housing-progress"><span style={{ width: `${percent}%` }} /></div><button className="housing-cta" type="button">공고 요약 보기 <ArrowRight size={15} /></button></div><div className="youth-alerts"><div className="youth-alert"><div className="alert-icon yellow"><Landmark size={17} /></div><div><b>청년도약계좌</b><span>이번 달 납입일이 11/30이에요</span></div><ChevronRight size={15} /></div><div className="youth-alert"><div className="alert-icon green"><Home size={17} /></div><div><b>청년월세지원</b><span>신청 가능한 지원금 확인하기</span></div><ChevronRight size={15} /></div></div></>
}

function MidlifePlan() {
  return <><SectionTitle eyebrow="RETIREMENT PLANNER" title="퇴직금, 연금으로 받으면?" /><section className="retirement-card"><div className="retirement-top"><span>퇴직금 예상액</span><b>1억 5,000만 원</b></div><p>일시금과 IRP 연금 수령 시 절세 효과를 비교해 보세요.</p><div className="tax-bars"><div className="tax-bar-row"><span>일시금 수령<br /><small>퇴직소득세</small></span><div className="bar-rail"><i className="tax-bar cash" /></div><b>약 1,100만 원</b></div><div className="tax-bar-row"><span>IRP 연금 수령<br /><small>분할 수령</small></span><div className="bar-rail"><i className="tax-bar pension" /></div><b>약 770만 원</b></div></div><div className="tax-savings"><span>연금으로 받으면</span><b>약 330만 원 절세</b></div><button className="irp-button" type="button">수수료 0원 제휴 증권사 IRP로 연결하기 <ArrowRight size={15} /></button><small className="disclaimer">예시 금액으로 실제 세액은 근속연수·수령 방법에 따라 달라질 수 있어요.</small></section></>
}

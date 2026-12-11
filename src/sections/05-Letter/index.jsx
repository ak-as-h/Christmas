import { useId, useRef, useState } from 'react';
import { MagneticButton } from '../../components/MagneticButton/MagneticButton';
import { SplitTextReveal } from '../../components/SplitTextReveal/SplitTextReveal';
import { COPY } from '../../content/copy';
import { audioEngine } from '../../lib/audio';
import { gsap, useGSAP } from '../../lib/gsap';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useStore } from '../../store/useStore';
import styles from './styles.module.css';

const MAX_CHARS = 280;

/**
 * Chapter V — The Letter (cream ruled stationery, validation shake, 3-fold + envelope +
 * wax seal + MotionPathPlugin paper-plane flight, and localStorage archive).
 * @returns {React.JSX.Element}
 */
export default function LetterSection() {
  const letterInputId = useId();
  const nameInputId = useId();

  const letters = useStore((s) => s.letters);
  const addLetter = useStore((s) => s.addLetter);
  const reducedMotion = useReducedMotion();

  const [body, setBody] = useState('');
  const [senderName, setSenderName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [phase, setPhase] = useState('compose'); // 'compose' | 'sending' | 'sent'
  const [latestReply, setLatestReply] = useState('');
  const [inspectedLetterId, setInspectedLetterId] = useState(null);

  const sheetRef = useRef(null);
  const foldTopRef = useRef(null);
  const foldMidRef = useRef(null);
  const foldBottomRef = useRef(null);
  const foldWrapRef = useRef(null);
  const envelopeRef = useRef(null);
  const flapRef = useRef(null);
  const stampRef = useRef(null);
  const planeRef = useRef(null);
  const trailRef = useRef(null);
  const textareaRef = useRef(null);

  const handleBodyChange = (e) => {
    const val = e.target.value.slice(0, MAX_CHARS);
    setBody(val);
    if (errorMsg && val.trim().length > 0) {
      setErrorMsg('');
    }
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(132, textareaRef.current.scrollHeight)}px`;
    }
  };

  const commitLetter = () => {
    const trimmed = body.trim();
    const reply =
      COPY.letter.replies[Math.floor(Math.random() * COPY.letter.replies.length)] ??
      COPY.letter.replies[0];

    const record = {
      id: `letter_${Date.now()}`,
      name: senderName.trim() || 'A friend by candlelight',
      body: trimmed,
      reply,
      sentAt: new Date().toISOString(),
    };

    addLetter(record);
    setLatestReply(reply);
    setBody('');
    setSenderName('');
    setPhase('sent');
    setInspectedLetterId(record.id);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (phase === 'sending') return;

    if (body.trim().length === 0) {
      setErrorMsg(COPY.letter.emptyError);
      if (sheetRef.current && !reducedMotion) {
        gsap.fromTo(
          sheetRef.current,
          { x: -10, rotation: -2.5 },
          { x: 0, rotation: -1.2, duration: 0.5, ease: 'elastic.out(1.4, 0.3)' }
        );
      }
      textareaRef.current?.focus();
      return;
    }

    setErrorMsg('');
    if (reducedMotion) {
      commitLetter();
      return;
    }

    setPhase('sending');
  };

  useGSAP(
    () => {
      if (phase !== 'sending') return;

      const tl = gsap.timeline({
        onComplete: () => {
          commitLetter();
        },
      });

      gsap.set(foldWrapRef.current, { opacity: 1, scale: 1, y: 0 });
      gsap.set([foldTopRef.current, foldBottomRef.current], { rotateX: 0 });
      gsap.set(envelopeRef.current, { opacity: 0, scale: 0.92, y: 30 });
      gsap.set(flapRef.current, { rotateX: 0 });
      gsap.set(stampRef.current, { opacity: 0, scale: 1.6 });
      gsap.set(planeRef.current, { opacity: 0, x: 0, y: 0, rotation: 0, scale: 0.8 });
      gsap.set(trailRef.current, { opacity: 0 });

      // 1. Fold paper in thirds
      tl.to(foldTopRef.current, {
        rotateX: -172,
        duration: 0.55,
        ease: 'power2.inOut',
      })
        .to(
          foldBottomRef.current,
          {
            rotateX: 172,
            duration: 0.55,
            ease: 'power2.inOut',
          },
          '-=0.25'
        )
        // 2. Slide into envelope & close flap
        .to(envelopeRef.current, {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.4,
          ease: 'power2.out',
        })
        .to(
          foldWrapRef.current,
          {
            y: 16,
            scale: 0.72,
            opacity: 0,
            duration: 0.45,
            ease: 'power2.in',
          },
          '-=0.15'
        )
        .to(flapRef.current, {
          rotateX: -180,
          duration: 0.48,
          ease: 'power3.inOut',
        })
        // 3. Stamp wax seal with thud sound
        .to(stampRef.current, {
          opacity: 1,
          scale: 1,
          duration: 0.35,
          ease: 'back.out(2)',
          onStart: () => {
            audioEngine.playWaxSealThud();
          },
        })
        .to(stampRef.current, {
          scaleX: 1.08,
          scaleY: 0.92,
          duration: 0.1,
          yoyo: true,
          repeat: 1,
        })
        // 4. Transform envelope into paper plane and fly off on curved MotionPath
        .to(envelopeRef.current, {
          opacity: 0,
          scale: 0.55,
          duration: 0.25,
          ease: 'power2.in',
        })
        .to(
          planeRef.current,
          {
            opacity: 1,
            scale: 1,
            duration: 0.2,
          },
          '-=0.15'
        )
        .to(
          trailRef.current,
          {
            opacity: 0.85,
            duration: 0.25,
          },
          '-=0.15'
        )
        .to(planeRef.current, {
          duration: 1.05,
          ease: 'power2.in',
          motionPath: {
            path: [
              { x: 0, y: 0 },
              { x: 95, y: -65 },
              { x: 240, y: -140 },
              { x: 460, y: -320 },
            ],
            curviness: 1.4,
            autoRotate: true,
          },
        })
        .to(
          [planeRef.current, trailRef.current],
          {
            opacity: 0,
            duration: 0.25,
          },
          '-=0.25'
        );
    },
    { dependencies: [phase] }
  );

  const recentThree = letters.slice(0, 3);
  const inspectedLetter =
    recentThree.find((l) => l.id === inspectedLetterId) ?? recentThree[0] ?? null;

  return (
    <section
      id="chapter-letter"
      className={styles.section}
      aria-labelledby="letter-heading"
    >
      <div className={styles.container}>
        <div className={styles.headerBlock}>
          <span className={`font-mono ${styles.kicker}`}>CHAPTER V · NIGHT POST DESK</span>
          <SplitTextReveal
            as="h2"
            id="letter-heading"
            className={`headline-chapter ${styles.heading}`}
            snowcap
            animateFontAxes
          >
            {COPY.letter.heading}
          </SplitTextReveal>
        </div>

        <div className={styles.deskStage}>
          {phase === 'compose' ? (
            <form
              ref={sheetRef}
              onSubmit={handleSubmit}
              className={styles.paperSheet}
              noValidate
              data-cursor={COPY.letter.cursorLabel}
            >
              <div className={styles.paperHeader}>
                <span className={`font-hand ${styles.salutation}`}>{COPY.letter.salutation}</span>
                <span className={`font-mono ${styles.charCount}`}>
                  {String(body.length).padStart(3, '0')} / {MAX_CHARS}
                </span>
              </div>

              <label htmlFor={letterInputId} className="sr-only">
                Letter to Santa
              </label>
              <textarea
                ref={textareaRef}
                id={letterInputId}
                className={`font-hand ${styles.textarea}`}
                placeholder={COPY.letter.placeholder}
                value={body}
                onChange={handleBodyChange}
                rows={4}
                maxLength={MAX_CHARS}
              />

              <div className={styles.signatureRow}>
                <label htmlFor={nameInputId} className={`font-mono ${styles.nameLabel}`}>
                  {COPY.letter.nameLabel}
                </label>
                <input
                  id={nameInputId}
                  type="text"
                  className={`font-hand ${styles.nameInput}`}
                  placeholder={COPY.letter.namePlaceholder}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value.slice(0, 48))}
                />
              </div>

              <div className={styles.actionsRow}>
                <div className={styles.validationWrap} aria-live="polite">
                  {errorMsg ? <p className={`font-mono ${styles.errorMsg}`}>{errorMsg}</p> : null}
                </div>

                <MagneticButton
                  type="submit"
                  variant="wax"
                  cursorLabel="SEAL"
                  className={styles.sealBtn}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                    <polygon
                      points="12,2 14.8,8.5 22,9.2 16.5,14 18.2,21 12,17.2 5.8,21 7.5,14 2,9.2 9.2,8.5"
                      fill="#E8B04B"
                    />
                  </svg>
                  <span>{COPY.letter.submitLabel}</span>
                </MagneticButton>
              </div>
            </form>
          ) : null}

          {phase === 'sending' ? (
            <div className={styles.flightStage} aria-hidden="true">
              {/* 3-panel folding paper */}
              <div ref={foldWrapRef} className={styles.foldWrap}>
                <div ref={foldTopRef} className={`${styles.foldPanel} ${styles.foldTop}`}>
                  <span className="font-hand">{COPY.letter.salutation}</span>
                </div>
                <div ref={foldMidRef} className={`${styles.foldPanel} ${styles.foldMid}`}>
                  <span className="font-hand">{body.slice(0, 90)}</span>
                </div>
                <div ref={foldBottomRef} className={`${styles.foldPanel} ${styles.foldBottom}`}>
                  <span className="font-hand">{senderName || 'North Pole Post'}</span>
                </div>
              </div>

              {/* Envelope + closing flap + wax stamp */}
              <div ref={envelopeRef} className={styles.envelope}>
                <div className={styles.envelopeBody} />
                <div ref={flapRef} className={styles.envelopeFlap} />
                <div ref={stampRef} className={styles.waxStamp}>
                  <svg viewBox="0 0 36 36" width="32" height="32">
                    <circle cx="18" cy="18" r="16" fill="#B3261E" stroke="#E8B04B" strokeWidth="1.2" />
                    <polygon
                      points="18,7 20.8,14 28,14.5 22.5,19 24.2,26 18,22 11.8,26 13.5,19 8,14.5 15.2,14"
                      fill="#E8B04B"
                    />
                  </svg>
                </div>
              </div>

              {/* Sparkle trail & paper plane */}
              <svg ref={trailRef} className={styles.sparkleTrail} viewBox="0 0 420 260">
                <path
                  d="M20 220 Q130 140 240 95 T400 20"
                  fill="none"
                  stroke="#E8B04B"
                  strokeWidth="1.5"
                  strokeDasharray="4 8"
                />
              </svg>

              <div ref={planeRef} className={styles.paperPlane}>
                <svg viewBox="0 0 64 42" width="64" height="42">
                  <polygon points="2,24 62,6 24,38" fill="#F3EDE2" />
                  <polygon points="24,38 62,6 34,36" fill="#D5CCB9" />
                </svg>
              </div>
            </div>
          ) : null}

          {phase === 'sent' ? (
            <div className={styles.receiptCard} aria-live="polite">
              <p className={`font-mono ${styles.receiptBanner}`}>{COPY.letter.receivedBanner}</p>
              <p className={styles.replyLine}>&ldquo;{latestReply}&rdquo;</p>
              <MagneticButton
                variant="ghost"
                cursorLabel="WRITE"
                onClick={() => setPhase('compose')}
              >
                Write another letter
              </MagneticButton>
            </div>
          ) : null}
        </div>

        {/* Persisted counter + last 3 sealed envelopes */}
        <div className={styles.archiveBar}>
          <div className={styles.archiveStats}>
            <span className={`font-mono ${styles.archiveLabel}`}>{COPY.letter.counterLabel}</span>
            <span className={styles.archiveCount}>{letters.length}</span>
          </div>

          {recentThree.length > 0 ? (
            <div className={styles.archiveListWrap}>
              <span className={`font-mono ${styles.archiveLabel}`}>{COPY.letter.archiveLabel}</span>
              <div className={styles.envelopesRow}>
                {recentThree.map((item) => {
                  const active = inspectedLetter?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.miniEnvelope} ${active ? styles.miniActive : ''}`}
                      onClick={() => setInspectedLetterId(item.id)}
                      aria-label={`Read sealed letter from ${item.name}`}
                      data-cursor="OPEN"
                    >
                      <span className={styles.miniSeal} aria-hidden="true" />
                      <span className={`font-mono ${styles.miniName}`}>{item.name}</span>
                    </button>
                  );
                })}
              </div>

              {inspectedLetter ? (
                <div className={styles.inspectedBox}>
                  <p className={`font-hand ${styles.inspectedBody}`}>
                    &ldquo;{inspectedLetter.body}&rdquo;
                  </p>
                  <p className={`font-mono ${styles.inspectedReply}`}>
                    REPLY · {inspectedLetter.reply}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

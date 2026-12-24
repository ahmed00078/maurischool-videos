import React from 'react';
import { AbsoluteFill, spring } from 'remotion';
import { attendanceCount, fill, TEACHER_COPY } from '../../../shared/appCopy';
import { useBeat } from '../../../shared/beat';
import { DIARY_CLASS } from '../../../shared/demo';
import { NILA, YELLOW, Classroom, StageCam, useClock } from '../../../shared/diary/stage';
import { Shot, CameraPath, Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { PhoneRig, Pose, screenToCanvas, Sfx, Tap, Top } from '../../../shared/rig';
import { APP, EASE_IN_OUT, tween } from '../../../shared/tokens';
import { Device } from '../../../shared/ui/Device';
import { Headline } from '../../../shared/ui/Headline';
import { AppToast, RegisterSheetScreen, sheetSegmentAt, SHEET_VALIDATE } from '../../../shared/ui/teacher';
import { AMADOU, COPY } from '../copy';
import { List } from '../stage';

/**
 * The register on her phone, as the app has it: nobody marked, she taps the
 * one who is missing, and « Valider » counts the rest present. She has not
 * pressed it yet when Yahya runs in; she corrects him first, then sends it.
 */
const ROW = DIARY_CLASS.roster.findIndex((n) => n.fr.startsWith('Yahya'));
/** The bottom of the list, in points. */
const SCROLL = 1230;
/** Close on the phone: its names and buttons stay clear of the platform's own, on the right. */
const ZOOM = 1.55;
const PHONE: Pose = { x: 540, y: 1180, scale: 1.02 };

/** The room behind the phone, out of focus. */
const Behind: React.FC = () => (
  <AbsoluteFill style={{ filter: 'blur(14px) brightness(1.04) saturate(0.85)', scale: '1.06' }}>
    <StageCam shots={[{ at: 0, zoom: 1.02, focus: [540, 430], to: [540, 300] }]}>
      <Classroom door={1}>
        <List upTo={AMADOU + 1} twice />
      </Classroom>
    </StageCam>
  </AbsoluteFill>
);

/** Yahya's row and the button under it, filling the frame. */
const useClose = (at: number): Shot => {
  const { rtl } = useLang();
  const [, y] = screenToCanvas(PHONE, 0, (sheetSegmentAt(ROW, 'absent', SCROLL, rtl)[1] + SHEET_VALIDATE[1]) / 2);
  return { at, zoom: ZOOM, focus: [540, y], to: [rtl ? 494 : 506, 980] };
};

export const RegisterScene: React.FC = () => {
  const { f, fps } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const tapAt = b(2.5);
  const rise = spring({ frame: f + 2, fps, config: { damping: 17, stiffness: 130 } });
  const scroll = tween(f, [b(0.5), b(1.4)], [0, SCROLL], EASE_IN_OUT);
  const absent = sheetSegmentAt(ROW, 'absent', SCROLL, rtl);
  const banner = spring({ frame: f - b(2.8), fps, config: { damping: 15, stiffness: 170 } });
  // Her finger is on its way to « Valider » when the door bangs.
  const bang = b(5.6);
  const shake = f >= bang ? 8 : 0;
  return (
    <AbsoluteFill style={{ background: '#eadfc6', overflow: 'hidden' }}>
      <Behind />
      <AbsoluteFill style={{ translate: shake ? `${Math.sin(f * 2.3) * shake}px ${Math.cos(f * 1.9) * shake}px` : undefined }}>
        <CameraPath move={16} shots={[{ at: 0, zoom: 1, focus: [540, 960] }, useClose(b(2.2))]}>
          <PhoneRig pose={{ ...PHONE, y: PHONE.y! + (1 - rise) * 1500, rz: (1 - rise) * (rtl ? -8 : 8) }}>
            <Device time="08:07">
              <RegisterSheetScreen klass={DIARY_CLASS} marks={{ [ROW]: f >= tapAt ? 'absent' : undefined }} scroll={scroll} />
              <Tap x={absent[0]} y={absent[1]} at={tapAt} size={74} />
              {f > b(4.8) ? <Hover from={[absent[0], absent[1] + 40]} to={[SHEET_VALIDATE[0], SHEET_VALIDATE[1] - 34]} at={b(4.8)} until={bang} /> : null}
            </Device>
          </PhoneRig>
        </CameraPath>
      </AbsoluteFill>
      <Vignette strength={0.2} />
      <Top style={{ top: 250 }}>
        <div style={{ background: NILA, borderRadius: 34, padding: rtl ? '6px 44px 16px' : '22px 44px 26px', opacity: f < b(2.8) ? 0 : Math.min(1, banner * 1.4), scale: String(0.8 + 0.2 * banner), boxShadow: '0 14px 0 rgba(20,24,70,0.25)' }}>
          <Headline text={bi(COPY.missing)} at={b(2.8)} size={lang === 'ar' ? 64 : 70} color="#ffffff" accent={YELLOW} />
        </div>
      </Top>
      <Sfx at={0} name="soft-whoosh" volume={0.5} />
      <Sfx at={b(0.5)} name="flick" volume={0.5} />
      <Sfx at={tapAt} name="mouse-click" volume={0.6} />
      <Sfx at={b(2.8)} name="pop" volume={0.4} />
      <Sfx at={b(4.4)} name="run" volume={0.7} />
    </AbsoluteFill>
  );
};

/** A fingertip hovering, not pressing. */
const Hover: React.FC<{ from: [number, number]; to: [number, number]; at: number; until: number }> = ({ from, to, at, until }) => {
  const { f } = useClock();
  const t = tween(f, [at, until], [0, 1], EASE_IN_OUT);
  const startled = f >= until ? 26 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: from[0] + (to[0] - from[0]) * t,
        top: from[1] + (to[1] - from[1]) * t - startled,
        width: 74,
        height: 74,
        translate: '-50% -50%',
        borderRadius: '50%',
        background: 'rgba(70,95,255,0.16)',
        border: '3px solid rgba(70,95,255,0.5)',
        opacity: tween(f, [at, at + 6]),
        zIndex: 40,
      }}
    />
  );
};

export const PresentScene: React.FC = () => {
  const { f } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { rtl } = useLang();
  const tapAt = b(0.45);
  const press = b(1.2);
  const sent = press + 5;
  const seg = sheetSegmentAt(ROW, 'present', SCROLL, rtl);
  const total = DIARY_CLASS.roster.length;
  const [, toastY] = screenToCanvas(PHONE, 0, 130);
  const pressed = tween(f, [press - 3, press]) - tween(f, [press + 3, press + 9]);
  return (
    <AbsoluteFill style={{ background: '#eadfc6', overflow: 'hidden' }}>
      <Behind />
      <CameraPath move={13} shots={[useClose(0), { ...useClose(0), at: b(1.3) }, { at: b(1.95), zoom: ZOOM, focus: [540, toastY], to: [rtl ? 494 : 506, 560] }]}>
        <PhoneRig pose={PHONE}>
          <Device time="08:08">
            <RegisterSheetScreen klass={DIARY_CLASS} marks={{ [ROW]: f >= tapAt ? 'present' : 'absent' }} validated={f >= press + 2} saved={f >= sent + 2} press={pressed} scroll={SCROLL} />
            <Tap x={seg[0]} y={seg[1]} at={tapAt} size={74} />
            <Tap x={SHEET_VALIDATE[0]} y={SHEET_VALIDATE[1]} at={press} size={84} />
            <AppToast
              title={bi(TEACHER_COPY.register.success)}
              message={fill(bi(TEACHER_COPY.register.successDetail), { present: bi(attendanceCount('present', total)), absent: bi(attendanceCount('absent', 0)) })}
              accent={APP.success}
              at={sent}
            />
          </Device>
        </PhoneRig>
      </CameraPath>
      <Vignette strength={0.2} />
      <Sfx at={tapAt} name="mouse-click" volume={0.6} />
      <Sfx at={press} name="mouse-click" volume={0.7} rate={0.9} />
      <Sfx at={sent} name="ding" volume={0.5} />
    </AbsoluteFill>
  );
};

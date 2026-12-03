
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Aperture, Camera, CameraOff, Download, Images,
  RotateCcw, Settings2, Timer, Zap, X, Video
} from 'lucide-react';

type Preset =
  | 'cybershot'
  | 'warm'
  | 'party'
  | 'everyday'
  | 'disposable'
  | 'softfade'
  | 'coolblue'
  | 'mono'
  | 'pinkflash'
  | 'golden'
  | 'retrogreen'
  | 'sepia';
type Theme = 'silver' | 'graphite' | 'champagne' | 'ice' | 'rose';

const THEMES: {
  id: Theme;
  name: string;
  note: string;
  colors: string[];
}[] = [
  { id: 'silver', name: 'SILVER CLASSIC', note: 'Original digicam · cool silver', colors: ['#e7e8e7', '#aeb4b7', '#33383b'] },
  { id: 'graphite', name: 'GRAPHITE', note: 'Gunmetal · dark LCD', colors: ['#555b60', '#252a2e', '#111416'] },
  { id: 'champagne', name: 'CHAMPAGNE', note: 'Warm cream · soft gold', colors: ['#eee4d2', '#c8b18d', '#76664e'] },
  { id: 'ice', name: 'ICE BLUE', note: 'Frosted blue · clean chrome', colors: ['#e4edf2', '#a8c3d2', '#536e80'] },
  { id: 'rose', name: 'ROSE QUARTZ', note: 'Dusty rose · muted blush', colors: ['#f0e2e5', '#cbaeb8', '#806b76'] }
];

type Shot = {
  id: string;
  url: string;
  createdAt: number;
  preset: Preset;
};

const PRESETS: {
  id: Preset;
  name: string;
  note: string;
  filter: string;
  warmth: number;
  grain: number;
}[] = [
  {
    id: 'cybershot',
    name: 'CYBER-SHOT 2005',
    note: 'Cool flash · crisp contrast',
    filter: 'contrast(1.16) saturate(1.16) brightness(1.02)',
    warmth: 0,
    grain: 0.12
  },
  {
    id: 'warm',
    name: 'Y2K WARM',
    note: 'Golden skin · soft nostalgia',
    filter: 'sepia(.13) saturate(1.18) contrast(1.04) brightness(1.03)',
    warmth: 0.13,
    grain: 0.1
  },
  {
    id: 'party',
    name: 'PARTY MODE',
    note: 'Night out · direct flash',
    filter: 'contrast(1.28) saturate(1.25) brightness(1.08)',
    warmth: 0,
    grain: 0.2
  },
  {
    id: 'everyday',
    name: 'EVERYDAY 2003',
    note: 'Bright colour · compact CCD feel',
    filter: 'saturate(1.28) contrast(1.08) brightness(1.04)',
    warmth: 0,
    grain: 0.08
  },
  {
    id: 'disposable',
    name: 'DISPOSABLE CAM',
    note: 'Film snapshot · faded edges',
    filter: 'sepia(.18) saturate(1.3) contrast(1.18) brightness(1.04)',
    warmth: 0.12,
    grain: 0.28
  },
  {
    id: 'softfade',
    name: 'SOFT FADE',
    note: 'Muted tones · gentle light',
    filter: 'saturate(.78) contrast(.88) brightness(1.08)',
    warmth: 0.08,
    grain: 0.12
  },
  {
    id: 'coolblue',
    name: 'COOL BLUE',
    note: 'Icy tones · blue shadows',
    filter: 'saturate(1.12) contrast(1.08) hue-rotate(8deg)',
    warmth: -0.08,
    grain: 0.1
  },
  {
    id: 'mono',
    name: 'MONO 2003',
    note: 'Classic monochrome',
    filter: 'grayscale(1) contrast(1.16) brightness(1.03)',
    warmth: 0,
    grain: 0.16
  },
  {
    id: 'pinkflash',
    name: 'PINK FLASH',
    note: 'Rosy highlights · playful',
    filter: 'sepia(.08) saturate(1.32) hue-rotate(325deg) contrast(1.08)',
    warmth: 0.1,
    grain: 0.12
  },
  {
    id: 'golden',
    name: 'GOLDEN HOUR',
    note: 'Warm light · sunset glow',
    filter: 'sepia(.22) saturate(1.22) brightness(1.08) contrast(1.02)',
    warmth: 0.2,
    grain: 0.08
  },
  {
    id: 'retrogreen',
    name: 'RETRO GREEN',
    note: 'Vintage tint · nostalgic',
    filter: 'sepia(.12) saturate(.9) hue-rotate(28deg) contrast(1.12)',
    warmth: 0.04,
    grain: 0.2
  },
  {
    id: 'sepia',
    name: 'SEPIA CLASSIC',
    note: 'Old photograph · timeless',
    filter: 'sepia(.72) contrast(1.08) brightness(1.02)',
    warmth: 0.16,
    grain: 0.18
  }
];

const DB_NAME = 'digicam-local';
const STORE = 'shots';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) {
        request.result.createObjectStore(STORE, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveShot(shot: Shot): Promise<void> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite');
    transaction.objectStore(STORE).put(shot);
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

async function getShots(): Promise<Shot[]> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE, 'readonly')
      .objectStore(STORE)
      .getAll();

    request.onsuccess = () => {
      db.close();
      resolve(
        (request.result as Shot[]).sort(
          (a, b) => b.createdAt - a.createdAt
        )
      );
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

async function removeShot(id: string): Promise<void> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite');
    transaction.objectStore(STORE).delete(id);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

function stamp(date: number): string {
  const d = new Date(date);

  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [error, setError] = useState('');
  const [preset, setPreset] = useState<Preset>('cybershot');
  const [flash, setFlash] = useState(true);
  const [dateStamp, setDateStamp] = useState(true);
  const [lowRes, setLowRes] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [shots, setShots] = useState<Shot[]>([]);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [facing, setFacing] = useState<'user' | 'environment'>('environment');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [theme, setTheme] = useState<Theme>('silver');
  const [mode, setMode] = useState<'photo' | 'video'>('photo');
  const [layout, setLayout] = useState<'comfortable' | 'compact' | 'minimal'>('comfortable');
  const [zoom, setZoom] = useState(1);
  const [grain, setGrain] = useState(35);
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const active = PRESETS.find(p => p.id === preset)!;

  const loadGallery = useCallback(async () => {
    try {
      setShots(await getShots());
    } catch {
      setNotice('Gallery storage is unavailable in this browser.');
    }
  }, []);

  useEffect(() => {
    void loadGallery();

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }

      if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
      streamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, [loadGallery]);


const startCamera = async (
  selectedFacing: 'user' | 'environment' = facing
) => {
  setError('');

  // Check whether the browser supports camera access.
  if (!window.isSecureContext) {
    setError(
      'Camera access requires HTTPS or localhost. Open DIGICAM using http://localhost:5173 or your HTTPS website.'
    );
    return;
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    setError(
      'Camera access is unavailable in this browser. Try the latest Chrome or Edge, using localhost or HTTPS.'
    );
    return;
  }

  try {
    streamRef.current?.getTracks().forEach(track => track.stop());

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: selectedFacing,
        width: { ideal: 1920 },
        height: { ideal: 1080 }
      }
    });

    streamRef.current = stream;

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
    }

    setCameraOn(true);
  } catch (e) {
    const error = e as Error;

    if (error.name === 'NotAllowedError') {
      setError('Camera permission denied. Allow camera access in your browser settings.');
    } else if (error.name === 'NotFoundError') {
      setError('No camera was detected on this device.');
    } else {
      setError(error.message || 'Could not access the camera. Check your browser permissions.');
    }

    setCameraOn(false);
  }
};


  const stopCamera = () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  };

  const switchCamera = () => {
    const next = facing === 'user' ? 'environment' : 'user';
    setFacing(next);

    if (cameraOn) {
      void startCamera(next);
    }
  };

  const clickSound = () => {
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as typeof window & {
          webkitAudioContext: typeof AudioContext;
        }).webkitAudioContext;

      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(
        180,
        ctx.currentTime + 0.055
      );

      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + 0.07
      );

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.075);
      osc.onended = () => void ctx.close();
    } catch {
      // Audio is optional.
    }
  };

  const capture = async () => {
    if (!videoRef.current || !cameraOn || busy) return;

    setBusy(true);

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (!canvas) return;

      const scale = lowRes ? 0.5 : 1;
      const width = Math.max(1, Math.round(video.videoWidth * scale));
      const height = Math.max(1, Math.round(video.videoHeight * scale));

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');

      if (!ctx) return;

      ctx.filter = active.filter;
      const sourceWidth = video.videoWidth / zoom;
      const sourceHeight = video.videoHeight / zoom;
      const sourceX = (video.videoWidth - sourceWidth) / 2;
      const sourceY = (video.videoHeight - sourceHeight) / 2;
      ctx.drawImage(video, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, width, height);
      ctx.filter = 'none';

      if (flash) {
        ctx.fillStyle = 'rgba(255,255,255,.12)';
        ctx.fillRect(0, 0, width, height);
      }

      const image = ctx.getImageData(0, 0, width, height);
      const data = image.data;

      let seed = Date.now() % 2147483647;

      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      for (let i = 0; i < data.length; i += 4) {
        const noise = (random() - 0.5) * (active.grain + grain / 100) * 34;

        data[i] = Math.min(
          255,
          Math.max(0, data[i] + noise + active.warmth * 8)
        );

        data[i + 1] = Math.min(
          255,
          Math.max(0, data[i + 1] + noise)
        );

        data[i + 2] = Math.min(
          255,
          Math.max(0, data[i + 2] + noise - active.warmth * 7)
        );
      }

      ctx.putImageData(image, 0, 0);

      if (dateStamp) {
        const label = stamp(Date.now());
        const fontSize = Math.max(12, Math.round(width * 0.025));

        ctx.font = `bold ${fontSize}px Arial`;
        ctx.textAlign = 'right';
        ctx.shadowColor = 'rgba(0,0,0,.55)';
        ctx.shadowBlur = 2;
        ctx.fillStyle = '#ff9a54';

        ctx.fillText(
          label,
          width - Math.max(14, width * 0.035),
          height - Math.max(14, height * 0.035)
        );

        ctx.shadowBlur = 0;
      }

      clickSound();

      const url = canvas.toDataURL('image/jpeg', 0.92);

      const shot: Shot = {
        id: crypto.randomUUID(),
        url,
        createdAt: Date.now(),
        preset
      };

      await saveShot(shot);

      setShots(previous => [shot, ...previous]);
      setNotice('SAVED TO YOUR GALLERY');
    } catch {
      setNotice('Could not save locally. Try another browser.');
    } finally {
      setBusy(false);
      window.setTimeout(() => setNotice(''), 2400);
    }
  };

  const startRecording = () => {
    const stream = streamRef.current;
    if (!stream || typeof MediaRecorder === 'undefined') {
      setNotice('Video recording is not supported in this browser.');
      return;
    }
    try {
      const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
        .find(type => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recordedChunksRef.current = [];
      recorder.ondataavailable = event => {
        if (event.data.size > 0) recordedChunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: recorder.mimeType || 'video/webm' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `DIGICAM_VIDEO_${stamp(Date.now()).split('.').join('-')}.webm`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setRecording(false);
        setNotice('VIDEO DOWNLOADED');
        window.setTimeout(() => setNotice(''), 2500);
      };
      recorder.onerror = () => {
        setRecording(false);
        setNotice('Recording failed. Please try again.');
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
      setNotice('RECORDING VIDEO');
    } catch {
      setNotice('Could not start video recording.');
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
  };

  const takePhoto = (seconds = 3) => {
    if (countdown > 0 || !cameraOn) return;

    let left = seconds;
    setCountdown(left);

    timerRef.current = window.setInterval(() => {
      left -= 1;

      if (left <= 0) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
        }

        timerRef.current = null;
        setCountdown(0);
        void capture();
      } else {
        setCountdown(left);
      }
    }, 1000);
  };

  const downloadShot = (shot: Shot) => {
    const link = document.createElement('a');

    link.href = shot.url;
    link.download = `DIGICAM_${stamp(shot.createdAt).split('.').join('-')}_${shot.id.slice(0, 5)}.jpg`;

    link.click();
  };

  const deleteShot = async (id: string) => {
    try {
      await removeShot(id);
      setShots(previous => previous.filter(shot => shot.id !== id));
    } catch {
      setNotice('Could not delete this photo.');
    }
  };

  return (
    <main className="app-shell" data-theme={theme} data-layout={layout}>
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark"><Aperture size={19} /></span>
          <span>DIGICAM<span className="brand-dot">.</span></span>
        </a>

        <div className="top-meta">
          <span className="online-dot" />
          <span>POCKET-SIZED NOSTALGIA</span>
          <span className="meta-divider">/</span>
          <span>EST. 2003</span>
        </div>

        <button className="gallery-link" onClick={() => setGalleryOpen(true)}>
          <Images size={16} />
          <span>MY ROLL</span>
          <b>{shots.length}</b>
        </button>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">THE POINT-AND-SHOOT, REIMAGINED</p>
          <h1>Make it feel like<br /><em>the good old days.</em></h1>
          <p className="intro-copy">
            Your phone or laptop camera, with a little early-2000s magic.
            No app, no account, just point and shoot.
          </p>
        </div>

        <div className="intro-side">
          <span className="side-label">CAMERA NO.</span>
          <strong>02<span> / 05</span></strong>
          <span className="side-caption">
            DIGITAL COMPACT<br />CAMERA EXPERIENCE
          </span>
        </div>
      </section>

      <section className="workspace">
        <div className="camera-column">
          <div className="section-head">
            <div>
              <span className="section-index">01</span>
              <h2>VIEWFINDER</h2>
            </div>

            <span className={`status ${cameraOn ? 'live' : ''}`}>
              <i />
              {cameraOn ? 'LIVE VIEW' : 'STANDBY'}
            </span>
          </div>

          <div className="camera-shell">
            <div className="camera-top">
              <span className="camera-brand">
                DIGICAM <small>DSC-2003</small>
              </span>

              <div className="top-icons">
                <span>{lowRes ? '3.0 MP' : '8.0 MP'}</span>
                <span className="battery"><i /></span>
              </div>
            </div>

            <div className="viewfinder-wrap">
              <div className={`viewfinder ${cameraOn ? 'is-live' : ''}`}>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="camera-video"
                  style={{
                    filter: active.filter,
                    transform: `${facing === 'user' ? 'scaleX(-1) ' : ''}scale(${zoom})`
                  }}
                />

                {!cameraOn && (
                  <div className="standby">
                    <div className="standby-icon"><Camera size={31} /></div>
                    <strong>READY WHEN YOU ARE</strong>
                    <span>Allow camera access to begin</span>
                  </div>
                )}

                <div className="viewfinder-hud">
                  <span>AUTO</span>
                  <span>{flash ? '⚡ FLASH' : 'FLASH OFF'}</span>
                  <span>{recording ? '● REC' : mode === 'video' ? 'VIDEO READY' : '● REC'}</span>
                </div>

                <div className="focus-frame">
                  <i /><i /><i /><i />
                </div>

                {countdown > 0 && (
                  <div className="countdown">{countdown}</div>
                )}

                {cameraOn && (
                  <div className="corner-time">
                    {new Date().toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="camera-bottom">
              <div className="bottom-readout">
                <span>MODE</span>
                <b>{mode === 'photo' ? 'STILL IMAGE' : 'VIDEO'}</b>
              </div>

              <div className="shutter-wrap">
                {mode === 'photo' ? (
                  <button className="shutter" aria-label="Take photo" onClick={() => takePhoto()} disabled={!cameraOn || busy || countdown > 0}>
                    <span />
                  </button>
                ) : (
                  <button className={`shutter video-shutter ${recording ? 'is-recording' : ''}`} aria-label={recording ? 'Stop recording' : 'Start recording'} onClick={recording ? stopRecording : startRecording} disabled={!cameraOn}>
                    <span />
                  </button>
                )}
                <small>{mode === 'photo' ? 'SHUTTER' : recording ? 'STOP' : 'RECORD'}</small>
              </div>

              <div className="bottom-readout right">
                <span>QUALITY</span>
                <b>{lowRes ? 'LOW / 3MP' : 'FINE / 8MP'}</b>
              </div>
            </div>
          </div>

          <div className="camera-actions">
            <button
              className={`primary-btn ${cameraOn ? 'stop' : ''}`}
              onClick={cameraOn ? stopCamera : () => void startCamera()}
            >
              {cameraOn ? <CameraOff size={16} /> : <Camera size={16} />}
              {cameraOn ? 'TURN CAMERA OFF' : 'TURN CAMERA ON'}
            </button>

            <button
              className="icon-btn"
              onClick={switchCamera}
              title="Switch camera"
              disabled={!cameraOn}
            >
              <RotateCcw size={17} />
            </button>

            <button
              className="icon-btn"
              onClick={() => setGalleryOpen(true)}
              title="Open gallery"
            >
              <Images size={17} />
            </button>
          </div>

          {error && <div className="error-note">{error}</div>}
          {notice && <div className="notice">{notice}</div>}
        </div>

        <aside className="controls-column">
          <div className="section-head">
            <div>
              <span className="section-index">02</span>
              <h2>CAMERA SETTINGS</h2>
            </div>
            <Settings2 size={17} className="muted-icon" />
          </div>

          <div className="control-card">
            <div className="control-title"><span>01 / CAPTURE MODE</span><span className="tiny-tag">PHOTO / VIDEO</span></div>
            <div className="mode-options">
              <button className={mode === 'photo' ? 'selected' : ''} onClick={() => { if (!recording) setMode('photo'); }}><Camera size={14} /> PHOTO</button>
              <button className={mode === 'video' ? 'selected' : ''} onClick={() => setMode('video')}><Video size={14} /> VIDEO</button>
            </div>
          </div>

          <div className="control-card">
            <div className="control-title"><span>02 / VIEW OPTIONS</span><span className="tiny-tag">PERSONALISE</span></div>
            <label className="field-label" htmlFor="layout-select">INTERFACE DENSITY</label>
            <select id="layout-select" className="digicam-select" value={layout} onChange={e => setLayout(e.target.value as typeof layout)}>
              <option value="comfortable">Comfortable</option><option value="compact">Compact</option><option value="minimal">Minimal</option>
            </select>
            <div className="range-control"><label htmlFor="zoom-range">ZOOM <b>{zoom.toFixed(1)}×</b></label><input id="zoom-range" type="range" min="1" max="3" step=".1" value={zoom} onChange={e => setZoom(Number(e.target.value))} /></div>
            <div className="range-control"><label htmlFor="grain-range">FILM GRAIN <b>{grain}%</b></label><input id="grain-range" type="range" min="0" max="100" step="5" value={grain} onChange={e => setGrain(Number(e.target.value))} /></div>
          </div>

          <div className="control-card filter-card">
  <div className="control-title">
    <span>03 / FILTER STUDIO</span>
    <span className="tiny-tag">12 LOOKS</span>
  </div>

  <div className="filter-heading">
    <div>
      <b>{active.name}</b>
      <small>{active.note}</small>
    </div>
    <span>LIVE PREVIEW</span>
  </div>

  <div className="filter-carousel">
    {PRESETS.map((p, index) => (
      <button
        key={p.id}
        className={`filter-preset ${preset === p.id ? 'selected' : ''}`}
        onClick={() => setPreset(p.id)}
        aria-pressed={preset === p.id}
      >
        <span
          className={`filter-swatch filter-swatch-${p.id}`}
          style={{ filter: p.filter }}
        >
          <i />
        </span>
        <b>{String(index + 1).padStart(2, '0')}</b>
        <small>{p.name}</small>
      </button>
    ))}
  </div>
</div>

          <div className="control-card theme-card">
            <div className="control-title">
              <span>04 / INTERFACE FINISH</span>
              <span className="tiny-tag">5 THEMES</span>
            </div>

            <label className="field-label" htmlFor="theme-select">CAMERA FINISH</label>
            <select id="theme-select" className="digicam-select" value={theme} onChange={e => setTheme(e.target.value as Theme)}>
              {THEMES.map(t => <option key={t.id} value={t.id}>{t.name} · {t.note}</option>)}
            </select>
          </div>

          <div className="control-card shooting-card">
            <div className="control-title">
              <span>05 / SHOOTING OPTIONS</span>
              <span className="tiny-tag">ADJUST</span>
            </div>

            <div className="toggle-row">
              <div className="toggle-icon"><Zap size={16} /></div>
              <div className="toggle-copy">
                <b>Flash effect</b>
                <small>Bright direct-flash look</small>
              </div>
              <button
                className={`switch ${flash ? 'on' : ''}`}
                onClick={() => setFlash(v => !v)}
                aria-label="Toggle flash"
              >
                <i />
              </button>
            </div>

            <div className="toggle-row">
              <div className="toggle-icon"><span className="date-icon">88</span></div>
              <div className="toggle-copy">
                <b>Date stamp</b>
                <small>Classic orange corner date</small>
              </div>
              <button
                className={`switch ${dateStamp ? 'on' : ''}`}
                onClick={() => setDateStamp(v => !v)}
                aria-label="Toggle date stamp"
              >
                <i />
              </button>
            </div>

            <div className="toggle-row">
              <div className="toggle-icon"><span className="mp-icon">MP</span></div>
              <div className="toggle-copy">
                <b>Compact resolution</b>
                <small>Smaller, 3MP-style output</small>
              </div>
              <button
                className={`switch ${lowRes ? 'on' : ''}`}
                onClick={() => setLowRes(v => !v)}
                aria-label="Toggle low resolution"
              >
                <i />
              </button>
            </div>
          </div>

          <div className="control-card timer-card">
            <div className="control-title">
              <span>06 / SELF TIMER</span>
              <Timer size={15} />
            </div>

            <div className="timer-options">
              <button onClick={() => takePhoto(3)} disabled={!cameraOn}>
                3 SEC
              </button>
              <button onClick={() => takePhoto(10)} disabled={!cameraOn}>
                10 SEC
              </button>
              <span>Photo mode · 3 or 10-second delay</span>
            </div>
          </div>

          <div className="privacy-note">
            <span className="privacy-lock">◈</span>
            <p>
              <b>YOUR PHOTOS STAY YOURS.</b>
              <br />
              Captures are processed in your browser and saved on this device.
              Nothing is uploaded.
            </p>
          </div>
        </aside>
      </section>

      <section className="roll-section">
        <div className="roll-heading">
          <div>
            <span className="section-index">03</span>
            <h2>RECENT ROLL</h2>
            <span className="roll-count">
              {String(shots.length).padStart(2, '0')} FRAMES
            </span>
          </div>

          <button className="text-link" onClick={() => setGalleryOpen(true)}>
            VIEW ALL <span>↗</span>
          </button>
        </div>

        {shots.length === 0 ? (
          <div className="empty-roll">
            <div className="empty-stack">
              <div />
              <div />
              <div><Camera size={22} /></div>
            </div>

            <div>
              <b>YOUR ROLL IS WAITING.</b>
              <p>
                Your first frame belongs here. Turn on the camera and make a
                little memory.
              </p>
            </div>
          </div>
        ) : (
          <div className="recent-grid">
            {shots.slice(0, 4).map(shot => (
              <button
                className="recent-shot"
                key={shot.id}
                onClick={() => downloadShot(shot)}
              >
                <img src={shot.url} alt="Recent photograph" />
                <span>
                  {stamp(shot.createdAt)} <Download size={12} />
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <footer>
        <span>© DIGICAM 2003—2026</span>
        <span>MADE FOR THE MOMENTS YOU KEEP.</span>
        <span>NO CLOUD. NO FUSS.</span>
      </footer>

      {galleryOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setGalleryOpen(false)}
        >
          <section
            className="gallery-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-head">
              <div>
                <span className="eyebrow">YOUR PERSONAL CAMERA ROLL</span>
                <h2>THE GALLERY <small>({shots.length})</small></h2>
              </div>

              <button
                className="close-btn"
                onClick={() => setGalleryOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            {shots.length === 0 ? (
              <div className="modal-empty">
                No photos yet. Your first shot is waiting.
              </div>
            ) : (
              <div className="gallery-grid">
                {shots.map(shot => (
                  <article className="gallery-shot" key={shot.id}>
                    <img src={shot.url} alt="Saved photograph" />

                    <div className="gallery-shot-meta">
                      <div>
                        <b>{stamp(shot.createdAt)}</b>
                        <small>
                          {PRESETS.find(p => p.id === shot.preset)?.name}
                        </small>
                      </div>

                      <div className="shot-actions">
                        <button
                          onClick={() => downloadShot(shot)}
                          title="Download"
                        >
                          <Download size={15} />
                        </button>

                        <button
                          onClick={() => void deleteShot(shot.id)}
                          title="Delete"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <div className="modal-foot">
              <span>STORED LOCALLY IN THIS BROWSER</span>
              <button onClick={() => setGalleryOpen(false)}>
                BACK TO CAMERA
              </button>
            </div>
          </section>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden-canvas" />
    </main>
  );
}

import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { sx } from '../../lib/sx';
import './AuthCallback.css';
import { useAuthCallback } from './useAuthCallback';

export default function AuthCallback() {
  const v: any = useAuthCallback();
  return (
    <div className="pg-authcallback">
      <div className="u1">
        <div className="u2" aria-hidden="true">
          <div className="u3"></div>
          <div className="u4"></div>
          <div className="u5"></div>
          <div className="u6"></div>
          <div className="u7"></div>
          <div className="u8">
            <i className="u9" />
          </div>
          <div className="u10">
            <i className="u11" />
          </div>
          <div className="u12"></div>
          {v.dots.map((d: any, i: number) => (
            <Fragment key={i}>
                <i
                  style={sx(`position:absolute; left:${d.x}%; bottom:-12px; width:${d.s}px; height:${d.s}px; border-radius:50%; background:${d.c}; box-shadow:0 0 10px ${d.c}; animation:authcallback-rise ${d.t}s linear ${d.dl}s infinite`)}
                 />
            </Fragment>
          ))}
        </div>
        <main className="u13">
          <div className="u14" aria-hidden="true">
            <span className="u15">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" />
              </svg>
            </span>
            <div className="u16">
              <i className="u17" />
            </div>
            <span className="u18">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path
                  d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4M9 18c-4.51 2-5-2-7-2"
                 />
              </svg>
              {v.working && (
                <span className="u19"></span>
              )}
            </span>
          </div>
          <h1 className="u20">{v.title}</h1>
          <p className="u21">{v.subtitle}</p>
          <div className="u22" role="status">
            {v.steps.map((s: any, i: number) => (
              <Fragment key={i}>
                  <div
                    style={sx(`display:flex; align-items:center; gap:12px; padding:11px 14px; border-radius:12px; border:1px solid ${s.bd}; background:${s.bg}; transition:background .3s,border-color .3s`)}
                  >
                    <span className="u23">
                      {s.done && (
                        <span className="u24">
                              <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M5 12.5l4.5 4.5L19 7.5" />
                              </svg>
                            </span>
                      )}
                      {s.active && (
                        <span className="u25"></span>
                      )}
                      {s.pending && (
                        <span className="u26"></span>
                      )}
                    </span>
                    <span style={sx(`font:500 14.5px Roboto,sans-serif; color:${s.fg}`)}>{s.label}</span>
                  </div>
              </Fragment>
            ))}
          </div>
          <div className="u27">
            <div
              style={sx(`height:100%; width:${v.pct}%; border-radius:99px; background:${v.barBg}; background-size:28px 28px; animation:${v.barAnim}; transition:width 1s ease`)}
            ></div>
          </div>
          {v.finished && (
            <Link to="/overview" className="go u28">Continue to dashboard <svg
                    className="arr"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg></Link>
          )}
          <div className="u29">
            <Link to="/login" className="nl u30">Back to sign in</Link>
            {v.failed && <button type="button" className="lnk u31" onClick={v.retry}>Check session again</button>}
          </div>
        </main>
      </div>
    </div>
  );
}

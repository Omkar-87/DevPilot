import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { sx } from '../../lib/sx';
import './Login.css';
import { useLogin } from './useLogin';

export default function Login() {
  const v: any = useLogin();
  return (
    <div className="pg-login">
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
                  style={sx(`position:absolute; left:${d.x}%; bottom:-12px; width:${d.s}px; height:${d.s}px; border-radius:50%; background:${d.c}; box-shadow:0 0 10px ${d.c}; animation:login-rise ${d.t}s linear ${d.dl}s infinite`)}
                 />
            </Fragment>
          ))}
        </div>
        <Link to="/" className="u13"><span className="u14">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" />
            </svg>
          </span>DevPilot</Link>
        <main className="u15">
          <div className="u16">
            <img className="u17" src="/mascot.png" width="168" height="200" alt="DevPilot robot mascot giving a peace sign" />
          </div>
          <h1 className="u18">Sign in</h1>
          <p className="u19">Connect GitHub to chat with your repository</p>
          {v.err && (
            <div className="u20" role="alert">
                  <svg
                    className="u21"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 3 2 20h20L12 3zM12 10v4M12 17.5v.01" />
                  </svg>
                  <span>GitHub sign-in was cancelled or failed. Please try again.</span>
                </div>
          )}
          <Link to="/auth/callback" className="go u22">
            <span className="shine" aria-hidden="true"></span>
            <svg
              className="u23"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path
                d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4M9 18c-4.51 2-5-2-7-2"
               />
            </svg>
            <span className="u23">{v.btnLabel}</span>
            <svg
              className="arr u23"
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
            </svg>
          </Link>
          <div className="u24">
            <span>Session cookies via OAuth 2.0</span>
            <button type="button" className="lnk u25" onClick={v.toggleErr}>{v.errLabel}</button>
          </div>
        </main>
      </div>
    </div>
  );
}

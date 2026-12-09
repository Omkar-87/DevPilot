import { Fragment } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import AccountLink from '../../components/AccountLink';
import { sx } from '../../lib/sx';
import { useAuth } from '../../auth/AuthContext';
import { getErrorMessage } from '../../services/api';
import './Settings.css';
import { useSettings } from './useSettings';

export default function Settings() {
  const v = useSettings();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const onLogout = async () => {
    setLoggingOut(true);
    setLogoutError(null);
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (reason) {
      setLogoutError(getErrorMessage(reason, 'Could not end your session.'));
    } finally {
      setLoggingOut(false);
    }
  };
  const displayName = user?.displayName || user?.gitHubusername || 'GitHub user';
  return (
    <div className="pg-settings">
      <div className="u1">
        <div className="u2">
          <nav className="u3">
            <Link to="/" className="u4"><span className="u5">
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
            <div className="u6">
              <Link to="/overview" className="nl u7">Overview</Link>
              <Link to="/repositories" className="nl u7">Repositories</Link>
              <Link to="/settings" className="nl u8">Settings</Link>
            </div>
            <AccountLink className="u9" />
          </nav>
          <main className="u10">
            <header className="u11">
              <div>
                <h1 className="u12">Settings</h1>
                <p className="u13">Your account and application preferences</p>
              </div>
            </header>
            <div className="u15">
              <div className="u16">
                <section className="u17">
                  <h2 className="u18">GitHub profile</h2>
                  <div className="u19">
                    {user?.avatarUrl
                      ? <img className="u20" src={user.avatarUrl} alt="" referrerPolicy="no-referrer" />
                      : <span className="u20">{displayName.slice(0, 2).toUpperCase()}</span>}
                    <div>
                      <div className="u21">{displayName}</div>
                      <div className="u22">@{user?.gitHubusername || '—'}</div>
                      <div className="u23">Profile image and name come from GitHub</div>
                    </div>
                  </div>
                </section>
                <section className="u17">
                  <h2 className="u24">Connected account</h2>
                  <div className="u25">
                    <span className="u26">
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9" />
                      </svg>
                    </span>
                    <div className="u27">
                      <div className="u28">GitHub</div>
                      <div className="u29">{user?.gitHubusername || '—'}</div>
                    </div>
                    <span className="u30"><span className="u31">
                        <span className="u32"></span>
                      </span>Connected</span>
                  </div>
                  <div className="u33">Authorized access</div>
                  <div className="u34">
                    <div className="u35"><span className="u36">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      </span>Read your GitHub profile</div>
                    <div className="u35"><span className="u36">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      </span>Access your authorized repositories</div>
                  </div>
                </section>
              </div>
              <div className="u37">
                <section className="u17">
                  <h2 className="u24">Session</h2>
                  <div className="u38">
                    <div className="u39">
                      <span className="u40">Status</span>
                      <span className="u41"><i className="u42" />Active</span>
                    </div>
                    <div className="u39">
                      <span className="u40">Device</span>
                      <span className="u44">This browser</span>
                    </div>
                  </div>
                </section>
                <section className="u17">
                  <h2 className="u24">Preferences</h2>
                  <div className="u45">
                    <span className="u46">Theme</span>
                    <div className="u47">
                      {v.themes.map((t: any, i: number) => (
                        <Fragment key={i}>
                            <button
                              type="button"
                              onClick={t.pick}
                              aria-pressed={t.pressed}
                              style={sx(`display:flex; align-items:center; gap:7px; padding:8px 14px; border-radius:10px; border:1px solid ${t.bd}; background:${t.bg}; color:${t.fg}; font:500 13px Roboto,sans-serif; cursor:pointer`)}
                            ><svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d={t.icon} />
                              </svg>{t.label}</button>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  <div className="u48">
                    <span className="u46">Show line numbers in code references</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={v.linesOn}
                      aria-label="Show line numbers in code references"
                      onClick={v.toggleLines}
                      style={sx(`flex:none; position:relative; width:46px; height:26px; padding:0; border-radius:99px; border:1px solid ${v.swBd}; background:${v.swBg}; cursor:pointer; transition:background .2s`)}
                    >
                      <span
                        style={sx(`position:absolute; top:2px; left:${v.swLeft}; width:20px; height:20px; border-radius:50%; background:#f2fafc; transition:left .2s`)}
                      ></span>
                    </button>
                  </div>
                </section>
              </div>
            </div>
            <section className="u49">
              <div>
                <div className="u50">Log out</div>
                <div className="u51">End your session on this device.</div>
              </div>
              <button type="button" className="danger u52" onClick={() => { void onLogout(); }} disabled={loggingOut}><svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                </svg>{loggingOut ? 'Logging out…' : 'Log out'}</button>
            </section>
            {logoutError && <div className="card" role="alert" style={{ marginTop: 14, padding: 14 }}>{logoutError}</div>}
          </main>
        </div>
      </div>
    </div>
  );
}

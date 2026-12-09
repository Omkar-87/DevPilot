import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { sx } from '../../lib/sx';
import './Landing.css';
import { useLanding } from './useLanding';

export default function Landing() {
  const v: any = useLanding();
  return (
    <div className="pg-landing">
      <div className="u1" id="top" onMouseMove={v.onMove}>
        <div className="u2" aria-hidden="true">
          <div className="u3"></div>
          <div className="u4"></div>
          <div className="u5"></div>
          <div className="u6"></div>
          <div className="u7"></div>
          <div className="u8"></div>
          <div className="u9">
            <div className="u10"></div>
          </div>
          <div className="u11">
            <span className="u12"></span>
            <span className="u13"></span>
          </div>
          <div className="u14">
            <span className="u15"></span>
          </div>
          <div className="u16">
            <span className="u17"></span>
            <span className="u18"></span>
          </div>
          {v.dots.map((d: any, i: number) => (
            <Fragment key={i}>
                <span
                  style={sx(`position:absolute; border-radius:50%; background:#7dd3e0; box-shadow:0 0 10px rgba(20,184,200,.9); animation-name:landing-rise; animation-timing-function:linear; animation-iteration-count:infinite; ${d.css}`)}
                ></span>
            </Fragment>
          ))}
          {v.toks.map((t: any, i: number) => (
            <Fragment key={i}>
                <span
                  style={sx(`position:absolute; font:500 13px 'JetBrains Mono',monospace; color:#7dd3e0; animation-name:landing-tok; animation-timing-function:ease-in-out; animation-iteration-count:infinite; ${t.css}`)}
                >{t.g}</span>
            </Fragment>
          ))}
          <div className="u19"></div>
        </div>
        <div className="u20">
          <nav className="u21">
            <a className="u22" href="#top"><span className="u23">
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
              </span> DevPilot </a>
            <div className="u24">
              <Link to="/overview" className="nl u25">Overview</Link>
              <Link to="/repositories" className="nl u25">Repositories</Link>
              <Link to="/settings" className="nl u25">Settings</Link>
            </div>
            <div className="u26">
              <button className="u27" type="button" aria-label="Toggle theme">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
              </button>
              <Link to="/login" className="btn u28">Sign in</Link>
            </div>
          </nav>
          <section className="u29" id="signin">
            <h1 className="u30">
              <span className="u31">DevPilot</span>
              <span className="u32">Your personal codebase AI assistant</span>
            </h1>
            <p className="u33">Index your repos. Chat with your code.</p>
            <div className="u34">
              <span className="u35"></span>
              <Link to="/login" className="btn cta u36">Sign in with GitHub <svg
                  className="arr"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg><span className="shine"></span></Link>
            </div>
          </section>
          <section className="u37" aria-hidden="true" onMouseMove={v.onStageMove} onMouseLeave={v.onStageLeave}>
            <div className="side u38">
              <div className="glass u39">
                <div className="u40"><svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#5eead4"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
                  </svg>src</div>
                <div className="u41"><svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#7f95a0"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
                  </svg>auth</div>
                <div className="u42"><svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#5eead4"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5zM14 3v5h5" />
                  </svg>AuthService<span className="u43"></span></div>
                <div className="u44"><svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#7f95a0"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5zM14 3v5h5" />
                  </svg>JwtFilter<span className="u45"></span></div>
                <div className="u41"><svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#7f95a0"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
                  </svg>api</div>
                <div className="u40"><svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#7f95a0"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5zM14 3v5h5" />
                  </svg>pom.xml</div>
              </div>
            </div>
            <div className="side u46">
              <div className="glass u47">
                <div className="u48"><svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#5eead4"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5" />
                  </svg>vectors</div>
                <svg className="u49" viewBox="0 0 228 150" width="100%">
                  <g stroke="#14b8c8" strokeWidth="1" strokeDasharray="3 3" opacity=".7">
                    <line x1="112" y1="78" x2="146" y2="62" />
                    <line x1="112" y1="78" x2="140" y2="40" />
                    <line x1="112" y1="78" x2="70" y2="108" />
                    <line x1="112" y1="78" x2="62" y2="92" />
                  </g>
                  <g fill="#4b6672">
                    <circle cx="38" cy="92" r="3" />
                    <circle cx="52" cy="104" r="3" />
                    <circle cx="46" cy="116" r="3" />
                    <circle cx="30" cy="108" r="3" />
                    <circle cx="156" cy="34" r="3" />
                    <circle cx="164" cy="52" r="3" />
                    <circle cx="172" cy="44" r="3" />
                    <circle cx="132" cy="56" r="3" />
                    <circle cx="170" cy="110" r="3" />
                    <circle cx="188" cy="106" r="3" />
                    <circle cx="196" cy="122" r="3" />
                    <circle cx="176" cy="128" r="3" />
                    <circle cx="160" cy="124" r="3" />
                  </g>
                  <g fill="#5eead4">
                    <circle cx="62" cy="92" r="4" />
                    <circle cx="70" cy="108" r="4" />
                    <circle cx="146" cy="62" r="4" />
                    <circle cx="140" cy="40" r="4" />
                  </g>
                  <circle className="u50" cx="112" cy="78" r="12" fill="none" stroke="#5eead4" strokeWidth="1.5" />
                  <circle cx="112" cy="78" r="6" fill="#14b8c8" />
                </svg>
              </div>
            </div>
            <div className="u51">
              <div className="glass u52">
                <div className="u53">
                  <div className="u54">
                    <span className="u55"></span>
                    <span className="u55"></span>
                    <span className="u55"></span>
                  </div>
                  <div className="u56"><span className="u57"></span>Repository preview<span className="u58">preview</span></div>
                  <div className="u59"></div>
                </div>
                <div className="u60">
                  <div className="u61">Where is login handled?</div>
                  <div className="u62">
                    <span className="u63">
                      <svg
                        width="18"
                        height="18"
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
                    <div className="u64">
                      <div className="u65"></div>
                      <div className="u66"></div>
                      <div className="u67">
                        <div className="u68"></div>
                        <span className="u69"></span>
                      </div>
                      <div className="u70">
                        <span className="u71"><svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#5eead4"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5zM14 3v5h5" />
                          </svg>AuthService.java:42</span>
                        <span className="u71"><svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#5eead4"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5zM14 3v5h5" />
                          </svg>JwtFilter.java:7</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="u72">
                  <span className="u73"></span>
                  <span className="u74">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </div>
              </div>
            </div>
            <div className="side u75">
              <div className="glass u76"><svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
                </svg>Streaming<span className="u77">
                  <i className="u78" />
                  <i className="u79" />
                  <i className="u80" />
                </span></div>
            </div>
            <div className="side u81">
              <div className="glass u82"><svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" />
                </svg>GitHub OAuth</div>
            </div>
          </section>
          <section className="u83" onMouseEnter={v.hold} onMouseLeave={v.release}>
            <div className="u84">
              {v.steps.map((s: any, i: number) => (
                <Fragment key={i}>
                    <div style={sx(`display:flex; align-items:flex-start; flex:${s.flex}`)}>
                      <button
                        type="button"
                        className="step"
                        aria-pressed={s.pressed}
                        onMouseEnter={s.enter}
                        onFocus={s.enter}
                        onClick={s.enter}
                      >
                        <span
                          className="circ"
                          style={sx(`position:relative; display:flex; align-items:center; justify-content:center; width:80px; height:80px; border-radius:50%; border:1px solid ${s.bd}; background:${s.bg}; color:${s.ic}; box-shadow:${s.sh}`)}
                        >
                          <span
                            style={sx(`position:absolute; inset:0; border-radius:50%; border:1px solid #5eead4; animation:landing-ping 2.8s ease-out infinite; animation-delay:${s.pd}s`)}
                          ></span>
                          <svg
                            className="ico"
                            width="30"
                            height="30"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d={s.icon} />
                          </svg>
                        </span>
                        <span style={sx(`font:600 14px Poppins,sans-serif; color:${s.lc}`)}>{s.label}</span>
                      </button>
                      {s.next && (
                        <div
                              aria-hidden="true"
                              style={sx(`position:relative; flex:1; min-width:30px; height:2px; margin-top:39px; border-radius:2px; overflow:hidden; background:${s.line}`)}
                            >
                              <span
                                style={sx(`position:absolute; top:0; height:2px; width:35%; background:linear-gradient(90deg, transparent, #5eead4, transparent); animation:landing-packet 2.4s linear infinite; animation-delay:${s.pd}s`)}
                              ></span>
                            </div>
                      )}
                    </div>
                </Fragment>
              ))}
            </div>
            <div className="u85">
              <div className="u86" aria-hidden="true">
                {v.show0 && (
                  <div className="u87">
                        <span className="u88">
                          <svg
                            width="34"
                            height="34"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9" />
                          </svg>
                        </span>
                        <span className="u89">
                          <span className="u90"></span>
                        </span>
                        <span className="u91">
                          <span className="u92"></span>
                          <svg
                            className="u93"
                            width="26"
                            height="26"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" />
                          </svg>
                          <svg
                            className="u94"
                            width="26"
                            height="26"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M5 12.5l4.5 4.5L19 7.5" />
                          </svg>
                        </span>
                        <span className="u89">
                          <span className="u95"></span>
                        </span>
                        <span className="u96">
                          <svg
                            width="34"
                            height="34"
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
                      </div>
                )}
                {v.show1 && (
                  <div className="u97">
                        <div className="u98">
                          <span className="u99"></span>
                          <span className="u100"></span>
                          <span className="u101"></span>
                          <span className="u102"></span>
                          <span className="u103"></span>
                          <span className="u104"></span>
                        </div>
                        <svg
                          width="28"
                          height="28"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#5eead4"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                        <div className="u105">
                          <span className="u106"></span>
                          <span className="u107"></span>
                          <span className="u108"></span>
                          <span className="u109"></span>
                        </div>
                      </div>
                )}
                {v.show2 && (
                  <div className="u110">
                        <div className="u105">
                          <span className="u111"></span>
                          <span className="u111"></span>
                          <span className="u111"></span>
                        </div>
                        <svg
                          width="28"
                          height="28"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#5eead4"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                        <svg className="u49" viewBox="0 0 200 120" width="220" height="132">
                          <circle cx="46" cy="40" r="34" fill="rgba(20,184,200,.07)" />
                          <circle cx="142" cy="34" r="30" fill="rgba(129,140,248,.08)" />
                          <circle cx="120" cy="90" r="30" fill="rgba(20,184,200,.07)" />
                          {v.embedDots.map((e: any, i: number) => (
                            <Fragment key={i}>
                                <circle
                                  cx={e.x}
                                  cy={e.y}
                                  r="4"
                                  fill={e.c}
                                  style={sx(`transform-box:fill-box; transform-origin:center; animation:landing-pop 3.2s ease-in-out infinite; animation-delay:${e.d}s`)}
                                 />
                            </Fragment>
                          ))}
                        </svg>
                      </div>
                )}
                {v.show3 && (
                  <div className="u112">
                        <span className="u113">Where is login handled?</span>
                        <div className="u114">
                          <span className="u115"></span>
                          <div className="u116">
                            <span className="u117"></span>
                            <span className="u118"></span>
                            <div className="u67">
                              <span className="u119"></span>
                              <span className="u120"></span>
                            </div>
                          </div>
                        </div>
                        <div className="u121">
                          <span className="u122">AuthService.java:42</span>
                          <span className="u123">JwtFilter.java:7</span>
                        </div>
                      </div>
                )}
              </div>
              <p className="u124" aria-live="polite">{v.caption}</p>
            </div>
          </section>
          <section className="u125">
            <div className="u126" aria-hidden="true"></div>
            <div className="wheel u127">
              <div className="u128" aria-hidden="true"></div>
              <div className="u129" aria-hidden="true"></div>
              {v.cards.map((c: any, i: number) => (
                <Fragment key={i}>
                    <div
                      className="wc"
                      aria-hidden={c.dup}
                      style={sx(`position:absolute; left:688px; top:15px; width:224px; height:250px; transform-origin:112px 785px; transform:rotate(${c.deg}deg)`)}
                    >
                      <div
                        className="wi"
                        style={sx(`box-sizing:border-box; width:100%; height:100%; padding:16px; display:flex; flex-direction:column; justify-content:space-between; border-radius:20px; background:linear-gradient(160deg, rgba(20,34,44,.94), rgba(9,18,24,.94)); border:${c.bd}; box-shadow:${c.sh}`)}
                      >
                        <div className="u130">
                          <span
                            style={sx(`width:40px; height:40px; border-radius:12px; display:flex; align-items:center; justify-content:center; background:${c.tile}; color:${c.ic}`)}
                          >
                            <svg
                              width="22"
                              height="22"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d={c.icon} />
                            </svg>
                          </span>
                          <span className="u131">{c.num}</span>
                        </div>
                        <div className="u132">
                          {c.k1 && (
                            <div className="u133">
                                  <span className="u134">Where is login handled?</span>
                                  <div className="u54">
                                    <span className="u135"></span>
                                    <div className="u136">
                                      <span className="u137"></span>
                                      <span className="u138"></span>
                                      <span className="u139"></span>
                                    </div>
                                  </div>
                                </div>
                          )}
                          {c.k2 && (
                            <div className="u140">
                                  <span className="u141"></span>
                                  <span className="u142"></span>
                                  <div className="u143">
                                    <span className="u144"></span>
                                  </div>
                                  <span className="u145">AuthService.java:42</span>
                                </div>
                          )}
                          {c.k3 && (
                            <div className="u146">
                                  <span className="u147"></span>
                                  <span className="u148"></span>
                                  <span className="u149"></span>
                                  <span className="u150"></span>
                                  <span className="u151"></span>
                                  <span className="u152"></span>
                                  <span className="u153"></span>
                                  <span className="u154"></span>
                                  <span className="u155"></span>
                                  <span className="u156"></span>
                                  <span className="u120"></span>
                                </div>
                          )}
                          {c.k4 && (
                            <svg className="u157" viewBox="0 0 190 104" width="100%" height="100%">
                                  <g stroke="#14b8c8" strokeWidth="1" strokeDasharray="3 3" opacity=".7">
                                    <line x1="92" y1="54" x2="126" y2="36" />
                                    <line x1="92" y1="54" x2="60" y2="74" />
                                    <line x1="92" y1="54" x2="56" y2="40" />
                                  </g>
                                  <g fill="#4b6672">
                                    <circle cx="30" cy="70" r="3" />
                                    <circle cx="44" cy="86" r="3" />
                                    <circle cx="38" cy="30" r="3" />
                                    <circle cx="150" cy="30" r="3" />
                                    <circle cx="160" cy="52" r="3" />
                                    <circle cx="146" cy="78" r="3" />
                                    <circle cx="170" cy="86" r="3" />
                                    <circle cx="100" cy="92" r="3" />
                                  </g>
                                  <g fill="#5eead4">
                                    <circle cx="126" cy="36" r="4" />
                                    <circle cx="60" cy="74" r="4" />
                                    <circle cx="56" cy="40" r="4" />
                                  </g>
                                  <circle className="u50" cx="92" cy="54" r="11" fill="none" stroke="#5eead4" strokeWidth="1.5" />
                                  <circle cx="92" cy="54" r="5" fill="#14b8c8" />
                                </svg>
                          )}
                          {c.k5 && (
                            <div className="u158">
                                  <div className="u159">
                                    <span className="u160"></span>
                                    <span className="u161"></span>
                                    <span className="u162"></span>
                                    <span className="u163"></span>
                                    <span className="u164"></span>
                                  </div>
                                  <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#5eead4"
                                    strokeWidth="2.4"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <path d="M5 12h14M13 6l6 6-6 6" />
                                  </svg>
                                  <div className="u165">
                                    <span className="u166"></span>
                                    <span className="u167"></span>
                                    <span className="u168"></span>
                                  </div>
                                </div>
                          )}
                          {c.k6 && (
                            <div className="u169">
                                  <span className="u170">
                                    <span className="u171"></span>
                                    <svg
                                      width="26"
                                      height="26"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="1.7"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6" />
                                    </svg>
                                    <span className="u172">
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
                                    </span>
                                  </span>
                                </div>
                          )}
                          {c.k7 && (
                            <div className="u173">
                                  <div className="u174">
                                    <svg
                                      width="14"
                                      height="14"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="#7f95a0"
                                      strokeWidth="1.8"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <circle cx="12" cy="12" r="9" />
                                      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                                    </svg>
                                    <span className="u175"></span>
                                    <span className="u176">public</span>
                                  </div>
                                  <div className="u177">
                                    <svg
                                      width="14"
                                      height="14"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="#5eead4"
                                      strokeWidth="1.8"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" />
                                    </svg>
                                    <span className="u178"></span>
                                    <span className="u179">private</span>
                                  </div>
                                </div>
                          )}
                        </div>
                        <div className="u180">
                          <span className="u181">{c.title}</span>
                          {c.ready && (
                            <span className="u182">Ready</span>
                          )}
                        </div>
                      </div>
                    </div>
                </Fragment>
              ))}
            </div>
          </section>
          <footer className="u183">
            <span className="u184"><span className="u185">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" />
                </svg>
              </span>DevPilot</span>
            <span className="u186">
              <Link to="/overview" className="nl u187">Overview</Link>
              <Link to="/repositories" className="nl u187">Repositories</Link>
              <Link to="/login" className="nl u187">Sign in with GitHub</Link>
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}


import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { sx } from '../../lib/sx';
import './RepoDetails.css';
import { useRepoDetails } from './useRepoDetails';

export default function RepoDetails() {
  const v: any = useRepoDetails();
  return (
    <div className="pg-repodetails">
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
              <Link to="/repositories" className="nl u8">Repositories</Link>
              <Link to="/settings" className="nl u7">Settings</Link>
            </div>
            <Link to="/settings" className="u9" aria-label="Account settings">AD</Link>
          </nav>
          <main className="u10">
            <div className="u11">
              <div className="u12">
                <Link to="/repositories" className="nl u13">Repositories</Link>
                <span>/</span>
                <span>{v.repo.owner}</span>
                <span>/</span>
                <span className="u14">{v.repo.name}</span>
              </div>
              <div className="u15">
                <span className="u16">Preview state</span>
                {v.phaseOpts.map((o: any, i: number) => (
                  <Fragment key={i}>
                      <button
                        type="button"
                        onClick={o.pick}
                        aria-pressed={o.pressed}
                        style={sx(`padding:7px 14px; border-radius:10px; border:1px solid ${o.bd}; background:${o.bg}; color:${o.fg}; font:500 13px Roboto,sans-serif; cursor:pointer`)}
                      >{o.label}</button>
                  </Fragment>
                ))}
              </div>
            </div>
            <section className="u17">
              <div className="u18">
                <span className="u19">{v.repo.name[0].toUpperCase()}</span>
                <div className="u20">
                  <div className="u21">
                    <h1 className="u22"><span className="u23">{v.repo.owner}/</span>{v.repo.name}</h1>
                    <span
                      style={sx(`display:inline-flex; align-items:center; gap:6px; padding:4px 12px; border-radius:99px; background:${v.pbg}; border:1px solid ${v.pbd}; color:${v.pfg}; font:500 13px Roboto,sans-serif`)}
                    >{v.isReady && (
                        <i className="u24" />
                      )}{v.isIndexing && (
                        <span className="u25"></span>
                      )}{v.isFailed && (
                        <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M12 3 2 20h20L12 3zM12 10v4M12 17.5v.01" />
                            </svg>
                      )} {v.statusLabel} </span>
                  </div>
                  <p className="u26">{v.repo.desc}</p>
                  <div className="u27">
                    <span className="u28"><svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#5eead4"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9" />
                      </svg>{v.repo.branch}</span>
                    <span className="u29"><i className="u30" style={{ background: v.repo.color }} />{v.repo.lang}</span>
                    <span className="u29"><svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#5eead4"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" />
                      </svg>{v.repo.vis === 'public' ? 'Public' : 'Private'}</span>
                  </div>
                </div>
              </div>
              <div className="u31">
                <button
                  type="button"
                  className="btn"
                  disabled={v.busy}
                  onClick={v.onIndex}
                  style={sx(`display:flex; align-items:center; gap:9px; height:44px; padding:0 20px; border:0; border-radius:12px; background:#14b8c8; color:#03151a; font:500 15px Roboto,sans-serif; cursor:pointer; opacity:${v.btnOpacity}`)}
                ><svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 11a8 8 0 0 0-14.5-3.5L4 9M4 4v5h5M4 13a8 8 0 0 0 14.5 3.5L20 15M20 20v-5h-5" />
                  </svg>{v.btnLabel}</button>
                {v.canChat && (
                  <Link to={`/repositories/${v.repo.id}/chat`} className="ghost u32"><svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
                        </svg>Open AI chat</Link>
                )}
                {v.noChat && (
                  <span className="u33" title="Index the repository first"><svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" />
                        </svg>Chat needs an index</span>
                )}
                <a className="ghost u34" href="https://github.com">Open on GitHub <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                  </svg></a>
              </div>
            </section>
            <section className="u35">
              <div className="u36">
                <div className="u37">Total files</div>
                <div className="u38">640</div>
              </div>
              <div className="u36">
                <div className="u37">Processed files</div>
                <div className="u38">{v.processed}<span className="u39"> / 640</span></div>
              </div>
              <div className="u36">
                <div className="u37">Generated chunks</div>
                <div className="u38">{v.chunks}</div>
              </div>
              <div className="u36">
                <div className="u37">Last indexed</div>
                <div className="u40">{v.lastIndexed}</div>
              </div>
            </section>
            <section className="u41">
              <div className="u42">
                <h2 className="u43">Indexing progress</h2>
                <span style={sx(`font:600 22px Poppins,sans-serif; color:${v.barText}`)}>{v.pct}%</span>
              </div>
              <div className="u44">
                <div
                  style={sx(`height:100%; width:${v.pct}%; border-radius:99px; background:${v.barBg}; background-size:28px 28px; animation:${v.barAnim}; transition:width .25s linear`)}
                ></div>
              </div>
              <div className="u45">
                {v.steps.map((s: any, i: number) => (
                  <Fragment key={i}>
                      <div style={sx(`display:flex; align-items:flex-start; flex:${s.flex}`)}>
                        <div className="u46">
                          <span
                            style={sx(`position:relative; display:flex; align-items:center; justify-content:center; width:46px; height:46px; border-radius:50%; border:1px solid ${s.bd}; background:${s.bg}; color:${s.ic}`)}
                          >
                            {s.pulse && (
                              <span
                                    style={sx(`position:absolute; inset:0; border-radius:50%; border:1px solid ${s.bd}; animation:repodetails-ping 1.8s ease-out infinite`)}
                                  ></span>
                            )}
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.9"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d={s.icon} />
                            </svg>
                          </span>
                          <span style={sx(`text-align:center; font:500 13px/1.3 Roboto,sans-serif; color:${s.lc}`)}>{s.label}</span>
                        </div>
                        {s.next && (
                          <div
                                aria-hidden="true"
                                style={sx(`flex:1; min-width:16px; height:2px; margin-top:22px; border-radius:2px; background:${s.line}`)}
                              ></div>
                        )}
                      </div>
                  </Fragment>
                ))}
              </div>
            </section>
            {v.isFailed && (
              <section className="u47">
                    <div className="u48">
                      <div className="u49"><svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M12 3 2 20h20L12 3zM12 10v4M12 17.5v.01" />
                        </svg>Indexing failed</div>
                      <div className="u50">
                        {`EmbeddingError: rate limit exceeded (HTTP 429)\nstep: Generate embeddings\nfiles processed: ${v.processed} / 640`}
                      </div>
                    </div>
                    <button type="button" className="btn u51" onClick={v.onIndex}>Retry indexing</button>
                  </section>
            )}
            {v.isReady && (
              <section className="u52">
                    <div className="u53">
                      <span className="u54">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      </span>
                      <div>
                        <div className="u55">Ready for chat</div>
                        <div className="u56">All code chunks are stored and searchable.</div>
                      </div>
                    </div>
                    <Link to={`/repositories/${v.repo.id}/chat`} className="btn u57">Open AI chat <svg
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
                  </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

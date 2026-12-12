import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import AccountLink from '../../components/AccountLink';
import { sx } from '../../lib/sx';
import './Repositories.css';
import { useRepositories } from './useRepositories';

export default function Repositories() {
  const v: any = useRepositories();
  return (
    <div className="pg-repositories">
      <div className="u1">
        <nav className="u2">
          <Link to="/" className="u3"><span className="u4">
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
          <div className="u5">
            <Link to="/overview" className="nl u6">Overview</Link>
            <Link to="/repositories" className="nl u7">Repositories</Link>
            <Link to="/settings" className="nl u6">Settings</Link>
          </div>
          <AccountLink className="u8" />
        </nav>
        <main className="u9">
          <header className="u10">
            <div>
              <h1 className="u11">Repositories</h1>
              <p className="u12">{v.total} connected · {v.readyCount} ready</p>
            </div>
            <span className="u13">GitHub repositories</span>
          </header>
          <section className="u14">
            <label className="u15">
              <span className="u16">Search repositories</span>
              <svg
                className="u17"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#8fa5af"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3" />
              </svg>
              <input className="u18" type="text" value={v.q} onChange={v.onQuery} placeholder="Search repositories..." />
            </label>
            <button type="button" className="ghost u19" onClick={v.onSync} disabled={v.syncing}><svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#5eead4"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={sx(v.syncAnim)}
              >
                <path d="M20 11a8 8 0 0 0-14.5-3.5L4 9M4 4v5h5M4 13a8 8 0 0 0 14.5 3.5L20 15M20 20v-5h-5" />
              </svg>{v.syncLabel}</button>
          </section>
          <section className="public-repo-panel" aria-labelledby="public-repo-heading">
            <div className="public-repo-copy">
              <h2 id="public-repo-heading">Add a public repository</h2>
              <p>Paste a GitHub URL to add and index it with your existing sign-in.</p>
            </div>
            <form className="public-repo-form" onSubmit={v.onAddPublic}>
              <label className="public-repo-input-label" htmlFor="public-repository-url">GitHub repository URL</label>
              <input
                id="public-repository-url"
                className="public-repo-input"
                type="url"
                value={v.publicUrl}
                onChange={v.onPublicUrl}
                placeholder="https://github.com/owner/repository"
                autoComplete="url"
                required
              />
              <button type="submit" className="btn public-repo-submit" disabled={!v.canAddPublic}>
                {v.addPublicLabel}
              </button>
            </form>
          </section>
          {v.loading && <div className="card" role="status" style={{ padding: 20, marginBottom: 16 }}>Loading repositories…</div>}
          {v.error && <div className="card" role="alert" style={{ padding: 20, marginBottom: 16 }}>{v.error}</div>}
          <section className="u20">
            <div className="u21">
              <span className="u22">Visibility</span>
              {v.visOpts.map((o: any, i: number) => (
                <Fragment key={i}>
                    <button
                      type="button"
                      onClick={o.pick}
                      aria-pressed={o.pressed}
                      style={sx(`padding:6px 15px; border-radius:99px; border:1px solid ${o.bd}; background:${o.bg}; color:${o.fg}; font:500 12.5px Roboto,sans-serif; cursor:pointer`)}
                    >{o.label}</button>
                </Fragment>
              ))}
            </div>
            <div className="u21">
              <span className="u22">Status</span>
              {v.stOpts.map((o: any, i: number) => (
                <Fragment key={i}>
                    <button
                      type="button"
                      onClick={o.pick}
                      aria-pressed={o.pressed}
                      style={sx(`padding:6px 15px; border-radius:99px; border:1px solid ${o.bd}; background:${o.bg}; color:${o.fg}; font:500 12.5px Roboto,sans-serif; cursor:pointer`)}
                    >{o.label} <span className="u23">{o.count}</span></button>
                </Fragment>
              ))}
            </div>
          </section>
          <section className="u24">
            {v.cards.map((r: any, i: number) => (
              <Fragment key={i}>
                  <article
                    className="card"
                    style={sx(`position:relative; display:flex; flex-direction:column; gap:14px; padding:18px; border-radius:16px; border:1px ${r.bs} ${r.bc}; background:${r.bg}; animation:${r.canim}; overflow:hidden`)}
                  >
                    <div
                      aria-hidden="true"
                      style={sx(`position:absolute; left:0; right:0; top:0; height:2px; background:${r.topLine}`)}
                    ></div>
                    <div className="u25">
                      <div className="u26">
                        <span
                          style={sx(`flex:none; width:38px; height:38px; border-radius:11px; display:flex; align-items:center; justify-content:center; background:${r.tileBg}; color:${r.tileFg}; font:600 13px Poppins,sans-serif`)}
                        >{r.abbr}</span>
                        <div className="u27">
                          <div className="u28">{r.owner}</div>
                          <Link to={`/repositories/${r.id}`} className="nl u29">{r.name}</Link>
                        </div>
                      </div>
                      <span
                        style={sx(`flex:none; display:inline-flex; align-items:center; gap:6px; padding:3px 10px; border-radius:99px; background:${r.pbg}; border:1px solid ${r.pbd}; color:${r.pfg}; font:500 12px Roboto,sans-serif`)}
                      >{r.isReady && (
                          <span className="u30">
                                <span className="u31"></span>
                              </span>
                        )}{r.isIndexing && (
                          <span className="u32"></span>
                        )}{r.isNew && (
                          <i className="u33" />
                        )}{r.isFailed && (
                          <svg
                                className="u34"
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M12 3 2 20h20L12 3zM12 10v4M12 17.5v.01" />
                              </svg>
                        )} {r.statusLabel} </span>
                    </div>
                    <p className="u35">{r.desc}</p>
                    <div className="u36">
                      <span className="u37"><svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#8fa5af"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9" />
                        </svg>{r.branch}</span>
                      <span className="u38"><i style={sx(`width:8px; height:8px; border-radius:50%; background:${r.langColor}`)} />{r.lang}</span>
                      <span className="u39">{r.isPublic && (
                          <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#8fa5af"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <circle cx="12" cy="12" r="9" />
                                <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                              </svg>
                        )}{r.isPrivate && (
                          <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#5eead4"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" />
                              </svg>
                        )} {r.visLabel} </span>
                    </div>
                    <div>
                      <div className="u40">
                        <span style={sx(`color:${r.pcolor}`)}>{r.stepText}</span>
                        <span style={sx(`font-family:'JetBrains Mono',monospace; color:${r.pcolor}`)}>{r.pctText}</span>
                      </div>
                      <div className="u41">
                        <div
                          style={sx(`height:100%; width:${r.pct}%; border-radius:99px; background:${r.barBg}; background-size:${r.barSize}; animation:${r.barAnim}; transition:width .5s linear`)}
                        ></div>
                      </div>
                    </div>
                    <div className="u42">
                      <a className="nl u43" href={r.href} target="_blank" rel="noreferrer" aria-label={`Open ${r.owner}/${r.name} on GitHub`}><svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                        </svg>GitHub</a>
                      <div className="u44">
                        {r.canChat && (
                          <Link to={`/repositories/${r.id}/chat`} className="ghost u45"><svg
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
                                  <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
                                </svg>Chat</Link>
                        )}
                        {r.canChat && (
                          <Link to={`/repositories/${r.id}`} className="btn u46">Open <svg
                                  width="13"
                                  height="13"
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
                        {r.isIndexing && (
                          <Link to={`/repositories/${r.id}`} className="ghost u47">View progress</Link>
                        )}
                        {r.isNew && (
                          <button type="button" className="btn u48" onClick={r.start}><svg
                                  width="13"
                                  height="13"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
                                </svg>Start indexing</button>
                        )}
                        {r.isFailed && (
                          <button type="button" className="btn u49" onClick={r.start}><svg
                                  width="13"
                                  height="13"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d="M20 11a8 8 0 0 0-14.5-3.5L4 9M4 4v5h5" />
                                </svg>Retry</button>
                        )}
                      </div>
                    </div>
                  </article>
              </Fragment>
            ))}
          </section>
          {v.empty && !v.loading && !v.error && (
            <div className="u50">
                  <span className="u51">
                    <svg
                      width="26"
                      height="26"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3" />
                    </svg>
                  </span>
                  <div className="u52">{v.noRepositories ? 'No repositories synced' : 'No repositories match'}</div>
                  {v.noRepositories
                    ? <button type="button" className="ghost u53" onClick={v.onSync} disabled={v.syncing}>{v.syncing ? 'Syncing…' : 'Sync GitHub repositories'}</button>
                    : <button type="button" className="ghost u53" onClick={v.onClear}>Clear filters</button>}
                </div>
          )}
          <p className="u54">Showing {v.shown} of {v.total} repositories</p>
        </main>
      </div>
    </div>
  );
}

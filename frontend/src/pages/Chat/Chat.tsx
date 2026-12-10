import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { sx } from '../../lib/sx';
import './Chat.css';
import { useChat } from './useChat';

export default function Chat() {
  const v: any = useChat();
  return (
    <div className="pg-chat">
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
              <Link to="/repositories" className="nl u12">Repositories</Link>
              <span>/</span>
              <Link to={`/repositories/${v.repo.id}`} className="nl u12">{v.repo.owner}/{v.repo.name}</Link>
              <span>/</span>
              <span className="u13">AI chat</span>
            </div>
            <div className="u14">
              <aside className="u15">
                <div className="u16">Chatting with</div>
                <div className="u17">
                  <span className="u18">{v.repo.name[0].toUpperCase()}</span>
                  <div className="u19">
                    <div className="u20">{v.repo.name}</div>
                    <div className="u21">{v.repo.owner}</div>
                  </div>
                </div>
                <span className="u22"><i className="u23" />Ready</span>
                <div className="u24">
                  <div className="u25">
                    <span className="u12">Language</span>
                    <span className="u13">{v.repo.lang}</span>
                  </div>
                  <div className="u25">
                    <span className="u12">Branch</span>
                    <span className="u26">{v.repo.branch}</span>
                  </div>
                  <div className="u25">
                    <span className="u12">Visibility</span>
                    <span className="u13">{v.repo.vis === 'public' ? 'Public' : 'Private'}</span>
                  </div>
                  <div className="u25">
                    <span className="u12">Indexed chunks</span>
                    <span className="u13">{v.repo.chunks.toLocaleString('en-US')}</span>
                  </div>
                </div>
                <div className="u27">
                  <Link to={`/repositories/${v.repo.id}`} className="ghost u28">Repository details</Link>
                  <a className="ghost u28" href={v.repo.htmlUrl || undefined} target="_blank" rel="noreferrer">Open on GitHub <svg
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
                    </svg></a>
                </div>
              </aside>
              <section className="u29">
                <div className="u30">
                  <div className="u31">
                    <span className="u32">
                      <img className="u33" src="/mascot-head.png" alt="" width="30" height="30" />
                    </span>
                    <h1 className="u34">Ask about {v.repo.name}</h1>
                  </div>
                  <div className="u35">
                    <span className="u36">Repository conversation</span>
                    <button type="button" className="ghost u37" onClick={v.clear}>Clear chat</button>
                  </div>
                </div>
                <div className="u38">
                  {v.repoError && <div className="chat-error" role="alert">{v.repoError}</div>}
                  {v.error && <div className="chat-error" role="alert">{v.error}</div>}
                  {v.typing && (
                    <div className="u39">
                          <span className="u40">
                            <img className="u41" src="/mascot-head.png" alt="" width="32" height="32" />
                          </span>
                          <div className="u42" role="status" aria-label="DevPilot is searching the code">
                            <i className="u43" />
                            <i className="u44" />
                            <i className="u45" />
                            <span className="u46">Searching indexed code…</span>
                          </div>
                        </div>
                  )}
                  {v.msgsRev.map((m: any, i: number) => (
                    <Fragment key={i}>
                        <div className="msg">
                          {m.isUser && (
                            <div className="u47">
                                  <div className="u48">{m.text}</div>
                                </div>
                          )}
                          {m.isAi && (
                            <div className="u39">
                                  <span className="u40">
                                    <img className="u41" src="/mascot-head.png" alt="" width="32" height="32" />
                                  </span>
                                  <div className="u49">
                                    <div className="u50 markdown-body">
                                      <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        components={{
                                          a: ({ href, children, title }) => (
                                            <a href={href} title={title} target="_blank" rel="noopener noreferrer">
                                              {children}
                                            </a>
                                          ),
                                        }}
                                      >
                                        {m.text}
                                      </ReactMarkdown>
                                    </div>
                                    {m.hasCites && (
                                      <div className="u51">
                                            <span className="u16">Sources</span>
                                            {m.cites.map((c: any, i: number) => (
                                              <Fragment key={i}>
                                                  <button
                                                    type="button"
                                                    className="chip"
                                                    onClick={c.pick}
                                                    aria-pressed={c.pressed}
                                                    style={sx(`display:inline-flex; align-items:center; gap:7px; padding:5px 11px; border-radius:9px; border:1px solid ${c.bd}; background:${c.bg}; color:${c.fg}; font:400 12px 'JetBrains Mono',monospace; cursor:pointer`)}
                                                  ><svg
                                                      width="12"
                                                      height="12"
                                                      viewBox="0 0 24 24"
                                                      fill="none"
                                                      stroke="currentColor"
                                                      strokeWidth="2"
                                                      strokeLinecap="round"
                                                      strokeLinejoin="round"
                                                      aria-hidden="true"
                                                    >
                                                      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5zM14 3v5h5" />
                                                    </svg>{c.label}</button>
                                              </Fragment>
                                            ))}
                                          </div>
                                    )}
                                    {m.noCites && (
                                      <div className="u52">No matching code found, so no sources are shown.</div>
                                    )}
                                  </div>
                                </div>
                          )}
                        </div>
                    </Fragment>
                  ))}
                  {v.empty && (
                    <div className="u53">
                          <img className="u54" src="/mascot.png" alt="DevPilot mascot" />
                          <div className="u55">Ask anything about this codebase</div>
                          <div className="u56">Answers cite the files and line numbers they come from.</div>
                        </div>
                  )}
                </div>
                <div className="u57">
                  <div className="u58">
                    {v.suggestions.map((s: any, i: number) => (
                      <Fragment key={i}>
                          <button type="button" className="chip u59" onClick={s.pick}>{s.label}</button>
                      </Fragment>
                    ))}
                  </div>
                  <form className="u60" onSubmit={v.onSubmit}>
                    <input
                      className="u61"
                      type="text"
                      value={v.input}
                      onChange={v.onInput}
                      placeholder={`Ask a question about ${v.repo.name}`}
                      aria-label="Ask a question about this repository"
                     />
                    <button
                      type="submit"
                      className="btn"
                      disabled={v.cantSend}
                      aria-label="Send"
                      style={sx(`flex:none; display:flex; align-items:center; justify-content:center; gap:8px; height:46px; padding:0 20px; border:0; border-radius:13px; background:#14b8c8; color:#03151a; font:500 15px Roboto,sans-serif; cursor:pointer; opacity:${v.sendOpacity}`)}
                    >Send <svg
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
                      </svg></button>
                  </form>
                </div>
              </section>
              <aside className="u62">
                <div className="u63">Code references</div>
                {v.noActive && (
                  <div className="u64">
                        <div>
                          <span className="u65">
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
                              <path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" />
                            </svg>
                          </span>
                          <div className="u66">Select a source on an answer to see the exact code it came from.</div>
                        </div>
                      </div>
                )}
                {v.hasActive && (
                  <div className="u67">
                        <div className="u16">File</div>
                        <div className="u68">{v.aPath}</div>
                        <div className="u69">
                          <span className="u70">Lines {v.aRange}</span>
                        </div>
                        {v.aLanguage && <div className="citation-language">Language · {v.aLanguage}</div>}
                        {v.aUrl && <a className="citation-open-link" href={v.aUrl} target="_blank" rel="noreferrer">Open cited lines on GitHub <span>↗</span></a>}
                        {v.hasOthers && (
                          <>
                              <div className="u76">Other sources in this answer</div>
                              <div className="u77">
                                {v.others.map((o: any, i: number) => (
                                  <Fragment key={i}>
                                      <button type="button" className="chip u78" onClick={o.pick}>
                                        <span className="u79">{o.label}</span>
                                        <svg
                                          width="14"
                                          height="14"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2.2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          aria-hidden="true"
                                        >
                                          <path d="M9 6l6 6-6 6" />
                                        </svg>
                                      </button>
                                  </Fragment>
                                ))}
                              </div>
                          </>
                        )}
                      </div>
                )}
              </aside>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

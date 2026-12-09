import { Link } from 'react-router-dom';
import './Overview.css';

export default function Overview() {
  return (
    <div className="pg-overview">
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
              <Link to="/settings" className="nl u8">Settings</Link>
            </div>
            <Link to="/settings" className="u9" aria-label="Account settings">AD</Link>
          </nav>
          <main className="u10">
            <header className="u11">
              <div>
                <h1 className="u12">Overview</h1>
                <p className="u13">Your DevPilot workspace at a glance</p>
              </div>
              <div className="u14">
                <span className="u15">Sample data</span>
                <Link to="/repositories" className="btn u16">Manage repositories <svg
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
              </div>
            </header>
            <section className="u17">
              <div className="card u18">
                <span className="u19">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5V5a2 2 0 0 1 2-2h14v14H6.5A2.5 2.5 0 0 0 4 19.5z" />
                  </svg>
                </span>
                <div>
                  <div className="u20">7</div>
                  <div className="u21">Connected repositories</div>
                </div>
              </div>
              <div className="card u22">
                <span className="u19">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 3 3 8l9 5 9-5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5" />
                  </svg>
                </span>
                <div>
                  <div className="u20">4</div>
                  <div className="u21">Indexed repositories</div>
                </div>
              </div>
              <div className="card u23">
                <span className="u19">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
                  </svg>
                </span>
                <div>
                  <div className="u20">4</div>
                  <div className="u21">Ready for chat</div>
                </div>
              </div>
              <div className="card u24">
                <span className="u25">
                  <span className="u26"></span>
                </span>
                <div>
                  <div className="u20">1</div>
                  <div className="u21">Currently indexing</div>
                </div>
              </div>
              <div className="card u27">
                <span className="u28">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 3 2 20h20L12 3zM12 10v4M12 17.5v.01" />
                  </svg>
                </span>
                <div>
                  <div className="u20">1</div>
                  <div className="u21">Failed indexing jobs</div>
                </div>
              </div>
            </section>
            <section className="card u29">
              <div className="u30">
                <h2 className="u31">Repository status</h2>
                <div className="u32">
                  <span className="u33"><i className="u34" />Ready 4</span>
                  <span className="u33"><i className="u35" />Indexing 1</span>
                  <span className="u33"><i className="u36" />New 1</span>
                  <span className="u33"><i className="u37" />Failed 1</span>
                </div>
              </div>
              <div className="u38">
                <span className="u39"></span>
                <span className="u40"></span>
                <span className="u41"></span>
                <span className="u42"></span>
              </div>
            </section>
            <section className="u43">
              <div className="card u44">
                <div className="u45">
                  <h2 className="u46">Recently connected</h2>
                  <Link to="/repositories" className="nl u47">View all →</Link>
                </div>
                <div className="row u48">
                  <span className="u49">P</span>
                  <div className="u50">
                    <Link to="/repositories/1" className="nl u51"><span className="u52">acme/</span>payments-api</Link>
                    <div className="u53">Payment processing service with REST API</div>
                  </div>
                  <span className="hide-s u54"><i className="u55" />Java</span>
                  <span className="u56"><i className="u57" />Ready</span>
                  <Link to="/repositories/1/chat" className="ghost u58" aria-label="Open AI chat for acme/payments-api">
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
                    </svg>
                  </Link>
                </div>
                <div className="row u48">
                  <span className="u49">D</span>
                  <div className="u50">
                    <Link to="/repositories/7" className="nl u51"><span className="u52">acme/</span>design-system</Link>
                    <div className="u53">Shared UI components and tokens</div>
                  </div>
                  <span className="hide-s u54"><i className="u59" />TypeScript</span>
                  <span className="u56"><i className="u57" />Ready</span>
                  <Link to="/repositories/7/chat" className="ghost u58" aria-label="Open AI chat for acme/design-system">
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
                    </svg>
                  </Link>
                </div>
                <div className="row u48">
                  <span className="u49">M</span>
                  <div className="u50">
                    <Link to="/repositories/3" className="nl u51"><span className="u52">alex-dev/</span>ml-pipeline</Link>
                    <div className="u53">Training and feature pipelines</div>
                  </div>
                  <span className="hide-s u54"><i className="u60" />Python</span>
                  <span className="u61"><span className="u62"></span>Indexing</span>
                  <span className="u63"></span>
                </div>
                <div className="row u48">
                  <span className="u49">M</span>
                  <div className="u50">
                    <Link to="/repositories/5" className="nl u51"><span className="u52">alex-dev/</span>mobile-app</Link>
                    <div className="u53">Cross-platform mobile client</div>
                  </div>
                  <span className="hide-s u54"><i className="u64" />Kotlin</span>
                  <span className="u65"><i className="u66" />New</span>
                  <span className="u63"></span>
                </div>
              </div>
              <div className="card u67">
                <h2 className="u68">Recent indexing activity</h2>
                <div className="u69">
                  <span className="u70" aria-hidden="true"></span>
                  <div className="u71">
                    <span className="u72">
                      <svg
                        width="15"
                        height="15"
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
                      <div className="u73">payments-api indexed</div>
                      <div className="u74">1,284 chunks · 2h ago</div>
                    </div>
                  </div>
                  <div className="u71">
                    <span className="u75">
                      <span className="u76"></span>
                    </span>
                    <div>
                      <div className="u73">ml-pipeline indexing started</div>
                      <div className="u74">processing files · 12 min ago</div>
                    </div>
                  </div>
                  <div className="u71">
                    <span className="u77">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 3 2 20h20L12 3zM12 10v4M12 17.5v.01" />
                      </svg>
                    </span>
                    <div>
                      <div className="u73">infra-scripts failed</div>
                      <div className="u74">embedding rate limit · 1 day ago</div>
                    </div>
                  </div>
                  <div className="u71">
                    <span className="u72">
                      <svg
                        width="15"
                        height="15"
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
                      <div className="u73">design-system indexed</div>
                      <div className="u74">377 chunks · 2 days ago</div>
                    </div>
                  </div>
                  <div className="u71">
                    <span className="u78">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9" />
                      </svg>
                    </span>
                    <div>
                      <div className="u73">mobile-app connected</div>
                      <div className="u74">ready to index · 3 days ago</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            <section className="u79">
              <Link to="/repositories" className="card lift u80">
                <div className="u81" aria-hidden="true">
                  <span className="u82"></span>
                  <span className="u83"></span>
                  <span className="u84"></span>
                </div>
                <div className="u85">
                  <div className="u86">Repositories</div>
                  <div className="u87">Sync, filter and index your repos</div>
                </div>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#5eead4"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <Link to="/repositories/1/chat" className="card lift u88">
                <div className="u81" aria-hidden="true">
                  <span className="u89"></span>
                  <span className="u90"></span>
                  <span className="u91"></span>
                </div>
                <div className="u85">
                  <div className="u86">AI Chat</div>
                  <div className="u87">Ask a ready repository anything</div>
                </div>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#5eead4"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}

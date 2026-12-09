import { Link } from 'react-router-dom';
import AccountLink from '../../components/AccountLink';
import { useOverview } from './useOverview';
import './Overview.css';

const number = (value: number) => value.toLocaleString('en-US');

export default function Overview() {
  const v = useOverview();
  const { counts } = v;
  const summaries = [
    { value: counts.total, label: 'Connected repositories', icon: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5V5a2 2 0 0 1 2-2h14v14H6.5A2.5 2.5 0 0 0 4 19.5z', cls: 'u18' },
    { value: counts.ready, label: 'Ready repositories', icon: 'M5 12.5l4.5 4.5L19 7.5', cls: 'u22' },
    { value: counts.indexing, label: 'Currently indexing', icon: 'M20 11a8 8 0 0 0-14.5-3.5L4 9M4 4v5h5', cls: 'u23' },
    { value: counts.pending, label: 'Pending indexing', icon: 'M12 3v12M7 11l5 5 5-5M5 21h14', cls: 'u24' },
    { value: counts.failed, label: 'Failed indexing jobs', icon: 'M12 3 2 20h20L12 3zM12 10v4M12 17.5v.01', cls: 'u27' },
  ];
  const jobs = v.repos.filter((repo) => repo.status === 'indexing' || repo.status === 'failed');
  const firstReady = v.repos.find((repo) => repo.status === 'ready');

  return (
    <div className="pg-overview">
      <div className="u1">
        <div className="u2">
          <nav className="u3">
            <Link to="/" className="u4"><span className="u5"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" /></svg></span>DevPilot</Link>
            <div className="u6">
              <Link to="/overview" className="nl u8">Overview</Link>
              <Link to="/repositories" className="nl u7">Repositories</Link>
              <Link to="/settings" className="nl u7">Settings</Link>
            </div>
            <AccountLink className="u9" />
          </nav>
          <main className="u10">
            <header className="u11">
              <div>
                <h1 className="u12">Overview</h1>
                <p className="u13">Your DevPilot workspace at a glance</p>
              </div>
              <div className="u14">
                <Link to="/repositories" className="btn u16">Manage repositories <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link>
              </div>
            </header>

            {v.error && <div className="card u29" role="alert">{v.error} <button type="button" className="ghost" onClick={() => { void v.refresh(); }}>Try again</button></div>}
            {v.loading && <div className="card u29" role="status">Loading your repositories…</div>}

            {!v.loading && !v.error && <>
              <section className="u17" aria-label="Repository totals">
                {summaries.map((item) => (
                  <div className={`card ${item.cls}`} key={item.label}>
                    <span className="u19"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={item.icon} /></svg></span>
                    <div><div className="u20">{number(item.value)}</div><div className="u21">{item.label}</div></div>
                  </div>
                ))}
              </section>

              <section className="card u29">
                <div className="u30">
                  <h2 className="u31">Repository status</h2>
                  <div className="u32">
                    <span className="u33"><i className="u34" />Ready {number(counts.ready)}</span>
                    <span className="u33"><i className="u35" />Indexing {number(counts.indexing)}</span>
                    <span className="u33"><i className="u36" />Pending {number(counts.pending)}</span>
                    <span className="u33"><i className="u37" />Failed {number(counts.failed)}</span>
                  </div>
                </div>
                <div className="u38" role="img" aria-label={`${counts.ready} ready, ${counts.indexing} indexing, ${counts.pending} pending, ${counts.failed} failed`}>
                  <span className="u39" style={{ flex: `0 0 ${counts.total ? counts.ready / counts.total * 100 : 0}%` }} />
                  <span className="u40" style={{ flex: `0 0 ${counts.total ? counts.indexing / counts.total * 100 : 0}%` }} />
                  <span className="u41" style={{ flex: `0 0 ${counts.total ? counts.pending / counts.total * 100 : 0}%` }} />
                  <span className="u42" style={{ flex: `0 0 ${counts.total ? counts.failed / counts.total * 100 : 0}%` }} />
                </div>
              </section>

              <section className="u43">
                <div className="card u44">
                  <div className="u45"><h2 className="u46">Repositories</h2><Link to="/repositories" className="nl u47">View all →</Link></div>
                  {v.repos.slice(0, 5).map((repo) => (
                    <div className="row u48" key={repo.id}>
                      <span className="u49">{repo.name.slice(0, 1).toUpperCase()}</span>
                      <div className="u50">
                        <Link to={`/repositories/${repo.id}`} className="nl u51"><span className="u52">{repo.owner}/</span>{repo.name}</Link>
                        <div className="u53">{repo.description || 'No description provided.'}</div>
                      </div>
                      <span className="hide-s u54"><i className="u55" />{repo.language || 'Not specified'}</span>
                      <span className={repo.status === 'failed' ? 'u65' : repo.status === 'indexing' ? 'u61' : 'u56'}>
                        {repo.status === 'indexing' && <span className="u62" />}
                        {repo.status === 'failed' && <i className="u66" />}
                        {repo.indexStatus === 'PENDING' ? 'Pending' : repo.indexStatus[0] + repo.indexStatus.slice(1).toLowerCase()}
                      </span>
                    </div>
                  ))}
                  {v.repos.length === 0 && <p className="u53">No repositories yet. Sync your GitHub repositories to get started.</p>}
                </div>

                <div className="card u67">
                  <h2 className="u68">Indexing status</h2>
                  <div className="u69">
                    {jobs.map((repo) => (
                      <Link to={`/repositories/${repo.id}`} className="u71" key={repo.id}>
                        <span className={repo.status === 'failed' ? 'u77' : 'u75'} aria-hidden="true">
                          {repo.status === 'indexing' ? <span className="u76" /> : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 2 20h20L12 3zM12 10v4M12 17.5v.01" /></svg>}
                        </span>
                        <div>
                          <div className="u73">{repo.fullName} · {repo.status === 'indexing' ? 'Indexing' : 'Failed'}</div>
                          <div className="u74">{repo.status === 'indexing'
                            ? `${number(repo.indexingFilesProcessed)} of ${number(repo.indexingFilesTotal)} files this run · ${number(repo.chunkCount)} indexed chunks`
                            : repo.errorMessage || 'Indexing failed'}</div>
                        </div>
                      </Link>
                    ))}
                    {jobs.length === 0 && <p className="u74">No repositories are indexing or have failed.</p>}
                  </div>
                </div>
              </section>

              <section className="u79">
                <Link to="/repositories" className="card lift u80">
                  <div className="u81" aria-hidden="true"><span className="u82" /><span className="u83" /><span className="u84" /></div>
                  <div className="u85"><div className="u86">Repositories</div><div className="u87">Sync, filter and index your repos</div></div>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5eead4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </Link>
                <Link to={firstReady ? `/repositories/${firstReady.id}/chat` : '/repositories'} className="card lift u88">
                  <div className="u81" aria-hidden="true"><span className="u89" /><span className="u90" /><span className="u91" /></div>
                  <div className="u85"><div className="u86">AI Chat</div><div className="u87">{firstReady ? `Open ${firstReady.fullName}` : 'Index a repository to continue'}</div></div>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5eead4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </Link>
              </section>
            </>}
          </main>
        </div>
      </div>
    </div>
  );
}


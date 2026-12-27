import { useEffect, useMemo, useState } from 'react'
import './App.css'

const text = {
  en: {
    product: 'Wastewise', productSub: 'Community intelligence', overview: 'Overview',
    communities: 'Communities', alerts: 'Alerts', prototype: 'GREATER NOIDA WASTE INTELLIGENCE',
    demoMode: 'Synthetic demo data', title: 'Community waste overview',
    subtitle: 'A clear view of collection records across Greater Noida.',
    connected: 'Database connected', disconnected: 'Database unavailable', loading: 'Loading database summary…',
    retry: 'Try again', errorTitle: 'Could not load the dashboard data',
    errorText: 'Check that Flask and PostgreSQL are running, then try again.',
    totalWaste: 'Recorded municipal waste', totalWasteNote: 'across the four required streams',
    coverage: 'Community coverage', coverageNote: 'Phase-I target: 12 communities',
    specialRecords: 'Industrial + e-waste records', records: 'records',
    alertsOpen: 'Open alerts', fromDemo: 'All figures below use synthetic sample data.',
    streamTitle: 'Waste by stream', streamSubtitle: 'Recorded quantity and sample count',
    kg: 'kg', coverageTitle: 'Community coverage',
    coverageSubtitle: 'Named communities and operational units',
    communityDetail: 'Community breakdown',
    communityDetailSubtitle: 'Municipal waste totals for the selected community',
    chooseCommunity: 'Choose a community',
    communityRecordCount: 'Municipal records',
    industrialTitle: 'Industrial waste', ewasteTitle: 'E-waste',
    sampleRecords: 'synthetic records', alertTitle: 'Alert centre',
    alertSubtitle: 'Examples for interface development', anomaly: 'Anomaly',
    overflow: 'Overflow', open: 'Open', noAlerts: 'No alerts in the current data.',
    dataNotes: 'Data notes',
    dataNotesText: 'This prototype uses generated sample values. They are not measured municipal totals, live industrial quantities, or model predictions.',
    spatialNote: 'Map coordinates are schematic demo points, not official community boundaries.',
    liveData: 'Live database summary', refresh: 'Refresh', updated: 'Updated',
    residential: 'Residential', industrial: 'Industrial', mixed: 'Mixed',
    syntheticTag: 'SYNTHETIC', noStreamData: 'No stream records available.',
    footer: 'Community Waste Analytics · Greater Noida',
    analysisEyebrow: 'ANALYTICS OVERVIEW',
    analyticsTitle: 'Model and spatial analysis', trendTitle: 'Daily recorded quantity',
    trendSubtitle: 'Synthetic sample history · kilograms per day', forecastTitle: '7-day forecast comparison',
    forecastSubtitle: 'ARIMA–LSTM ensemble against a last-7-day mean baseline',
    forecastUnavailable: 'Not enough daily records yet. Run the synthetic history SQL from the README.',
    hotspotTitle: 'Spatial clusters', hotspotSubtitle: 'PostGIS DBSCAN over sample coordinates',
    cluster: 'Cluster', sites: 'records', anomalyPreview: 'Isolation Forest review',
    anomalySubtitle: 'Candidate points for review; not confirmed incidents',
    noAnomalies: 'No candidate anomalies in the current sample.',
    mapDisclaimer: 'Clusters use schematic demo points, not official boundaries or live hotspot locations.',
    compositionTitle: 'Share by waste stream', compositionSubtitle: 'Share of the recorded synthetic sample total',
    communityRankingTitle: 'Highest recorded communities', communityRankingSubtitle: 'Combined municipal streams · synthetic kg',
  },
  hi: {
    product: 'वेस्टवाइज़', productSub: 'समुदाय डेटा', overview: 'अवलोकन',
    communities: 'समुदाय', alerts: 'अलर्ट', prototype: 'ग्रेटर नोएडा वेस्ट इंटेलिजेंस',
    demoMode: 'सिंथेटिक डेमो डेटा', title: 'समुदाय कचरा अवलोकन',
    subtitle: 'ग्रेटर नोएडा के संग्रह रिकॉर्ड का सरल दृश्य।',
    connected: 'डेटाबेस जुड़ा है', disconnected: 'डेटाबेस उपलब्ध नहीं', loading: 'डेटाबेस सारांश लोड हो रहा है…',
    retry: 'फिर कोशिश करें', errorTitle: 'डैशबोर्ड डेटा लोड नहीं हुआ',
    errorText: 'Flask और PostgreSQL चालू होने की जाँच करें, फिर दोबारा प्रयास करें।',
    totalWaste: 'दर्ज नगर कचरा', totalWasteNote: 'चार आवश्यक श्रेणियों में',
    coverage: 'समुदाय कवरेज', coverageNote: 'चरण I लक्ष्य: 12 समुदाय',
    specialRecords: 'औद्योगिक + ई-कचरा रिकॉर्ड', records: 'रिकॉर्ड',
    alertsOpen: 'खुले अलर्ट', fromDemo: 'नीचे दिए गए सभी आँकड़े सिंथेटिक नमूना डेटा हैं।',
    streamTitle: 'श्रेणी अनुसार कचरा', streamSubtitle: 'दर्ज मात्रा और नमूना रिकॉर्ड',
    kg: 'किग्रा', coverageTitle: 'समुदाय कवरेज',
    coverageSubtitle: 'नामित समुदाय और परिचालन इकाइयाँ',
    communityDetail: 'समुदाय विवरण',
    communityDetailSubtitle: 'चुने गए समुदाय में नगर कचरे की मात्रा',
    chooseCommunity: 'समुदाय चुनें',
    communityRecordCount: 'नगर रिकॉर्ड',
    industrialTitle: 'औद्योगिक कचरा', ewasteTitle: 'ई-कचरा',
    sampleRecords: 'सिंथेटिक रिकॉर्ड', alertTitle: 'अलर्ट केंद्र',
    alertSubtitle: 'इंटरफ़ेस के उदाहरण', anomaly: 'असामान्यता',
    overflow: 'ओवरफ्लो', open: 'खुला', noAlerts: 'मौजूदा डेटा में कोई अलर्ट नहीं।',
    dataNotes: 'डेटा संबंधी जानकारी',
    dataNotesText: 'इस प्रोटोटाइप में बनाए गए नमूना मान हैं। ये वास्तविक नगर आँकड़े, लाइव औद्योगिक मात्रा या मॉडल की भविष्यवाणियाँ नहीं हैं।',
    spatialNote: 'मानचित्र बिंदु डेमो के लिए हैं, आधिकारिक समुदाय सीमाएँ नहीं।',
    liveData: 'लाइव डेटाबेस सारांश', refresh: 'रीफ़्रेश', updated: 'अपडेट',
    residential: 'आवासीय', industrial: 'औद्योगिक', mixed: 'मिश्रित',
    syntheticTag: 'सिंथेटिक', noStreamData: 'कोई श्रेणी रिकॉर्ड उपलब्ध नहीं।',
    footer: 'समुदाय कचरा विश्लेषण · ग्रेटर नोएडा',
    analysisEyebrow: 'डेटा विश्लेषण',
    analyticsTitle: 'मॉडल और स्थानिक विश्लेषण', trendTitle: 'दैनिक दर्ज मात्रा',
    trendSubtitle: 'सिंथेटिक नमूना इतिहास · किलोग्राम प्रति दिन', forecastTitle: '7-दिवसीय पूर्वानुमान तुलना',
    forecastSubtitle: 'ARIMA–LSTM मॉडल और पिछले 7-दिन के औसत की तुलना',
    forecastUnavailable: 'पर्याप्त दैनिक रिकॉर्ड नहीं हैं। README में दिया सिंथेटिक इतिहास SQL चलाएँ।',
    hotspotTitle: 'स्थानिक क्लस्टर', hotspotSubtitle: 'नमूना निर्देशांकों पर PostGIS DBSCAN',
    cluster: 'क्लस्टर', sites: 'रिकॉर्ड', anomalyPreview: 'Isolation Forest समीक्षा',
    anomalySubtitle: 'समीक्षा हेतु संभावित बिंदु; पुष्ट घटनाएँ नहीं',
    noAnomalies: 'मौजूदा नमूने में कोई संभावित असामान्यता नहीं।',
    mapDisclaimer: 'क्लस्टर डेमो निर्देशांकों पर हैं, आधिकारिक सीमा या लाइव हॉटस्पॉट नहीं।',
    compositionTitle: 'कचरा श्रेणी का हिस्सा', compositionSubtitle: 'दर्ज सिंथेटिक नमूना कुल में हिस्सा',
    communityRankingTitle: 'सबसे अधिक दर्ज समुदाय', communityRankingSubtitle: 'कुल नगर श्रेणियाँ · सिंथेटिक किग्रा',
  },
}
const streamLabels = {
  en: { wet: 'Wet', dry: 'Dry', sanitary: 'Sanitary', 'special-care': 'Special-care' },
  hi: { wet: 'गीला', dry: 'सूखा', sanitary: 'स्वच्छता', 'special-care': 'विशेष देखभाल' },
}
const streamColors = { wet: 'stream-wet', dry: 'stream-dry', sanitary: 'stream-sanitary', 'special-care': 'stream-special' }

function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M20 5.5c-6.6 0-12 5.1-12 11.5 0 8.2 12 17.5 12 17.5s12-9.3 12-17.5c0-6.4-5.4-11.5-12-11.5Z" fill="currentColor" /><path d="M20 26V13m0 7c-3.4 0-5.7-1.8-6.4-4.7 3.7-.1 5.9 1.5 6.4 4.7Zm0 3c3.4 0 5.7-1.8 6.4-4.7-3.7-.1-5.9 1.5-6.4 4.7Z" stroke="#F8FAF7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
}
function MetricIcon({ kind }) {
  const paths = {
    weight: <><path d="M8 7h8l2 13H6L8 7Z" /><path d="M10 7a2 2 0 1 1 4 0M10 12h4" /></>,
    place: <><path d="M18 10c0 5-6 10-6 10s-6-5-6-10a6 6 0 1 1 12 0Z" /><circle cx="12" cy="10" r="2" /></>,
    leaf: <><path d="M19 5c-8 0-13 3-13 9a5 5 0 0 0 5 5c6 0 9-6 8-14Z" /><path d="M7 18c2-4 5-6 9-8" /></>,
    bell: <><path d="M18 15H6l1.5-2V9a4.5 4.5 0 0 1 9 0v4l1.5 2Z" /><path d="M10 18a2 2 0 0 0 4 0" /></>,
  }
  return <svg className="metric-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>
}
function MetricCard({ icon, label, value, note, tone }) {
  return <article className="metric-card"><div className={'metric-icon-wrap ' + tone}><MetricIcon kind={icon} /></div><p className="metric-label">{label}</p><div className="metric-value">{value}</div><p className="metric-note">{note}</p></article>
}
function TrendChart({ rows }) {
  const width = 720
  const height = 210
  const values = rows.map((row) => Number(row.total_kg || 0))
  const min = Math.min(...values)
  const max = Math.max(...values)
  const spread = Math.max(max - min, 1)
  const points = values.map((value, index) => ({
    x: 8 + (index / Math.max(values.length - 1, 1)) * (width - 16),
    y: 12 + ((max - value) / spread) * (height - 40),
  }))
  const line = points.map((point, index) => `${index ? 'L' : 'M'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ')
  const area = `${line} L ${width - 8} ${height - 22} L 8 ${height - 22} Z`
  return <div className="trend-chart-wrap"><div className="trend-chart-summary"><strong>{Math.round(max).toLocaleString('en-IN')} kg</strong><span>peak sample day · {rows.length} days</span></div><svg className="trend-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Daily synthetic sample quantity varies from ${Math.round(min)} to ${Math.round(max)} kilograms`} preserveAspectRatio="none"><defs><linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#31a77a" stopOpacity=".2" /><stop offset="100%" stopColor="#31a77a" stopOpacity="0" /></linearGradient></defs><path d={`M 8 ${height - 22} H ${width - 8}`} stroke="#edf1ee" strokeWidth="1" /><path d={area} fill="url(#trend-fill)" /><path d={line} fill="none" stroke="#258b69" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg><div className="trend-axis"><span>{rows[0]?.date}</span><span>{rows[Math.floor(rows.length / 2)]?.date}</span><span>{rows[rows.length - 1]?.date}</span></div></div>
}

function App() {
  const [language, setLanguage] = useState('en')
  const [summary, setSummary] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [selectedCommunityId, setSelectedCommunityId] = useState('')
  const t = text[language]
  const connectionLabel = loading ? t.loading : error ? t.disconnected : t.connected

  useEffect(() => {
    const controller = new AbortController()
    async function loadSummary() {
      setLoading(true)
      setError(false)
      try {
        const response = await fetch('/api/summary', { signal: controller.signal, cache: 'no-store' })
        if (!response.ok) throw new Error('Summary request failed')
        setSummary(await response.json())
        setLastUpdated(new Date())
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError(true)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    loadSummary()
    return () => controller.abort()
  }, [reloadKey])

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/analytics', { signal: controller.signal, cache: 'no-store' })
      .then((response) => { if (!response.ok) throw new Error('Analytics unavailable'); return response.json() })
      .then(setAnalytics)
      .catch((requestError) => { if (requestError.name !== 'AbortError') setAnalytics(null) })
    return () => controller.abort()
  }, [reloadKey])

  const metrics = useMemo(() => {
    const streams = summary?.waste_by_stream ?? []
    const totalWaste = streams.reduce((sum, row) => sum + Number(row.total_kg || 0), 0)
    const totalRecords = streams.reduce((sum, row) => sum + Number(row.record_count || 0), 0)
    const alertRows = summary?.alerts ?? []
    const openAlerts = alertRows.reduce((sum, row) => sum + (row.status === 'open' ? Number(row.alert_count) : 0), 0)
    const extraRecords = Number(summary?.industrial_waste?.record_count || 0) + Number(summary?.ewaste?.record_count || 0)
    return { totalWaste, totalRecords, openAlerts, extraRecords }
  }, [summary])

  const number = (value) => new Intl.NumberFormat(language === 'hi' ? 'hi-IN' : 'en-IN').format(value)
  const kg = (value) => number(Math.round(value)) + ' ' + t.kg
  const streamRows = summary?.waste_by_stream ?? []
  const communities = summary?.communities ?? []
  const communityWaste = summary?.community_waste ?? []
  const selectedCommunity = communityWaste.find((row) => row.community_id === Number(selectedCommunityId)) || communityWaste[0]
  const selectedStreamRows = selectedCommunity ? [
    { stream: 'wet', total_kg: selectedCommunity.wet_kg, record_count: selectedCommunity.wet_record_count },
    { stream: 'dry', total_kg: selectedCommunity.dry_kg, record_count: selectedCommunity.dry_record_count },
    { stream: 'sanitary', total_kg: selectedCommunity.sanitary_kg, record_count: selectedCommunity.sanitary_record_count },
    { stream: 'special-care', total_kg: selectedCommunity.special_care_kg, record_count: selectedCommunity.special_care_record_count },
  ] : []
  const selectedCommunityTotal = selectedStreamRows.reduce((sum, row) => sum + Number(row.total_kg || 0), 0)
  const communityRanking = communityWaste.map((community) => ({
    ...community,
    total_kg: Number(community.wet_kg || 0) + Number(community.dry_kg || 0) + Number(community.sanitary_kg || 0) + Number(community.special_care_kg || 0),
  })).sort((a, b) => b.total_kg - a.total_kg).slice(0, 6)
  const rankingMax = Math.max(...communityRanking.map((row) => row.total_kg), 1)
  let compositionCursor = 0
  const compositionSegments = streamRows.map((row) => {
    const start = compositionCursor
    compositionCursor += metrics.totalWaste ? (Number(row.total_kg || 0) / metrics.totalWaste) * 100 : 0
    const color = { wet: '#45ad82', dry: '#dfb150', sanitary: '#7a91d0', 'special-care': '#cb7fa2' }[row.stream] || '#aab7b0'
    return `${color} ${start.toFixed(2)}% ${compositionCursor.toFixed(2)}%`
  })
  const compositionStyle = { background: compositionSegments.length ? `conic-gradient(${compositionSegments.join(', ')})` : '#edf1ee' }
  const alerts = summary?.alerts ?? []
  const maxStream = Math.max(...streamRows.map((row) => Number(row.total_kg || 0)), 1)
  const typeLabel = (type) => t[type] || type

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label={t.product}><BrandMark /><span className="brand-copy"><strong>{t.product}</strong><small>{t.productSub}</small></span></a>
        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#overview"><span className="nav-icon">⌂</span>{t.overview}</a>
          <a className="nav-link" href="#community-detail"><span className="nav-icon">◫</span>{t.communities}<span className="nav-count">{communities.length || '—'}</span></a>
          <a className="nav-link" href="#alerts"><span className="nav-icon">◉</span>{t.alerts}<span className="nav-count alert-count">{metrics.openAlerts || '0'}</span></a>
          <a className="nav-link" href="#analysis"><span className="nav-icon">⌁</span>{language === 'hi' ? 'विश्लेषण' : 'Analysis'}</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-project-card"><span className="project-dot" /><div><strong>{t.prototype}</strong><small>Greater Noida</small></div></div>
          <div className="sidebar-footer"><span className="avatar">GN</span><span><strong>Waste analytics</strong><small>Local prototype</small></span></div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{t.overview}</strong></div>
          <div className="topbar-actions">
            <span className={'connection-pill ' + (error ? 'connection-offline' : '')}><i />{connectionLabel}</span>
            <div className="language-toggle" role="group" aria-label="Language">
              <button className={language === 'en' ? 'selected' : ''} onClick={() => setLanguage('en')} aria-pressed={language === 'en'}>EN</button>
              <button className={language === 'hi' ? 'selected' : ''} onClick={() => setLanguage('hi')} aria-pressed={language === 'hi'}>हि</button>
            </div>
            <span className="user-avatar" title="Greater Noida">GN</span>
          </div>
        </header>

        <div className="page-wrap">
          <section className="page-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" />{t.prototype}</div><h1>{t.title}</h1><p className="page-subtitle">{t.subtitle}</p></div>
            <div className="heading-actions"><span className="data-mode"><span className="mode-dot" />{t.demoMode}</span><button className="refresh-button" onClick={() => setReloadKey((key) => key + 1)} disabled={loading}><span className={loading ? 'refresh-symbol spinning' : 'refresh-symbol'}>↻</span>{t.refresh}</button></div>
          </section>

          <div className="synthetic-banner" role="note"><span className="banner-icon">i</span><span><strong>{t.syntheticTag}</strong> {t.dataNotesText}</span>{lastUpdated && <span className="updated-at">{t.updated} {lastUpdated.toLocaleTimeString(language === 'hi' ? 'hi-IN' : 'en-IN', { hour: '2-digit', minute: '2-digit' })}</span>}</div>
          {error && <div className="error-banner" role="alert"><div><strong>{t.errorTitle}</strong><p>{t.errorText}</p></div><button onClick={() => setReloadKey((key) => key + 1)}>{t.retry}</button></div>}

          <section className="metric-grid" aria-label="Summary metrics">
            <MetricCard icon="weight" tone="mint" label={t.totalWaste} value={loading && !summary ? '—' : kg(metrics.totalWaste)} note={t.totalWasteNote} />
            <MetricCard icon="place" tone="blue" label={t.coverage} value={loading && !summary ? '—' : number(communities.length) + ' / 12'} note={t.coverageNote} />
            <MetricCard icon="leaf" tone="amber" label={t.specialRecords} value={loading && !summary ? '—' : number(metrics.extraRecords)} note={t.sampleRecords} />
            <MetricCard icon="bell" tone="rose" label={t.alertsOpen} value={loading && !summary ? '—' : number(metrics.openAlerts)} note={t.alertSubtitle} />
          </section>

          <div className="content-grid">
            <section className="panel stream-panel" aria-labelledby="streams-heading">
              <div className="panel-heading"><div><h2 id="streams-heading">{t.streamTitle}</h2><p>{t.streamSubtitle}</p></div><span className="panel-total">{number(metrics.totalRecords)} {t.records}</span></div>
              <div className="stream-list">
                {streamRows.length ? streamRows.map((row) => {
                  const amount = Number(row.total_kg || 0)
                  const percentage = metrics.totalWaste ? Math.round((amount / metrics.totalWaste) * 100) : 0
                  return <div className="stream-row" key={row.stream}><div className="stream-row-top"><div className="stream-name"><span className={'stream-dot ' + (streamColors[row.stream] || '')} /><strong>{streamLabels[language][row.stream] || row.stream}</strong></div><div className="stream-amount"><strong>{kg(amount)}</strong><span>{percentage}%</span></div></div><div className="progress-track"><div className={'progress-fill ' + (streamColors[row.stream] || '')} style={{ width: Math.min((amount / maxStream) * 100, 100) + '%' }} /></div><div className="stream-row-bottom"><span>{number(row.record_count)} {t.records}</span><span>{number(row.synthetic_record_count)} {t.syntheticTag.toLowerCase()}</span></div></div>
                }) : <p className="empty-state">{loading ? t.loading : t.noStreamData}</p>}
              </div>
              <div className="stream-footnote"><span className="footnote-mark">↗</span>{t.fromDemo}</div>
            </section>

            <section className="panel insight-panel" aria-labelledby="notes-heading">
              <div className="insight-topline"><span className="insight-symbol">✳</span><span>{t.liveData}</span></div>
              <h2 id="notes-heading">{t.dataNotes}</h2><p>{t.dataNotesText}</p>
              <div className="insight-divider" />
              <div className="insight-stat"><span>{t.communities}</span><strong>{number(communities.length)} <small>/ 12</small></strong></div>
              <div className="coverage-track"><div style={{ width: Math.min((communities.length / 12) * 100, 100) + '%' }} /></div>
              <p className="spatial-note"><span>⌖</span>{t.spatialNote}</p>
            </section>
          </div>

          <div className="comparison-grid">
            <section className="panel comparison-panel">
              <div className="panel-heading"><div><h2>{t.compositionTitle}</h2><p>{t.compositionSubtitle}</p></div></div>
              <div className="composition-layout"><div className="composition-donut" style={compositionStyle} role="img" aria-label={t.compositionTitle}><div><strong>{Math.round(metrics.totalWaste).toLocaleString('en-IN')}</strong><small>{t.kg}</small></div></div><div className="composition-legend">{streamRows.map((row) => <div className="composition-legend-row" key={row.stream}><span className={'stream-dot ' + (streamColors[row.stream] || '')} /><span>{streamLabels[language][row.stream] || row.stream}</span><strong>{metrics.totalWaste ? Math.round((Number(row.total_kg || 0) / metrics.totalWaste) * 100) : 0}%</strong></div>)}</div></div>
            </section>
            <section className="panel comparison-panel">
              <div className="panel-heading"><div><h2>{t.communityRankingTitle}</h2><p>{t.communityRankingSubtitle}</p></div><span className="synthetic-mini">{t.syntheticTag}</span></div>
              <div className="ranking-list">{communityRanking.map((community, index) => <div className="ranking-row" key={community.community_id}><span className="ranking-number">{index + 1}</span><div className="ranking-main"><div><strong>{community.name}</strong><span>{kg(community.total_kg)}</span></div><div className="progress-track"><div className="ranking-fill" style={{ width: `${(community.total_kg / rankingMax) * 100}%` }} /></div></div></div>)}{!communityRanking.length && <p className="empty-state">{loading ? t.loading : t.noStreamData}</p>}</div>
            </section>
          </div>

          <section className="analytics-section" id="analysis" aria-labelledby="analysis-heading">
            <div className="analytics-section-heading"><div><div className="eyebrow"><span className="eyebrow-line" />{t.analysisEyebrow}</div><h2 id="analysis-heading">{t.analyticsTitle}</h2></div><span className="synthetic-mini">{t.syntheticTag}</span></div>
            <div className="analytics-grid">
              <section className="panel analytics-panel trend-panel">
                <div className="panel-heading"><div><h2>{t.trendTitle}</h2><p>{t.trendSubtitle}</p></div></div>
                {analytics?.daily_history?.length > 1 ? <TrendChart rows={analytics.daily_history} /> : <p className="empty-state">{t.forecastUnavailable}</p>}
              </section>
              <section className="panel analytics-panel forecast-panel">
                <div className="panel-heading"><div><h2>{t.forecastTitle}</h2><p>{t.forecastSubtitle}</p></div></div>
                {analytics?.forecasts?.length ? <div className="forecast-list">{analytics.forecasts.map((item) => {
                  const forecastAverage = item.forecast.length ? item.forecast.reduce((sum, point) => sum + point.kg, 0) / item.forecast.length : null
                  return <div className="forecast-row" key={item.stream}><div className="forecast-row-title"><span className={'stream-dot ' + (streamColors[item.stream] || '')} /><strong>{streamLabels[language][item.stream] || item.stream}</strong><small>{item.model_status === 'ok' ? item.method : t.forecastUnavailable}</small></div><div className="forecast-values"><span>ARIMA–LSTM avg <strong>{forecastAverage === null ? '—' : kg(forecastAverage)}</strong></span><span>7-day mean <strong>{kg(item.baseline_kg_per_day)}</strong></span></div>{item.model_status === 'ok' && <div className="mape-note">7-day holdout MAPE (synthetic): ARIMA {number(item.arima_mape_pct)}% · baseline {number(item.baseline_mape_pct)}%</div>}</div>
                })}</div> : <p className="empty-state">{t.forecastUnavailable}</p>}
              </section>
              <section className="panel analytics-panel anomaly-panel">
                <div className="panel-heading"><div><h2>{t.anomalyPreview}</h2><p>{t.anomalySubtitle}</p></div><span className="alert-total">{number(analytics?.anomalies?.length || 0)}</span></div>
                <div className="candidate-list">{(analytics?.anomalies || []).slice(0, 5).map((item) => <div className="candidate-row" key={item.stream + item.date}><span className="alert-icon alert-anomaly">↗</span><div><strong>{streamLabels[language][item.stream] || item.stream}</strong><small>{item.date} · {kg(item.quantity_kg)}</small></div><span className="candidate-score">{item.score}</span></div>)}{!analytics?.anomalies?.length && <p className="empty-state">{t.noAnomalies}</p>}</div>
              </section>
              <section className="panel analytics-panel hotspot-panel">
                <div className="panel-heading"><div><h2>{t.hotspotTitle}</h2><p>{t.hotspotSubtitle}</p></div><span className="count-badge">{number(analytics?.hotspots?.length || 0)}</span></div>
                <div className="hotspot-list">{(analytics?.hotspots || []).slice(0, 5).map((item) => <div className="hotspot-row" key={item.cluster_id}><span className="hotspot-rank">{number(item.cluster_id + 1)}</span><div><strong>{t.cluster} {number(item.cluster_id + 1)}</strong><small>{number(item.community_count)} {t.communities} · {number(item.record_count)} {t.sites}</small></div><b>{kg(Number(item.total_kg))}</b></div>)}{!analytics?.hotspots?.length && <p className="empty-state">{t.forecastUnavailable}</p>}</div>
                <p className="map-disclaimer">{t.mapDisclaimer}</p>
              </section>
            </div>
          </section>

          <section className="panel community-detail-panel" id="community-detail" aria-labelledby="community-detail-heading">
            <div className="panel-heading community-detail-heading">
              <div><h2 id="community-detail-heading">{t.communityDetail}</h2><p>{t.communityDetailSubtitle}</p></div>
              <label className="community-select-wrap">
                <span>{t.chooseCommunity}</span>
                <select value={selectedCommunity ? selectedCommunity.community_id : ''} onChange={(event) => setSelectedCommunityId(Number(event.target.value))} disabled={!communityWaste.length}>
                  {communityWaste.map((community) => <option key={community.community_id} value={community.community_id}>{community.name}</option>)}
                </select>
              </label>
            </div>
            {selectedCommunity ? <>
              <div className="community-profile-meta">
                <span className={'type-badge type-' + selectedCommunity.area_type}>{typeLabel(selectedCommunity.area_type)}</span>
                <span>{number(selectedCommunity.record_count)} {t.communityRecordCount}</span>
                <strong>{kg(selectedCommunityTotal)}</strong>
              </div>
              <div className="selected-stream-grid">
                {selectedStreamRows.map((row) => <article className="selected-stream-card" key={row.stream}>
                  <span className={'stream-dot ' + (streamColors[row.stream] || '')} />
                  <span className="selected-stream-name">{streamLabels[language][row.stream] || row.stream}</span>
                  <strong>{kg(Number(row.total_kg || 0))}</strong>
                  <small>{number(row.record_count)} {t.records}</small>
                </article>)}
              </div>
            </> : <p className="empty-state">{loading ? t.loading : t.noStreamData}</p>}
          </section>

          <div className="lower-grid">
            <section className="panel coverage-panel" id="coverage" aria-labelledby="coverage-heading">
              <div className="panel-heading"><div><h2 id="coverage-heading">{t.coverageTitle}</h2><p>{t.coverageSubtitle}</p></div><span className="count-badge">{number(communities.length)}</span></div>
              <div className="community-list">
                {communities.map((community) => <div className="community-row" key={community.community_id}><span className="community-initial">{community.name.slice(0, 1)}</span><strong>{community.name}</strong><span className={'type-badge type-' + community.area_type}>{typeLabel(community.area_type)}</span></div>)}
                {!communities.length && <p className="empty-state">{loading ? t.loading : '—'}</p>}
              </div>
            </section>
            <div className="right-stack">
              <section className="panel operations-panel" aria-label={t.industrialTitle + ' and ' + t.ewasteTitle}>
                <div className="panel-heading compact-heading"><div><h2>{t.specialRecords}</h2><p>{t.fromDemo}</p></div><span className="synthetic-mini">{t.syntheticTag}</span></div>
                <div className="operation-metrics">
                  <div className="operation-item"><span className="operation-icon industrial-icon">IN</span><div><p>{t.industrialTitle}</p><strong>{number(summary?.industrial_waste?.record_count || 0)} <small>{t.records}</small></strong><span>{kg(Number(summary?.industrial_waste?.total_kg || 0))}</span></div></div>
                  <div className="operation-item"><span className="operation-icon ewaste-icon">E+</span><div><p>{t.ewasteTitle}</p><strong>{number(summary?.ewaste?.record_count || 0)} <small>{t.records}</small></strong><span>{kg(Number(summary?.ewaste?.total_kg || 0))}</span></div></div>
                </div>
              </section>
              <section className="panel alerts-panel" id="alerts" aria-labelledby="alerts-heading">
                <div className="panel-heading compact-heading"><div><h2 id="alerts-heading">{t.alertTitle}</h2><p>{t.alertSubtitle}</p></div><span className="alert-total">{number(metrics.openAlerts)}</span></div>
                <div className="alert-list">
                  {alerts.map((alert) => <div className="alert-row" key={alert.alert_type + '-' + alert.status}><span className={'alert-icon alert-' + alert.alert_type}>{alert.alert_type === 'overflow' ? '!' : '↗'}</span><div><strong>{t[alert.alert_type] || alert.alert_type}</strong><small>{t[alert.status] || alert.status} · {t.syntheticTag.toLowerCase()}</small></div><span className="alert-row-count">{number(alert.alert_count)}</span></div>)}
                  {!alerts.length && <p className="empty-state">{t.noAlerts}</p>}
                </div>
              </section>
            </div>
          </div>
          <footer className="page-footer"><span>{t.footer}</span><span className={error ? 'footer-offline' : ''}><i />{connectionLabel}</span></footer>
        </div>
      </main>
    </div>
  )
}
export default App


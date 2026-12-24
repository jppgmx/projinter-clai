import { Link } from 'react-router-dom'
export function MetricaCard({ to, valor, rotulo, icone: Icone }){return(<Link to={to} className="clai-metric"><Icone aria-hidden="true" className="clai-metric-icon" /><div className="min-w-0"><span className="clai-metric-value">{valor}</span><span className="clai-metric-label">{rotulo}</span></div></Link>)}

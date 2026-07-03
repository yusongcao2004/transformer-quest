import { useI18n } from '../lib/i18n';

interface AttentionLinksProps {
  active: boolean;
}

export function AttentionLinks({ active }: AttentionLinksProps) {
  const { t } = useI18n();
  return (
    <svg className="h-28 w-full" viewBox="0 0 560 120" role="img" aria-label="Query Key Value attention link">
      <defs>
        <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill={active ? '#7BDFF2' : '#64748B'} />
        </marker>
      </defs>
      <circle cx="90" cy="60" r="26" fill="rgba(123,223,242,0.14)" stroke="#7BDFF2" />
      <text x="90" y="65" textAnchor="middle" fill="#FFFFFF" fontSize="14">it / Q</text>
      <circle cx="470" cy="60" r="32" fill={active ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.07)'} stroke={active ? '#34D399' : '#94A3B8'} />
      <text x="470" y="56" textAnchor="middle" fill="#FFFFFF" fontSize="14">battery</text>
      <text x="470" y="75" textAnchor="middle" fill="#CBD5E1" fontSize="12">K / V</text>
      <path
        d="M118 58 C230 10, 335 10, 438 55"
        fill="none"
        stroke={active ? '#7BDFF2' : '#64748B'}
        strokeWidth={active ? 6 : 2}
        strokeLinecap="round"
        markerEnd="url(#arrow)"
        opacity={active ? 0.95 : 0.45}
      />
      <text x="280" y="28" textAnchor="middle" fill={active ? '#7BDFF2' : '#94A3B8'} fontSize="13">
        {t('Key match strength → Value flows back', 'Key 匹配强度 → Value 回传')}
      </text>
    </svg>
  );
}

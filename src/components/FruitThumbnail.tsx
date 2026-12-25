import { useEffect, useState } from 'react';
import type { FruitModelConfig } from '../types';

interface FruitThumbnailProps {
  name: string;
  imageUrl?: string;
  heroBg: string;
  heroBgSecondary?: string;
  model3d: FruitModelConfig;
  className?: string;
}

/**
 * Renders the crisp photorealistic studio image for fruits,
 * with automatic fallback to bespoke editorial shaded SVG studio fruit art
 * if any image fails to load.
 */
export function FruitThumbnail({
  name,
  imageUrl,
  heroBg,
  heroBgSecondary,
  model3d,
  className = '',
}: FruitThumbnailProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  if (imageUrl && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden ${className}`}
        style={{ backgroundColor: heroBg }}
      >
        <img
          src={imageUrl}
          alt={name}
          loading="lazy"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="pointer-events-none h-full w-full select-none object-cover object-center transition-transform duration-500"
        />
      </div>
    );
  }

  const bg = heroBgSecondary
    ? `radial-gradient(circle at 30% 28%, ${heroBg} 0%, ${heroBgSecondary} 100%)`
    : heroBg;

  const p = model3d.primaryColor;
  const s = model3d.secondaryColor ?? p;
  const leaf = model3d.leafColor ?? '#2E6A2D';
  const uid = name.replace(/[^a-z0-9]/gi, '').toLowerCase();

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: bg }}
    >
      <svg
        viewBox="0 0 120 120"
        className="h-[78%] w-[78%] drop-shadow-[0_12px_16px_rgba(0,0,0,0.22)]"
        aria-label={name}
      >
        <defs>
          <radialGradient id={`g-${uid}`} cx="36%" cy="32%" r="72%">
            <stop offset="0%" stopColor={s} stopOpacity="0.98" />
            <stop offset="55%" stopColor={p} stopOpacity="1" />
            <stop offset="100%" stopColor="#120906" stopOpacity="0.48" />
          </radialGradient>
          <radialGradient id={`hl-${uid}`} cx="35%" cy="28%" r="40%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="60" cy="100" rx="28" ry="6" fill="rgba(0,0,0,0.2)" />

        {model3d.type === 'mango' && (
          <g>
            <path d="M58 24 C59 18, 63 14, 68 13" stroke="#4D371B" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M60 22 C76 16, 88 22, 92 31 C78 32, 68 28, 60 22 Z" fill={leaf} />
            <path
              d="M58 25 C84 26, 94 56, 82 82 C73 98, 49 101, 36 86 C26 73, 30 42, 46 29 C50 26, 54 25, 58 25 Z"
              fill={`url(#g-${uid})`}
            />
            <ellipse cx="52" cy="46" rx="14" ry="20" transform="rotate(-18 52 46)" fill={`url(#hl-${uid})`} />
          </g>
        )}

        {(model3d.type === 'apple' || model3d.type === 'plum' || model3d.type === 'peach') && (
          <g>
            <path d="M60 28 C61 19, 64 15, 69 12" stroke="#4E3520" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M62 24 C74 16, 86 20, 88 28 C78 32, 68 29, 62 24 Z" fill={leaf} />
            <path
              d="M60 32 C42 22, 24 38, 26 64 C28 88, 44 100, 56 96 C59 95, 61 95, 64 96 C76 100, 92 88, 94 64 C96 38, 78 22, 60 32 Z"
              fill={`url(#g-${uid})`}
            />
            <ellipse cx="46" cy="52" rx="11" ry="18" transform="rotate(-22 46 52)" fill={`url(#hl-${uid})`} />
          </g>
        )}

        {(model3d.type === 'pear' || model3d.type === 'fig' || model3d.type === 'avocado') && (
          <g>
            <path d="M60 22 C60 15, 62 11, 66 9" stroke="#4E3520" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M61 19 C72 13, 81 17, 83 24 C74 26, 66 24, 61 19 Z" fill={leaf} />
            <path
              d="M60 22 C70 22, 74 38, 80 54 C88 74, 84 96, 60 98 C36 96, 32 74, 40 54 C46 38, 50 22, 60 22 Z"
              fill={`url(#g-${uid})`}
            />
            <ellipse cx="50" cy="64" rx="10" ry="18" transform="rotate(-12 50 64)" fill={`url(#hl-${uid})`} />
          </g>
        )}

        {model3d.type === 'pomegranate' && (
          <g>
            <path d="M51 28 L49 16 L56 22 L60 14 L64 22 L71 16 L69 28 Z" fill="#7C1A1D" />
            <circle cx="60" cy="63" r="35" fill={`url(#g-${uid})`} />
            <ellipse cx="46" cy="50" rx="13" ry="18" transform="rotate(-24 46 50)" fill={`url(#hl-${uid})`} />
          </g>
        )}

        {model3d.type === 'watermelon' && (
          <g>
            <ellipse cx="60" cy="62" rx="42" ry="34" fill={`url(#g-${uid})`} />
            <path d="M35 36 Q42 62 35 88 M50 29 Q56 62 50 95 M68 29 Q62 62 68 95 M84 36 Q78 62 84 88" stroke={s} strokeWidth="4.5" fill="none" opacity="0.65" strokeLinecap="round" />
            <ellipse cx="45" cy="48" rx="16" ry="10" transform="rotate(-18 45 48)" fill={`url(#hl-${uid})`} />
          </g>
        )}

        {model3d.type === 'grapes' && (
          <g>
            <path d="M60 24 C60 16, 65 13, 72 12" stroke="#4D371B" strokeWidth="3" fill="none" />
            <path d="M62 20 C76 14, 88 20, 88 28 C76 30, 68 26, 62 20 Z" fill={leaf} />
            {[
              [44, 42], [60, 42], [76, 42],
              [38, 56], [52, 56], [68, 56], [82, 56],
              [46, 70], [60, 70], [74, 70],
              [53, 83], [67, 83],
              [60, 94],
            ].map(([cx, cy], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="10.5" fill={`url(#g-${uid})`} />
                <circle cx={cx - 3.2} cy={cy - 3.2} r="3.2" fill="rgba(255,255,255,0.34)" />
              </g>
            ))}
          </g>
        )}

        {model3d.type === 'jamun' && (
          <g>
            {[
              [48, 48, -14], [70, 50, 12], [56, 68, -6], [76, 72, 18], [42, 74, -22], [62, 86, 6],
            ].map(([cx, cy, rot], i) => (
              <g key={i} transform={`rotate(${rot} ${cx} ${cy})`}>
                <ellipse cx={cx} cy={cy} rx="12" ry="16" fill={`url(#g-${uid})`} />
                <ellipse cx={cx - 4} cy={cy - 5} rx="3" ry="5" fill="rgba(255,255,255,0.28)" />
              </g>
            ))}
          </g>
        )}

        {model3d.type === 'dragon_fruit' && (
          <g>
            <ellipse cx="60" cy="64" rx="28" ry="34" fill={`url(#g-${uid})`} />
            <path d="M36 46 C22 44, 18 32, 26 28 C32 34, 38 40, 42 48 Z" fill={s} />
            <path d="M84 46 C98 44, 102 32, 94 28 C88 34, 82 40, 78 48 Z" fill={s} />
            <path d="M60 30 C52 16, 60 10, 68 18 C66 24, 62 28, 60 30 Z" fill={s} />
            <path d="M32 68 C20 68, 16 58, 24 54 C30 60, 34 64, 36 72 Z" fill={p} stroke={s} strokeWidth="2" />
            <path d="M88 68 C100 68, 104 58, 96 54 C90 60, 86 64, 84 72 Z" fill={p} stroke={s} strokeWidth="2" />
            <ellipse cx="48" cy="52" rx="10" ry="16" transform="rotate(-14 48 52)" fill={`url(#hl-${uid})`} />
          </g>
        )}

        {model3d.type === 'custard_apple' && (
          <g>
            <path d="M60 26 C60 18, 64 14, 68 13" stroke="#533D20" strokeWidth="3" fill="none" />
            {[
              [48, 44], [60, 42], [72, 44],
              [38, 58], [52, 58], [68, 58], [82, 58],
              [42, 74], [58, 76], [74, 74],
              [52, 88], [66, 88],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="13.5" fill={`url(#g-${uid})`} stroke={s} strokeWidth="1.5" />
            ))}
          </g>
        )}

        {model3d.type === 'coconut' && (
          <g>
            <path d="M60 22 C86 30, 96 58, 86 84 C76 98, 44 98, 34 84 C24 58, 34 30, 60 22 Z" fill={`url(#g-${uid})`} />
            <polygon points="46,32 60,18 74,32" fill={s} />
            <ellipse cx="48" cy="58" rx="10" ry="20" transform="rotate(-10 48 58)" fill={`url(#hl-${uid})`} />
          </g>
        )}

        {model3d.type === 'jackfruit' && (
          <g>
            <path d="M60 20 L60 10" stroke="#4D3B1D" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="60" cy="60" rx="31" ry="40" fill={`url(#g-${uid})`} />
            <circle cx="48" cy="48" r="2.5" fill={s} opacity="0.6" />
            <circle cx="62" cy="42" r="2.5" fill={s} opacity="0.6" />
            <circle cx="72" cy="54" r="2.5" fill={s} opacity="0.6" />
            <circle cx="48" cy="68" r="2.5" fill={s} opacity="0.6" />
            <circle cx="64" cy="66" r="2.5" fill={s} opacity="0.6" />
            <circle cx="56" cy="82" r="2.5" fill={s} opacity="0.6" />
            <ellipse cx="46" cy="48" rx="11" ry="18" transform="rotate(-14 46 48)" fill={`url(#hl-${uid})`} />
          </g>
        )}

        {![
          'mango',
          'apple',
          'plum',
          'peach',
          'pear',
          'fig',
          'avocado',
          'pomegranate',
          'watermelon',
          'grapes',
          'jamun',
          'dragon_fruit',
          'custard_apple',
          'coconut',
          'jackfruit',
        ].includes(model3d.type) && (
          <g>
            {model3d.type !== 'kiwi' && model3d.type !== 'chikoo' && (
              <>
                <path d="M60 26 C61 18, 65 14, 70 13" stroke="#4E381F" strokeWidth="2.8" fill="none" />
                <path d="M62 24 C74 16, 86 22, 86 29 C76 31, 68 28, 62 24 Z" fill={leaf} />
              </>
            )}
            <ellipse
              cx="60"
              cy="62"
              rx={model3d.type === 'papaya' ? 28 : 34}
              ry={model3d.type === 'papaya' ? 38 : 35}
              fill={`url(#g-${uid})`}
            />
            <ellipse cx="47" cy="48" rx="12" ry="16" transform="rotate(-22 47 48)" fill={`url(#hl-${uid})`} />
          </g>
        )}
      </svg>
    </div>
  );
}

import { useState } from 'react';
import type { Recipe } from '../types/recipe';
import { DISH_VISUAL_THEMES, RECIPE_PHOTOS, type DishPalette } from '../utils/recipeImages';

interface RecipeVisualProps {
  recipe: Recipe;
  className?: string;
  aspectClass?: string;
}

function DishMotifIllustration({ recipe, theme }: { recipe: Recipe; theme: DishPalette }) {
  const { bg, accent, secondary, plate, motif } = theme;

  return (
    <div
      className="relative w-full h-full overflow-hidden flex items-center justify-center select-none"
      style={{ backgroundColor: bg }}
      role="img"
      aria-label={`${recipe.name} editorial culinary illustration`}
    >
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        aria-hidden="true"
      >
        {/* Subtle editorial grid & frame */}
        <rect x="0" y="0" width="400" height="300" fill={bg} />
        <rect
          x="16"
          y="16"
          width="368"
          height="268"
          fill="none"
          stroke="#342A29"
          strokeOpacity="0.12"
          strokeWidth="1"
        />

        {/* Soft tablecloth diagonal shadow */}
        <path d="M0 240 L400 185 L400 300 L0 300 Z" fill="#342A29" fillOpacity="0.04" />

        {/* Ceramic plate / serving dish base */}
        <ellipse cx="204" cy="154" rx="108" ry="86" fill="#342A29" fillOpacity="0.06" />
        <circle cx="200" cy="148" r="96" fill={plate} stroke="#342A29" strokeOpacity="0.16" strokeWidth="1.5" />
        <circle cx="200" cy="148" r="82" fill="none" stroke="#E8D4B7" strokeWidth="1.5" />

        {/* Dish-specific culinary composition */}
        {motif === 'dosa' && (
          <g>
            <path
              d="M115 162 Q200 105 288 148 Q208 192 115 162 Z"
              fill={accent}
              fillOpacity="0.9"
              stroke="#342A29"
              strokeOpacity="0.25"
            />
            <path d="M138 158 Q202 128 265 148" fill="none" stroke="#FAF6F0" strokeOpacity="0.45" strokeWidth="1.5" />
            <circle cx="152" cy="115" r="18" fill={plate} stroke="#342A29" strokeOpacity="0.2" />
            <circle cx="152" cy="115" r="12" fill={secondary} fillOpacity="0.7" />
            <circle cx="242" cy="115" r="18" fill={plate} stroke="#342A29" strokeOpacity="0.2" />
            <circle cx="242" cy="115" r="12" fill="#C95A3A" fillOpacity="0.85" />
          </g>
        )}

        {motif === 'pizza' && (
          <g>
            <circle cx="200" cy="148" r="74" fill="#D9A86C" />
            <circle cx="200" cy="148" r="64" fill={accent} />
            <circle cx="176" cy="130" r="13" fill="#FAF6F0" />
            <circle cx="222" cy="136" r="14" fill="#FAF6F0" />
            <circle cx="192" cy="168" r="15" fill="#FAF6F0" />
            <circle cx="225" cy="170" r="11" fill="#FAF6F0" />
            <ellipse cx="188" cy="146" rx="10" ry="5" transform="rotate(-25 188 146)" fill={secondary} />
            <ellipse cx="215" cy="154" rx="10" ry="5" transform="rotate(30 215 154)" fill={secondary} />
            <ellipse cx="172" cy="156" rx="9" ry="4.5" transform="rotate(15 172 156)" fill={secondary} />
            <line x1="136" y1="148" x2="264" y2="148" stroke="#342A29" strokeOpacity="0.14" strokeWidth="1" />
            <line x1="200" y1="84" x2="200" y2="212" stroke="#342A29" strokeOpacity="0.14" strokeWidth="1" />
          </g>
        )}

        {motif === 'sushi' && (
          <g>
            <rect x="122" y="108" width="156" height="82" rx="6" fill="#2F2928" />
            {[155, 200, 245].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="149" r="18" fill={accent} />
                <circle cx={cx} cy="149" r="14" fill="#FAF6F0" />
                <circle cx={cx - 3} cy="147" r="4" fill="#638A4C" />
                <circle cx={cx + 3} cy="151" r="4" fill={secondary} />
              </g>
            ))}
            <line x1="128" y1="214" x2="275" y2="204" stroke="#702C3C" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="128" y1="224" x2="275" y2="212" stroke="#702C3C" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {motif === 'tacos' && (
          <g>
            <path d="M136 168 A44 40 0 0 1 224 168 Z" fill="#DFB26A" stroke="#342A29" strokeOpacity="0.2" />
            <path d="M180 176 A44 40 0 0 1 268 176 Z" fill="#E8BE76" stroke="#342A29" strokeOpacity="0.2" />
            <circle cx="176" cy="142" r="9" fill={accent} />
            <circle cx="192" cy="138" r="8" fill={secondary} />
            <circle cx="218" cy="148" r="10" fill={accent} />
            <circle cx="235" cy="144" r="9" fill={secondary} />
            <path d="M138 188 Q152 178 164 192 Z" fill="#7CA04E" />
          </g>
        )}

        {motif === 'salad' && (
          <g>
            <circle cx="200" cy="148" r="66" fill="#F2F4EF" stroke="#342A29" strokeOpacity="0.15" />
            <circle cx="176" cy="134" r="16" fill="#C94B38" />
            <circle cx="222" cy="136" r="15" fill="#C94B38" />
            <circle cx="188" cy="166" r="16" fill={secondary} />
            <circle cx="218" cy="164" r="14" fill={secondary} />
            <rect x="184" y="132" width="34" height="26" rx="2" fill="#FFFFFF" stroke="#342A29" strokeOpacity="0.15" />
            <circle cx="164" cy="154" r="7" fill="#342A29" />
            <circle cx="232" cy="150" r="7" fill="#342A29" />
            <circle cx="204" cy="122" r="6" fill="#342A29" />
          </g>
        )}

        {motif === 'pancakes' && (
          <g>
            <ellipse cx="200" cy="176" rx="54" ry="18" fill="#C48947" />
            <ellipse cx="200" cy="160" rx="54" ry="18" fill="#CE9553" />
            <ellipse cx="200" cy="144" rx="54" ry="18" fill="#D8A261" />
            <ellipse cx="200" cy="128" rx="52" ry="16" fill="#E1B071" />
            <rect x="188" y="114" width="24" height="12" rx="2" fill="#F6D98B" />
            <path d="M174 128 Q186 155 182 178" fill="none" stroke="#8F4C1E" strokeWidth="4" strokeLinecap="round" />
            <circle cx="226" cy="120" r="6" fill={secondary} />
            <circle cx="216" cy="116" r="5" fill={secondary} />
          </g>
        )}

        {motif === 'hummus' && (
          <g>
            <circle cx="200" cy="148" r="58" fill="#EAD7B3" />
            <path d="M164 148 Q195 124 226 146 Q195 170 164 148" fill="none" stroke="#D9BA82" strokeWidth="4" />
            <circle cx="200" cy="148" r="16" fill="#C89F49" fillOpacity="0.45" />
            <circle cx="195" cy="146" r="3" fill={secondary} />
            <circle cx="204" cy="151" r="3" fill={secondary} />
            <polygon points="122,190 158,176 148,208" fill="#DFBE8B" stroke="#342A29" strokeOpacity="0.18" />
            <polygon points="244,180 278,194 252,208" fill="#DFBE8B" stroke="#342A29" strokeOpacity="0.18" />
          </g>
        )}

        {motif === 'idli' && (
          <g>
            <circle cx="174" cy="136" r="24" fill="#FCFBF7" stroke="#342A29" strokeOpacity="0.15" />
            <circle cx="226" cy="136" r="24" fill="#FCFBF7" stroke="#342A29" strokeOpacity="0.15" />
            <circle cx="178" cy="176" r="22" fill="#FCFBF7" stroke="#342A29" strokeOpacity="0.15" />
            <circle cx="228" cy="172" r="22" fill={accent} />
            <circle cx="228" cy="172" r="16" fill="#D4742E" />
            <circle cx="226" cy="168" r="2.5" fill="#342A29" />
            <ellipse cx="233" cy="175" rx="4" ry="2" fill={secondary} />
          </g>
        )}

        {motif === 'paratha' && (
          <g>
            <circle cx="200" cy="148" r="64" fill="#D7A15B" stroke="#342A29" strokeOpacity="0.18" />
            <circle cx="182" cy="132" r="12" fill="#9A5B25" fillOpacity="0.35" />
            <circle cx="224" cy="158" r="15" fill="#9A5B25" fillOpacity="0.3" />
            <circle cx="188" cy="172" r="10" fill="#9A5B25" fillOpacity="0.35" />
            <rect x="190" y="138" width="22" height="16" rx="2" fill="#F8E29D" />
            <circle cx="255" cy="108" r="16" fill={plate} stroke="#342A29" strokeOpacity="0.2" />
            <circle cx="255" cy="108" r="11" fill="#F7F2E7" />
          </g>
        )}

        {motif === 'lasagna' && (
          <g>
            <rect x="140" y="106" width="120" height="84" rx="8" fill="#FAF6F0" stroke="#342A29" strokeOpacity="0.25" />
            <rect x="150" y="116" width="100" height="64" rx="4" fill={accent} />
            <path d="M150 136 Q175 130 200 136 T250 136" fill="none" stroke="#F6E5B8" strokeWidth="6" />
            <path d="M150 156 Q175 150 200 156 T250 156" fill="none" stroke="#F6E5B8" strokeWidth="6" />
            <ellipse cx="200" cy="146" rx="10" ry="5" fill={secondary} />
          </g>
        )}

        {(motif === 'curry' || motif === 'greens' || motif === 'dal' || motif === 'chole' || motif === 'rice' || motif === 'pasta' || motif === 'brownies') && (
          <g>
            <circle cx="200" cy="148" r="64" fill={accent} fillOpacity="0.92" />
            <circle cx="200" cy="148" r="52" fill="none" stroke="#FAF6F0" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="6 6" />
            {motif === 'greens' && (
              <>
                <rect x="174" y="128" width="18" height="18" rx="2" fill="#FAF6F0" />
                <rect x="206" y="132" width="18" height="18" rx="2" fill="#FAF6F0" />
                <rect x="188" y="156" width="18" height="18" rx="2" fill="#FAF6F0" />
              </>
            )}
            {motif === 'curry' && (
              <>
                <circle cx="182" cy="138" r="9" fill={secondary} fillOpacity="0.85" />
                <circle cx="216" cy="146" r="10" fill={secondary} fillOpacity="0.85" />
                <circle cx="196" cy="166" r="8" fill={secondary} fillOpacity="0.85" />
                <path d="M174 146 Q200 124 224 148" fill="none" stroke="#FAF6F0" strokeWidth="3" strokeLinecap="round" />
              </>
            )}
            {motif === 'dal' && (
              <>
                <path d="M172 146 Q188 128 206 146 T232 144" fill="none" stroke={secondary} strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="186" cy="154" r="3" fill="#342A29" />
                <circle cx="212" cy="138" r="3" fill="#342A29" />
                <circle cx="204" cy="162" r="3" fill="#342A29" />
              </>
            )}
            {motif === 'chole' && (
              <>
                <circle cx="178" cy="140" r="7" fill={secondary} />
                <circle cx="198" cy="134" r="7" fill={secondary} />
                <circle cx="216" cy="148" r="7" fill={secondary} />
                <circle cx="188" cy="160" r="7" fill={secondary} />
                <circle cx="208" cy="164" r="7" fill={secondary} />
                <ellipse cx="256" cy="112" rx="24" ry="18" fill="#E6BA72" stroke="#342A29" strokeOpacity="0.2" />
              </>
            )}
            {motif === 'rice' && (
              <>
                {Array.from({ length: 14 }).map((_, i) => {
                  const angle = (i * Math.PI * 2) / 14;
                  const rx = 200 + Math.cos(angle) * 32;
                  const ry = 148 + Math.sin(angle) * 28;
                  return (
                    <ellipse
                      key={i}
                      cx={rx}
                      cy={ry}
                      rx="6"
                      ry="2.4"
                      transform={`rotate(${i * 28} ${rx} ${ry})`}
                      fill="#FAF6F0"
                      fillOpacity="0.85"
                    />
                  );
                })}
                <circle cx="200" cy="148" r="14" fill={secondary} fillOpacity="0.75" />
              </>
            )}
          </g>
        )}

        {/* Quiet corner botanical sprig */}
        <path
          d="M342 252 Q330 228 312 216"
          fill="none"
          stroke="#342A29"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />
        <ellipse cx="322" cy="228" rx="6" ry="3" transform="rotate(-35 322 228)" fill={secondary} fillOpacity="0.45" />
        <ellipse cx="332" cy="238" rx="6" ry="3" transform="rotate(20 332 238)" fill={secondary} fillOpacity="0.45" />
      </svg>

      {/* Subtle magazine index label */}
      <span className="absolute bottom-3 left-4 text-[11px] tracking-[0.16em] uppercase font-medium text-[#342A29]/65">
        {recipe.cuisine}
      </span>
    </div>
  );
}

export function RecipeVisual({ recipe, className = '', aspectClass = 'aspect-[4/3]' }: RecipeVisualProps) {
  const photoUrl = RECIPE_PHOTOS[recipe.slug];
  const [imgError, setImgError] = useState(false);
  const theme = DISH_VISUAL_THEMES[recipe.slug] ?? {
    bg: '#F4EAE0',
    accent: '#702C3C',
    secondary: '#E8D4B7',
    plate: '#FAF6F0',
    motif: 'curry',
  };

  return (
    <div className={`relative overflow-hidden bg-[#F2EAE0] ${aspectClass} ${className}`}>
      {photoUrl && !imgError ? (
        <img
          src={photoUrl}
          alt={recipe.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <DishMotifIllustration recipe={recipe} theme={theme} />
      )}
    </div>
  );
}

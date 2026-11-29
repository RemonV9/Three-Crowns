import type { ProductId } from '../../data/buildings';

export function ResourceIcon({ id, size = 20, x, y }: { id: ProductId; size?: number; x?: number; y?: number }) {
  const common = { width: size, height: size, x, y, viewBox: '0 0 24 24', className: 'res-icon', 'aria-hidden': true };
  switch (id) {
    case 'rice':
      return (
        <svg {...common}>
          <path d="M3 12 H21 A9 8 0 0 1 3 12 Z" fill="#a8563a" stroke="#5a2a1a" strokeWidth="1" />
          <path d="M5 12 C5 6 19 6 19 12 Z" fill="#f6f1e4" stroke="#c9bfa6" strokeWidth="0.8" />
          <path d="M6 18 H18" stroke="#5a2a1a" strokeWidth="1" />
        </svg>
      );
    case 'timber':
      return (
        <svg {...common}>
          <rect x="3" y="8" width="18" height="9" rx="4.5" fill="#9a6a3a" stroke="#4a2e16" strokeWidth="1" />
          <ellipse cx="18" cy="12.5" rx="3.2" ry="4.5" fill="#e3b77a" stroke="#4a2e16" strokeWidth="1" />
          <ellipse cx="18" cy="12.5" rx="1.4" ry="2" fill="none" stroke="#9a6a3a" strokeWidth="0.8" />
        </svg>
      );
    case 'iron':
      return (
        <svg {...common}>
          <path d="M4 16 L7 9 H17 L20 16 Z" fill="#9aa6b2" stroke="#4a525c" strokeWidth="1" />
          <path d="M7 9 H17 L15.5 12 H8.5 Z" fill="#cfd8e0" />
        </svg>
      );
    case 'gold':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" fill="#f2c94c" stroke="#9c7f3c" strokeWidth="1.2" />
          <rect x="9.5" y="9.5" width="5" height="5" fill="#9c7f3c" />
          <circle cx="12" cy="12" r="6.2" fill="none" stroke="#fff3b0" strokeWidth="0.8" opacity="0.7" />
        </svg>
      );
    case 'gifts':
      return (
        <svg {...common}>
          <rect x="4" y="10" width="16" height="11" rx="1.5" fill="#d9608a" stroke="#7a1f40" strokeWidth="1" />
          <rect x="3" y="7" width="18" height="4" rx="1" fill="#f28ab0" stroke="#7a1f40" strokeWidth="1" />
          <rect x="10.8" y="7" width="2.4" height="14" fill="#ffd45a" />
          <path d="M12 7 C9 3 5 4 7 7 Z M12 7 C15 3 19 4 17 7 Z" fill="#ffd45a" stroke="#9c7f3c" strokeWidth="0.8" />
        </svg>
      );
    case 'seals':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="3" fill="#b8322a" stroke="#e8c26a" strokeWidth="1.6" />
          <path d="M8 8 H16 M12 8 V16 M8 12 H16 M9 16 H15" stroke="#f4ead8" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
}

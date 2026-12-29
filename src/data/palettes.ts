/**
 * Exact theme tokens from Unyra's src/styles/theme.css and THEME_SWATCH
 * (src/lib/appearance.ts). Used for the live palette playground.
 */
export interface PaletteToken {
  id: string
  labelZh: string
  labelEn: string
  paper: string
  deep: string
  card: string
  ink: string
  inkStrong: string
  inkSoft: string
  accent: string
  dark?: boolean
}

export const PALETTES: PaletteToken[] = [
  { id: 'light', labelZh: '浅色', labelEn: 'Light', paper: '#f5f2eb', deep: '#eee9dd', card: '#fcfbf7', ink: '#2e2a25', inkStrong: '#1f1b17', inkSoft: '#6e665b', accent: '#a8432f' },
  { id: 'dark', labelZh: '深色', labelEn: 'Dark', paper: '#17150f', deep: '#120f0b', card: '#1e1b16', ink: '#e6e0d4', inkStrong: '#f6f2ea', inkSoft: '#a89e90', accent: '#d0705a', dark: true },
  { id: 'sepia', labelZh: '暖纸', labelEn: 'Warm paper', paper: '#f2ead7', deep: '#e9dcbd', card: '#faf4e6', ink: '#443a2b', inkStrong: '#2e2618', inkSoft: '#7d6f56', accent: '#a8432f' },
  { id: 'amber', labelZh: '琥珀', labelEn: 'Amber', paper: '#faf0e3', deep: '#f4e4cf', card: '#fef9f2', ink: '#453426', inkStrong: '#2f2318', inkSoft: '#85705c', accent: '#c56a2e' },
  { id: 'pink', labelZh: '樱花粉', labelEn: 'Sakura pink', paper: '#fbf3f4', deep: '#f6e9ec', card: '#fffdfd', ink: '#45323c', inkStrong: '#32212b', inkSoft: '#8a6b78', accent: '#cf5787' },
  { id: 'blue', labelZh: '静谧蓝', labelEn: 'Calm blue', paper: '#eef3f7', deep: '#e4ebf2', card: '#fafcfd', ink: '#2c3a47', inkStrong: '#1b2a37', inkSoft: '#5e7285', accent: '#3d6da6' },
  { id: 'green', labelZh: '清新绿', labelEn: 'Fresh green', paper: '#f1f6ee', deep: '#e7efe2', card: '#fafcf6', ink: '#2e3c2f', inkStrong: '#1d2c1f', inkSoft: '#5e7460', accent: '#4f8f45' },
  { id: 'purple', labelZh: '雾紫', labelEn: 'Misty purple', paper: '#f2f0f6', deep: '#e9e5f0', card: '#fbfafd', ink: '#383243', inkStrong: '#251f31', inkSoft: '#6f6680', accent: '#7e5fb5' },
  { id: 'white', labelZh: '纯白', labelEn: 'Pure white', paper: '#ffffff', deep: '#f5f5f6', card: '#ffffff', ink: '#26262a', inkStrong: '#0f0f11', inkSoft: '#6c6c72', accent: '#a8432f' },
  { id: 'graphite', labelZh: '石墨', labelEn: 'Graphite', paper: '#1b1b1d', deep: '#141416', card: '#232326', ink: '#d9d9dc', inkStrong: '#f4f4f6', inkSoft: '#a4a4aa', accent: '#c96a58', dark: true },
  { id: 'navy', labelZh: '夜航蓝', labelEn: 'Night navy', paper: '#10141f', deep: '#0c0f18', card: '#181d2b', ink: '#ccd6e4', inkStrong: '#e8eef7', inkSoft: '#8b99ad', accent: '#6f9ed6', dark: true },
  { id: 'contrast', labelZh: '高对比', labelEn: 'High contrast', paper: '#000000', deep: '#000000', card: '#08080a', ink: '#ffffff', inkStrong: '#ffffff', inkSoft: '#d4d4d8', accent: '#f2654a', dark: true },
  { id: 'black', labelZh: '纯黑', labelEn: 'Pure black', paper: '#000000', deep: '#050505', card: '#131316', ink: '#e7e7ea', inkStrong: '#ffffff', inkSoft: '#9c9ca3', accent: '#d0705a', dark: true },
  { id: 'cyber', labelZh: 'Cyber', labelEn: 'Cyber', paper: '#0b0e14', deep: '#080a11', card: '#131824', ink: '#c6d9df', inkStrong: '#eafcff', inkSoft: '#7f95a3', accent: '#00d6e8', dark: true },
]

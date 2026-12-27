// Иконки без зашитого цвета: цвет подхватывается из CSS через currentColor.
// Заливочные иконки (fill) красятся через `fill`,
// контурные (stroke) — через `stroke`. Разруливается обычным CSS, пример:
//
//   .icon        { fill: currentColor; }
//   .icon.stroke { fill: none; stroke: currentColor; }
//
// либо просто вставляйте в элемент с color="..." — currentColor возьмёт его сам.

class Icons {
  static get(name) {
    return Icons.list[name] || '';
  }
}

// Общие атрибуты контурных иконок: без цвета внутри — цвет приходит снаружи.
const STROKE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

Icons.list = {
  close_window: `
  <path d="M 9.15625 6.3125 L 6.3125 9.15625 L 22.15625 25 L 6.21875 40.96875 L 9.03125 43.78125 L 25 27.84375 L 40.9375 43.78125 L 43.78125 40.9375 L 27.84375 25 L 43.6875 9.15625 L 40.84375 6.3125 L 25 22.15625 Z" fill="currentColor"/>
  `,
  minimize_window: `
  <path d="M 9.15625 23 L 40.84375 23 L 40.84375 27 L 9.15625 27 Z" fill="currentColor"/>
  `,
  mac_circle: `
  <circle cx="16" cy="16" r="14" fill="currentColor"/>
  `,
  menu: `
<path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M12 2C13.1046 2 14 2.89543 14 4C14 5.10457 13.1046 6 12 6C10.8954 6 10 5.10457 10 4C10 2.89543 10.8954 2 12 2Z"/>
<path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M12 10C13.1046 10 14 10.8954 14 12C14 13.1046 13.1046 14 12 14C10.8954 14 10 13.1046 10 12C10 10.8954 10.8954 10 12 10Z"/>
<path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M12 18C13.1046 18 14 18.8954 14 20C14 21.1046 13.1046 22 12 22C10.8954 22 10 21.1046 10 20C10 18.8954 10.8954 18 12 18Z"/>
`,
  note: `
<path ${STROKE} d="M12 2v4"/>
<path ${STROKE} d="M16 2v4"/>
<path ${STROKE} d="M8 2v4"/>
<path ${STROKE} d="M8 10h6"/>
<path ${STROKE} d="M8 14h8"/>
<path ${STROKE} d="M8 18h5"/>
<path ${STROKE} d="M8 2v4"/>
<rect ${STROKE} x="4" y="4" width="16" height="18" rx="2"/>
`,
  add: `
  <path ${STROKE} d="M12 20L12 12M12 12L12 4M12 12L20 12M12 12L4 12"/>
  `,
  clear:`
  <path ${STROKE} d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
  <path ${STROKE} d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708"/>
  `,
  delete: `
  <path ${STROKE} d="M12 20L12 12M12 12L12 4M12 12L20 12M12 12L4 12"/>
  `,
  eye: `
<path ${STROKE} d="M21.2572 10.9622C21.7314 11.5813 21.7314 12.4187 21.2572 13.0378C19.764 14.9868 16.1818 19 12 19C7.81823 19 4.23598 14.9868 2.74284 13.0378C2.26857 12.4187 2.26856 11.5813 2.74283 10.9622C4.23598 9.01321 7.81823 5 12 5C16.1818 5 19.764 9.01321 21.2572 10.9622Z"/>
<circle ${STROKE} cx="12" cy="12" r="3"/>
`,

  eye_off: `
<path ${STROKE} d="M14.1292 9.88664C13.5857 9.33907 12.8325 9 12 9C10.3431 9 9 10.3431 9 12C9 12.8324 9.339 13.5856 9.88646 14.1291"/>
<path ${STROKE} d="M4 20L19.9999 4"/>
<path ${STROKE} d="M10 18.7037C10.6462 18.8923 11.3151 19 12 19C16.1818 19 19.764 14.9868 21.2572 13.0378C21.7314 12.4187 21.7302 11.5795 21.2558 10.9605C20.843 10.4217 20.2707 9.72547 19.5704 9"/>
`
};

export default Icons;

// Small, inline, stroke-based icons inherit their control's colour.
const paths = {
  play:'<circle cx="12" cy="12" r="9.5"/><path d="M10 8.75 15.25 12 10 15.25Z" stroke-width="1.2" fill="currentColor"/>',
  chat:'<path d="M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H9l-5.5 3v-5A3 3 0 0 1 3 15V7a3 3 0 0 1 3-3z"/><path d="M7.5 9h9m-9 4H14"/>',
  plan:'<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1.5" fill="var(--surface,#fff)"/><path d="m8.5 13 2.5 2.5 4.5-5"/>',
  saved:'<path d="M5.5 5A2 2 0 0 1 7.5 3h9a2 2 0 0 1 2 2v16L12 16.5 5.5 21Z"/>',
  book:'<path d="M12 6Q8 2.5 2 4.5v14Q8 17 12 20q4-3 10-1.5v-14Q16 2.5 12 6v14"/>',
  help:'<circle cx="12" cy="12" r="9.4"/><path d="M9.3 9a2.8 2.8 0 1 1 4.5 2.2Q12 12.4 12 13.6M12 17h.02"/>',
  down:'<path d="m6.5 9 5.5 5.5L17.5 9"/>',
  plus:'<path d="M5 12h14m-7-7v14"/>',
  target:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.4"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
  clock:'<circle cx="12" cy="12" r="9.25"/><path d="M12 6.5v6l4 2"/>',
  edit:'<path d="M13 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M18.4 2.8a2 2 0 0 1 2.8 2.8L12 14.8l-3.8 1 1-3.8Z"/>',
  chain:'<path d="m9 15 6-6m-5.5-2.5 2.4-2.4a5.65 5.65 0 0 1 8 8l-2.4 2.4m-3 3-2.4 2.4a5.65 5.65 0 0 1-8-8l2.4-2.4"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>',
  rubric:'<rect x="4" y="4" width="16" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="var(--badge)"/><path d="M8 11h.5m3.5 0h4m-8 5h.5m3.5 0h4"/>',
  note:'<path d="M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v11a2 2 0 0 1-2 2H9l-5.5 2v-4L3 16Z"/><path d="M7.5 9H16m-8.5 4h6"/>',
  revision:'<path d="M3 11a9 9 0 1 1 2 7M3 5v6h5"/><path d="M12 7.5V12l3 2"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  done:'<circle cx="12" cy="12" r="9.5"/><path d="m7.5 12 3 3 6-6"/>',
  file:'<path d="M6 2.5h8l5 5V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4.5a2 2 0 0 1 2-2ZM14 3v5h5m-11 4h7m-7 4h5"/>',
  download:'<path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3M12 3v12m-5-5 5 5 5-5"/>',
  pin:'<path d="m16 3 5 5-4 1-5 7-1-3-3-1 7-5Zm-6 11-7 7"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M5.5 6l1 15h11l1-15M10 10v7m4-7v7"/>',
  reset:'<path d="M4 10a8 8 0 1 1 1.5 7M4 4v6h6"/>',
  moon:'<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
};
function icon(name, size = 20, solid = false) {
  return '<svg width="'+size+'" height="'+size+'" class="icon" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="'+(solid ? 'currentColor' : 'none')+'">'+paths[name]+'</svg>';
}

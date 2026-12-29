(() => {
 'use strict';
 const ink='#191b16',cream='#fff0c3',red='#d64c35',gold='#e4b63c',green='#78953f',blue='#527e8d';
 const paths={
  first:'<path d="M12 34h24v5H12zM18 12h12v17l-6 6-6-6z" fill="'+gold+'"/><path d="m18 16-8 3 2 8 6 2m12-13 8 3-2 8-6 2" fill="none"/>',
  pond:'<path d="M5 32q9-10 19 0t19 0v8H5z" fill="'+blue+'"/><path d="m24 7 8 12-8 10-8-10z" fill="'+gold+'"/><path d="m11 13 9 4-5 5zm26 0-9 4 5 5z" fill="'+cream+'"/>',
  orbit:'<circle cx="24" cy="24" r="17" fill="'+blue+'"/><circle cx="24" cy="24" r="10" fill="'+cream+'"/><path d="m24 14 8 10-8 10-8-10z" fill="'+red+'"/>',
  jump:'<path d="M4 37 17 20l8 10 9-18 10 25z" fill="'+green+'"/><path d="M34 12V4l10 4-10 4z" fill="'+red+'"/>',
  wave:'<path d="M5 28h7l5-13 8 21 7-25 5 17h7" fill="none" stroke="'+red+'" stroke-width="5"/><circle cx="24" cy="24" r="20" fill="none"/>',
  win:'<circle cx="24" cy="25" r="17" fill="'+gold+'"/><path d="M24 13v13l8 5M18 4h12" fill="none"/>',
  all:'<path d="m5 13 12-6 14 6 12-6v28l-12 6-14-6-12 6z" fill="'+cream+'"/><path d="M17 7v28m14-22v28" fill="none"/><path d="m22 18 6 4-5 8-5-6z" fill="'+red+'"/>',
  fly:'<ellipse cx="24" cy="27" rx="9" ry="13" fill="'+green+'"/><path d="m16 22-10-8 4-6 12 10zm16 0 10-8-4-6-12 10z" fill="'+cream+'"/><path d="M16 27h16m-15 6h14" fill="none"/>',
  gold:'<path d="m7 17 8 5 9-13 9 13 8-5-4 20H11z" fill="'+gold+'"/><circle cx="24" cy="29" r="4" fill="'+red+'"/>',
  ten:'<path d="M5 12h38v8l-4 4 4 4v8H5v-8l4-4-4-4z" fill="'+red+'"/><path d="M15 17v14m7-14v14m7-14v14m7-14v14" fill="none" stroke="'+cream+'"/>'
 };
 const colors={first:gold,pond:green,orbit:blue,jump:green,wave:blue,win:gold,all:green,fly:green,gold:gold,ten:red};
 window.PepeStickers={art(id){return '<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="'+ink+'" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M24 2 45 13v22L24 46 3 35V13z" fill="'+(colors[id]||gold)+'"/>'+(paths[id]||paths.first)+'</g></svg>'}};
})();

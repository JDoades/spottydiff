// The scenes that set the style. Layers are drawn in order, back to front.
export default {
  kitchen: {
    name: 'Kitchen', of: 'kitchen home food',
    ink: { w: 'walls', c: 'teal navy coral sand- leaf slate', d: 'pink yellow red sky green' },
    layers: [
      `<rect width="400" height="300" fill="w"/><path d="M0 152h400v32H0z" fill="w-"/><g stroke="w" stroke-width="1.500"><path d="M0 168h400M25 152v32M75 152v32M125 152v32M175 152v32M225 152v32M275 152v32M325 152v32M375 152v32" fill="none"/></g>
       <rect x="138" y="30" width="112" height="92" rx="4" fill="white"/><g any="weather"><path d="M145 37h98v78h-98z" fill="sky"/><path d="M145 37h98v78h-98z" fill="night"/><path d="M145 37h98v78h-98z" fill="dusk"/></g><path d="M145 115V95q24-18 48-4t50-6v30z" fill="leaf"/><g part="sun"><circle cx="222" cy="56" r="9" fill="yellow"/></g><path d="M191 37h6v78h-6zM145 73h98v5h-98z" fill="white"/><rect x="132" y="119" width="124" height="7" rx="2" fill="white-"/>
       <g part="curtain"><path d="M138 26h26q3 40-20 62h-6z" fill="d"/><path d="M156 26h8q3 40-20 62h-3q18-24 15-62z" fill="d-"/></g><path d="M250 26h-26q-3 40 20 62h6z" fill="d"/><path d="M234 26h-10q-3 40 20 62h4q-17-24-14-62z" fill="d-"/><path d="M130 26h128" stroke="wood-" stroke-width="4" stroke-linecap="round"/>
       <rect x="12" y="82" width="112" height="6" rx="1" fill="wood"/><path d="M12 86h112v2H12z" fill="wood-"/><path d="M24 88v9h5l5-9zM112 88v9h-5l-5-9z" fill="wood--"/>`,
      { on: 'ceiling', spots: [[96, 0], [286, 0]] },
      { on: 'top', line: [16, 122, 82], tall: 44 },
      { on: 'wall', spots: [[336, 60]], wide: 60, tall: 56 },
      `<rect x="0" y="244" width="400" height="56" fill="sand-"/><path d="M0 272h400M50 244l-22 56M150 244l-10 56M250 244l10 56M350 244l22 56" stroke="sand--" stroke-width="1.500"/>
       <rect y="184" width="400" height="68" fill="c"/><path d="M0 246h400v6H0z" fill="c--"/><g fill="c+"><rect x="8" y="196" width="60" height="44" rx="3"/><rect x="76" y="196" width="60" height="44" rx="3"/><rect x="264" y="196" width="60" height="44" rx="3"/><rect x="332" y="196" width="60" height="44" rx="3"/></g>
       <rect x="150" y="190" width="100" height="58" rx="4" fill="silver"/><g any="oven"><rect x="160" y="208" width="80" height="32" rx="3" fill="ink"/><rect x="160" y="208" width="80" height="32" rx="3" fill="orange"/></g><path d="M162 203h76" stroke="slate" stroke-width="2.500"/><g each="knobs" fill="slate"><circle cx="166" cy="196" r="2.800"/><circle cx="178" cy="196" r="2.800"/><circle cx="222" cy="196" r="2.800"/><circle cx="234" cy="196" r="2.800"/></g>
       <g each="handles" fill="gold"><rect x="28" y="201" width="20" height="4" rx="2"/><rect x="96" y="201" width="20" height="4" rx="2"/><rect x="284" y="201" width="20" height="4" rx="2"/><rect x="352" y="201" width="20" height="4" rx="2"/></g><g part="towel"><path d="M206 202h24v28h-24z" fill="d+"/><path d="M206 222h24v4h-24z" fill="d"/></g><rect y="178" width="400" height="8" rx="1" fill="wood"/><path d="M0 184h400v2.500H0z" fill="wood-"/>`,
      { on: 'top', line: [6, 394, 179], tall: 54 },
      { on: 'floor', line: [10, 390, 292], many: 5, gap: 16 },
    ],
  },
  park: {
    name: 'Park', of: 'park garden',
    ink: { s: 'sky sky+ dusk mint+', h: 'lime green mint-', p: 'sand tan silver' },
    layers: [
      `<rect width="400" height="300" fill="s"/><g part="sun"><circle cx="52" cy="44" r="21" fill="yellow"/></g><path d="M0 128q60-34 130-14t120-8 150 14v60H0z" fill="h-"/><path d="M0 144q90-22 190-6t210-6v168H0z" fill="h"/><path d="M130 300q40-54 98-76t172-26v18q-90 8-138 32t-52 52z" fill="p"/><path d="M130 300q40-54 98-76t172-26v4q-110 6-160 28t-90 70z" fill="p-"/>`,
      { on: 'sky', of: 'sky', area: [30, 26, 370, 92], many: 5, scale: 0.85 },
      { on: 'ground', area: [20, 158, 380, 186], many: 6, scale: 0.8, lap: 0.25 },
      { on: 'ground lawn', area: [16, 200, 384, 294], many: 13, far: 0.75 },
    ],
  },
};

// The drawings that set the style. Copy how these are built.
export default {
  mug: {
    on: 'top', of: 'home kitchen office cafe', size: [34, 26], ink: { a: 'cloth', b: 'white cream yellow sky pink' },
    art: `<g part="handle"><path d="M22 8h4a5 5 0 0 1 0 11h-4" fill="none" stroke="a-" stroke-width="3.6"/></g>
      <path d="M2 3h22v17a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z" fill="a"/><path d="M18 3h6v17a6 6 0 0 1-6 6h-3q3-2 3-8z" fill="a-"/><ellipse cx="13" cy="3.500" rx="11" ry="2.500" fill="cream-"/><ellipse cx="13" cy="3.800" rx="9" ry="1.700" fill="cocoa"/>
      <g any="motif"><circle cx="11" cy="14.500" r="4.200" fill="b"/><path d="M11 19l-4.500-4.500a2.700 2.700 0 0 1 4.500-3 2.700 2.700 0 0 1 4.500 3z" fill="b"/><path d="M4 12h13v2.200H4zM4 16.500h13v2.200H4z" fill="b"/></g>`,
  },
  teapot: {
    on: 'top', of: 'home kitchen cafe', size: [56, 38], ink: { a: 'cloth', b: 'white cream yellow pink' },
    art: `<path d="M42 16h4a6 6 0 0 1 0 15h-6" fill="none" stroke="a-" stroke-width="4"/><g part="spout"><path d="M14 30Q6 26 6 15L1 11l5-3q6 3 6 10 4 1 6 4z" fill="a-"/></g>
      <ellipse cx="28" cy="25" rx="17" ry="13" fill="a"/><path d="M37 14a17 13 0 0 1-9 24q9-6 9-24z" fill="a-"/><path d="M18 13q10-7 20 0z" fill="a+"/><g part="knob"><circle cx="28" cy="6.500" r="3.500" fill="b"/></g><path d="M18 13.500h20" stroke="a-" stroke-width="1.500"/>
      <g each="dots" fill="b"><circle cx="18" cy="24" r="2.600"/><circle cx="27" cy="21" r="2.600"/><circle cx="25" cy="31" r="2.600"/><circle cx="35" cy="28" r="2.600"/></g>`,
  },
  toaster: {
    on: 'top', of: 'kitchen', size: [50, 38], ink: { a: 'bright cream silver mint' },
    art: `<g any="slot"><path d="M12 14V5a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v9z" fill="tan"/><path d="M12 14h22v-2H12z" fill="slate"/></g><rect x="3" y="11" width="42" height="24" rx="8" fill="a"/><path d="M36 11h1a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8h-3q4-4 4-12t-2-12z" fill="a-"/>
      <rect x="6" y="35" width="7" height="3" rx="1" fill="slate"/><rect x="35" y="35" width="7" height="3" rx="1" fill="slate"/><path d="M10 17h16v2.500H10z" fill="a+"/><path d="M45.500 16v10" stroke="slate" stroke-width="2"/>
      <g turn="lever" at="46 19" by="0 180"><rect x="43" y="22" width="7" height="4" rx="1.500" fill="ink"/></g><g part="dial"><circle cx="30" cy="27" r="3.800" fill="cream"/><path d="M30 27v-3" stroke="ink" stroke-width="1.400"/></g>`,
  },
  jar: {
    on: 'top', of: 'kitchen shop cafe', size: [24, 34], ink: { a: 'red yellow blue green pink', b: 'orange rose lime purple tan' },
    art: `<rect x="2" y="7" width="20" height="27" rx="5" fill="sky++"/><g any="full"><path d="M2 14h20v15a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill="b"/><path d="M2 23h20v6a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill="b"/></g>
      <path d="M17 9h2v20h-2z" fill="white"/><rect x="3" y="1" width="18" height="7" rx="2" fill="a"/><path d="M16 1h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3z" fill="a-"/><g part="label"><rect x="4" y="18" width="13" height="9" rx="1.500" fill="cream"/><path d="M6 21h9M6 24h6" stroke="tan" stroke-width="1.300"/></g>`,
  },
  potplant: {
    on: 'top', of: 'home kitchen office shop cafe', size: [34, 46], ink: { a: 'orange cream teal pink blue', l: 'leafy' },
    art: `<g fill="l"><path d="M17 32Q3 30 1 16q13 0 16 16z"/><path d="M17 32Q31 30 33 13q-14 2-16 19z" fill="l-"/><path d="M17 33Q8 16 17 1q9 15 0 32z"/></g><path d="M17 32V8" stroke="l-" stroke-width="1.300"/><g part="bud"><circle cx="25" cy="10" r="4.500" fill="pink"/><circle cx="25" cy="10" r="1.700" fill="yellow"/></g>
      <path d="M7 33h20l-2.500 13h-15z" fill="a"/><path d="M21 33h6l-2.500 13H19z" fill="a-"/><rect x="5" y="30" width="24" height="5" rx="1.500" fill="a+"/><g part="stripe"><path d="M8 39h18l-.5 2.600h-17z" fill="white"/></g>`,
  },
  clock: {
    on: 'wall', of: 'home kitchen office school shop cafe', size: [42, 42], ink: { a: 'bright ink wood', b: 'white cream sky++' },
    art: `<circle cx="21" cy="21" r="21" fill="a"/><path d="M36 6a21 21 0 0 1-30 30z" fill="a-"/><circle cx="21" cy="21" r="16.500" fill="b"/><path d="M21 6.500v3M21 32.500v3M6.500 21h3M32.500 21h3" stroke="slate" stroke-width="1.800"/>
      <g turn="hour" at="21 21" by="60 150 300"><path d="M21 22.500v-9" stroke="ink" stroke-width="2.800" stroke-linecap="round"/></g><g turn="minute" at="21 21" by="0 90 180 240"><path d="M21 23V9.500" stroke="ink" stroke-width="1.900" stroke-linecap="round"/></g><circle cx="21" cy="21" r="2" fill="red"/>`,
  },
  picture: {
    on: 'wall', of: 'home cafe office', size: [54, 44], ink: { a: 'wood ink gold white-', s: 'sky dusk mint' },
    art: `<rect width="54" height="44" rx="2" fill="a"/><path d="M54 0v42a2 2 0 0 1-2 2H0l5-5h44V5z" fill="a-"/><rect x="5" y="5" width="44" height="34" fill="s"/><g part="sun"><circle cx="38" cy="14" r="4.500" fill="yellow"/></g>
      <g any="view"><path d="M5 39V30l12-13 10 11 7-7 15 14v4z" fill="leaf"/><path d="M5 28q11-6 22 0t22 0v11H5zM20 26l2-11 9 11z" fill="blue"/><path d="M5 34h44v5H5zM16 34V18h7v16zM29 34V22h9v12z" fill="plum"/></g>`,
  },
  pendant: {
    on: 'ceiling', of: 'home kitchen cafe', size: [44, 62], ink: { a: 'cloth gold' },
    art: `<path d="M22 0v38" stroke="slate" stroke-width="1.600"/><circle cx="22" cy="56" r="5.500" fill="yellow+"/><path d="M0 55a22 20 0 0 1 44 0z" fill="a"/><path d="M27 35.600A22 20 0 0 1 44 55H33q0-13-6-19.400z" fill="a-"/><rect x="18" y="32" width="8" height="6" rx="2" fill="slate"/><g part="band"><path d="M1 50h42l1 5H0z" fill="cream"/></g>`,
  },
  chair: {
    on: 'floor', of: 'home kitchen cafe school', size: [42, 78], ink: { a: 'bright wood white-', c: 'red teal yellow navy pink' },
    art: `<path d="M8 78l2-32M36 78l-2-32M14 72l1-26M30 72l-1-26" stroke="a--" stroke-width="4"/><path d="M8 48L5 5a4 4 0 0 1 4-4h3v47zM36 48l3-43a4 4 0 0 0-4-4h-3v47z" fill="a"/>
      <g any="back"><path d="M9 6h26v7H9zM9 18h26v7H9zM9 30h26v7H9z" fill="a-"/><path d="M13 6h4v38h-4zM20 6h4v38h-4zM27 6h4v38h-4zM9 4h26v6H9z" fill="a-"/><path d="M9 6h26v28H9z" fill="a-"/></g><rect x="3" y="44" width="38" height="8" rx="3" fill="a"/><g part="cushion"><rect x="6" y="39" width="32" height="7" rx="3.500" fill="c"/></g>`,
  },
  oak: {
    on: 'ground', of: 'park garden farm wild', size: [84, 104], ink: { l: 'leafy orange amber', t: 'brown wood cocoa' },
    art: `<path d="M35 104q4-16 3-40h9q-1 24 4 40z" fill="t"/><path d="M44 64h3q-1 24 4 40h-6q-2-16-1-40z" fill="t-"/><g part="branch"><path d="M45 78q9-3 12-12" fill="none" stroke="t-" stroke-width="3.500" stroke-linecap="round"/></g>
      <g fill="l"><circle cx="22" cy="46" r="21"/><circle cx="61" cy="46" r="22" fill="l-"/><circle cx="42" cy="25" r="24.500"/><circle cx="43" cy="54" r="19"/></g><g fill="l+"><circle cx="33" cy="17" r="6"/><circle cx="16" cy="38" r="5"/><circle cx="42" cy="38" r="4"/></g>
      <g part="nest"><path d="M50 57h16q-1 8-8 8t-8-8z" fill="brown"/><circle cx="55" cy="56" r="3" fill="sky+"/><circle cx="61" cy="56" r="3" fill="sky+"/></g><g each="apples" fill="red"><circle cx="24" cy="54" r="3.600"/><circle cx="56" cy="31" r="3.600"/><circle cx="38" cy="50" r="3.600"/></g>`,
  },
  bench: {
    on: 'ground', of: 'park garden city', size: [80, 42], ink: { a: 'wood green red blue teal' },
    art: `<path d="M12 42l2-22M68 42l-2-22M22 40V26M58 40V26" stroke="slate" stroke-width="4"/><g each="slats"><rect x="4" y="1" width="72" height="6" rx="2.500" fill="a"/><rect x="4" y="10" width="72" height="6" rx="2.500" fill="a"/></g><path d="M12 3v22M68 3v22" stroke="slate" stroke-width="3.500"/><rect x="0" y="22" width="80" height="6" rx="3" fill="a-"/><path d="M3 22h74v2.500H3z" fill="a+"/>`,
  },
  tulip: {
    on: 'lawn', of: 'park garden farm', size: [20, 38], ink: { a: 'bloom' },
    art: `<path d="M10 38V14" stroke="leaf" stroke-width="2.400"/><g part="leaf"><path d="M10 37Q0 34 1 21q8 4 9 16z" fill="green"/></g><path d="M10 37q9-3 9-14-8 4-9 14z" fill="leaf"/><path d="M3 2l4 4 3-6 3 6 4-4v9a7 7 0 0 1-14 0z" fill="a"/><path d="M13 6l4-4v9a7 7 0 0 1-7 7q3-4 3-12z" fill="a-"/>`,
  },
  hedgehog: {
    on: 'lawn', of: 'park garden wild', size: [44, 28], ink: { a: 'brown cocoa slate wood' },
    art: `<path d="M4 25Q2 13 12 6l1-4 5 2 3-4 4 4 5-2 2 5 5 0 0 5 5 3-2 4 3 6z" fill="a"/><path d="M12 13l3 3M19 9l3 3M20 17l3 3M28 11l3 3M29 19l3 3M12 20l2 2" stroke="a--" stroke-width="1.700" stroke-linecap="round"/><path d="M2 26q-3-3 1-6 5-7 11-1 3 3 1 8z" fill="tan"/><circle cx="1.800" cy="21.800" r="1.800" fill="ink"/><circle cx="8" cy="19" r="1.300" fill="ink"/>
      <path d="M9 28v-3h5v3zM30 28v-3h5v3z" fill="cocoa"/><g part="apple"><circle cx="29" cy="4.500" r="4.500" fill="red"/><path d="M29 1q2-1 3-1" stroke="leaf" stroke-width="1.500"/></g>`,
  },
  cloud: {
    on: 'sky', of: 'sky', size: [64, 32], ink: { a: 'white snow cream' },
    art: `<g part="puff"><circle cx="54" cy="20" r="10" fill="a"/></g><path d="M12 32a11 11 0 0 1-1-22 16 16 0 0 1 29-3 12 12 0 0 1 14 25z" fill="a"/><path d="M8 32a11 11 0 0 1-6-6q20 5 57-3a11 11 0 0 1-6 9z" fill="a-"/>`,
  },
  kite: {
    on: 'sky', of: 'sky', size: [40, 62], ink: { a: 'bright', b: 'bright' },
    art: `<path d="M20 36q-9 8-2 15t-3 11" fill="none" stroke="slate" stroke-width="1.300"/><g each="bows" fill="b"><path d="M13 42l7 3-7 3zM22 42l-6 3 6 3z"/><path d="M14 53l7 3-7 3zM24 53l-7 3 7 3z"/></g><path d="M20 0l20 16-20 22L0 16z" fill="a"/><path d="M20 0l20 16H20zM0 16h20v22z" fill="b"/><path d="M20 0v38M0 16h40" stroke="ink" stroke-width="1"/>`,
  },
};

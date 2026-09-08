// Original, layered vector scene. The same composition drives animation and PNG exports.
// No network images or per-release image-generation calls are required.
export function sceneSvg(intensity = 0, variant = 0): string {
  const level = Math.min(5, Math.floor(intensity / 17));
  const slump = Math.min(7, Math.floor(intensity / 13));
  const colors = ['#61799a', '#8e72b2', '#6085b9', '#ca9257', '#789577'];
  const shirt = colors[variant % 5];
  const hair = [
    '<path d="M204 180Q193 140 219 138Q246 132 251 160L237 154L224 159L210 153L211 175" fill="#394035"/>',
    '<path d="M204 179Q193 145 216 135L248 146L249 157L233 148L213 159L211 178" fill="#493c31"/><path d="M208 149L241 146" stroke="#96846b" stroke-width="2"/>',
    '<path d="M201 181Q190 147 210 138Q245 124 255 157L247 150L237 159L224 150L213 159L211 180" fill="#2d3232"/><path d="M212 205L225 225L242 209" fill="none" stroke="#c9dbec" stroke-width="4"/>',
    '<path d="M201 177Q185 163 199 154Q191 140 208 140Q211 123 225 135Q240 124 244 140Q259 139 253 153L235 151L224 158L213 153L211 177" fill="#674d38"/><path d="M227 164H249M230 164V173H244V164" fill="none" stroke="#33392d" stroke-width="2"/>',
    '<path d="M203 176Q194 147 212 143L212 155L208 180" fill="#777a69"/><path d="M228 163H250M230 163V173H244V163" fill="none" stroke="#343b30" stroke-width="2.5"/>',
  ][variant % 5];
  const cloud =
    intensity > 0
      ? `<g transform="translate(398 194) scale(${0.5 + level * 0.13})"><path d="M-28 77 Q-50 45 -26 16 L-16 -13 L16 -13 L26 16 Q50 45 28 77Z" fill="#edbb65"/><path d="M-98-18C-117-49-93-77-65-67C-68-110-14-122 4-97C33-121 75-103 74-76C111-81 124-48 103-25C117 1 76 22 53 7C32 27-13 26-35 9C-72 30-110 10-98-18Z" fill="#f7d990" stroke="#c27e44" stroke-width="3"/><path d="M-85-41Q-48-67-21-37M0-66Q35-84 64-54M-44-5Q0-28 53-6" fill="none" stroke="#e6b15e" stroke-width="9" stroke-linecap="round"/><ellipse cy="76" rx="69" ry="12" fill="#dbba80"/></g>`
      : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420" width="600" height="420"><defs><pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".5" fill="#20231e" opacity=".08"/></pattern><clipPath id="window"><rect x="283" y="45" width="268" height="230" rx="2"/></clipPath></defs>
  <rect width="600" height="420" fill="#ecece3"/><path d="M0 323H600V420H0Z" fill="#d9dece"/><path d="M0 323H600M0 367H600M94 323L24 420M282 323L263 420M480 323L527 420" stroke="#aab39c" stroke-width="1.5"/>
  <rect x="274" y="36" width="286" height="249" rx="4" fill="#f9faf4" stroke="#343b30" stroke-width="3"/><g clip-path="url(#window)"><rect x="283" y="45" width="268" height="230" fill="${intensity > 55 ? '#f6e5aa' : '#dce6df'}"/><circle cx="476" cy="95" r="30" fill="#f5f1cf"/><path d="M282 252V213H308V226H323V185H345V220H369V207H402V228H430V195H464V218H486V180H508V210H537V200H554V280H282Z" fill="#b2c0b1"/>${cloud}<path d="M415 45V275M283 176H551" stroke="#343b30" stroke-width="5"/></g>
  <rect x="42" y="56" width="155" height="83" fill="#f9faf5" stroke="#525947" stroke-width="2"/><text x="59" y="83" font-family="monospace" font-size="11" fill="#68745d">MONTHS UNTIL AGI</text><text x="62" y="121" font-family="monospace" font-weight="bold" font-size="34" fill="#343b30">0 6</text><path d="M134 113l12-11 13 6 17-20" stroke="#83904f" stroke-width="3" fill="none"/>
  <ellipse cx="264" cy="377" rx="109" ry="15" fill="#3b452a" opacity=".12"/><g transform="rotate(${slump * 1.5} 243 305)"><path d="M185 280L166 199Q168 182 190 183L210 270Z" fill="#53614f" stroke="#28352a" stroke-width="4"/><path d="M182 292Q193 266 270 280L282 304Q242 321 195 313Z" fill="#607056" stroke="#28352a" stroke-width="4"/><path d="M227 314V355M227 351L186 371M227 351L274 372M227 351L224 381" stroke="#384231" stroke-width="7" stroke-linecap="round"/><circle cx="183" cy="373" r="7" fill="#273226"/><circle cx="276" cy="374" r="7" fill="#273226"/><circle cx="225" cy="382" r="7" fill="#273226"/>
  <g transform="translate(${slump * 2} ${slump * 1.5}) rotate(${-slump * 3} 234 278)"><path d="M208 203Q229 191 249 213L266 272L216 288L192 251Z" fill="${shirt}" stroke="#34352f" stroke-width="3"/><path d="M214 280L272 278Q282 280 285 293L300 337L283 344L259 308L216 309Z" fill="#414744" stroke="#272f28" stroke-width="3"/><path d="M233 304L224 345L202 350L200 340L203 300Z" fill="#4b514d" stroke="#272f28" stroke-width="3"/><path d="M283 337L300 334L321 347Q328 358 291 355Z M202 342L222 341L228 354Q213 364 182 357Z" fill="#222e26"/>
  <path d="M219 190L218 210L233 215L239 192" fill="#dfba91" stroke="#34352f" stroke-width="2.5"/><g transform="rotate(${-slump * 2} 226 181)"><ellipse cx="227" cy="174" rx="24" ry="29" fill="#e8c69f" stroke="#34352f" stroke-width="3"/>${hair}<path d="M241 169l8 9-8 3M229 190q7 4 11-1" fill="none" stroke="#4f4739" stroke-width="2"/><circle cx="237" cy="165" r="2" fill="#34352f"/></g>
  <path d="M246 220L260 242L287 229L294 237L260 258Q250 261 234 240" fill="${shirt}" stroke="#34352f" stroke-width="3"/><path d="M285 230l12-6 10 6-12 10-8-3" fill="#e8c69f" stroke="#34352f" stroke-width="2"/></g></g>
  <path d="M330 279H539V295H330ZM350 295V372M520 295V372" fill="#b4b99a" stroke="#343b30" stroke-width="4"/><path d="M358 211H449V266H358Z" fill="#535e4f" stroke="#303a2e" stroke-width="4"/><path d="M368 220H439V255H368Z" fill="#d6f653"/><path d="M384 236L393 243L409 229M403 266V278M386 277H421" stroke="#455732" stroke-width="4" fill="none"/><g transform="rotate(${level * 5} 474 265)"><path d="M463 250H486V274H463Z" fill="#f9f8ee" stroke="#48513e" stroke-width="2"/><path d="M486 254Q501 252 495 266H486" fill="none" stroke="#48513e" stroke-width="2"/></g>
  <path d="M66 306H105L98 342H73Z" fill="#a8ab86" stroke="#535a40" stroke-width="2"/><path d="M85 307V247M85 280Q53 265 59 247Q84 244 85 280M85 288Q113 267 112 252Q89 254 85 288" fill="#829965" stroke="#536d43" stroke-width="2"/>
  <rect width="600" height="420" fill="url(#grain)"/></svg>`;
}

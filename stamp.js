/* 3M & V6 Office Management stamp.
   Use on any page:  <script src="stamp.js"></script>
   then:             officeStamp("#1b4d9b", 130)  -> returns an SVG string (ink color, size in px) */
function officeStamp(color, size){
  var c = color || "#1b4d9b", s = size || 130;
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 120 120" role="img" aria-label="3M &amp; V6 Office Management stamp" style="transform:rotate(-8deg)">' +
    '<defs>' +
      '<path id="osTop" d="M 24,60 A 36,36 0 0 1 96,60"/>' +
      '<path id="osBot" d="M 13,60 A 47,47 0 0 0 107,60"/>' +
    '</defs>' +
    '<g fill="none" stroke="' + c + '" opacity="0.92">' +
      '<circle cx="60" cy="60" r="57" stroke-width="3"/>' +
      '<circle cx="60" cy="60" r="53.5" stroke-width="1"/>' +
      '<circle cx="60" cy="60" r="33" stroke-width="1.2"/>' +
    '</g>' +
    '<g fill="' + c + '" font-family="system-ui,Arial,sans-serif" font-weight="700" text-anchor="middle" opacity="0.92">' +
      '<text font-size="9.5" letter-spacing="0.6"><textPath href="#osTop" startOffset="50%">SHOP FOR LIBERIA</textPath></text>' +
      '<text font-size="9.5" letter-spacing="0.6"><textPath href="#osBot" startOffset="50%">OFFICE MANAGEMENT</textPath></text>' +
      '<text x="17" y="63.5" font-size="8">&#9733;</text>' +
      '<text x="103" y="63.5" font-size="8">&#9733;</text>' +
      '<text x="60" y="58" font-size="15">3M &amp; V6</text>' +
      '<rect x="40" y="62" width="40" height="1.2"/>' +
      '<text x="60" y="73" font-size="7.5" letter-spacing="1">OFFICIAL</text>' +
    '</g>' +
  '</svg>';
}

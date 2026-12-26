// Same words as Next's own page, in the look of the farm. The style stands here and not in a CSS file:
// Next would load that file on every page.
const parkinsans = new URL("./fonts/Parkinsans[wght].ttf", import.meta.url).toString();
const jetbrains = new URL("./fonts/jetbrains-mono-latin-400-normal.woff2", import.meta.url).toString();

const css = `
@font-face{font-family:P;src:url("${parkinsans}") format("truetype");font-weight:100 900;font-display:swap}
@font-face{font-family:J;src:url("${jetbrains}") format("woff2");font-display:swap}
*{box-sizing:border-box;margin:0;padding:0}
html{background:#0D2A22;color:#F2F7EE;color-scheme:dark}
body{font:400 18px/1.6 P,system-ui,sans-serif}
.lost{min-height:100vh;min-height:100svh;display:flex;flex-direction:column;background:linear-gradient(90deg,rgba(0,45,38,.88),rgba(0,45,38,.80) 45%,rgba(0,45,38,.15) 80%),url("/farm/still.webp") 60% 100%/cover no-repeat}
.lost nav{padding:12px 64px;min-height:72px;display:flex;align-items:center;justify-content:space-between;background:#0D2A22;font:15px/1 J,ui-monospace,monospace}
.lost a{color:#fff;text-decoration:none;display:inline-flex;align-items:center;min-height:44px}
.lost a:hover{text-decoration:underline;text-underline-offset:5px}
.lost a:focus-visible{outline:3px solid #FFE27A;outline-offset:2px;border-radius:4px;box-shadow:0 0 0 7px #05261C}
.lost main{flex:1;padding:12vh 64px 64px}
.lost h1{font-size:clamp(72px,10vw,140px);line-height:1;letter-spacing:-.035em;font-weight:600;color:#FFE27A}
.lost h2{font-size:24px;line-height:1.3;font-weight:500;margin-top:14px}
@media(max-width:759px){.lost{background:linear-gradient(rgba(0,45,38,.78),rgba(0,45,38,.70) 50%,rgba(0,45,38,.1) 75%),url("/farm/stillP.webp") 50% 100%/cover no-repeat}.lost nav{padding:10px 24px;min-height:64px;font-size:14px}.lost main{padding:72px 24px}.lost h2{font-size:21px}}
@media print{html,.lost{background:#fff;color:#000;color-scheme:light}.lost nav{display:none}.lost h1{color:#000}}
`;

export default function NotFound() {
  return (
    <>
      <title>404: This page could not be found.</title>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="lost">
        <nav>
          <a href="/">~/rega</a>
          <a href="/">&larr; home</a>
        </nav>
        <main>
          <h1>404</h1>
          <h2>This page could not be found.</h2>
        </main>
      </div>
    </>
  );
}

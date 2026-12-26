const pages = new Map([
  ['/', '/index.html'],
  ['/dashboard', '/dashboard.html'],
  ['/blog', '/blog/index.html'],
  ['/blog/voice-ai-receptionist', '/blog/voice-ai-receptionist/index.html'],
]);
const redirects = new Map([
  ['/index', '/'], ['/index.html', '/'],
  ['/dashboard.html', '/dashboard'], ['/dashboard/', '/dashboard'],
  ['/blog/', '/blog'], ['/blog/index.html', '/blog'],
  ['/blog/voice-ai-receptionist/', '/blog/voice-ai-receptionist'],
  ['/blog/voice-ai-receptionist/index.html', '/blog/voice-ai-receptionist'],
]);
const audioLengths = {
  '/audio/hvac-male.mp3': 158207,
  '/audio/insurance-female.mp3': 143160,
  '/audio/dental-female.mp3': 164894
};
const prod = 'www.afterhoursautomation.in';
function wrap(response, url) {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(self), geolocation=*, payment=(self)');
  // Report-only until browser telemetry and checkout are proven safe.
  headers.set('Content-Security-Policy-Report-Only', "default-src 'self' https:; script-src 'self' 'unsafe-inline' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: https:; font-src 'self' data: https:; connect-src 'self' https: wss:; frame-src https:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
  if (url.hostname !== prod && url.hostname !== 'afterhoursautomation.in' || ['/dashboard','/dashboard.html','/dashboard/'].includes(url.pathname)) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    headers.set('Cache-Control', 'no-store');
  } else if (pages.has(url.pathname) || redirects.has(url.pathname)) {
    headers.set('Cache-Control', 'no-cache');
  }
  return new Response(response.body, {status:response.status, headers});
}
async function rangeResponse(request, response, pathname) {
  if (response.status !== 200) return response;
  const headers = new Headers(response.headers);
  headers.set('Accept-Ranges', 'bytes');
  const r = request.headers.get('Range')?.match(/^bytes=([0-9]*)-([0-9]*)$/);
  const n = audioLengths[pathname];
  if (request.method !== 'GET' || !r || !(r[1] || r[2]) || request.headers.has('If-Range') || !n) return new Response(response.body,{status:200,headers});
  const start = r[1] ? Number(r[1]) : Math.max(0,n-Number(r[2]));
  const end = r[1] && r[2] ? Math.min(n-1,Number(r[2])) : n-1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= n) {
    await response.body?.cancel();
    headers.set('Content-Range', 'bytes */'+n);
    headers.set('Content-Length','0');
    return new Response(null,{status:416,headers});
  }
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength !== n) { headers.delete('Content-Length'); headers.delete('Accept-Ranges'); return new Response(bytes,{status:200,headers}); }
  headers.set('Content-Range', 'bytes '+start+'-'+end+'/'+n);
  headers.set('Content-Length',String(end-start+1));
  return new Response(bytes.slice(start,end+1),{status:206,headers});
}
export default {
  async fetch(request,env) {
    const url = new URL(request.url);
    const p = url.pathname;
    if (!['GET','HEAD'].includes(request.method)) return wrap(new Response(null,{status:405,headers:{Allow:'GET, HEAD'}}),url);
    if (url.hostname === 'afterhoursautomation.in') return wrap(new Response(null,{status:308,headers:{Location:'https://'+prod+(redirects.get(p) ?? p)+url.search}}),url);
    if (redirects.has(p)) return wrap(new Response(null,{status:308,headers:{Location:redirects.get(p)+url.search}}),url);
    if (p === '/robots.txt' && url.hostname !== prod) return wrap(new Response(request.method === 'HEAD' ? null : 'User-agent: *\nDisallow: /\n',{headers:{'Content-Type':'text/plain; charset=utf-8'}}),url);
    const asset = new URL(url);
    asset.pathname = pages.get(p) ?? p;
    const assetRequest = new Request(asset,request);
    if (audioLengths[p]) {
      if (!request.headers.has('If-Range')) assetRequest.headers.delete('Range');
      return wrap(await rangeResponse(request,await env.ASSETS.fetch(assetRequest),p),url);
    }
    return wrap(await env.ASSETS.fetch(assetRequest),url);
  }
};

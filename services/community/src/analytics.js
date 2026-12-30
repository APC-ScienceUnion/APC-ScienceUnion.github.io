import { IP2Region } from 'ip2region/node';
import { fail, hmac } from './security.js';

const day = 86400000, offset = 8*3600000;
const date = t => new Date(t+offset).toISOString().slice(0,10);
const tags = new Map(Object.entries({qq:'QQ',qqgroup:'QQ群',wechat:'微信',weixin:'微信',weibo:'微博',bilibili:'哔哩哔哩',zhihu:'知乎',douyin:'抖音',xiaohongshu:'小红书'}));
const engines = [
  [/^(www\.|m\.)?baidu\.com$/, '百度'], [/^(www\.|cn\.)?bing\.com$/, '必应'],
  [/^(www\.)?google\.(com|cn|com\.hk|com\.tw|co\.jp|co\.uk|de|fr|com\.sg)$/, 'Google'],
  [/^(www\.|m\.)?sogou\.com$/, '搜狗'], [/^(www\.|m\.)?so\.com$/, '360'],
  [/^(www\.)?duckduckgo\.com$/, 'DuckDuckGo'], [/^search\.yahoo\.com$/, 'Yahoo']
];
export function source(data,ua) {
  const host = typeof data.ref === 'string' && data.ref.length <= 180 && /^(?:[a-z0-9-]{1,63}\.)+[a-z]{2,30}$/i.test(data.ref) ? data.ref.toLowerCase() : '';
  if (tags.has(data.tag)) return ['分享标记',tags.get(data.tag)];
  if (/(^|\.)apc-science\.cn$/.test(host)) return ['站内',host];
  for (const [pattern,name] of engines) if (pattern.test(host)) return ['搜索引擎',name];
  if (host) return ['外部网站',host];
  if (data.ref === undefined) return ['旧版未采集','未知'];
  if (/MicroMessenger/i.test(ua)) return ['应用环境推测','微信内置浏览器'];
  if (/\bQQ\//i.test(ua)) return ['应用环境推测','QQ 内置浏览器'];
  return ['直接或未知','无来源信息'];
}
const match = (ua,rules) => rules.find(([re])=>re.test(ua))?.[1] || '其他';
let geo;
function region(ip) {
  if (!ip) return '未知';
  try {
    geo ??= new IP2Region();
    const place=geo.lookup(ip.replace(/^::ffff:/,''));
    const country=place?.country?.name;
    if (!country || country==='0') return '未知';
    const province=place.subdivisions?.[0]?.name;
    return country==='中国' && province && province!=='0' ? country+' · '+province : country;
  } catch { return '未知'; }
}
export function createAnalytics(db,secret,now,articles) {
  db.exec('CREATE TABLE IF NOT EXISTS traffic (receipt TEXT PRIMARY KEY, at INTEGER, browser TEXT, topic TEXT, channel TEXT, origin TEXT, reason TEXT, device TEXT, os TEXT, agent TEXT, region TEXT, seconds INTEGER, depth INTEGER) STRICT; CREATE INDEX IF NOT EXISTS traffic_time ON traffic(at); CREATE INDEX IF NOT EXISTS traffic_browser ON traffic(browser,at);');
  const insert=db.prepare('INSERT OR IGNORE INTO traffic VALUES(?,?,?,?,?,?,?,?,?,?,?,NULL,NULL)');
  const recent=db.prepare('SELECT topic FROM traffic WHERE browser=? AND at>=? LIMIT 20');
  function record(data,receipt,{ua='',ip}={}) {
    const at=now(), browser=hmac(secret,'analytics:'+data.visitorId.toLowerCase());
    const [channel,origin]=source(data,ua);
    const prior=recent.all(browser,at-60000);
    const reason=/bot\b|spider|crawler|slurp|bingpreview|facebookexternalhit|bytespider|GPTBot|ChatGPT-User|ClaudeBot|PetalBot|Baiduspider|GoogleOther/i.test(ua) ? '爬虫标识'
      : /headless|phantomjs|selenium|playwright|puppeteer|curl\/|python-requests|wget\/|lighthouse/i.test(ua) || data.automation===true ? '自动化工具'
      : !ua ? '缺少浏览器标识' : prior.length>=20 ? '每分钟超过 20 页'
      : prior.filter(x=>x.topic===data.topic).length>=5 ? '同页每分钟超过 5 次' : '';
    const device=/ipad|tablet/i.test(ua)?'平板':/mobile|android|iphone/i.test(ua)?'手机':'桌面或其他';
    const os=match(ua,[[/iphone|ipad/i,'iOS'],[/android/i,'Android'],[/windows/i,'Windows'],[/macintosh/i,'macOS'],[/linux/i,'Linux']]);
    const agent=match(ua,[[/micromessenger/i,'微信'],[/QQ\//,'QQ'],[/edg(e|a|ios)?\//i,'Edge'],[/firefox|fxios/i,'Firefox'],[/opr\//i,'Opera'],[/chrome|crios/i,'Chrome'],[/safari/i,'Safari']]);
    db.prepare('DELETE FROM traffic WHERE at<?').run(at-65*day);
    insert.run(receipt,at,browser,data.topic,channel,origin,reason,device,os,agent,region(ip));
  }
  function reading({viewId,seconds,depth}) {
    if(typeof viewId!=='string'||viewId.length!==36||!Number.isInteger(seconds)||seconds<0||seconds>3600||!Number.isInteger(depth)||depth<0||depth>100) fail(400,'阅读指标无效');
    db.prepare("UPDATE traffic SET seconds=max(coalesce(seconds,0),?), depth=max(coalesce(depth,0),?) WHERE receipt=? AND at>=? AND at<=? AND topic!='/'")
      .run(seconds,depth,hmac(secret,'visit:'+viewId.toLowerCase()),now()-day,now()+2000-seconds*1000);
  }
  function report(params) {
    const end=now(), start=Math.floor((end+offset)/day)*day-offset;
    const days=Number(params.get('days'))||7;
    if (![1,7,30].includes(days)) fail(400,'统计范围无效');
    const until=params.get('yesterday')==='1'?start:end+1;
    const from=(until===start?start-day:start)-(days-1)*day;
    const topic=params.get('topic'), mode=params.get('mode');
    const first=db.prepare('SELECT min(at) t FROM traffic').get().t;
    const allowed=r=>mode==='all'||(mode==='bot'?!!r.reason:!r.reason);
    const rows=db.prepare('SELECT at,browser,topic,reason,channel,origin,device,os,agent,region,seconds,depth FROM traffic WHERE at>=? AND at<? ORDER BY at').all(from-days*day,until);
    const selected=rows.filter(r=>r.at>=from&&(!topic||r.topic===topic));
    const current=selected.filter(allowed);
    const group=(list,key)=>{
      const map=new Map();
      for(const r of list){
        const k=key(r);
        if(!map.has(k))map.set(k,[]);
        map.get(k).push(r);
      }
      return map;
    };
    const sessions=new Map();
    for(const r of rows){
      if(!allowed(r)) continue;
      let s=sessions.get(r.browser);
      if(!s||r.at-s.last>1800000){
        s={last:r.at,count:0};
        sessions.set(r.browser,s);
        r.entry=s;
      }
      s.last=r.at;
      s.count++;
    }
    function stats(list){
      const sample=list.filter(r=>r.seconds!==null), entries=list.filter(r=>r.entry&&r.entry.last<=end-1800000);
      return {pv:list.length,uv:new Set(list.map(r=>r.browser)).size,reads:list.filter(r=>r.topic!=='/').length,
        samples:sample.length,seconds:sample.length?Math.round(sample.reduce((v,r)=>v+r.seconds,0)/sample.length):null,
        complete:sample.length?Math.round(100*sample.filter(r=>r.depth>=90).length/sample.length):null,
        bounce:entries.length?Math.round(100*entries.filter(r=>r.entry.count===1).length/entries.length):null};
    }
    const split=(list,key)=>Array.from(group(list,key),([name,items])=>({name,...stats(items)})).sort((a,b)=>b.pv-a.pv);
    const byDay=group(current,r=>date(r.at));
    const trend=Array.from({length:days},(_,i)=>date(from+i*day)).map(name=>({name,...stats(byDay.get(name)||[])}));
    const previous=group(rows.filter(r=>r.at<from&&allowed(r)),r=>r.topic);
    const byTopic=group(rows.filter(r=>r.at>=from&&allowed(r)),r=>r.topic);
    const ranking=db.prepare("SELECT topic,views FROM visit_pages WHERE topic!='/' ORDER BY views DESC").all().map(r=>{
      const list=byTopic.get(r.topic)||[];
      return {...r,...articles?.[r.topic],...stats(list),previous:previous.get(r.topic)?.length||0};
    });
    const flagged=selected.filter(r=>r.reason);
    const origin=r=>r.channel+' · '+r.origin;
    return {first,from,until,previousFull:first!==null&&first<=from-days*day,
      total:db.prepare('SELECT * FROM visit_totals').get(),stats:stats(current),trend,ranking,
      raw:selected.length,flagged:flagged.length,reasons:split(flagged,r=>r.reason),
      botSources:split(flagged,origin).slice(0,20),channels:split(current,r=>r.channel),
      sources:split(current,origin).slice(0,100),regions:split(current,r=>r.region),
      devices:split(current,r=>r.device),systems:split(current,r=>r.os),agents:split(current,r=>r.agent),
      subjects:split(current.filter(r=>r.topic!=='/'),r=>articles?.[r.topic]?.category||'未分类')};
  }
  return {record,reading,report};
}

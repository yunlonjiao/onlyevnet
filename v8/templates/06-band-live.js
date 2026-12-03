import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
/* Template 06 runs on the shared IP ONLY core; the live-house flyer art, the band list and the set times differ. */
export const template06=makeIpOnlyTemplate({
 id:'06-band-live',name:'06 · 乐队演出',label:'乐队演出',studioName:'乐队演出',
 description:'演出传单风格：黑白复印质感加一抹荧光黄，先看哪几组乐队、几点上场，适合 Live House 和乐队合演。',
 structureProfile:'lineup',artDirection:'band-live',motionProfile:'energetic',
 theme:'#ffd500',heroTitleColor:'#ffffff',heroTitleAccentColor:'#ffd500',
 presentationProfile:{ribbon:true,entryAnimation:false,mobileDock:false},
 studioPages:{hidden:['booths','animation','activities','guests','guide'],hiddenContent:['ribbonItems','featuredActivities','explore'],customPages:false},
 editor:{hideStreets:false,guideLabel:"观演秩序",homeContent:[{tool:'basic',label:'基本信息'},{tool:'lifecycle',label:'活动状态'},{tool:'hero',label:'主视觉'},{collection:'ribbonItems',label:'滚动公告'},{collection:'updates',label:'最新消息'},{collection:'tickets',label:'门票'},{tool:'map',label:'场地'},{collection:'guests',label:'出演乐队'},{collection:'schedule',label:'活动日程'},{collection:'participation',label:'现场企划'},{collection:'guide',label:'入场须知'},{collection:'socialLinks',label:'社群'},{collection:'sponsors',label:'赞助'}],imageSlots:{heroImage:{label:"首屏主视觉",ratio:0.8,ratioLabel:"首屏主视觉 · 4:5（竖版）",width:1000,height:1250,fixed:true}},homeContentTail:[{collection:"participation",label:"现场活动"},{collection:"guests",label:"出演阵容"},{collection:"guide",label:"观演秩序"},{collection:"schedule",label:"活动日程"}]},
 group:'stage',
 design:{hero:'split-tilted-photo',motif:'photocopy-tape'}
});
// Starter content for a four-band night.
const d=template06.defaults;

d.socialLinks=[{id:'s1',label:'游客群',note:'活动信息与现场问答',url:''},{id:'s2',label:'B站',note:'PV 与出演公开',url:''},{id:'s3',label:'小红书',note:'返图与攻略',url:''}];
d.tagline='四组乐队连着演，一个晚上。门票含一杯饮料。';
d.modules={...d.modules,booths:false,sponsors:true,ribbon:true,guests:true,activities:true,guide:true,community:true};
d.ribbonItems=[{id:'rb1',text:'出演乐队公开'},{id:'rb2',text:'预售票开售中'},{id:'rb3',text:'门票含一杯饮料'},{id:'rb4',text:'请自备耳塞'}];
d.tickets=[
 {id:'t1',name:'预售票 ADV',price:'¥120',gift:'入场资格\n饮料券一张',note:'开演前一天截止预售',image:''},
 {id:'t2',name:'当天票 DOOR',price:'¥150',gift:'入场资格\n饮料券一张',note:'当天现场购买，数量有限',image:''},
 {id:'t3',name:'学生票',price:'¥90',gift:'入场资格\n饮料券一张',note:'入场时请出示学生证',image:''}
];
const g0=d.guests[0];
d.guests=[
 {...g0,id:'g1',guestType:'band',name:'夜光シグナル',role:'BAND',works:'曲目：《夜行バス》《灯台》《始発》',intro:'四人摇滚乐队，主唱兼吉他。这次带来三首新歌。',appearance:'20:00 第 4 组'},
 {...g0,id:'g2',guestType:'band',name:'紙月',role:'BAND',works:'曲目：《紙の月》《窓辺》《返事》',intro:'三人编制的 indie 乐队，主打轻快的吉他旋律。',appearance:'19:10 第 3 组'},
 {...g0,id:'g3',guestType:'person',name:'小野寺 凛',role:'SINGER',works:'曲目：《残響》《周波数》《零点》',intro:'电子与摇滚混合的四人乐队，现场有视觉投影。',appearance:'18:30 第 2 组'},
 {...g0,id:'g4',guestType:'band',name:'彩バー',role:'BAND',works:'曲目：《彩》《信号》《晴天》',intro:'开场乐队，带着新鲜的 demo 来暖场。',appearance:'18:00 第 1 组'}
];
d.schedule=[
 {id:'s1',day:'LIVE',time:'17:30',endTime:'',title:'OPEN · 开场入场',stage:'LIVE HOUSE',category:'入场',detail:'按票号顺序入场，饮料券在吧台兑换。',guestIds:[],registrationUrl:''},
 {id:'s2',day:'LIVE',time:'18:00',endTime:'18:30',title:'彩バー',stage:'LIVE HOUSE',category:'演出',detail:'第 1 组，开场乐队。',guestIds:['g4'],registrationUrl:''},
 {id:'s3',day:'LIVE',time:'18:40',endTime:'19:10',title:'小野寺 凛',stage:'LIVE HOUSE',category:'演出',detail:'第 2 组，带视觉投影。',guestIds:['g3'],registrationUrl:''},
 {id:'s4',day:'LIVE',time:'19:20',endTime:'19:50',title:'紙月',stage:'LIVE HOUSE',category:'演出',detail:'第 3 组。',guestIds:['g2'],registrationUrl:''},
 {id:'s5',day:'LIVE',time:'20:00',endTime:'20:40',title:'夜光シグナル',stage:'LIVE HOUSE',category:'演出',detail:'第 4 组，压轴。',guestIds:['g1'],registrationUrl:''},
 {id:'s6',day:'LIVE',time:'21:00',endTime:'',title:'终演',stage:'LIVE HOUSE',category:'散场',detail:'有序散场，周边物贩开放到 21:30。',guestIds:[],registrationUrl:''}
];
d.participation=[
 {id:'pa1',preset:'stage',activityType:'live',time:'18:00',title:'彩バー 暖场',meta:'LIVE HOUSE · 第 1 组',text:'开场乐队，三首轻快的歌。',setlist:'《彩》《信号》《晴天》',participationMode:'凭票入场',rules:'请勿推挤。',guestIds:['g4']},
 {id:'pa2',preset:'stage',activityType:'live',time:'19:20',title:'紙月 专场',meta:'LIVE HOUSE · 第 3 组',text:'三人编制的 indie 现场。',setlist:'《紙の月》《窓辺》《返事》',participationMode:'凭票入场',rules:'演出中请勿使用闪光灯。',guestIds:['g2']},
 {id:'pa3',preset:'stage',activityType:'live',time:'20:00',title:'夜光シグナル 压轴',meta:'LIVE HOUSE · 第 4 组',text:'压轴乐队，含安可。',setlist:'《夜行バス》《灯台》《始発》+ 安可',participationMode:'凭票入场',rules:'安可时请勿站上座椅。',guestIds:['g1']}
];
d.featuredActivities=[{id:'fa1',participationId:'pa1',image:''},{id:'fa2',participationId:'pa2',image:''},{id:'fa3',participationId:'',image:''}];
d.updates=[{id:'u1',date:'10/01',title:'出演乐队与出场顺序公开',target:''},{id:'u2',date:'09/28',title:'预售票开售',target:''}];
d.venueMap={image:'',links:[]};
d.booths=[];
d.guide.items=[
 {id:'gd1',preset:'traffic',title:'场地与交通',label:'ACCESS',text:'场地：【Live House 名称】（【详细地址】）\n交通：【地铁或公交线路、站点、出口】，步行约【X】分钟。\n场地在【楼层】，没有电梯请留意。'},
 {id:'gd2',preset:'admission',title:'入场方式',label:'ENTRY',text:'开场【17:30】，按票号顺序分批入场。\n入场时出示电子票，并在吧台用饮料券换一杯饮料。\n场内追加饮料另付费，价格以吧台为准。'},
 {id:'gd3',preset:'facilities',title:'寄存与耳塞',label:'LOCKER',text:'场地有投币寄存柜：【价格】。\n现场声音较大，请自备耳塞；吧台有少量耳塞出售。'},
 {id:'gd5',preset:'safety',title:'拍摄与观演规则',label:'RULES',text:'演出中禁止拍摄、录音，请把手机收好。\n请勿推挤，不要跳上舞台。\n身体不适请及时联系工作人员。'}
];

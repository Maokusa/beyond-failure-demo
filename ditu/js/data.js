const ATTRS = [
  {k:'xue',n:'学识'},{k:'jiao',n:'交涉'},{k:'chuang',n:'创意'},
  {k:'cai',n:'财商'},{k:'ti',n:'体质'},{k:'yun',n:'幸运'}
];
const ATTR_N = {xue:'学识',jiao:'交涉',chuang:'创意',cai:'财商',ti:'体质',yun:'幸运',thesis:'毕设进度',money:'金钱',will:'意志',health:'健康',ap:'行动点',free:'自由点数'};
const DOMAIN = {'学业':'xu','校园':'jiang','创意':'li','金钱':'duan','体质':'jin','幸运':'fa'};

const CAL = [
 ['2025','6月','上旬','开题'],['2025','6月','下旬',''],['2025','7月','上旬','暑假'],['2025','7月','下旬','暑假'],
 ['2025','8月','上旬','暑假'],['2025','8月','下旬','暑假'],['2025','9月','上旬','开学·选课'],['2025','9月','下旬','招聘季'],
 ['2025','10月','上旬','国庆'],['2025','10月','下旬',''],['2025','11月','上旬','期中考试'],['2025','11月','下旬',''],
 ['2025','12月','上旬',''],['2025','12月','下旬','跨年'],['2026','1月','上旬','期末考试'],['2026','1月','下旬','寒假'],
 ['2026','3月','上旬','开学'],['2026','3月','下旬',''],['2026','4月','上旬','毕设中期检查'],['2026','4月','下旬',''],
 ['2026','5月','上旬',''],['2026','5月','下旬',''],['2026','6月','上旬','毕业答辩'],['2026','6月','下旬','毕业设计布展']
];
const MILESTONES = {1:'开题',11:'期中',15:'期末',19:'中期检查',23:'答辩',24:'毕业布展'};
function semesterOf(t){return t<=16?1:2}
function monthOf(t){return Math.ceil(t/2)}

const CHARS = {
 xu:{n:'徐辞',attr:'xue',domain:'学业',ability:'共同计划',color:'#55BBDA',dir:'xu_ci',def:'default',
   intro:'（人物介绍先保密，正式版里慢慢认识）',
   answer:'……',
   stages:["临时复习搭子","共同计划的人","会共享失误的人","计划之外的人"],
   abil:['学业事件开始前把风险等级展开为确切成功率，并显示主判定属性与主要风险。',
         '每月首次学习行动若按计划执行（消耗≥2的学习安排），行动点消耗-1，最低为1。',
         '每学期第一次学业失败不直接结算，生成需要额外意志成本的补救机会。',
         '每学期首次“无属性收益”的休闲行动返还1行动点。']},
 jiang:{n:'江彦回',attr:'jiao',domain:'校园',ability:'帮你问问',color:'#3C7FB3',dir:'jiang',def:'smile',
   intro:'（人物介绍先保密，正式版里慢慢认识）',
   answer:'……',
   stages:['热心学长','万能学长','会来找你帮忙的人','不需要逞强的人'],
   abil:['剧情选项显示数值变化与基础判定概率；校园/社团事件展开额外流程信息。',
         '部分未满足的校园活动门槛可改用一次交涉判定尝试进入；失败正常支付成本。',
         '规则类坏事件出现【找江彦回问问】补救分支（每学期限1次）。',
         '每学期第一次校园规则类大失败转为连续补救事件。']},
 li:{n:'李伊绵',attr:'chuang',domain:'创意',ability:'另一个视角',color:'#E87D52',dir:'li',def:'smile',
   intro:'（人物介绍先保密，正式版里慢慢认识）',
   answer:'……',
   stages:['一起画过涂鸦的人','常一起散步的人','可以不说客套话的人','见过不好看那一面的人'],
   abil:['创意事件骰点较差时出现一个额外解决方案（改变收益结构而非纯加成）。',
         '作品/创作成功时可能追加“表达/包装”评价，普通结果可转为意志收益。',
         '创意失败时可选择保留草稿，减少损失并记录【不满意但没丢】。',
         '每学期一次，创作大失败可不销毁项目，转为非主流分支继续推进。']},
 duan:{n:'宋缎',attr:'cai',domain:'金钱',ability:'算笔账',color:'#C9563A',dir:'song_duan',def:'default',
   intro:'（人物介绍先保密，正式版里慢慢认识）',
   answer:'……',
   stages:['有利用价值的对象','合作搭档','能说亏损的人','一起押注未来的人'],
   abil:['金钱事件显示净收益、亏损确切概率；日程界面显示月底余额预警。',
         '每月首次兼职可选择“压成本”或“提收益”，二选一。',
         '一次投资/采购失败可把部分损失转为库存标签（每学期限1次）。',
         '大型项目首次投入降低，并允许一次有还款节点的周转。']},
 jin:{n:'宋锦',attr:'ti',domain:'体质',ability:'搭子',color:'#6b6fa8',dir:'song_jin',def:'default',
   intro:'（人物介绍先保密，正式版里慢慢认识）',
   answer:'……',
   stages:['网友？','夜跑搭子','可以一起沉默的人','会主动叫你出门的人'],
   abil:['夜跑、体测、健康事件可投人物介入骰；可能无效，也可能把失败变成一起休息。',
         '体质失败造成的意志损耗减半；连续两回合锻炼获得【互相监督】。',
         '连续高强度学习后出现短途散步选项，恢复意志（每月限1次）。',
         '每学期第一次健康类大失败提升为普通，或取消一次生病结算。']},
 fa:{n:'叶乏莫',attr:'yun',domain:'幸运',ability:'再试一次',color:'#6d8a4a',dir:'ye_famo',def:'default',
   intro:'（人物介绍先保密，正式版里慢慢认识）',
   answer:'……',
   stages:['病友？','实验共犯','能托付数据的人','允许你喊停的人'],
   abil:['每月一次：消耗5意志重骰一次判定。',
         '重骰后可保留较高结果，但获得【样本污染】；同月再次重骰成本翻倍。',
         '失败时有概率生成【意外发现】标签，兑换小收益。',
         '每学期一次，大失败可改为独特实验事件链，或喊停接受失败并恢复意志。']},
 yun:{n:'叶云安',dir:'ye_yunan',def:'default',noRel:true,
   intro:'（人物介绍先保密，正式版里慢慢认识）',
   answer:'……'}
};
const FACES = {
 xu:['default','default2','smile','blush','warm','lecture','exasperated','flustered'],
 jiang:['smile','wink','happy','blush','shy','serious','awkward','flustered','helpless','uneasy'],
 li:['smile','surprised','gentle','happy','awkward','polite','uneasy','flustered','sad'],
 duan:['default','grin','blush','serious','smile','surprised'],
 jin:['default','blush','nervous','annoyed','tense','smile','talk','smug','flustered'],
 fa:['default','sheepish','blush','serious','smile','surprised'],
 yun:['default','serious','talk','awkward','hurt'],
 nan:['default','smile','uneasy','deadpan','surprised','phone']
};
const REL_CHARS = ['xu','jiang','li','duan','jin','fa'];
const STAGE_NEED = {1:{tags:1,cats:1,pts:15},2:{tags:3,cats:2,pts:40},3:{tags:5,cats:3,pts:80}};

const ACTS = [
 {k:'study',n:'学习',subs:[
  {id:'lib',n:'图书馆自习',ap:1,fx:{xue:3,will:-3}},
  {id:'group',n:'小组讨论',ap:1,fx:{xue:2,jiao:1,will:-2}},
  {id:'thesis',n:'推进毕设',ap:2,fx:{thesis:7,xue:1,will:-5}},
  {id:'cram',n:'刷题冲刺',ap:2,fx:{xue:10,will:-8,health:-6}},
  {id:'open',n:'旁听公开课',ap:1,fx:{xue:2,chuang:1,will:-1}},
  {id:'xu_study',n:'和徐辞对计划',ap:1,fx:{xue:3,will:-2},char:'xu'}]},
 {k:'social',n:'社交',subs:[
  {id:'club',n:'社团活动',ap:1,fx:{jiao:3,will:2,money:-30}},
  {id:'chat',n:'宿舍夜聊',ap:1,fx:{jiao:1,will:4}},
  {id:'forum',n:'逛校园论坛',ap:1,fx:{yun:2,jiao:1,will:1}},
  {id:'dinner',n:'约饭',ap:1,fx:{jiao:2,will:3,money:-60}},
  {id:'jiang_office',n:'去办公室找江彦回',ap:1,fx:{jiao:3,will:-1},char:'jiang'},
  {id:'fa_lab',n:'去叶乏莫的实验室',ap:1,fx:{yun:3,health:-2},char:'fa'}]},
 {k:'work',n:'打工',subs:[
  {id:'tea',n:'奶茶店兼职',ap:1,fx:{money:90,ti:1,will:-3}},
  {id:'tutor',n:'家教',ap:2,fx:{money:195,xue:1,will:-4},req:{xue:25}},
  {id:'stall',n:'夜市摆摊',ap:1,fx:{money:'stall',cai:2,will:-2}},
  {id:'assist',n:'学校助管',ap:1,fx:{money:70,jiao:1,will:-2}},
  {id:'finance',n:'理财入门课',ap:1,fx:{cai:3,will:-2}},
  {id:'duan_stall',n:'帮宋缎看摊',ap:1,fx:{money:70,cai:3,will:-2},char:'duan'}]},
 {k:'exercise',n:'锻炼',subs:[
  {id:'run',n:'夜跑',ap:1,fx:{ti:3,health:4,will:-1}},
  {id:'gym',n:'健身房',ap:1,fx:{ti:4,health:2,money:-30,will:-2}},
  {id:'badminton',n:'羽毛球',ap:1,fx:{ti:2,jiao:1,health:2}},
  {id:'stretch',n:'拉伸冥想',ap:1,fx:{health:5,will:2}},
  {id:'jin_run',n:'和宋锦夜跑',ap:1,fx:{ti:3,health:3},char:'jin'}]},
 {k:'create',n:'创作',subs:[
  {id:'sketch',n:'画速写',ap:1,fx:{chuang:3,will:1}},
  {id:'exhibit',n:'看展',ap:1,fx:{chuang:2,will:3,money:-40}},
  {id:'photo',n:'拍照散步',ap:1,fx:{chuang:1,yun:1,will:3}},
  {id:'poster',n:'接海报单',ap:1,fx:{chuang:1,money:60,will:-2}},
  {id:'demo',n:'偷偷写游戏Demo',ap:2,fx:{chuang:5,will:4,xue:-1}},
  {id:'li_sketch',n:'和李伊绵去写生',ap:1,fx:{chuang:3,will:2},char:'li'}]},
 {k:'rest',n:'休息',subs:[
  {id:'sleep',n:'睡到自然醒',ap:1,fx:{health:7,will:3}},
  {id:'game',n:'打游戏/看直播',ap:1,fx:{will:6,xue:-1}},
  {id:'clinic',n:'校医院体检',ap:1,fx:{health:10,money:-20}},
  {id:'drama',n:'宅宿舍追剧',ap:1,fx:{will:5}}]}
];
const SUB = {}; ACTS.forEach(a=>a.subs.forEach(s=>{s.cat=a.k;SUB[s.id]=s}));
const ROWS = ['上午','下午','晚上'];
const WEEK = ['一','二','三','四','五','六','日'];
const BASE = {xue:18,jiao:12,chuang:22,cai:8,ti:10,yun:15,thesis:0,money:1500,will:70,health:75};
const INHERIT_OPTS = [
 {k:'xue',n:'学识'},{k:'jiao',n:'交涉'},{k:'chuang',n:'创意'},{k:'cai',n:'财商'},{k:'ti',n:'体质'},{k:'yun',n:'幸运'},
 {k:'money',n:'金钱'}
];

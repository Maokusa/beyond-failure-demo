const SAVE_VER = 12;
const WK_SLOTS = ['周六·上午','周六·下午','周日·上午','周日·下午','周日·晚上','周日·深夜'];

const LOCS = {
 dorm:   {n:'宿舍',x:250,y:150,art:'bedroom',attrs:'休息 · 意志',color:'#c9b9e8',desc:'你的床、你的书桌、你的室友留下的半包薯片。周末的宿舍有一种“什么都不做也没关系”的气氛。',
          rooms:{bedroom:'卧室',bath:'浴室',kitchen:'公共厨房'}},
 lab:    {n:'实验楼',x:905,y:120,art:null,bg:'lab',attrs:'幸运 · 学识',color:'#bfe0c4',desc:'生物实验楼的走廊里永远有一股消毒水和豆芽的味道。'},
 library:{n:'图书馆',x:462,y:236,art:'library',attrs:'学识 · 毕设',color:'#f0d9b5',desc:'钟楼底下的老图书馆。周末人少，靠窗的位子终于不用抢了。'},
 canteen:{n:'食堂 · 体育馆',x:820,y:330,art:null,bg:'campus',attrs:'体质 · 健康',color:'#cfe6f2',desc:'一楼是二食堂，二楼是体育馆。打完球下楼吃饭，是\u6052\u6c38\u5927\u5b66最短的幸福路线。'},
 track:  {n:'操场',x:505,y:560,art:null,bg:'track',attrs:'体质 · 健康',color:'#f2c9b5',desc:'四百米跑道。看台的第三排，晚上能看到整个校园的灯。'},
 store:  {n:'便利店',x:182,y:520,art:'store',shop:'convenience',attrs:'消耗品 · 工具',color:'#ffd6c2',desc:'恒永小卖部，二十四小时营业。收银台的阿姨记得每个人买过什么。'},
 hospital:{n:'校医院',x:930,y:590,art:'hospital',pin:true,attrs:'健康',color:'#d6f0ef',desc:'白墙、蓝帘子、永远在排队的体检窗口。'},
 cafe:   {n:'咖啡店',x:190,y:760,art:'cafe',pin:true,shop:'cafe',attrs:'意志 · 交涉',color:'#ead7c3',desc:'“慢半拍”咖啡，学府路上的小店。店主说：喝咖啡的时候，时间会慢半拍。'},
 station:{n:'菜鸡驿站',x:705,y:340,art:null,bg:'station',attrs:'快递 · 网购',color:'#f4b9a6',desc:'实验楼和操场之间的快递点。货架上堆满了纸箱，门口的小黑板写着今天的取件码。'},
 flower: {n:'花店',x:560,y:770,art:'flower',pin:true,shop:'flower',attrs:'创意 · 礼物',color:'#f7d9e3',desc:'“小满花坊”。门口的风铃是用旧钥匙做的。'}
};
const LOC_ACTS = {
 station:[{n:"取件",pickup:1,fx:{},sub:"一次取走所有已到的包裹，放进背包"},{n:"四处看看",meet:1,fx:{}}],
 bedroom:[{n:'睡个午觉',fx:{health:4,will:3}},{n:'在书桌前推毕设',fx:{thesis:4,will:-2}},{n:'打游戏 / 看直播',fx:{will:5,xue:-1}},{n:'整理房间',fx:{will:2,yun:1}}],
 bath:[{n:'泡个热水澡',fx:{health:4,will:2}},{n:'对着镜子练答辩',fx:{jiao:2,will:-1}}],
 kitchen:[{n:'自己做饭',fx:{health:3,money:30},sub:'比吃食堂省 ¥30'},{n:'烤一盘小饼干',fx:{chuang:1,will:1},give:'cookie',sub:'获得礼物【手作饼干】'}],
 lab:[{n:'帮忙做实验',fx:{yun:2,health:-1}},{n:'旁听组会',fx:{xue:2,will:-1}},{n:'四处看看',meet:1,fx:{}}],
 library:[{n:'自习',fx:{xue:3,will:-3}},{n:'查资料推毕设',fx:{thesis:5,xue:1,will:-3}},{n:'在书架间闲逛',fx:{chuang:1,yun:1,will:1},ev:.5},{n:'四处看看',meet:1,fx:{}}],
 canteen:[{n:'健身房',fx:{ti:3,health:2,will:-1}},{n:'吃顿好的',fx:{health:3,will:2,money:-25}},{n:'打羽毛球',fx:{ti:2,jiao:1}},{n:'四处看看',meet:1,fx:{}}],
 track:[{n:'跑五圈',fx:{ti:3,health:3,will:-1}},{n:'坐在看台发呆',fx:{will:4}},{n:'四处看看',meet:1,fx:{}}],
 hospital:[{n:'做个体检',fx:{health:8,money:-20}},{n:'心理咨询',counsel:1,fx:{money:-150},sub:'¥150 · 解除 1 个负面状态'},{n:'领免费维生素',fx:{health:2}},{n:'四处看看',meet:1,fx:{}}],
 store:[{n:'奶茶店周末班',job:'tea',sub:'¥35 · 与手机「打工」同一岗位 · 每周末最多两班'},{n:'在门口吃关东煮看人',fx:{will:2,money:-10}},{n:'四处看看',meet:1,fx:{}}],
 cafe:[{n:'家教周末班',job:'tutor',sub:'¥80 · 需学识≥25 · 每周末最多两班'},{n:'窗边坐一下午',fx:{will:4,chuang:1,money:-18}},{n:'和店主聊天',fx:{jiao:2,will:1}},{n:'四处看看',meet:1,fx:{}}],
 flower:[{n:'帮店主包花',fx:{chuang:2,jiao:1,money:40}},{n:'四处看看',meet:1,fx:{}}]
};
const WHERE_PREF = {xu:['library','library','cafe'],jiang:['canteen','cafe','library'],li:['flower','cafe','flower'],duan:['store','canteen','store'],jin:['track','store','track'],fa:['hospital','lab','lab'],yun:['library','canteen','track','flower','hospital']};

const SHOPS = {
 convenience:{n:'恒永小卖部',loc:'store',art:'store',greet:'收银阿姨：“又来啦？今天关东煮的萝卜炖得特别透。”'},
 flower:{n:'小满花坊',loc:'flower',art:'flower',greet:'店主奶奶：“送人的？还是送自己的？都好，都好。”'},
 cafe:{n:'慢半拍咖啡',loc:'cafe',art:'cafe',greet:'店员：“今天推荐燕麦拿铁。喝完会觉得周一没那么可怕。”'},
 stall:{n:'宋缎的流动摊',loc:null,art:'store',greet:'宋缎：“限时，限量，不讲价——好吧，可以讲一点。”'}
};
const SHOP_CATS = [{k:'food',n:'食品'},{k:'health',n:'健康'},{k:'gift',n:'礼物'},{k:'tool',n:'工具'}];
const ITEMS = [
 {id:'onigiri',n:'金枪鱼饭团',shop:'convenience',cat:'food',price:8,fx:{health:2,will:1},icon:'onigiri',desc:'三角形的安慰。撕包装的顺序永远记不住。'},
 {id:'oden',n:'关东煮（萝卜）',shop:'convenience',cat:'food',price:15,fx:{will:3,health:1},icon:'bowl',pal:{a:'#f3e3b5',b:'#c98a4a'},desc:'阿姨说今天的萝卜炖了四个小时。'},
 {id:'energy',n:'能量饮料',shop:'convenience',cat:'food',price:12,fx:{will:3,health:-2},slot:1,icon:'can',pal:{a:'#55BBDA',b:'#2b5d8a'},desc:'瓶身写着“让你的灵魂提前上班”。周末使用：自由行动 +1 时段。'},
 {id:'notes',n:'学霸笔记复印件',shop:'convenience',cat:'food',price:20,buff:{n:12,a:'xue',t:'下一次学识判定 +12%'},icon:'book',pal:{a:'#fff7d9',b:'#55BBDA'},desc:'不知道是哪一届学长传下来的，页边写着“必考”。'},
 {id:'gum',n:'薄荷口香糖',shop:'convenience',cat:'food',price:5,fx:{will:1},buff:{n:8,a:'jiao',t:'下一次交涉判定 +8%'},icon:'box',pal:{a:'#9be3c9',b:'#ffffff'},desc:'说话之前嚼一片，底气多三分。'},
 {id:'spray',n:'运动喷雾',shop:'convenience',cat:'health',price:16,fx:{health:5},buff:{n:6,a:'ti',t:'下一次体质判定 +6%'},icon:'bottle',pal:{a:'#E87D52',b:'#ffffff'},desc:'“呲——”一声，膝盖说它又可以了。'},
 {id:'noodle',n:'泡面（加蛋）',shop:'convenience',cat:'food',price:10,fx:{will:2,health:1},icon:'bowl',pal:{a:'#ffe08a',b:'#E87D52'},desc:'凌晨两点的米其林。'},
 {id:'bandaid',n:'卡通创可贴',shop:'convenience',cat:'health',price:6,fx:{health:3},icon:'bandage',desc:'图案是一只在摔跤的鸽子。叶老师买过一整盒。'},
 {id:'vitc',n:'维C泡腾片',shop:'convenience',cat:'health',price:25,fx:{health:6},icon:'pill',pal:{a:'#ffb347',b:'#E87D52'},desc:'丢进水里会“滋——”地一声，像小小的烟花。'},
 {id:'eyemask',n:'蒸汽眼罩',shop:'convenience',cat:'health',price:18,fx:{health:2,will:3},icon:'mask',desc:'戴上以后，世界只剩下薰衣草味的黑。'},
 {id:'henbelt',n:'初代雷光骑士变身腰带（二手）',shop:'convenience',cat:'gift',sp:'xu',price:38,icon:'star',pal:{a:'#ffd34d',b:'#d94a4a'},desc:'便利店门口二手寄卖格里的旧玩具。按下按钮还会响，只是变身音效有点走调。寄卖卡上写着：“童年回收，¥38。”'},
 {id:'dogstamp',n:'小狗回形印章',shop:'convenience',cat:'gift',sp:'jiang',price:14,icon:'box',pal:{a:'#ffe08a',b:'#E87D52'},desc:'盖下去是一只举着“已办理”牌子的小狗。适合每天要盖很多很多章的人。'},
 {id:'hazepastel',n:'停产色粉“雾蓝”',shop:'flower',cat:'gift',sp:'li',price:28,icon:'pot',pal:{a:'#8fa6c4',b:'#ffffff'},desc:'奶奶从柜子里翻出来的：“以前有个美院的小姑娘常来问这个颜色，说是她第一次被老师夸的那张画用的。”'},
 {id:'ledger',n:'牛皮纸手账记账本',shop:'cafe',cat:'gift',sp:'duan',price:20,icon:'book',pal:{a:'#c98a4a',b:'#fff7d9'},desc:'每页印着“今日收支 / 今日不想说的事”。第二栏格外宽。'},
 {id:'catcover',n:'猫耳耳机套',shop:'convenience',cat:'gift',sp:'jin',price:18,icon:'box',pal:{a:'#2b2b2b',b:'#ffb3c7'},desc:'套上以后连麦的声音会“软一点”——包装上这么写。某个深夜直播间里，好像有人刷过这个弹幕。'},
 {id:'sproutkit',n:'豆芽观察盒',shop:'flower',cat:'gift',sp:'fa',price:16,icon:'pot',pal:{a:'#5fcf9a',b:'#fff7d9'},desc:'透明盒子，带刻度。说明书：“适合想亲眼看见一条成长曲线的人。”'},
 {id:'chips',n:'大包薯片',shop:'convenience',cat:'gift',price:12,icon:'chips',pal:{a:'#ffd34d',b:'#E87D52'},desc:'番茄味，家庭装。适合在直播前偷偷吃。'},
 {id:'latiao',n:'辣条礼盒',shop:'convenience',cat:'gift',price:9,icon:'box',pal:{a:'#e0533a',b:'#ffd34d'},desc:'“童年回忆限定装”。谁会拒绝辣条呢？'},
 {id:'planner',n:'手帐本',shop:'convenience',cat:'tool',price:120,icon:'book',pal:{a:'#55BBDA',b:'#fff'},desc:'持有效果：每回合结算时 意志+1。写下来的事，就没那么吓人了。',passive:'每回合意志+1'},
 {id:'umbrella',n:'折叠伞',shop:'convenience',cat:'tool',price:35,icon:'umbrella',pal:{a:'#E87D52',b:'#ffd8c6'},desc:'持有效果：遇到下雨的事件时，会有不一样的选项。',passive:'下雨事件出现新选项'},
 {id:'sketchbook',n:'速写本',shop:'convenience',cat:'tool',price:90,icon:'book',pal:{a:'#E87D52',b:'#fff7d9'},desc:'持有效果：创意判定成功率 +5%。',passive:'创意判定+5%'},
 {id:'kneepad',n:'运动护膝',shop:'convenience',cat:'tool',price:90,icon:'kneepad',desc:'持有效果：体质判定成功率 +5%。听说跑步不戴这个的人都会后悔。',passive:'体质判定+5%'},
 {id:'sunflower',n:'向日葵（单支）',shop:'flower',cat:'gift',price:20,icon:'flower',pal:{a:'#ffcc33',b:'#8a5a2b'},desc:'永远朝着亮的地方。很难送错的花。'},
 {id:'daisy',n:'小雏菊花束',shop:'flower',cat:'gift',price:45,icon:'bouquet',pal:{a:'#ffffff',b:'#ffd34d'},desc:'一大把小小的、不起眼的、很努力在开的花。'},
 {id:'babybreath',n:'满天星',shop:'flower',cat:'gift',price:30,icon:'bouquet',pal:{a:'#eef4ff',b:'#cfd8ff'},desc:'店主奶奶说：它不抢风头，但没有它，花束就不完整。'},
 {id:'bookmark',n:'干花书签',shop:'flower',cat:'gift',price:15,icon:'bookmark',desc:'压平的三色堇，夹在书里能放很多年。'},
 {id:'succulent',n:'多肉盆栽',shop:'flower',cat:'gift',price:35,icon:'pot',pal:{a:'#8fd18f',b:'#c98a4a'},desc:'一周浇一次水就能活。可能比某些人活得还好。'},
 {id:'bellflower',n:'白色桔梗',shop:'flower',cat:'gift',price:40,icon:'flower',pal:{a:'#f4f1ff',b:'#7aa36b'},desc:'花语据说是“不变的爱”。也有人说是“安静地陪着”。'},
 {id:'mint',n:'薄荷盆栽',shop:'flower',cat:'health',price:25,fx:{health:2,will:3},icon:'pot',pal:{a:'#5fcf9a',b:'#E87D52'},desc:'摆在书桌上。熬夜时揪一片闻闻。'},
 {id:'charm',n:'四叶草御守',shop:'flower',cat:'health',price:30,buff:{n:8,a:null,t:'下一次任意判定 +8%'},icon:'pot',pal:{a:'#5fcf9a',b:'#ffd34d'},desc:'奶奶说是去年六月一个姑娘寄存在这里的。'},
 {id:'lavender',n:'薰衣草香包',shop:'flower',cat:'health',price:18,fx:{will:4},icon:'sachet',desc:'放在枕头边，据说能让人少做一个噩梦。'},
 {id:'clover',n:'四叶草标本',shop:'flower',cat:'tool',price:90,icon:'clover',desc:'持有效果：幸运判定成功率 +5%。店主奶奶说这是她孙女在操场上找到的。',passive:'幸运判定+5%'},
 {id:'espresso',n:'双份浓缩',shop:'cafe',cat:'food',price:22,fx:{will:2,health:-3},slot:1,icon:'cup',pal:{a:'#3a2416',b:'#E87D52'},desc:'小小一杯，苦得像一个决定。周末使用：自由行动 +1 时段。'},
 {id:'americano',n:'冰美式',shop:'cafe',cat:'food',price:18,fx:{will:4,health:-1},icon:'cup',pal:{a:'#5a3a26',b:'#ffffff'},desc:'苦，但是清醒。和毕设一样。'},
 {id:'latte',n:'燕麦拿铁',shop:'cafe',cat:'food',price:24,fx:{will:6},icon:'cup',pal:{a:'#f3e3c8',b:'#E87D52'},desc:'拉花是一只歪掉的猫。'},
 {id:'matcha',n:'抹茶拿铁',shop:'cafe',cat:'food',price:26,fx:{will:5,health:1},icon:'cup',pal:{a:'#9cc96b',b:'#55BBDA'},desc:'绿得很认真。'},
 {id:'soda',n:'柠檬气泡水',shop:'cafe',cat:'food',price:15,fx:{health:2,will:2},icon:'bottle',pal:{a:'#d9f5a0',b:'#55BBDA'},desc:'气泡往上跑的样子，像在替你着急。'},
 {id:'croissant',n:'黄油可颂',shop:'cafe',cat:'food',price:14,fx:{health:2,will:2},icon:'croissant',desc:'掉渣。很多渣。'},
 {id:'beans',n:'手冲豆礼盒',shop:'cafe',cat:'gift',price:68,icon:'gift',pal:{a:'#55BBDA',b:'#E87D52'},desc:'埃塞俄比亚，浅烘。适合在凌晨的办公室里慢慢喝。'},
 {id:'cookies',n:'曲奇铁罐',shop:'cafe',cat:'gift',price:32,icon:'jar',desc:'吃完以后，罐子可以用来装零钱——有人会很喜欢这一点。'},
 {id:'thermos',n:'保温杯',shop:'cafe',cat:'tool',price:180,icon:'bottle',pal:{a:'#E87D52',b:'#3a3a3a'},desc:'持有效果：每回合结算时 健康+1。多喝热水，是真的。',passive:'每回合健康+1'},
 {id:'keychain',n:'盲盒钥匙扣',shop:'stall',cat:'gift',price:25,icon:'star',desc:'宋缎进的货。“隐藏款概率 1/12，抽到了记得夸我眼光好。”'},
 {id:'cookie',n:'手作饼干',shop:null,cat:'gift',price:0,icon:'croissant',pal:{a:'#e8b46a',b:'#8a5a2b'},desc:'你在公共厨房烤的。形状不太对称，但很香。'}
];
const ITEM = {}; ITEMS.forEach(i=>ITEM[i.id]=i);
const GIFT_PREF = {
 xu:{love:['henbelt','bookmark'],like:['babybreath','cookies','cookie'],hate:['latiao','chips']},
 jiang:{love:['dogstamp','beans'],like:['bellflower','cookies','cookie'],hate:['succulent']},
 li:{love:['hazepastel','daisy'],like:['sunflower','bellflower','cookie'],hate:['keychain']},
 duan:{love:['ledger','cookies'],like:['beans','latiao','keychain'],hate:['babybreath','daisy']},
 jin:{love:['catcover','chips'],like:['latiao','sunflower','keychain'],hate:['bellflower','bookmark']},
 fa:{love:['sproutkit','succulent'],like:['sunflower','latiao','cookie'],hate:['beans']}
};
const GIFT_HATE = {
 xu:'（示范）嗯……',
 jiang:'（示范）嗯……',
 li:'（示范）嗯……',
 duan:'（示范）嗯……',
 jin:'（示范）嗯……',
 fa:'（示范）嗯……'
};
const GIFT_LINES={xu:{love:'（示范）谢谢，很喜欢。',like:'（示范）谢谢。',meh:'（示范）收到了。'},jiang:{love:'（示范）谢谢，很喜欢。',like:'（示范）谢谢。',meh:'（示范）收到了。'},li:{love:'（示范）谢谢，很喜欢。',like:'（示范）谢谢。',meh:'（示范）收到了。'},duan:{love:'（示范）谢谢，很喜欢。',like:'（示范）谢谢。',meh:'（示范）收到了。'},jin:{love:'（示范）谢谢，很喜欢。',like:'（示范）谢谢。',meh:'（示范）收到了。'},fa:{love:'（示范）谢谢，很喜欢。',like:'（示范）谢谢。',meh:'（示范）收到了。'}};
const SMS={};
const ICON_PAT = {
 cup:['............','..kkkkkkk...','.kaaaaaaak..','.kbbbbbbbkkk','.kbbbbbbbk.k','.kbbbbbbbk.k','.kbbbbbbbkkk','.kbbbbbbbk..','..kbbbbbk...','...kkkkk....','.kkkkkkkkk..','............'],
 can:['....kkkk....','...kwwwwk...','...kaaaak...','...kaaaak...','...kbbbbk...','...kbwwbk...','...kbwwbk...','...kbbbbk...','...kaaaak...','...kaaaak...','...kwwwwk...','....kkkk....'],
 onigiri:['.....kk.....','....kwwk....','...kwwwwk...','...kwwwwk...','..kwwwwwwk..','..kwwwwwwk..','.kwwkkkkwwk.','.kwkggggkwk.','kwwkggggkwwk','kkkkggggkkkk','...kkkkkk...','............'],
 bowl:['............','...a..a.a...','....a.a.a...','..kkkkkkkk..','.kaaaaaaaak.','kaaaaaaaaaak','kbbbbbbbbbbk','.kbbbbbbbbk.','..kbbbbbbk..','...kkkkkk...','............','............'],
 bandage:['............','.......kkk..','......kaaak.','.....kawaak.','....kaaaak..','...kawawak..','..kaawawk...','.kaaawak....','.kaawak.....','..kaak......','...kk.......','............'],
 pill:['............','..kkkkkkkk..','..kwwwwwwk..','..kkkkkkkk..','..kaaaaaak..','..kawwwwak..','..kawbbwak..','..kawbbwak..','..kawwwwak..','..kaaaaaak..','..kkkkkkkk..','............'],
 mask:['............','............','k..........k','.kkkkkkkkkk.','kppppppppppk','kpwwppppwwpk','kpwkppppkwpk','kppppppppppk','.kppkkkkppk.','..kkk..kkk..','............','............'],
 chips:['............','..kkkkkkkk..','..kbbbbbbk..','..kaaaaaak..','..kaawwaak..','..kawaawak..','..kaawwaak..','..kaaaaaak..','..kaaaaaak..','..kbbbbbbk..','..kkkkkkkk..','............'],
 box:['............','............','.kkkkkkkkkk.','.kaaaaaaaak.','.kabbbbbbak.','.kabaaaabak.','.kabaaaabak.','.kabbbbbbak.','.kaaaaaaaak.','.kkkkkkkkkk.','............','............'],
 book:['............','.kkkkkkkkk..','.kaaaaaaakk.','.kabbbbbaak.','.kabkkkbaak.','.kabbbbbaak.','.kabkkbbaak.','.kabbbbbaak.','.kaaaaaaaak.','.kkkkkkkkak.','..kkkkkkkk..','............'],
 umbrella:['.....kk.....','...kkaakk...','..kaabaaak..','.kaabaabaak.','.kabaabaabk.','kkkkkkkkkkkk','.....k......','.....k......','.....k......','.....k..k...','......kk....','............'],
 kneepad:['............','...kkkkkk...','..kbbbbbbk..','..kbaaaabk..','..kbawwabk..','..kbawwabk..','..kbaaaabk..','..kbbbbbbk..','..kbaaaabk..','..kbbbbbbk..','...kkkkkk...','............'],
 flower:['....kkkk....','...kaaaak...','..kaabbaak..','..kabbbbak..','..kaabbaak..','...kaaaak...','....kkkk....','.....kg.....','..kk.kg.....','..kggkg.....','....kgg.....','.....kk.....'],
 bouquet:['..ka.ak.ka..','.kaak.kaak..','.kabakkabak.','..kkaaakk...','...kabak....','....kgk.....','...kgggk....','..krggrk....','..krrrrrk...','...krrrk....','....krk.....','.....k......'],
 bookmark:['....kkkk....','....kppk....','....kpak....','....kaak....','....kpak....','....kppk....','....kgpk....','....kgpk....','....kppk....','....kpkp....','....kk.k....','............'],
 pot:['...kk..kk...','..kaak.kaak.','..kaaakaaak.','...kaaaaak..','....kaaak...','..kkkkkkkk..','..kbbbbbbk..','...kbbbbk...','...kbbbbk...','....kkkk....','............','............'],
 gift:['....k..k....','...kak.kak..','....kaak....','.kkkkaakkkk.','.kbbbaabbbk.','.kkkkaakkkk.','..kbbaabbk..','..kbbaabbk..','..kbbaabbk..','..kbbaabbk..','..kkkkkkkk..','............'],
 jar:['............','...kkkkkk...','..kbbbbbbk..','...kkkkkk...','..kccccccck.','..kcaacaack.','..kccccccck.','..kcacaacck.','..kccccccck.','..kcaaccack.','...kkkkkkk..','............'],
 bottle:['....kkkk....','....kbbk....','....kkkk....','...kwaaak...','..kwaaaaak..','..kwaaaaak..','..kwbbbbak..','..kwbbbbak..','..kwaaaaak..','..kwaaaaak..','...kkkkkk...','............'],
 croissant:['............','............','...kkkkkk...','..kaabbaak..','.kabaabaabk.','kaabaabaabak','kabaabaabaak','.kk.kkkk.kk.','............','............','............','............'],
 sachet:['....k..k....','.....kk.....','....kkkk....','...kppppk...','..kppvppk...','..kpvpvppk..','..kppvpppk..','..kpvppvpk..','..kppppppk..','...kkkkkk...','............','............'],
 clover:['............','..kk...kk...','.kggk.kggk..','.kgggkgggk..','..kggggggk..','...kggggk...','..kggggggk..','.kgggkgggk..','.kggk.kggk..','..kk.k.kk...','.....k......','......k.....'],
 star:['.....kk.....','.....kk.....','....kaak....','kkkkkaakkkkk','.kaaaaaaaak.','..kaaaaaak..','...kaaaak...','..kaakkaak..','..kak..kak..','.kk......kk.','............','............']
};
const ICON_DEF = {k:'#3a3a3a',w:'#ffffff',g:'#6bb36b',p:'#f6c1cf',r:'#E87D52',v:'#9c8bd0',c:'#c98a4a'};
const ICON_PAL0 = {onigiri:{g:'#2f3b2f'},bandage:{a:'#f6c79a'},mask:{p:'#cdb3e8'},bookmark:{p:'#fff3d6',a:'#9c8bd0'},jar:{a:'#ffd34d',b:'#55BBDA'},croissant:{a:'#f2b257',b:'#c9752e'},kneepad:{a:'#3a3a3a',b:'#55BBDA'},clover:{},sachet:{p:'#cdb3e8'},star:{a:'#ffd34d'}};

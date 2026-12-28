const PROPS=(()=>{
 const bg=(b,p)=>({t:'bg',bg:b,place:p,npc:null,nan:'default'}),me=t=>({t:'say',who:'nan',face:'default',text:t}),it=t=>({t:'say',who:null,text:t}),by=(w,t)=>({t:'say',who:w,face:null,text:t});
 const D=bg('dormday','宿舍'),N=bg('nightdorm','宿舍 · 深夜'),L=bg('library','图书馆'),C=bg('campus','二食堂');
 const p=(id,title,at,...say)=>({id,title:'道具 · '+title,steps:[{...at},...say]});
 return[
  p('op_bed','开场的宿舍 · 我的床',N,me('躺一下。就一下。')),
  p('op_desk','开场的宿舍 · 我的书桌',N,by('毕业设计','方块和箭头连成了一张图，板上的便条越来越多。')),
  p('op_keep','开场的宿舍 · 小架子',N,me('空的。总说要放点什么。')),
  p('op_ward','开场的宿舍 · 衣柜',N,me('就穿那件黑的吧。……也只有那件黑的。')),
  p('op_bath','开场的宿舍 · 阳台·浴室',N,me('水龙头又没关紧。')),
  p('op_chips','开场的宿舍 · 半包薯片',N,me('室友留下的半包薯片。……还是脆的。')),
  p('op_sofa','开场的宿舍 · 懒人沙发',N,me('坐下去就不想起来了。')),
  p('op_out','开场的宿舍 · 出门',N,me('大半夜的，去哪儿啊。')),
  p('op_pal','开场的宿舍 · 舍友',N,by('舍友','我在改简历。改到第四版，觉得第一版最好。')),
  p('dorm_desk0','宿舍 · 看看毕业设计（还没动工）',D,it('电脑合着，旁边放着一张开题报告。再推一点，就能开始画草图了。')),
  p('dorm_desk1','宿舍 · 看看毕业设计（草图）',D,it('桌上摊着几张手绘草图，板上钉了两张。接下来该把流程理清楚。')),
  p('dorm_desk2','宿舍 · 看看毕业设计（流程图）',D,it('方块和箭头连成了一张图，板上的便条越来越多。再往后，就该让它真的跑起来了。')),
  p('dorm_desk3','宿舍 · 看看毕业设计（系统能跑了）',D,it('屏幕上是能点的页面，打印稿摞了一小叠。最后剩下布展用的展板。')),
  p('dorm_desk4','宿舍 · 看看毕业设计（展板做好了）',D,it('展板立在书桌边上，右下角印着二维码。只等答辩那天了。')),
  p('dorm_chips','宿舍 · 半包薯片',D,me('室友留下的半包薯片。……还是脆的。')),
  p('dorm_sofa','宿舍 · 懒人沙发（舍友正坐着）',D,by('舍友','坐，我往边上挪挪。')),
  p('dorm_ward','宿舍 · 衣柜（平时点开，名字下面那行小字）',D,it('平时顾不上，周末再收拾')),
  p('dorm_bath','宿舍 · 阳台·浴室（平时点开，名字下面那行小字）',D,it('平时匆匆冲个澡，周末再慢慢泡')),
  p('dorm_keep0','宿舍 · 小架子（还空着）',D,it('还空着。路上看到闪一下的小东西，走过去捡起来，就会摆在这儿。')),
  p('dorm_keep1','宿舍 · 小架子（摆了东西）',D,it('点一样看看。')),
  ...[['栀子花','宿舍楼下那几棵，开得最凶。'],['蝉蜕','完整的一只，爪子还抓着树皮。'],['小石子','湖边捡的，湿的时候更好看。'],['羽毛','不知道哪只鸽子掉的。'],['四叶草','数了三遍，真的是四片。'],['玻璃弹珠','里面有一小团火。'],['汽水瓶盖','再来一瓶……才怪。'],['羽毛球','毛掉了两根，还能打。'],['旧校徽','别针锈了，字还看得清。'],['塑料戒指','夜市五块钱三个的那种。']].map(([n,t],i)=>p('find_'+i,'捡到的小东西 · '+n,D,it(t))),
  ...[['bed','宿舍 · 我的床',D],['desk','宿舍 · 我的书桌',D],['keep','宿舍 · 小架子',D],['ward','宿舍 · 衣柜',D],['bath','宿舍 · 阳台·浴室',D],['sofa','宿舍 · 懒人沙发',D],['out','宿舍 · 出门',D],['seat','图书馆 · 空位',L],['shelf','图书馆 · 书架',L],['eat','二食堂 · 空位',C],['up','二食堂 · 上二楼',C]].map(([k,n,b])=>p('pre_'+k,n+'（点开先说的话，现在空着）',b)),
  p('lib_water','图书馆 · 饮水机（接一杯水喝）',L,me('……有点烫。')),
  p('lib_shelf','图书馆 · 书架（平时点开，名字下面那行小字）',L,it('平时来去匆匆，周末再慢慢逛')),
  p('lib_board0','图书馆 · 公告栏（开题季）',L,it('开题季提醒：提交前记得检查题目、页眉年份和图注编号。')),
  p('lib_board1','图书馆 · 公告栏（平时）',L,it('答辩材料请于截止日前提交。')),
  p('mess_win0','二食堂 · 早点窗口（跟阿姨说句话）',C,by('打菜阿姨','包子刚出笼，拿的时候小心烫。')),
  p('mess_win1','二食堂 · 家常菜窗口（跟阿姨说句话）',C,by('打菜阿姨','同学，吃点什么？')),
  p('mess_win2','二食堂 · 面食窗口（跟师傅说句话）',C,by('面食师傅','面要宽的还是细的？辣子自己加。')),
  p('mess_full','二食堂 · 窗口（手里已经端着一份）',C,it('先把手里这份吃了，不够再来。')),
  p('mess_late','二食堂 · 收摊以后点什么都是这句',C,it('都收摊了。')),
  p('mess_up','二食堂 · 楼梯（手里端着饭）',C,me('先把饭吃了再上去。')),
  p('mess_soup','二食堂 · 免费汤',C,me('紫菜蛋花汤，不要钱。'),me('捞了三勺，捞到一片蛋花。')),
  p('mess_tv','二食堂 · 电视',C,it('“……局部地区有阵雨。”'),it('局部地区，说的永远是我站的地方。')),
  p('mess_menu0','二食堂 · 今日菜单（下午）',C,it('下午别的窗口都关了，只剩家常菜。')),
  p('mess_menu1','二食堂 · 今日菜单（早上和晚上）',C,it('新菜：草莓炒鸡蛋。……谁点谁知道。'))]})();
const UI_TEXT={
 prop_bed:{t:'我的床',where:'宿舍里的牌子'},prop_desk:{t:'我的书桌',where:'宿舍里的牌子'},prop_keep:{t:'小架子',where:'宿舍里的牌子'},prop_ward:{t:'衣柜',where:'宿舍里的牌子'},prop_bath:{t:'阳台·浴室',where:'宿舍里的牌子'},prop_chips:{t:'半包薯片',where:'宿舍里的牌子'},prop_sofa:{t:'懒人沙发',where:'宿舍里的牌子'},prop_out:{t:'出门',where:'宿舍、图书馆、食堂门口的牌子'},
 prop_shelf:{t:'书架',where:'图书馆里的牌子'},prop_water:{t:'饮水机',where:'图书馆里的牌子'},prop_board:{t:'公告栏',where:'图书馆里的牌子'},
 prop_up:{t:'上二楼·体育馆',where:'二食堂里的牌子'},prop_soup:{t:'免费汤',where:'二食堂里的牌子'},prop_menu:{t:'今日菜单',where:'二食堂里的牌子'},prop_tv:{t:'电视',where:'二食堂里的牌子'},prop_win0:{t:'早点窗口',where:'二食堂里的牌子'},prop_win1:{t:'家常菜窗口',where:'二食堂里的牌子'},prop_win2:{t:'面食窗口',where:'二食堂里的牌子'},
 find_0:{t:'栀子花',where:'捡到的小东西'},find_1:{t:'蝉蜕',where:'捡到的小东西'},find_2:{t:'小石子',where:'捡到的小东西'},find_3:{t:'羽毛',where:'捡到的小东西'},find_4:{t:'四叶草',where:'捡到的小东西'},find_5:{t:'玻璃弹珠',where:'捡到的小东西'},find_6:{t:'汽水瓶盖',where:'捡到的小东西'},find_7:{t:'羽毛球',where:'捡到的小东西'},find_8:{t:'旧校徽',where:'捡到的小东西'},find_9:{t:'塑料戒指',where:'捡到的小东西'}};
window.PROP={
 say(id,name,mine='我'){const e=PROPS.find(q=>q.id===id),P=window.G&&G.peek,who=w=>{try{return CHARS[w]?P('displayName')(w):w==='sys'?'系统':w}catch(x){return w}},sub=v=>{try{return P('nameSub')(v)}catch(x){return v}};
  return(e?e.steps:[]).filter(q=>q&&q.t==='say'&&typeof q.text==='string'&&q.text).map(q=>({n:q.who==='nan'?mine:q.who==null||q.who===''?name:who(q.who),t:sub(q.text)}))},
 text(id){return this.say(id,'').map(q=>q.t).join('')},
 name(id){const v=UI_TEXT[id];return v&&typeof v==='object'?v.t:v||''}};

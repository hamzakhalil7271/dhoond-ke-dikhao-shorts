"""story.py N out.json : writes story number N by itself (no AI, no internet). Lines are 'urdu|roman'; *word = yellow caption.
Every story has its own premise (premises.py: who, why, from whom, pay-off), one of 6 plot shapes, and lines not used in the last stories."""
import functools,json,random,sys
from collections import Counter
from premises import P,SEEK
PL={ # place: (urdu name, roman name, title name)
'bhoosa':('بھوسے کے ڈھیر','bhoosay ke *dhair','Bhoose Ke Dher'),'barf':('برف کے ڈھیر','*barf ke *dhair','Barf Ke Dher'),'patte':('سوکھے پتوں کے ڈھیر','sookhay *patton ke dhair','Patton Ke Dher'),
'ret':('ریت کے ٹیلے','*ret ke teelay','Ret Ke Teele'),'lakdi':('لکڑیوں کے ڈھیر','*lakriyon ke dhair','Lakriyon Ke Dher'),'koyla':('کوئلے کے ڈھیر','*koylay ke dhair','Koyle Ke Dher'),
'kapas':('کپاس کے ڈھیر','*kapas ke dhair','Kapas Ke Dher'),'pathar':('پتھروں کے ڈھیر','*pathron ke dhair','Pathron Ke Dher')}
ORDER=['barf','ret','koyla','kapas','patte','pathar','bhoosa','lakdi']
L={
't_spear':['فوجی آتے ہی لمبے نیزے اندر گھسانا شروع کر دیتے ہیں۔|fauji aatay hi lambay *nezay andar ghusana shuru kar dete hain.','اچانک نیزے اندر آنے لگتے ہیں، ایک تو بالکل کان کے پاس سے گزرا۔|achanak *nezay andar aane lagtay hain, aik to bilkul *kaan ke paas se guzra.'],
'f_spear':['تم فوراً اپنے گرد لکڑی کا مضبوط ڈبہ بنا لیتے ہو، اب نیزے باہر ہی رک گئے۔|tum foran apne gird *lakri ka mazboot dabba bana letay ho, ab nezay bahar hi *ruk gaye.','لیکن تم لکڑی کے تختے جوڑ کر ڈبہ بنا لیتے ہو، اور نیزے ٹکرا کر رک جاتے ہیں۔|lekin tum *lakri ke takhtay jor kar dabba bana letay ho, aur nezay takra kar *ruk jatay hain.'],
't_air':['مگر بند ڈبے میں سانس گھٹنے لگتا ہے۔|magar band dabbay mein *saans ghutne lagta hai.','اب نیا مسئلہ، ڈبے کے اندر ہوا ختم ہو رہی ہے۔|ab naya masla, dabbay ke andar *hawa khatam ho rahi hai.'],
'f_air':['تم ایک کھوکھلا بانس اوپر تک نکال دیتے ہو، اور تازہ ہوا آنے لگتی ہے۔|tum aik khokhla *baans upar tak nikaal dete ho, aur *taza hawa aane lagti hai.','تم بانس کا پائپ اوپر باہر نکالتے ہو، اور سانس بحال ہو جاتا ہے۔|tum *baans ka pipe upar bahar nikaltay ho, aur *saans bahaal ho jata hai.'],
't_dog':['پھر فوجی کتے لے آئے، جو تمہاری خوشبو سونگھ رہے ہیں۔|phir fauji *kuttay le aaye, jo tumhari *khushboo soongh rahe hain.','اب سونگھنے والے کتے سیدھا تمہاری طرف بڑھ رہے ہیں۔|ab soonghnay walay *kuttay seedha tumhari taraf barh rahe hain.'],
'f_dog':['تم اندر لہسن لٹکا دیتے ہو، تیز بو سے کتے الٹے پاؤں بھاگ گئے۔|tum andar *lehsan latka dete ho, tez boo se kuttay ultay paon *bhaag gaye.','تم نے لہسن کی مالا ٹانگ دی، اور کتے راستہ بھول کر بھاگ نکلے۔|tum ne *lehsan ki mala taang di, aur kuttay raasta bhool kar *bhaag nikle.'],
't_drone':['اچانک اوپر ڈرون آ گیا، جو جسم کی گرمی دیکھ سکتا ہے۔|achanak upar *drone aa gaya, jo jism ki *garmi dekh sakta hai.','اب فوجیوں نے گرمی پکڑنے والا ڈرون اڑا دیا۔|ab faujiyon ne *garmi pakarne wala *drone ura diya.'],
'f_drone':['تم چھت پر چمکیلی پنی لگا دیتے ہو، اور ڈرون کو کچھ نظر نہیں آتا۔|tum chhat par chamkeeli *panni laga dete ho, aur drone ko kuch *nazar nahi aata.','تم اوپر پنی کی تہہ بچھا دیتے ہو، گرمی اندر ہی رک گئی، ڈرون خالی ہاتھ واپس۔|tum upar *panni ki teh bichha dete ho, garmi andar hi ruk gayi, drone *khali haath wapas.'],
't_sound':['ایک فوجی کان لگا کر سن رہا ہے، اور تمہارا دل زور زور سے دھڑک رہا ہے۔|aik fauji *kaan laga kar sun raha hai, aur tumhara *dil zor zor se dharak raha hai.','تمہیں چھینک آ گئی، اور باہر کھڑا فوجی فوراً رک گیا۔|tumhein *chheenk aa gayi, aur bahar khara fauji foran *ruk gaya.'],
'f_sound':['تم دیواروں پر روئی بھر دیتے ہو، اب کوئی آواز باہر نہیں جاتی۔|tum deewaron par *rooi bhar dete ho, ab koi *awaaz bahar nahi jati.','تم چاروں طرف روئی لگا دیتے ہو، اور اندر کی آواز اندر ہی رہتی ہے۔|tum charon taraf *rooi laga dete ho, aur andar ki *awaaz andar hi rehti hai.'],
't_food':['گھنٹے گزر گئے، اور بھوک سے پیٹ میں چوہے دوڑ رہے ہیں۔|ghantay guzar gaye, aur *bhook se pait mein *choohay daur rahe hain.','اب بھوک اتنی لگی ہے کہ باہر نکلنے کا دل کر رہا ہے۔|ab *bhook itni lagi hai ke bahar nikalne ka dil kar raha hai.'],
'f_food':['شکر ہے تم سیبوں کی ٹوکری ساتھ لائے تھے، مزے سے کھاؤ۔|shukar hai tum *saibon ki tokri sath laaye thay, mazay se khao.','لیکن تم نے پہلے ہی پھلوں کی ٹوکری چھپا رکھی تھی۔|lekin tum ne pehle hi *phalon ki tokri chhupa rakhi thi.'],
't_metal':['اب میٹل ڈیٹیکٹر آ گیا، اور وہ تمہارے پاس بیپ بیپ کر رہا ہے۔|ab *metal detector aa gaya, aur woh tumhare paas *beep beep kar raha hai.','فوجی اب لوہا پکڑنے والی مشین لے کر آئے ہیں، اور تمہارے ڈبے میں کیل لگے ہیں۔|fauji ab *loha pakarne wali machine le kar aaye hain, aur tumhare dabbay mein *keel lagay hain.'],
'f_metal':['مگر تم نے دور پرانے ڈبے دبا دیے تھے، فوجی وہیں کھودتے رہ گئے۔|magar tum ne door *puranay dabbay daba diye thay, fauji wahin *khodtay reh gaye.','لیکن تم نے دوسری طرف خالی ٹین چھپائے تھے، مشین وہیں بج گئی۔|lekin tum ne doosri taraf khali *teen chhupaye thay, machine wahin *baj gayi.'],
't_pipe':['مصیبت، ایک فوجی کی نظر تمہارے پائپ پر پڑ گئی۔|museebat, aik fauji ki nazar tumhare *pipe par par gayi.','ایک فوجی پوچھتا ہے، یہ بانس یہاں کیسے نکل آیا؟|aik fauji poochta hai, yeh *baans yahan kaise nikal aaya?'],
'f_pipe':['تم نیچے سے پائپ پر پھول لگا دیتے ہو، اور فوجی اسے پودا سمجھ لیتے ہیں۔|tum neechay se pipe par *phool laga dete ho, aur fauji usay *pauda samajh letay hain.','پائپ کے اوپر پھول کھلا دو، اب یہ صرف ایک پودا ہے۔|pipe ke upar *phool khila do, ab yeh sirf aik *pauda hai.'],
't_fire':['غصے میں فوجیوں نے پورے ڈھیر کو آگ لگا دی۔|ghussay mein faujiyon ne pooray dhair ko *aag laga di.','اب فوجیوں کا صبر ختم، انہوں نے ڈھیر کو آگ دکھا دی۔|ab faujiyon ka sabar khatam, unhon ne dhair ko *aag dikha di.'],
't_smoke':['اب فوجی اندر دھواں چھوڑ رہے ہیں، تاکہ تم خود باہر نکلو۔|ab fauji andar *dhuan chhor rahe hain, taake tum khud *bahar niklo.','اچانک ہر طرف دھواں بھر گیا، آنکھیں جل رہی ہیں۔|achanak har taraf *dhuan bhar gaya, *aankhein jal rahi hain.'],
't_digger':['اب فوجی بڑی مشین لے آئے، اور ڈھیر اوپر سے غائب ہو رہا ہے۔|ab fauji *bari machine le aaye, aur dhair upar se *ghayab ho raha hai.','پھر کھدائی والی مشین آئی، اور ایک ہی وار میں آدھی چھت اڑ گئی۔|phir *khudai wali machine aayi, aur aik hi waar mein *aadhi chhat ur gayi.'],
'f_pit':['تم جلدی سے نیچے گڑھا کھود کر زمین کے اندر چلے جاتے ہو، اور اوپر ڈھکن بند۔|tum jaldi se neechay *garha khod kar *zameen ke andar chalay jatay ho, aur upar dhakkan band.','اب ایک ہی راستہ ہے، نیچے کھودو، اور زمین کے اندر نیا کمرہ بنا لو۔|ab aik hi raasta hai, neechay *khodo, aur zameen ke andar *naya kamra bana lo.'],
't_flood':['مگر فوجیوں نے پائپ لگا کر پانی چھوڑ دیا، اور کمرہ بھرنے لگا۔|magar faujiyon ne pipe laga kar *paani chhor diya, aur kamra *bharne laga.','اچانک اوپر سے پانی گرنے لگا، اور پانی گردن تک آ گیا۔|achanak upar se *paani girne laga, aur paani *gardan tak aa gaya.'],
'f_flood':['تم کونے میں ایک اور گڑھا کھودتے ہو، اور سارا پانی نیچے نکل جاتا ہے۔|tum konay mein aik aur *garha khodtay ho, aur sara paani neechay *nikal jata hai.','تم فرش میں نالی کھود دیتے ہو، اور پانی خود نیچے بہہ جاتا ہے۔|tum farsh mein *naali khod dete ho, aur paani khud neechay *beh jata hai.'],
't_snake':['رات ہو گئی، اور اندھیرے میں کچھ رینگ رہا ہے، یہ تو سانپ ہے!|raat ho gayi, aur *andheray mein kuch reeng raha hai, yeh to *saanp hai!','رات کو آنکھ کھلی، تو سامنے ایک سانپ بیٹھا تھا۔|raat ko aankh khuli, to samnay aik *saanp baitha tha.'],
'f_snake':['تم آہستہ سے لوہے کی چادر بیچ میں گاڑ دیتے ہو، اور سانپ باہر رہ گیا۔|tum aahista se *lohay ki chadar beech mein gaar dete ho, aur saanp *bahar reh gaya.','تم ہلے بغیر لوہے کا دروازہ لگا دیتے ہو، سانپ اب دوسری طرف ہے۔|tum hilay baghair *lohay ka darwaza laga dete ho, saanp ab *doosri taraf hai.'],
'tunnel':['اب رکنا خطرناک ہے، اس لیے تم رات بھر لمبی سرنگ کھودتے ہو، سیدھا فوجیوں کے نیچے سے۔|ab rukna khatarnak hai, is liye tum raat bhar lambi *surang khodtay ho, seedha *faujiyon ke neechay se.','آخری چال، تم اندھیرے میں سرنگ کھودنا شروع کرتے ہو، اور فوجی اوپر چلتے رہتے ہیں۔|aakhri chaal, tum andheray mein *surang khodna shuru kartay ho, aur fauji *upar chaltay rehtay hain.'],
'e_khema':['صبح تم باہر نکلتے ہو، اور یہ کیا، تم فوجیوں کے اپنے خیمے کے سامنے ہو، ناشتہ بھی تیار ہے!|subah tum bahar nikaltay ho, aur yeh kya, tum faujiyon ke apne *khaimay ke samnay ho, *nashta bhi tayyar hai!'],
'e_gari':['سرنگ سیدھی فوجیوں کی جیپ کے پاس نکلی، اور چابی اندر ہی لگی تھی، ٹاٹا!|surang seedhi faujiyon ki *jeep ke paas nikli, aur *chaabi andar hi lagi thi, tata!'],
'e_wardi':['باہر نکل کر تم انہی کے کپڑے پہن لیتے ہو، اور خود کو ڈھونڈنے والوں میں شامل ہو جاتے ہو!|bahar nikal kar tum *unhi ke kapray pehen letay ho, aur khud ko dhoondne walon mein *shamil ho jatay ho!'],
'e_darakht':['صبح تم دور درخت کے پاس نکلتے ہو، اور فوجی اب تک خالی ڈھیر ڈھونڈ رہے ہیں!|subah tum door *darakht ke paas nikaltay ho, aur fauji ab tak *khali dhair dhoond rahe hain!'],
}
SFX={'t_roof':[['thud',.1],['crash',.3],['thud',.7]],'f_box':[['hammer',.15],['hammer',.35],['clank',.6],['ding',.8]],'t_dark':[['heart',.2],['heart',.6]],'f_lamp':[['pop',.4],['ding',.7]],'t_rain':[['crash',.05],['water',.15],['water',.55]],'f_rain':[['clank',.25],['ding',.8]],'t_cold':[['air',.05],['air',.5]],'f_cold':[['pop',.2],['pop',.4],['ding',.8]],'t_spear':[['whoosh',.1],['thud',.25],['thud',.4]],'f_spear':[['hammer',.15],['hammer',.35],['clank',.7],['ding',.8]],'t_air':[['heart',.1],['heart',.5]],'f_air':[['hammer',.2],['air',.6],['ding',.75]],'t_dog':[['bark',.35],['bark',.55],['bark',.85]],'f_dog':[['pop',.3],['whine',.7],['ding',.8]],
't_drone':[['drone',0],['beep',.5],['beep',.8]],'f_drone':[['clank',.25],['ding',.8]],'t_sound':[['heart',.05],['heart',.35],['heart',.7]],'f_sound':[['pop',.2],['pop',.35],['pop',.5],['ding',.8]],'t_food':[['growl',.35],['growl',.75]],'f_food':[['pop',.4],['ding',.7]],'t_metal':[['beep',.3],['beep',.5],['beep',.65],['beep',.8]],'f_metal':[['clank',.2],['beep',.55],['ding',.8]],
't_pipe':[['buzz',.5]],'f_pipe':[['pop',.4],['ding',.7]],'t_fire':[['fire',.05],['whoosh',.1]],'t_smoke':[['air',.05],['air',.5]],'t_digger':[['engine',0],['crash',.45]],'f_pit':[['dig',.1],['dig',.25],['dig',.4],['clank',.62]],'t_flood':[['water',.02],['water',.5]],'f_flood':[['dig',.1],['dig',.3],['water',.5],['ding',.9]],
't_snake':[['hiss',.3],['hiss',.75]],'f_snake':[['clank',.3],['hiss',.55],['ding',.8]],'tunnel':[['dig',.05],['dig',.25],['dig',.45],['dig',.65],['dig',.85]],'cta':[['win',.02]]}

import extra
for k,v in extra.MORE.items(): L.setdefault(k,[]).extend(v)
COLD,JOIN=extra.COLD,extra.JOIN
PROP=dict(x.split(':') for x in 'khazana:paper bakra:key robot-ghar:button shehzada:paper khargosh:rabbit museum:camera cricket:ball rocket:rocket dawai:bag chai:cup result:paper sher:cub paise:bag shaadi:plate kitab:book patang:kite robot-dost:bot aam:mango waqt:clock nani:chest billi:cat reporter:camera beej:sprout mobile:phone game:pad'.split())  # object shown beside the hero
def shape(r,k):
    """plot as a list of scene names; k = which of 6 shapes"""
    a=['hook','settle']+r.choice([['t_spear','f_spear'],['t_roof','f_box']]); air=r.random()<.65 or k==4; a+=['t_air','f_air'] if air else ['t_dark','f_lamp']
    pool=['dog','sound','food','metal','drone','rain','cold']+(['pipe'] if air else []); r.shuffle(pool); pick=[]
    for x in pool:
        if not((x=='rain' and 'drone' in pick)or(x=='drone' and 'rain' in pick)or(x=='cold' and 'sound' in pick)or(x=='sound' and 'cold' in pick)): pick.append(x)
    big=lambda:r.choice(['t_fire','t_smoke','t_digger']); pair=lambda x:['t_'+x,'f_'+x]; low=r.choice(['flood','snake'])
    if k==0: a+=pair(pick[0])+['mid']+pair(pick[1])+[big(),'f_pit']+pair(low)                                 # step by step
    if k==1: a=[r.choice(['c_dog','c_fire','c_sound','c_drone'])]+a+pair(pick[0])+[big(),'f_pit','calm']+pair(low)   # starts in the middle of the danger
    if k==2: a+=['mid']+[big(),'f_pit']+pair(low)                                                             # short and fast
    if k==3: p=[x for x in pick if x not in('dog','metal')]; a+=pair(p[0])+[big(),'f_pit']+['calm']+pair(r.choice(['dog','metal']))+pair(low)   # goes underground early
    if k==4: a+=pair(pick[0])+pair(pick[1])+pair(pick[2])+['mid',big(),'f_pit']                                  # many problems on top, none below
    if k==5: a+=pair(pick[0])+[big(),'f_pit','t_flood','f_flood','calm','t_snake','f_snake']                 # trouble below
    return a+['tunnel']
def used(N):
    """how often each scene was already told before story N, so wordings go round instead of repeating"""
    c=Counter()
    for i in range(N): c.update(plot(i)[3])
    return c
@functools.lru_cache(None)
def plot(N):
    r=random.Random(N*977+5); n=len(P); c=N//n; order=list(range(n)); random.Random(c*31+7).shuffle(order)
    if c:                                                             # never the same idea soon after a new round starts
        last=list(range(n)); random.Random((c-1)*31+7).shuffle(last); late=set(last[-10:]); order=[x for x in order if x not in late]+[x for x in order if x in late]
    q=P[order[N%n]]; p=q['places'][c%len(q['places'])]; k=(N*5+c)%6; a=shape(r,k)
    if p in('barf','ret','pathar'): a=['t_smoke' if x=='t_fire' else 'c_dog' if x=='c_fire' else x for x in a]
    if sum(x=='t_dog' for x in a) and 'c_dog' in a: a[0]='c_sound' if 't_sound' not in a else 'c_drone'
    ends=['e_khema','e_gari','e_darakht']+(['e_wardi'] if q['seek']!='robot' else []); e=ends[(N+c)%len(ends)]; a+=[e,'cta']
    return q,p,k,a
def story(N):
    q,p,k,a=plot(N); c=used(N); u,ro,_=PL[p]; r=random.Random(N*31+3)
    su,sup,sr,srp,look=SEEK[q['seek']]; S=[]
    for i,x in enumerate(a):
        T={'hook':[q['hook']],'settle':[q['why']],'mid':[q['mid']],'calm':[q['mid']],'cta':[q['end']]}.get(x) or COLD.get(x) or L[x]
        y,z=T[c[x]%len(T)].split('|')
        y=y.replace('{0}',u).replace('{1}',u); z=z.replace('{1}',ro)
        if x not in('hook','settle','mid','calm','cta'): y=y.replace('فوجیوں',sup).replace('فوجی',su); z=z.replace('faujiyon',srp).replace('fauji',sr)
        if x=='hook' and k==1: J=JOIN[N%len(JOIN)].split('|'); y=J[0]+' '+y; z=J[1]+' '+z
        if len(y.split())!=len(z.split()): sys.exit(f'words {N} {x} {len(y.split())} {len(z.split())} {z}')
        d={'mid':'settle'}.get(x,x.replace('c_','t_')); S.append(dict(a=d,ur=y,ro=z,n=int(d in('t_snake','f_snake','tunnel','t_dark','f_lamp','t_cold','f_cold','calm')),sfx=SFX.get(d,[]),mid=int(x in('mid','calm')),cut=int(i==1 and k==1)))
    shirt=r.choice(['#d8402f','#e07b1f','#2f7fd8','#8a3fc4','#d8a51f','#1f9a74','#e2e2e2'])
    tag={'fauji':'#adventure','daku':'#daku','sipahi':'#badshah','pehredar':'#suspense','shikari':'#jungle','jasoos':'#spy','robot':'#robot'}[q['seek']]
    return dict(id=f"{N:04d}-{q['id']}",place=p,seed=N+1,shirt=shirt,seek=look,prop=PROP.get(q['id'],''),title=q['title'],caption=q['cap']+' Tum hote to kya karte? Comment mein batao! (Yeh sirf animated kahani hai.)',hashtags=['#shorts','#kahani','#3danimation',tag,'#urdustory','#hindi'],sig=q['id']+'>'+p+'>'+','.join(a),scenes=S)
if __name__=='__main__':
    if sys.argv[1]=='check':
        G=[story(i) for i in range(1000)]; w=[sum(len(s['ur'].split()) for s in g['scenes']) for g in G]
        seqs=[g['sig'].split('>')[2] for g in G]; rep=max(len({s['ur'] for s in G[i]['scenes']}&{s['ur'] for s in G[j]['scenes']})/len(G[i]['scenes']) for i in range(300) for j in range(max(0,i-14),i))
        print(len({g['sig'] for g in G}),'different of 1000;',len(set(seqs)),'plots; words',min(w),max(w),'; scenes',min(len(g['scenes']) for g in G),max(len(g['scenes']) for g in G),'; most lines shared with any of the last 14 stories',round(rep,2)); sys.exit()
    json.dump(story(int(sys.argv[1])),open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False,indent=1)

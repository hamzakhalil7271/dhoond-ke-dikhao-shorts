"""next story number whose plot was never used before (or PICK) -> n
Scheduled runs keep about 6 videos in reserve: one per day since the first, plus 7. Missed days are caught up by themselves."""
import glob,json,os,time
from story import story
R=[json.load(open(f,encoding='utf-8')) for f in glob.glob('ready/*.json')]; pick=os.environ.get('PICK','').strip(); n=''
if pick: n=int(pick)
elif not(os.environ.get('EVENT')=='schedule' and R and len(R)>=(time.time()-min(r['created'] for r in R))//86400+7):
    n=max([int(r['id'][:4]) for r in R],default=-1)+1; used={r['sig'] for r in R}
    while story(n)['sig'] in used: n+=1
print(f'n={n}',file=open(os.environ.get('GITHUB_OUTPUT','/dev/stdout'),'a'))

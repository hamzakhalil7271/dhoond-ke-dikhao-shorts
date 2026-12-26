"""stops a bad video: all frames present, none blank, no long frozen part"""
import glob,json,os,sys
n=round(sum(s['dur'] for s in json.load(open(sys.argv[1]))['scenes'])*30);f=sorted(glob.glob(sys.argv[2]+'/*.jpg'));z=[os.path.getsize(x) for x in f]
if abs(len(f)-n)>1: sys.exit(f'frames {len(f)} of {n}')
if min(z)<60000: sys.exit(f'blank frame {f[z.index(min(z))]}')
b=[open(x,'rb').read() for x in f[::15]]
if sum(x==y for x,y in zip(b,b[1:]))>2: sys.exit('frozen picture')
print('check ok',len(f),min(z))

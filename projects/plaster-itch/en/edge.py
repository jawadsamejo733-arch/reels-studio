"""free voice: python3 edge.py <voice> <out.mp3> [rate]"""
import sys,os,ssl,asyncio
import edge_tts.network as N,edge_tts.communicate as C
if os.path.exists('/root/.ccr/ca-bundle.crt'):x=ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt');N.SSL_CTX=x;C.SSL_CTX=x
import edge_tts
t=open(os.path.dirname(os.path.abspath(__file__))+'/script.txt').read()
asyncio.run(edge_tts.Communicate(t,sys.argv[1],rate=sys.argv[3] if len(sys.argv)>3 else '+0%').save(sys.argv[2]))

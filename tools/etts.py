import sys, ssl, asyncio
import edge_tts.network as N, edge_tts.communicate as C
ctx = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt"); N.SSL_CTX = ctx; C.SSL_CTX = ctx
import edge_tts
text, out = sys.argv[1], sys.argv[2]; voice = sys.argv[3] if len(sys.argv) > 3 else "ur-PK-AsadNeural"
rate = sys.argv[4] if len(sys.argv) > 4 else "+0%"
asyncio.run(edge_tts.Communicate(text, voice, rate=rate).save(out))

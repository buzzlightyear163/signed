import subprocess, os, sys
ONLY=[int(x) for x in sys.argv[1:]]
from playwright.sync_api import sync_playwright
FPS=30
SCENES=[(0,3.6),(3.6,7.6),(7.6,11.6),(11.6,15.0)]
os.makedirs("vid", exist_ok=True)
with sync_playwright() as pw:
    br=pw.chromium.launch(); pg=br.new_page(viewport={"width":1920,"height":1080})
    pg.goto("http://localhost:8765/video.html", wait_until="networkidle"); pg.wait_for_function("window.__done===true", timeout=30000)
    for i,(a,b) in enumerate(SCENES):
        if ONLY and i not in ONLY: continue
        out=f"vid/s{i}.mp4"; tmp=f"vid/s{i}.tmp.mp4"
        n=round((b-a)*FPS)
        p=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-framerate",str(FPS),"-c:v","mjpeg","-i","-",
            "-c:v","libx264","-crf","18","-preset","veryfast","-pix_fmt","yuv420p","-r",str(FPS),tmp],stdin=subprocess.PIPE)
        for f in range(n):
            t=a+f/FPS
            pg.evaluate(f"window.at({t})")
            p.stdin.write(pg.screenshot(type="jpeg", quality=92))
        p.stdin.close(); rc=p.wait()
        if rc==0: os.replace(tmp,out); print("scene",i,"ok",n,"frames")
        else: print("scene",i,"failed",rc)
    br.close()
with open("vid/list.txt","w") as f:
    for i in range(len(SCENES)): f.write(f"file 's{i}.mp4'\n")
subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i","vid/list.txt","-c","copy","-movflags","+faststart","vid/signed-launch.tmp.mp4"],check=True)
os.replace("vid/signed-launch.tmp.mp4","vid/signed-launch.mp4")
print("done")

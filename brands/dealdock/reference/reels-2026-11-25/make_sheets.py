import subprocess, sys, os, glob, json
from PIL import Image, ImageDraw, ImageFont
COLS, ROWS, TW = 10, 6, 144
font = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 13)
for vid in sorted(glob.glob("r*.mp4")):
    name = vid[:-4]; fd = f"frames/{name}"; os.makedirs(fd, exist_ok=True)
    pr = json.loads(subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=r_frame_rate","-of","json",vid]))
    n,d = pr["streams"][0]["r_frame_rate"].split("/"); fps = int(n)/int(d)
    if not glob.glob(f"{fd}/f_*.jpg"):
        subprocess.run(["ffmpeg","-v","error","-i",vid,"-fps_mode","passthrough","-vf",f"scale={TW}:-2","-q:v","4",f"{fd}/f_%05d.jpg"],check=True)
    frames = sorted(glob.glob(f"{fd}/f_*.jpg")); th = Image.open(frames[0]).size[1]
    per = COLS*ROWS; pages = (len(frames)+per-1)//per
    os.makedirs(f"sheets/{name}", exist_ok=True)
    for p in range(pages):
        sheet = Image.new("RGB",(COLS*TW, ROWS*(th+16)),(20,20,20)); dr = ImageDraw.Draw(sheet)
        for k,fp in enumerate(frames[p*per:(p+1)*per]):
            i = p*per+k; x=(k%COLS)*TW; y=(k//COLS)*(th+16)
            sheet.paste(Image.open(fp),(x,y+16)); dr.text((x+3,y+1),f"#{i} {i/fps:.2f}s",fill=(255,230,0),font=font)
        sheet.save(f"sheets/{name}/p{p+1:02d}.jpg",quality=82)
    print(name, len(frames), "frames", f"{fps:.2f} fps", pages, "pages")

import sys; sys.argv=["film.py"]; import kit,film,bpy
from kit import *; from film import *
sc=float(__import__("os").environ.get("SC","1")); sm=int(__import__("os").environ.get("SM","16"))
reset(); setup(sc,sm); h=Hook(); h.go(66/24)
c=open("thumbcam.txt").read(); exec(c)
kit.SC.render.filepath=__import__("os").environ["O"]; bpy.ops.render.render(write_still=True)

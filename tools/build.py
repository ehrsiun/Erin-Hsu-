"""Generates the static pages in ../site from the Figma measurements.
All numbers are Figma pixels on the 1512-wide MacBook Pro 14" frames."""
import os
import json
import mobile
from common import head, nav, foot, media, picker

SITE = ".."
V = "/assets/video/"
I = "/assets/img/"
S = "/assets/svg/"


FH = json.load(open(os.path.join(os.path.dirname(__file__), "fh.json")))


def tag_figma_heights(html):
    """Add data-fh="<Figma box height>" to each multi-line text so site.js can match Figma's line breaks."""
    import re
    for key, h in FH.items():
        k = key.replace("&", "&amp;").strip()
        i = html.find(">" + k, html.find("<body"))
        while i != -1:
            hit = i
            j = html.rfind("<", 0, i)
            tag = html[j:i]
            if tag.startswith("<span"):            # text starts with a bold span: tag its parent instead
                i = j - 1; j = html.rfind("<", 0, i)   # i now points at the parent's ">"
                tag = html[j:i]
            if not tag.startswith("</") and "data-fh" not in tag:
                html = html[:i] + f' data-fh="{h}"' + html[i:]
                break
            i = html.find(">" + k, hit + 1)
    return html


def write(path, html):
    html = tag_figma_heights(html)
    depth = path.count("/")
    pre = "../" * depth
    html = html.replace('"/assets/', '"' + pre + 'assets/').replace("'/assets/", "'" + pre + "assets/")
    for a, b in [('"/about/"', 'about/index.html'), ('"/play/"', 'play/index.html'), ('"/resume/"', 'resume/index.html'),
                 ('"/work/gotgt/"', 'work/gotgt/index.html'),
                 ('"/work/wild-font-finder/"', 'work/wild-font-finder/index.html'),
                 ('"/work/school-of-fish/"', 'work/school-of-fish/index.html'), ('"/"', 'index.html')]:
        html = html.replace('href=' + a, 'href="' + pre + b + '"')
    p = os.path.join(SITE, path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w").write(html)


def doodle(kind, x, y, w, h, svg=None):
    if kind in ("smile", "frown"):
        return f'<div class="doodle" data-face="{kind}" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px"></div>'
    return f'<img class="doodle" src="{S}{svg}" alt="" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px">'


# ============================================================== HOME
def card(i, title, sub, role, date, media_html, soon, sub_w=578, last=False, two_line=False, href="/work/gotgt/",
         mh=566, extra=()):
    """Home project card (Nov 30 Figma): title Section Header, subtitle Case Study Caption, 60px to the divider, 80px gap.
    `extra` = links under the role/date (4px below the date, 20px apart). They sit outside the card's own link."""
    tag = "div" if soon else "a"
    attr = ' data-soon' if soon else f' href="{href}" data-nav'
    label = f' aria-label="{title} — case study coming soon"' if soon else ""
    left_h = 100 if two_line else 68
    right_h = 44 + 20 * len(extra) if extra else 40
    links = ""
    if extra:
        links = (f'<div class="card-links" style="position:absolute;left:806px;top:{mh + 30 + 44}px;white-space:nowrap">'
                 + "".join(f'<p class="ts-body">{e}</p>' for e in extra) + "</div>")
    return f"""
  <div class="card-wrap" style="position:relative;width:1006px">
  <{tag} class="card"{attr}{label} style="display:block;width:1006px">
    {media_html}
    <div style="position:relative;margin-top:30px;height:{max(left_h, right_h)}px">
      <div style="position:absolute;left:0;top:0;width:{sub_w}px">
        <h2 class="ts-section-header">{title}</h2>
        <p class="ts-cs-caption" style="margin-top:4px">{sub}</p>
      </div>
      <div style="position:absolute;left:806px;top:0;white-space:nowrap">
        <p class="ts-body-bold">{role}</p>
        <p class="ts-body">{date}</p>
      </div>
    </div>
    <div class="rule" style="margin-top:60px;{'visibility:hidden' if last else ''}"></div>
  </{tag}>{links}
  </div>"""


home = head("Erin Hsu — visual experience designer",
            "Erin Hsu is a product designer studying Human-Computer Interaction, Design & Art at Carnegie Mellon University.",
            4188)
home += nav(0)
home += """<div class="hl" data-sweep="load" style="left:259px;top:81px;width:176px;height:26px"></div>
<h1 class="ts-title over" data-top-after style="position:absolute;left:80px;top:40px;white-space:nowrap">Erin Hsu is hungry.</h1>

<aside style="position:absolute;left:0;top:73px;width:396px;height:4115px">
  <!-- Figma "Frame 45": scrolls up with the page, then stays put once it reaches the top -->
  <div class="side-fixed" style="position:sticky;top:-20px;height:calc(var(--vhd) + 20px)">
    <div class="ts-body" style="position:absolute;left:80px;top:82px;width:308px">
      <p>Hi! I’m a product designer studying <span class="strong">Visual Experience Design</span> <span class="strong">@ Carnegie Mellon University</span> (Human-Computer Interaction, Design, &amp; Art)</p>
      <p style="margin-top:12px">I am interested in how design can translate complexity into delightful, human experiences.</p>
      <p style="margin-top:12px">But most of the time, I am just <a href="/about/" class="link ts-link">hungry...</a></p>
    </div>
    """ + picker(80, 306) + """
    <nav class="t-nav side-nav reveal" aria-label="More" style="position:absolute;left:0;top:calc(var(--vhd) - 43px);width:396px;height:20px">
      <a href="/about/" style="position:absolute;left:80px">About</a>
      <a href="/play/" style="position:absolute;left:195px">Play</a>
      <a href="/resume/" style="position:absolute;left:310px">Resume</a>
    </nav>
  </div>
</aside>

<main style="position:absolute;left:426px;top:160px;width:1006px;display:flex;flex-direction:column;gap:78px">"""
home += card(0, "GoTgt", "Designing spontaneous connection within busy routines", "Lead Designer", "Jan-May 2026",
             media(V + "gotgt-wordmark-motion.mp4", 1006, 616, kind="video", alt="GoTgt wordmark animation"), False,
             mh=616, extra=['<a href="https://go-tgt.vercel.app" target="_blank" rel="noopener" class="link ts-link">Prototype Link</a>'])
home += card(1, "School of Fish", "Making attendance feel like a game worth playing", "Team of 4", "April 2026",
             media(V + "school-of-fish.mp4", 1006, 566, kind="video", alt="School of Fish"), False,
             href="/work/school-of-fish/",
             extra=['1st Place @ <a href="https://luma.com/geajb3et" target="_blank" rel="noopener" class="link ts-link">xHacks!</a>',
                    '<a href="https://www.figma.com/deck/h1AZXLjiGPMc6R71DiK21M" target="_blank" rel="noopener" class="link ts-link">Final pitch &amp; prototype</a>'])
home += card(2, "Wild Font Finder", "Whimsical tool for designers to collect fonts in the wild", "Solo Designer", "Oct 2026",
             media(V + "wild-font-finder.mp4", 1006, 566, kind="video", alt="Wild Font Finder app on a phone"), False,
             href="/work/wild-font-finder/", extra=['<a href="https://www.figma.com/proto/7fiQOD1XFOiN40i1L5BS4C/FontFinder?node-id=203-2&amp;t=Q8MZXpioKvheG6vw-1" target="_blank" rel="noopener" class="link ts-link">Prototype Link</a>'])
home += card(3, "Omokagé", "Creating the visual identity of a SF &amp; Japanese fine dining restaurant", "Solo Brand Designer", "Sept-Nov 2026",
             media(I + "omokage-thumb.jpg", 1006, 566, alt="Omokagé Instagram profile and post mockups"), True, sub_w=663)
home += card(4, "Lunar Gala", "Reshaping the direction of photography of the largest fashion organization in Pennsylvania",
             "Director of Photography", "Aug 2024-May 2026",
             media(V + "lunar-gala-thumbnail.mp4", 1006, 566, kind="video", alt="Lunar Gala runway"), True, sub_w=790, last=True)
home += """
</main>

"""
home += foot(4188, raised=True, mobile=mobile.home())
write("index.html", home)

# ============================================================== ABOUT
about = head("About — Erin Hsu", "So, why is Erin Hsu hungry?", 894)
about += nav(1)
about += picker(200, 65) + "\n"
about += f"""
<div class="carousel" data-carousel aria-roledescription="carousel" aria-label="Photos of Erin" style="position:absolute;left:195px;top:140px;width:461px;height:643px">
  <div class="carousel-track">
    <figure class="carousel-slide"><div class="media" style="width:461px;height:607px"><img src="{I}about-erin.jpg" alt="Erin holding a knife, about to cut a cake she made"></div><figcaption class="ts-section-cat" style="margin-top:14px">Me holding a knife, about to cut a cake I made</figcaption></figure>
    <figure class="carousel-slide"><div class="media" style="width:461px;height:607px"><img src="{I}about-eating.jpg" alt="Erin biting into a bone at her birthday dinner" loading="lazy"></div><figcaption class="ts-section-cat" style="margin-top:14px">Proof of my hunger, from my 21st birthday dinner</figcaption></figure>
    <figure class="carousel-slide"><div class="media" style="width:461px;height:607px"><img src="{I}about-brothers.jpg" alt="Erin and her two brothers in the snow" loading="lazy"></div><figcaption class="ts-section-cat" style="margin-top:14px">Me and my two brothers, you’ll never guess our age order</figcaption></figure>
  </div>
</div>

<h1 class="ts-cs-head" data-top-after style="position:absolute;left:771px;top:140px;width:546px">So, why is Erin Hsu hungry?</h1>
<div class="hl" data-sweep style="left:1025px;top:276px;width:262px;height:16px"></div>
<div class="hl" data-sweep style="left:778px;top:308px;width:215px;height:16px"></div>
<p class="over" style="position:absolute;left:771px;top:196px;width:546px;font-family:var(--sans);font-weight:300;font-size:24px;line-height:32px;letter-spacing:-0.01em;color:var(--ink)">I am a designer who leads with hunger. I see the potential in experiences &amp; systems want it to be better. And then I think, what is stopping me from making that happen?</p>
<p class="ts-body" style="position:absolute;left:771px;top:404px;width:546px">I use hunger as the primary way to describe myself because nothing else quite captures who I am so holistically. Yes, I am literally hungry in the sense that I am always eating &amp; cooking, but the very same ambition I have for food spans into the other areas of interest in my life, especially my work.</p>
<p class="ts-body" style="position:absolute;left:771px;top:514px;width:546px">I get hungry where there is friction to resolve and systems to string together. Where there is potential for clarity, whimsy, or efficiency, there is me, hungry, greedy, gluttonous to make it happen. This shows up in my academic journey at CMU, where my program wasn’t enough to satisfy me, and I went from pursuing 1 to 3 to graduating with my own degree altogether, specifically tailored for product and user experience design.</p>
<p class="ts-body" style="position:absolute;left:771px;top:664px;width:546px">Please note that while I am hungry, my core values stem from empathy &amp; curiosity. As much as I care about pushing beyond the limits, I care equally as much for how I get there. <span class="strong">I believe it would be pointless to be ambitious without also carefully making effort to understand &amp; connect with the peers, users, humans, involved.</span></p>
"""
about += foot(894, mobile=mobile.about())
write("about/index.html", about)

# ============================================================== PLAY
# Nov 30: full-quality photos, shown uncropped; each piece goes into the shortest of the 4 Figma columns.
PLAY = json.load(open(os.path.join(os.path.dirname(__file__), "play.json")))
PIECES = {p["n"]: p for p in PLAY["pieces"]}
COLS = [(195, 201), (426, 320), (776, 201), (1007, 318)]
# column order and box heights come straight from the Figma Play frame
col_items = [[(PIECES[n], h) for n, h in col] for col in PLAY["cols"]]
col_h = [sum(h for _, h in col) + 30 * len(col) for col in col_items]
PLAY_H = 1620  # Figma Play frame
play = head("Play — Erin Hsu", "Paintings, photography, illustration and other things Erin makes for fun.", PLAY_H)
play += nav(2)
play += picker(200, 65) + "\n"
play += '<div data-top-after style="position:absolute;left:0;top:100px;width:1px;height:1px"></div>\n'
for (x, w), items in zip(COLS, col_items):
    play += f'<div style="position:absolute;left:{x}px;top:140px;width:{w}px;display:flex;flex-direction:column;gap:30px">\n'
    for p, h in items:
        play += "  " + media(f"{I}play/{p['n']:02d}.webp", w, h, alt=p["alt"]).replace('class="media"', 'class="media" data-hold', 1) + "\n"
    play += "</div>\n"
play += foot(PLAY_H, mobile=mobile.play())
write("play/index.html", play)

# ============================================================== RESUME
def rrow(left, right, right_w=546, right_x=344.6):
    lw = 315 if 'Coalition' in left else 266.6
    return f"""<div style="display:flex;align-items:flex-start">
      <div style="width:{lw}px;flex:none">{left}</div>
      <div class="t-20l" style="margin-left:{right_x - lw:.1f}px;width:{right_w}px;flex:none">{right}</div>
    </div>"""


def job(title, org, when, where):
    return (f'<p class="t-24 ink">{title}</p><p class="t-20 muted">{org}</p>'
            f'<div style="margin-top:8px"><p class="t-20l">{when}</p><p class="t-20l">{where}</p></div>')


B = lambda s: f'<span class="strong">{s}</span>'
resume = head("Resume — Erin Hsu", "Education, experience, expertise and achievements.", 1398)
resume += nav(3)
resume += picker(200, 65) + "\n"


def R(x, y, w, cls, text, h=None):
    """One text block at its exact Figma position on the Resume frame (Nov 30 layout)."""
    fh = f' data-fh="{h}"' if h else ""
    y -= 102  # Nov 30: the grid starts 102px higher than the original layout
    return f'<p class="{cls}"{fh} style="position:absolute;left:{x}px;top:{y}px;width:{w}px">{text}</p>\n'


LABEL, TITLE, ORG, META, DESC = "r-label", "r-title ink", "r-org", "r-meta", "r-desc"
r = '<div data-top-after style="position:absolute;left:0;top:120px;width:1px;height:1px"></div>\n'
# Education
r += R(310, 242, 220, LABEL, "Education")
r += R(541, 242, 315, TITLE, "Carnegie Mellon University")
r += R(541, 275, 267, META, "Aug 2023 - May 2027") + R(541, 295, 267, META, "Pittsburgh, PA")
r += R(886, 242, 316, "r-org ink", "B.S. Human-Computer Interaction (HCI)")
r += R(886, 264, 316, "r-org ink", "B.A. Visual Experience Design")
r += R(886, 289, 316, META, "3.83 GPA")
# Experience
r += R(310, 379, 220, LABEL, "Experience")
jobs = [
    (379, "Product Design Intern", "Empyrean Technology", "May – July 2026", "San Jose, CA",
     B("Designed and prototyped") + " a license request portal to replace an email-only process; Turned a software requirements spec into " + B("2 user flows") + " using Figma and Claude; Conducted user testing &amp; packaged the prototype to ship"),
    (531, "Digital Media Design Intern", "Chinese American Coalition for Compassionate Care", "May – August 2026", "Cupertino, CA",
     B("Built and shipped 2") + " custom CSS plugins using Claude Code; Redesigned the nonprofit’s homepage from a WordPress template into a readable, structured experience for Chinese American elders and caregivers"),
    (676, "Executive Director", "Lunar Gala", "May 2026 – Present", "Pittsburgh, PA",
     "Producing Pennsylvania's largest annual fashion show for " + B("1,500+ attendees") + ", managing of " + B("200 members") + " across 8 departments &amp; 13 subdepartments; Previously " + B("Director of Production") + ", overseeing lighting, sound, stage management, &amp; livestream, &amp; " + B("Director of Photography") + " over 15 photographers"),
    (848, "Teaching Assistant", "CMU School of Design", "Jan – May 2026", "Pittsburgh, PA",
     "Supported " + B("20 students in Information Design course") + " through critiques on communication design and data visualization, guiding their design reasoning across iterations"),
]
for (y, title, org, when, where, desc), fh in zip(jobs, (120, 100, 140, 80)):
    two = "Coalition" in org          # org wraps to 2 lines, so dates sit 20px lower
    r += R(541, y, 315, TITLE, title) + R(541, y + 25, 315, ORG, org)
    r += R(541, y + (73 if two else 53), 267, META, when) + R(541, y + (93 if two else 73), 267, META, where)
    r += R(886, y, 316, DESC, desc, h=fh)
# Expertise
r += R(310, 1005, 220, LABEL, "Expertise")
r += R(541, 1005, 315, TITLE, "Skills") + R(886, 1005, 316, DESC, "Visual design, Product thinking, Prototyping, Design systems, Branding, Illustration, User research, Usability testing, User flow, English (native), Mandarin (native)")
r += R(541, 1117, 315, TITLE, "Software") + R(886, 1117, 316, DESC, "Figma (Make, Motion, Jam), Adobe Creative Cloud, Claude (Code, Design), WordPress, CSS, Python, Miro")
# Achievements
r += R(310, 1241, 220, LABEL, "Achievements")
r += R(541, 1241, 315, TITLE, "xHacks 2026") + R(886, 1241, 248, DESC, B("1st place ") + "with a team of 4, among ~120 participants", h=40)
r += R(541, 1297, 315, TITLE, "Lemon Publication 2026") + R(886, 1297, 248, DESC, "Featured print work, The Baby and the House")
r += R(541, 1353, 315, TITLE, "Lemon Publication 2025") + R(886, 1353, 248, DESC, "Featured 2 paintings, 婆 [pó] and On a Hike")
resume += r
resume += foot(1398, mobile=mobile.resume())
write("resume/index.html", resume)

import casestudy  # noqa: E402  (GoTgt page lives in its own file)
write("work/gotgt/index.html", casestudy.build())
import wff  # noqa: E402
write("work/wild-font-finder/index.html", wff.build())
write("work/school-of-fish/index.html", wff.build_sof())
print("built")

"""GoTgt case study — Figma frame 'MacBook Pro 14" - 2' (1512 x 19567).

Every element is placed at its exact Figma page coordinate, so text, images
and doodles always line up the way they do in the design."""
from common import head, foot

V = "/assets/video/"
I = "/assets/img/cs/"
S = "/assets/svg/"
G = "/assets/gif/"

PAGE_H = 18500  # Figma frame height (Nov 30 evening layout, frame 184:296)


LIFT = 100  # Nov 30 (2nd pass): every case-study block sits 80px higher in Figma


# Nov 30 (3rd pass): Section Category is 16px with the header 26px below it (was 31), so every section
# sits 5px higher than the one before; Design System and Motion also each tighten by 12px.
SEC_LABELS = [1058, 3302, 3734, 4297, 5358, 6854, 7929, 9447, 11021, 13055, 16458, 18154]


def shift(y):
    s = LIFT + 5 * sum(1 for L in SEC_LABELS if y > L)
    if y >= 11152:
        s += 12
    if y >= 13186:
        s += 12
    return s


def at(x, y, w=None, h=None, extra=""):
    y = round(y - shift(y), 1)
    st = f"position:absolute;left:{x}px;top:{y}px;"
    if w is not None:
        st += f"width:{w}px;"
    if h is not None:
        st += f"height:{h}px;"
    return st + extra


def P(x, y, w, cls, html, tag="p", extra=""):
    return f'<{tag} class="{cls}" style="{at(x, y, w, extra=extra)}">{html}</{tag}>\n'


def HL(x, y, w, h, r=None):
    rr = f"border-radius:{r}px;" if r else ""
    return f'<div class="hl" data-sweep style="{at(x, y, w, h, rr)}"></div>\n'


def IMG(src, x, y, w, h, alt="", border=False, fit="cover"):
    b = '<span style="position:absolute;inset:0;box-shadow:inset 0 0 0 1.6px #EAE6D8"></span>' if border else ""
    return (f'<div class="media" style="{at(x, y, w, h)}"><img src="{src}" alt="{alt}" loading="lazy" decoding="async" '
            f'style="object-fit:{fit}">{b}</div>\n')


def VID(name, x, y, w, h, alt, inner=None):
    style = ' style="' + inner + '"' if inner else ""
    return (f'<div class="media" style="{at(x, y, w, h)}"><video src="{V}{name}.mp4" poster="{V}{name}-poster.jpg" '
            f'autoplay muted loop playsinline preload="metadata" aria-label="{alt}"{style}></video></div>\n')


def SVG(name, x, y, w, h, alt=""):
    return f'<img src="{S}{name}" alt="{alt}" style="{at(x, y, w, h)}">\n'


def FACE(kind, x, y, w, h):
    return f'<div class="doodle" data-face="{kind}" data-color="#84AC00" style="{at(x, y, w, h)}"></div>\n'


def DOODLE(name, x, y, w, h):
    return f'<img class="doodle" src="{S}{name}" alt="" style="{at(x, y, w, h)}">\n'


def RULE(y, w=776, x=426):
    return f'<div class="rule" style="{at(x, y, w)}"></div>\n'


def SECTION(id_, y, label, statement, hl=None, w=776, gap=31):
    """Section Category label, then the Section Header statement 31px below it (Figma type system)."""
    out = f'<span id="{id_}" class="anchor" style="{at(426, y)}"></span>\n'
    out += P(426, y, 776, "ts-section-cat", label)
    if hl:
        out += HL(*hl)
    out += P(426, y + gap, w, "ts-section-header over", statement, tag="h2")
    return out


TOC = [("overview", "Overview", 0, 0), ("context", "Context &amp; Constraints", 32, 0), ("concept", "Concept", 64, 0),
       ("pitch-1", "1st Pitch", 96, 0), ("mvp", "MVP Testing", 128, 0), ("pitch-2", "2nd Pitch", 160, 0),
       ("solo", "Solo Designing", 192, 0), ("character", "Character design", 224, 20),
       ("system", "Design system", 256, 20), ("motion", "Motion &amp; Animation", 288, 20),
       ("final", "Final Overview", 320, 0), ("reflections", "Reflections", 352, 0)]

PROTO = "https://go-tgt.vercel.app"


def build():
    h = head("GoTgt — Erin Hsu", "Designing spontaneous connection within busy routines. A case study by Erin Hsu.", PAGE_H)

    # ---------------- sticky sidebar: back arrow + contents + stamp picker (no top nav on case studies)
    toc = "".join(f'<a href="#{i}" class="ts-body" style="position:absolute;left:{ind}px;top:{y}px;white-space:nowrap">{t}</a>'
                  for i, t, y, ind in TOC)
    h += f"""<aside style="position:absolute;left:0;top:0;width:280px;height:{PAGE_H}px">
  <div style="position:sticky;top:0;height:var(--vhd)">
    <a href="/" data-nav aria-label="Back to work" class="back" style="position:absolute;left:54px;top:46px;width:42px;height:29.5px"><img src="{S}back.svg" alt="" style="width:100%;height:100%"></a>
    <nav class="toc" aria-label="Contents" style="position:absolute;left:80px;top:141px;width:200px;height:420px">
      <span class="toc-dot" aria-hidden="true" style="position:absolute;left:-24px;top:5px;width:10px;height:10px;border-radius:50%;background:var(--deep)"></span>
      {toc}
    </nav>
    <div class="picker" role="group" aria-label="Pick a cursor: stamp a smiley, stamp a frown, or the normal cursor" style="position:absolute;left:0;top:560px">
      <button data-mode="smile" aria-label="Smiley stamp" style="left:81px;top:1px;width:41.5px;height:26.9px" data-face="smile"></button>
      <button data-mode="frown" aria-label="Frowny stamp" style="left:150px;top:0;width:41.8px;height:35.2px" data-face="frown"></button>
      <button data-mode="ball" aria-label="Normal cursor" class="ball-opt" style="left:218px;top:0;width:33px;height:33px"></button>
    </div>
  </div>
</aside>
"""
    m = ""
    B = lambda t: f'<span class="strong">{t}</span>'
    # ---------------- intro
    m += VID("gotgt-wordmark-motion", 310, 160, 1009, 618, "GoTgt wordmark animation")
    m += P(310, 818, 638, "ts-cs-head", "GoTgt", tag="h1")
    m += P(310, 854, 638, "ts-section-cat", "Designing spontaneous connection within busy routines")
    m += P(1116, 818, 200, "ts-body-bold", "Lead Designer")
    m += P(1116, 838, 200, "ts-body", "Jan-May 2026")
    m += f'<a href="{PROTO}" target="_blank" rel="noopener" class="ts-link link" style="{at(1116, 866)}white-space:nowrap">Prototype Link</a>\n'
    m += f'<div data-top-after style="{at(310, 818, 891, 85)}pointer-events:none"></div>\n'
    m += RULE(981, 1009, 310)

    # ---------------- Overview
    m += SECTION("overview", 1058, "Overview",
                 "A social app that makes it so easy to see your friends that it is a net positive to initiate, even when you’re busy",
                 hl=(1003, 1105, 105, 16))
    for name, cap, y, cx in [("gotgt-post-activity", "3-Step post of an activity that was already part of your day", 1185, 1000),
                             ("gotgt-friends-notified", "Friends in that activity circle get notified &amp; can choose to ignore or join in", 1848, 1001),
                             ("gotgt-active-events", "See all the active events before the time runs out &amp; choose if you want to join", 2511, 1001)]:
        m += VID(name, 426, y, 545, 631, cap.replace("&amp;", "&"))
        m += P(cx, y + 24, 202, "ts-body-bold", cap)
    m += RULE(3222)

    # ---------------- Context & Constraints
    m += SECTION("context", 3302, "Context &amp; Constraints", "Semester-long competition in a digital service innovation class")
    m += DOODLE("steps2.svg", 489, 3411.2, 627.6, 63)
    for x, t in [(426, "Generate a product idea &amp; compete with ~20 other students"),
                 (627, "Winning 4 ideas move to  the final round with a team of 4"),
                 (829, "Team must prove the business &amp; user value through a MVP test"),
                 (1031, "Final deliverable is a presentation pitch to investors")]:
        m += P(x, 3513, 172, "ts-body", t, extra="color:#5B5B5B;")
    m += RULE(3654)

    # ---------------- Concept
    m += SECTION("concept", 3734, "Concept", "How do I create a winning product? ")
    m += DOODLE("curl3.svg", 866.5, 3774.3, 75.7, 71.4)
    items = ["Real &amp; relevant problem that I believe in", "Really busy &amp; stressed during this time",
             "Hanging out with friends makes it better", "Coordinating schedules is stressful", "Busy &amp; stressed &amp; lonely"]
    for i, t in enumerate(items):
        m += P(497, 3834 + i * 45, 698, "ts-cs-body", t, extra="white-space:nowrap;")
        m += DOODLE("loop.svg" if i < 4 else "loop-arrow.svg", 424, 3841.6 + i * 46, 55.3, 50 if i < 4 else 61.6)
    m += P(497, 4059, 698, "ts-cs-bold", "A product that would make it so easy to hang out that it is a net positive even when busy")
    m += DOODLE("doodle-smile.svg", 626.1, 4108.4, 43.5, 28.3)
    m += RULE(4217)

    # ---------------- 1st Pitch
    m += SECTION("pitch-1", 4297, "1st Pitch", "Introducing... Shared Solitude", gap=37)
    m += IMG(I + "pitch-slides.png", 426, 4398, 776, 689, alt="Shared Solitude pitch slides: research, problem, solution, storyboard, MVP, existing services", fit="fill")
    m += P(426, 5147, 776, "ts-emphasis", "Class vote... Tied for 1st!", extra="text-align:center;")
    m += DOODLE("doodle-smile.svg", 950.9, 5169.5, 43.5, 28.3)
    m += RULE(5278)

    # ---------------- MVP Testing
    m += SECTION("mvp", 5358, "MVP Testing", "Validating the value of reducing barriers to shared routine activities", w=891)
    m += P(426, 5453, 373, "ts-body-bold", "Mapping out user journey ")
    m += IMG(I + "mvp-journey.png", 426, 5483, 373, 286, alt="User journey map")
    m += P(829, 5453, 377, "ts-body-bold", "Finding key stakeholders")
    m += IMG(I + "mvp-stakeholders.png", 829, 5483, 377, 286, alt="Stakeholder map")
    m += P(545, 5829, 538, "ts-body-bold", "Selected quote from over 20 interviews")
    m += HL(941, 5890, 134, 24) + HL(553, 5939, 186, 24) + HL(781, 6037, 205, 24)
    m += P(545, 5865, 538, "over",
           "\"I actually would want to add more socialization into my routine, but I don't because I don't know if it will end up being a waste of time\"",
           extra="font-family:var(--serif);font-style:italic;font-weight:300;font-size:36px;line-height:49px;letter-spacing:-0.01em;color:#000;")
    m += P(545, 6093, 538, "ts-body", "CMU student, 20 y/o")
    m += P(426, 6173, 776, "ts-body-bold", "Minimum Viable Product")
    m += IMG(I + "mvp.png", 426, 6203, 430, 491, alt="Friends meeting up during MVP testing")
    m += P(887, 6203, 315, "ts-body", "Testing the MVP to see if friends who have busy schedules would actually respond to a spontaneous system of doing mundane activities together")
    m += P(887, 6653, 315, "ts-body-bold", "Found that almost every single 1-1 invitation of ~20 happened!")
    m += RULE(6774)

    # ---------------- 2nd Pitch
    m += SECTION("pitch-2", 6854, "2nd Pitch", "We gathered our findings &amp; pitched GoTgt to investors")
    m += IMG(I + "pitch-day.png", 426, 6949, 545, 440, alt="The team pitching GoTgt")
    m += P(1001, 6949, 201, "ts-body", "Day of the presentation, we pitched with a prepared poster, slide deck, &amp; matching fits...")
    m += P(1001, 7349, 201, "ts-body-bold", "And we did not win, but tied for second place!")
    m += RULE(7469)

    # ---------------- still hungry
    big = "font-family:var(--serif);font-style:italic;font-weight:400;font-size:24px;line-height:32px;letter-spacing:-0.01em;color:var(--ink);"
    m += HL(474, 7597, 134, 16)
    m += P(426, 7549, 315, "over", "The course was now over, but I was still hungry...", extra=big)
    m += HL(451, 7753, 117, 16)
    m += P(426, 7673, 315, "over", "We never got to work on the design aspect, what if I designed it on my own?", extra=big)
    m += RULE(7849)

    # ---------------- Solo Designing
    m += SECTION("solo", 7929, "Solo Designing", "Started with the framework we already had")
    m += f'<img src="{I}solo-wordmark2.png" alt="Early GoTgt home screen next to the GoTgt wordmark" style="{at(426, 8024, 776, 500)}">\n'
    m += P(426, 8604, 656, "ts-body", "I took notice something in the way the words fit together in GoTgt &amp; an idea was born...")
    m += SVG("wordmark-guys.svg", 511, 8684, 607, 603, "The GoTgt wordmark with the o’s turned into lil guys")
    m += RULE(9367)

    # ---------------- Character Design
    m += SECTION("character", 9447, "Character Design", "“lil guys” as the mascot for a spontaneous social app")
    m += P(426, 9542, 548, "ts-body", "The circles from GoTgt inspired life into the “lil guys”")
    m += SVG("guy.svg", 369, 9642, 890, 519, "A yellow lil guy walking")
    m += P(426, 10320, 429, "ts-body", "The lil guys could hold hands &amp; GoTgt!")
    m += SVG("guys.svg", 368.5, 10420.5, 891, 361, "Two lil guys holding hands")
    m += RULE(10941)

    # ---------------- Design System
    m += SECTION("system", 11021, "Design System", "Creating the brand around the character")
    m += P(426, 11116, 661, "ts-body", "I had to go with a playful typeface to match the concept of the app &amp; the energy of the lil guys")
    m += P(426, 11152, 661, "ts-body", "Not to mention also a geometric typeface that would serve the circles nicely...")
    m += P(1002, 11212, 199, "ts-body-bold", "Nexa Book", extra="text-align:right;")
    m += P(426, 11232, 775, "", "GoTgt",
           extra="font-family:nexa,sans-serif;font-weight:400;font-size:285.74px;line-height:135%;color:var(--ink);white-space:nowrap;")
    m += P(426, 11688, 775, "ts-body", "And the rest of the design system followed pretty easily once the wordmark and mascot were down")
    for ly, l, sy, s, css in [
            (11816, "Display XL", 11768, "ramen?", "font-family:nexa,sans-serif;font-weight:400;font-size:72.6px;line-height:72.6px"),
            (11894, "Display L", 11865, "ready to Tgt?", "font-family:nexa,sans-serif;font-weight:400;font-size:48.4px;line-height:63px"),
            (11966, "Title", 11952, "Costco run", "font-family:nexa,sans-serif;font-weight:400;font-size:30.25px;line-height:35px"),
            (12019, "Heading", 12011, "out right now", "font-family:nexa,sans-serif;font-weight:400;font-size:22.18px;line-height:29px"),
            (12071, "Body L", 12065, "She's going either way.", "font-family:'Open Sans',sans-serif;font-size:17.14px;line-height:27px"),
            (12119, "Body", 12116, "Tsukiya, 6 min walk", "font-family:'Open Sans',sans-serif;font-size:15.13px;line-height:23px"),
            (12166, "Body strong", 12163, "14 min", "font-family:'Open Sans',sans-serif;font-weight:600;font-size:15.13px;line-height:23px"),
            (12210, "Caption", 12210, "posted 4 min ago", "font-family:'Open Sans',sans-serif;font-size:13.1px;line-height:19px"),
            (12254, "Label", 12256, "out right now", "font-family:nexa,sans-serif;font-weight:700;font-size:12.1px;line-height:17px")]:
        m += P(426, ly, 85, "ts-body-tiny", l)
        m += P(511, sy, None, "", s, extra=f"white-space:nowrap;color:#252525;{css};")
    for n, c, x, y, ring in [("ink", "#252525", 886, 11768, False), ("muted", "#6E6E6E", 1001, 11768, False), ("line", "#ECECEA", 1117, 11768, True),
                             ("mist", "#F7F7F5", 886, 11907, True), ("yellow", "#FFD95C", 1001, 11907, False), ("blue", "#83C7FF", 1117, 11907, False),
                             ("pink", "#FF83E6", 886, 12045, False), ("green", "#43F697", 1001, 12045, False)]:
        r = "box-shadow:inset 0 0 0 1px #ECECEA;" if ring else ""
        m += f'<div style="{at(x, y, 85, 85)}border-radius:50%;background:{c};{r}"></div>\n'
        m += P(x, y + 89, None, "ts-body-tiny", f"{n} {c}", extra="white-space:nowrap;")
    m += P(426, 12334, 545, "ts-body", "Which made it really exciting to jump into establishing components")
    m += IMG(I + "components-1.png", 426, 12414, 429, 481, alt="GoTgt nav bar states")
    m += IMG(I + "components-2.png", 885, 12414, 317, 143, alt="GoTgt toggle")
    m += P(885, 12589, 317, "ts-body", "Any time there is a circle, there is opportunity to make it a lil guy with 2 simple dots")
    m += RULE(12975)

    # ---------------- Motion & Animation
    m += SECTION("motion", 13055, "Motion &amp; Animation", "Bringing life to the lil guys &amp; interactions through motion")
    m += P(426, 13150, 657, "ts-body", "From the birth of the lil guys, I had always seen them very clearly walking")
    m += P(426, 13186, 657, "ts-body", "It could be used for loading states, splash screen, wordmark motion... endless possibilities!")
    m += P(426, 13238, 657, "ts-body-bold", "Drawing out individual frames to show to Claude")
    m += f'<img src="{I}walk-frames.png" alt="Three hand-drawn walk cycle frames" style="{at(420, 13324, 790, 254)}">\n'
    m += P(426, 13675, 545, "ts-body", "Which initially did not work super well...")
    m += f'<img src="{G}walk_preview.gif" alt="An early, wobbly walk cycle" loading="lazy" style="{at(425, 13727, 682, 606)}object-fit:cover">\n'
    m += DOODLE("doodle-frown.svg", 1160.8, 13921, 43.5, 36.8)
    m += P(426, 14405, 545, "ts-body", "But then I iterated through it, working between Claude &amp; Figma Motion!")
    m += f'<img src="{G}walk-cycle.gif" alt="The finished lil guy walk cycle" loading="lazy" style="{at(463, 14457, 660, 638)}object-fit:cover">\n'
    m += DOODLE("doodle-smile.svg", 1121.4, 14760, 43.5, 28.3)
    m += P(426, 15167, 545, "ts-body", "This also meant I could bring the workmark motion vision to life!")
    m += VID("gotgt-wordmark-motion", 426, 15219, 776, 1039, "GoTgt wordmark motion",
             inner="position:absolute;left:-476px;top:0;width:1728px;height:1039px;max-width:none")
    m += RULE(16378)

    # ---------------- Final Overview
    m += SECTION("final", 16458, "Final Overview", "4 Flows &amp; 31 Screens")
    m += IMG(I + "final-flows.png", 426, 16553, 776, 709, alt="All 31 GoTgt screens laid out by flow", fit="contain")
    m += IMG(I + "final-prototype.png", 426, 17294, 776, 648, alt="The GoTgt prototype wiring between screens", fit="contain")
    m += P(426, 17974, 657, "ts-body-bold", f'Check out the prototype <a class="link ts-link" href="{PROTO}" target="_blank" rel="noopener">here</a>!')
    m += RULE(18074)

    # ---------------- Reflections
    m += SECTION("reflections", 18154, "Reflections", "Just how far can someone take an idea they’re passionate about?")
    paras = ["GoTgt was created for the purpose of winning, yet that ended up catapulting a journey in product thinking &amp; design that I have never been so invested in. Finding a real problem space that I genuinely cared about in the beginning made every step of this process not just more intentional, but easy.",
             "To be very honest, a lot of the courses at CMU within HCI are not very design focused, and I was once again disappointed when there was no opportunity to learn how to “properly” do the product designing.",
             "However, this project showed me that I am more than capable of applying my skills across disciplines as long as I actually sit down to do it. The entire design section of the project was done on my own, and it was probably the first time I felt actually connected to a product design work.",
             '<span class="strong">And I am not yet done.</span>',
             "From here, I have been thinking about taking it another step further to fully develop this app with the help of a engineering friend. I’m all about asking the “whys” and “why nots” and if this is genuinely a product that I believe in, which it has since the beginning, why shouldn’t it be a real solution that touches people’s lives?"]
    m += (f'<div class="ts-body" style="{at(426, 18249, 776)}display:flex;flex-direction:column;gap:12px">'
          + "".join(f"<p>{t}</p>" for t in paras) + "</div>\n")

    h += f'<main>\n{m}</main>\n'
    import mobile
    h += foot(PAGE_H, mobile=mobile.gotgt())
    return h

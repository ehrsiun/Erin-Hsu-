"""Wild Font Finder — Figma frame 'MacBook Pro 14" - 7' (192:813, 1512 x 1069).
A placeholder case study: hero, title block, and a note pointing to the prototype and Medium write-up."""
from common import head, foot, picker
import mobile

PAGE_H = 1069
PROTO = "https://www.figma.com/proto/7fiQOD1XFOiN40i1L5BS4C/FontFinder?node-id=203-2&t=Q8MZXpioKvheG6vw-1"
MEDIUM = "https://medium.com/@ernhsu/c-studio-project-3-type-specimen-app-7ce34c70ef03"
V = "/assets/video/"
S = "/assets/svg/"


def A(href, text):
    return f'<a href="{href}" target="_blank" rel="noopener" class="link ts-link">{text}</a>'


def note_html():
    return (f"Please check out the {A(PROTO, 'Figma prototype')} or my {A(MEDIUM, 'Medium documentation')} "
            "for this project while I work on the case study! Thank you :)")


def build():
    h = head("Wild Font Finder — Erin Hsu", "Whimsical tool for designers to collect fonts in the wild. A project by Erin Hsu.", PAGE_H)
    h += f"""<aside style="position:absolute;left:0;top:0;width:280px;height:{PAGE_H}px">
  <div style="position:sticky;top:0;height:var(--vhd)">
    <a href="/" data-nav aria-label="Back to work" class="back" style="position:absolute;left:54px;top:46px;width:42px;height:29.5px"><img src="{S}back.svg" alt="" style="width:100%;height:100%"></a>
    {picker(80, 146)}
  </div>
</aside>
<main>
<div class="media" style="position:absolute;left:310px;top:60px;width:1009px;height:568px"><video src="{V}wild-font-finder.mp4" poster="{V}wild-font-finder-poster.jpg" autoplay muted loop playsinline preload="metadata" aria-label="Wild Font Finder app on a phone"></video></div>
<h1 class="ts-section-header" style="position:absolute;left:310px;top:668px;width:638px">Wild Font Finder</h1>
<p class="ts-cs-caption" style="position:absolute;left:310px;top:704px;width:638px">Whimsical tool for designers to collect fonts in the wild</p>
<p class="ts-body-bold" style="position:absolute;left:1116px;top:668px;white-space:nowrap">Solo Designer</p>
<p class="ts-body" style="position:absolute;left:1116px;top:688px;white-space:nowrap">Oct 2026</p>
<a href="{PROTO}" target="_blank" rel="noopener" class="ts-link link" style="position:absolute;left:1116px;top:716px;white-space:nowrap">Prototype Link</a>
<div data-top-after style="position:absolute;left:310px;top:668px;width:891px;height:68px;pointer-events:none"></div>
<div class="rule" style="position:absolute;left:310px;top:816px;width:1009px"></div>
<p class="ts-body" style="position:absolute;left:426px;top:896px;width:638px">{note_html()}</p>
</main>
"""
    h += foot(PAGE_H, mobile=mobile.wff(PROTO, note_html()))
    return h

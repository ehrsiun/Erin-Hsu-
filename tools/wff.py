"""Placeholder case studies (Figma 'MacBook Pro 14"' frames 7 = Wild Font Finder, 8 = School of Fish; 1512 x 1069):
hero, title block, a divider, and a note pointing to where the work lives while the full case study is written."""
from common import head, foot, picker
import mobile

PAGE_H = 1019  # Figma frames 7 & 8 (Nov 30 standardized)
V = "/assets/video/"
S = "/assets/svg/"

WFF_PROTO = "https://www.figma.com/proto/7fiQOD1XFOiN40i1L5BS4C/FontFinder?node-id=203-2&amp;t=Q8MZXpioKvheG6vw-1"
WFF_MEDIUM = "https://medium.com/@ernhsu/c-studio-project-3-type-specimen-app-7ce34c70ef03"
SOF_DECK = "https://www.figma.com/deck/h1AZXLjiGPMc6R71DiK21M"
XHACKS = "https://luma.com/geajb3et"


def A(href, text):
    return f'<a href="{href}" target="_blank" rel="noopener" class="link ts-link">{text}</a>'


def page(*, title, sub, desc, video, alt, role, date, meta, note, mobile_meta, mobile_note,
         title_x=310, title_y=668, hero_h=568):
    """meta = extra lines under the date (4px gap, 20px apart), as HTML.
    Standard spacing: divider 60px under the lowest line of the title block, content 80px under the divider."""
    right_h = 44 + 20 * len(meta) if meta else 40
    rule_y = title_y + max(68, right_h) + 60
    note_y = rule_y + 80
    h = head(f"{title} — Erin Hsu", desc, PAGE_H)
    metas = "".join(f'<p class="ts-body" style="position:absolute;left:1116px;top:{title_y + 44 + 20 * i}px;white-space:nowrap">{m}</p>\n'
                    for i, m in enumerate(meta))
    h += f"""<aside style="position:absolute;left:0;top:0;width:280px;height:{PAGE_H}px">
  <div style="position:sticky;top:0;height:var(--vhd)">
    <a href="/" data-nav aria-label="Back to work" class="back" style="position:absolute;left:54px;top:46px;width:42px;height:29.5px"><img src="{S}back.svg" alt="" style="width:100%;height:100%"></a>
    {picker(80, 146)}
  </div>
</aside>
<main>
<div class="media" style="position:absolute;left:310px;top:60px;width:1009px;height:{hero_h}px"><video src="{V}{video}.mp4" poster="{V}{video}-poster.jpg" autoplay muted loop playsinline preload="metadata" aria-label="{alt}"></video></div>
<h1 class="ts-section-header" style="position:absolute;left:{title_x}px;top:{title_y}px;width:638px">{title}</h1>
<p class="ts-cs-caption" style="position:absolute;left:{title_x}px;top:{title_y + 36}px;width:638px">{sub}</p>
<p class="ts-body-bold" style="position:absolute;left:1116px;top:{title_y}px;white-space:nowrap">{role}</p>
<p class="ts-body" style="position:absolute;left:1116px;top:{title_y + 20}px;white-space:nowrap">{date}</p>
{metas}<div data-top-after style="position:absolute;left:{title_x}px;top:{title_y}px;width:891px;height:68px;pointer-events:none"></div>
<div class="rule" style="position:absolute;left:310px;top:{rule_y}px;width:1009px"></div>
<p class="ts-body" style="position:absolute;left:426px;top:{note_y}px;width:638px">{note}</p>
</main>
"""
    h += foot(PAGE_H, mobile=mobile.simple_cs(title, sub, video, hero_h, alt, role, date, mobile_meta, mobile_note))
    return h


def build():
    return page(title="Wild Font Finder", sub="Whimsical tool for designers to collect fonts in the wild",
                desc="Whimsical tool for designers to collect fonts in the wild. A project by Erin Hsu.",
                video="wild-font-finder", alt="Wild Font Finder app on a phone", role="Solo Designer", date="Oct 2026",
                meta=[A(WFF_PROTO, "Prototype Link")],
                note=f"Please check out the {A(WFF_PROTO, 'Figma prototype')} or my {A(WFF_MEDIUM, 'Medium documentation')} "
                     "for this project while I work on the case study! Thank you :)",
                mobile_meta=[mobile.L(WFF_PROTO, "Prototype Link")],
                mobile_note=f"Please check out the {mobile.L(WFF_PROTO, 'Figma prototype')} or my "
                            f"{mobile.L(WFF_MEDIUM, 'Medium documentation')} for this project while I work on the case study! Thank you :)")


def build_sof():
    return page(title="School of Fish", sub="Making attendance feel like a game worth playing",
                desc="Making attendance feel like a game worth playing. 1st place at xHacks 2026, by Erin Hsu and team.",
                video="school-of-fish", alt="School of Fish", role="Team of 4", date="April 2026",
                meta=[f"1st Place @ {A(XHACKS, 'xHacks!')}", A(SOF_DECK, "Final pitch &amp; prototype")],
                note=f"Please check out the {A(SOF_DECK, 'final pitch &amp; prototype')} or learn more about "
                     f"{A(XHACKS, 'xHacks 2026')} while I work on the case study! Thank you :)",
                mobile_meta=[f"1st Place @ {mobile.L(XHACKS, 'xHacks!')}", mobile.L(SOF_DECK, "Final pitch &amp; prototype")],
                mobile_note=f"Please check out the {mobile.L(SOF_DECK, 'final pitch &amp; prototype')} or learn more about "
                            f"{mobile.L(XHACKS, 'xHacks 2026')} while I work on the case study! Thank you :)",
                )

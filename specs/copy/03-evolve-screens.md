# Chapter 03 screens: copy for the Figma re-export

Two screens of the AI tag setup, shown in this order on the page:

1. **03-evolve-step-1**: the questions, with Q1 answered.
2. **03-evolve-step-2**: after all four are answered, the saved decisions and the updated sample.

Company names stay "Acme". Headlines, outlets and counts are mock data for the design.

## The numbers

348 sampled articles = 25 would be tagged + 284 wouldn't be tagged + 39 borderline.

| Q | Theme | Borderline articles | Answer | Goes to |
|---|---|---|---|---|
| Q1 | Reviews of a single womenswear item | 12 | Tag | Would be tagged |
| Q2 | Acme jewellery | 5 | Tag | Would be tagged |
| Q3 | Only a cheaper alternative to another brand | 15 | Don't tag | Wouldn't be tagged |
| Q4 | Only in "read more" links | 7 | Don't tag | Wouldn't be tagged |
| | **Total** | **39** | | |

- Step 1 tabs: **25 / 284** (the 39 borderline articles wait on the questions)
- Step 2 tabs: **42 / 306** (25 + 12 + 5, and 284 + 15 + 7)

---

## Shared by both screens

| Element | Copy |
|---|---|
| Back link | Advanced search |
| Page title | Custom setup |
| Page subtitle | Two steps, in order. Everything in this setup is measured against the coverage they define. |
| Step 1 | Q3 product launch · Step 1, with `Acme Inc.` across all sources |
| Step 2 | AI Tags · Step 2 |
| Step 2 helper | You can add up to 10 AI tags. |
| Tag name | Acme womenswear |
| Field label | Describe what you want tagged |
| Field text | Coverage of Acme's womenswear: its women's clothing, shoes and accessories, and how they are designed, priced, sold or received. Excludes Acme's food, home, beauty and menswear. |
| Side panel title | Test: Acme womenswear |
| Side panel subtitle | Based on 348 sampled articles from the last 12 months |

---

## Screen 1: the questions (03-evolve-step-1)

| Element | Copy |
|---|---|
| Panel title | Answer 4 questions to make this tag more consistent |
| Panel subtitle | Some borderline articles could go either way. Your answers decide them. |
| Progress | 1 of 4 answered (bar at 25%) |
| Q1 | Should we tag reviews of a single Acme womenswear item, even short ones? · `Show 12 articles` · **Tag** selected |
| Q2 | Should we tag Acme jewellery, such as necklaces, earrings and rings? · `Show 5 articles` |
| Q3 | Should we tag articles that mention Acme only as a cheaper alternative to another brand? · `Show 15 articles` |
| Q4 | Should we tag articles where Acme appears only in "read more" links or related stories? · `Show 7 articles` |
| Footer | Use your 1 answer · **Generate rule** |
| Below the field | Most key messages are 1–2 sentences. · Preview |
| Side panel tabs | Would be tagged (25) · Wouldn't be tagged (284) |
| Side panel button | Show all 25 |

Side panel cards, each with `Don't tag` and `Show article`. All five are clear-cut womenswear, so none belongs to a question:

| # | Headline | Outlet · date | Summary |
|---|---|---|---|
| 1 | Acme's autumn tailoring edit sells out in a week | Drapers · 14 Oct 2026 | Acme's women's tailoring range, from blazers to wide-leg trousers, sold out online within days. |
| 2 | Acme's autumn knitwear puts layering in focus | Vogue Business · 30 Sep 2026 | A look at Acme's women's knitwear, from fine-knit cardigans to relaxed jumpers for autumn layering. |
| 3 | Acme appoints a new head of womenswear design | Retail Gazette · 21 Sep 2026 | Acme names a new design lead for its women's ranges as it refreshes its own-brand labels. |
| 4 | Acme introduces a fresh take on the midi dress | Grazia · 9 Nov 2026 | Acme's latest womenswear edit pairs printed midi dresses with versatile styles for work and weekends. |
| 5 | Why Acme's denim is winning back younger shoppers | FashionUnited · 28 Aug 2026 | Acme's women's denim sales rise as it relaunches its fits for under-30s. |

Take the £45 coat and the birthstone necklace off this screen: a single-item review and jewellery are exactly what Q1 and Q2 ask about, so they can't already be tagged.

---

## Screen 2: after the answers (03-evolve-step-2)

| Element | Copy |
|---|---|
| Helper | You can add up to 10 AI tags. |
| Folded tag above | Acme menswear · 2 decisions made |
| Open tag | Acme womenswear (field as above) |
| Decisions heading | Refined by 4 saved decisions |
| Tabs | All (4) · Tag (2) · Don't tag (2) |
| ✓ Tag (Q1) | Reviews and features of a single Acme womenswear item, even short ones |
| ✓ Tag (Q2) | Acme jewellery, such as necklaces, earrings and rings, as an accessory like bags and scarves |
| ⊘ Don't tag (Q3) | Articles that mention Acme only as a cheaper alternative to another brand |
| ⊘ Don't tag (Q4) | Articles where Acme appears only in "read more" links or related stories |
| Footer | 4 decisions made since the last preview · **Preview again** |
| Side panel tabs | Would be tagged (42) · Wouldn't be tagged (306) |
| Side panel button | Show all 42 |

Side panel cards. The first two are newly tagged by your answers and carry a badge in place of `Don't tag`; the other three keep `Don't tag`:

| # | Badge | Headline | Outlet · date | Summary |
|---|---|---|---|---|
| 1 | Q1 You said: Tag | The £45 Acme coat everyone is wearing this winter | Evening Standard · 2 Nov 2026 | A review of Acme's wool-blend coat: the fit, the fabric and how it holds up. |
| 2 | Q2 You said: Tag | Acme adds gold hoops and stacking rings to its accessories edit | Stylist · 3 Oct 2026 | Acme's new jewellery line, from hoops to stacking rings, joins its bags and scarves. |
| 3 | none | Acme's autumn tailoring edit sells out in a week | Drapers · 14 Oct 2026 | Acme's women's tailoring range, from blazers to wide-leg trousers, sold out online within days. |
| 4 | none | Acme introduces a fresh take on the midi dress | Grazia · 9 Nov 2026 | Acme's latest womenswear edit pairs printed midi dresses with versatile styles for work and weekends. |
| 5 | none | Why Acme's denim is winning back younger shoppers | FashionUnited · 28 Aug 2026 | Acme's women's denim sales rise as it relaunches its fits for under-30s. |

If the Wouldn't be tagged tab is ever shown, its first two cards:

| Badge | Headline | Outlet · date | Summary |
|---|---|---|---|
| Q3 You said: Don't tag | Five high-street blazers that look like designer | The Independent · 18 Oct 2026 | A round-up that names Acme's blazer as the cheaper alternative to a designer label. |
| Q4 You said: Don't tag | Autumn's best trench coats, ranked | Evening Standard · 5 Oct 2026 | A buying guide that links to Acme only in its "read more" list. |

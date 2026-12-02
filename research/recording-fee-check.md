# Recording fee check — PA county Recorder of Deeds schedules

All sources below were downloaded and read on **2026-12-02**. Every figure is taken from the
document quoted beneath it; nothing is filled in from memory. Arithmetic (for example
"base + 14 extra pages") is shown so it can be re-checked.

Scenario used throughout: residential purchase, one parcel; deed of 4 pages with 2 grantors and
2 grantees (4 names); mortgage of 4 pages and of 18 pages with 2 names.

## Summary

| County | Deed all-in, 4 pp | Mortgage all-in, 4 pp | Mortgage all-in, 18 pp | Pages included | Per extra page | Effective date on schedule | Source | Verdict vs assumed value |
|---|---|---|---|---|---|---|---|---|
| Philadelphia | **$278.75** | **$248.75** | **$248.75** | Not stated (single flat fee, no per-page charge published) | None published | None printed on the fee page (HTTP `last-modified` 2026-02-22). The city's June 2025 notice gave $277.75 / $247.75 from 2025-07-01 | <https://www.phila.gov/departments/department-of-records/document-recording-and-service-fees/> | **WRONG** — assumed 277.75 / 247.75; current page shows 278.75 / 248.75 ($1.00 higher each). Flat structure CONFIRMED |
| Montgomery | $87.75 | $87.75 | $143.75 | 4 pages, 4 names, 1 parcel | $4.00 | 2026-06-25 | <https://assets.montgomerycountypa.gov/files/2026-06/Fee%20Chart%20Effective%206.25.2026.pdf> | **CONFIRMED** (87.75 / 87.75, 4 pages, $4.00) |
| Bucks | $82.75 | $82.75 | $138.75 | 4 pages, 4 names, 1 tax parcel | $4.00 | 2026-01-01 | <https://www.buckscounty.gov/DocumentCenter/View/9921/Recorder-of-Deeds-Fee-Schedule-2026> | **CONFIRMED** (82.75 / 82.75, 4 pages, $4.00) |
| Chester | $94.75 | $94.75 | $150.75 | 4 pages, 4 names, 1 UPI | $4.00 | 2025-12-01 (brochure) | <https://www.chesco.org/428/Fee-Schedule>, <https://www.chesco.org/DocumentCenter/View/81799> | **CONFIRMED** (94.75 / 94.75, 4 pages, $4.00). See Statement of Value caveat |
| Delaware | $117.25 | $115.25 | $171.25 | 4 pages, 4 names, 10 folios | $4.00 | 2025-12-01 | <https://www.delcopa.gov/sites/default/files/2025-11/RoDFees_1225.pdf> | **CONFIRMED** (117.25 / 115.25, 4 pages, $4.00) |
| Allegheny | $200.00 | $200.00 | $200.00 | No page limit published (flat); 30 names, 30 parcels (deed) | None | 2026-01-01 | <https://www.alleghenycounty.us/files/assets/county/v/7/government/property-assessments-and-real-estate/documents/recording-fee-2026.pdf> | **CONFIRMED** (200 / 200 flat) |

Things that need a decision or a second look:

1. **Philadelphia is off by $1.00 on both documents.** The current Department of Records fee
   page shows Deed $278.75 and Mortgage $248.75. The engine's 277.75 / 247.75 match the city's
   June 2025 notice, which the current page has since moved past. I could not find a notice
   explaining the extra $1.00 or its start date.
2. **Chester counts the Statement of Value as a recorded page.** A 4-page deed filed with a
   Statement of Value is 5 pages = $98.75, not $94.75.
3. **Montgomery charges $1.50 for the Statement of Value forms** on top of the deed fee when one
   is required ($87.75 + $1.50 = $89.25).
4. **Add-on breakdown is only published by Delaware and (partly) Chester.** Montgomery, Bucks,
   Allegheny and Philadelphia publish a single fee per document with no separate state/county
   add-on lines; nothing on those schedules says anything must be added to the published
   figure, but the composition of the figure itself COULD NOT BE VERIFIED from the schedule.
5. **Two sources carry inconsistent dates** (Montgomery web page vs PDF; Chester "Fee Schedule"
   chart vs brochure). Fee amounts agree in both cases. Details in the sections below.
6. **Allegheny local transfer tax list: no rate differences** from `MUNIS` in `core.js`.

---

## 1. Montgomery County

- Source read: <https://assets.montgomerycountypa.gov/files/2026-06/Fee%20Chart%20Effective%206.25.2026.pdf> (HTTP 200, PDF, 2 pages)
- Index page read: <https://www.montgomerycountypa.gov/departments/recorder-deeds/recording-fee-schedule> (its "printer-friendly fee schedule" link resolves to the PDF above)
- Read: 2026-12-02

Quoted lines (PDF):

```
Recorder of Deeds Fee Schedule
Montgomery County, PA
Effective 6/25/2026
                     Base Fee                          Each Add'l Name   Each Add'l Page      Each
                     up to 4 names, 4 pages, 1 parcel       over 4           over 4        Add'l Parcel
Deed                          $87.75                        $1.00            $4.00           $15.50
Mortgage                      $87.75                        $1.00            $4.00           $15.50
```

```
*Documents requiring Statement of Value forms shall be accompanied by two (2) original forms (completely filled in). Fee: $1.50.
*Where the property is located in two or more taxing authorities, the deed shall indicate the value of the property in each taxing authority for local realty transfer tax purposes. There is a $5.50 fee for the first unique parcel ID number in each of the different taxing authorities.
*Fee schedule effective as of June 25, 2026.
```

Findings:

- **Deed:** $87.75 covers up to 4 names, 4 pages, 1 parcel. Extra page $4.00, extra name $1.00, extra parcel $15.50.
- **Mortgage:** identical: $87.75; $4.00 / $1.00 / $15.50. No mortgage-only fee is listed.
- **Add-ons:** the schedule shows one "Base Fee" per document type and no separate JCS/ATJ, affordable housing, improvement or parcel-certification lines. It does not itemise what is inside $87.75, so the breakdown COULD NOT BE VERIFIED; nothing on the schedule instructs adding anything beyond the items quoted above.
- **All-in, 4-page deed, 2 grantors + 2 grantees, 1 parcel:** $87.75 (4 names is within the base). Plus $1.50 if Statement of Value forms are required = $89.25.
- **All-in mortgage:** 4 pages $87.75; 18 pages $87.75 + 14 × $4.00 = **$143.75**.
- **Effective date:** June 25, 2026 (PDF).
- **Date inconsistency:** the HTML index page, read the same day, says "Fee Schedule effective as of November 24, 2025." Its table shows the same deed figures ("Deed | $87.75 | $1.00 | $4.00 | $15.50").

Verdict: deed 87.75 **CONFIRMED**; mortgage 87.75 **CONFIRMED**; base covers 4 pages **CONFIRMED**; $4.00 per extra page **CONFIRMED**.

## 2. Bucks County

- Source read: <https://www.buckscounty.gov/DocumentCenter/View/9921/Recorder-of-Deeds-Fee-Schedule-2026> (HTTP 200, PDF, 1 page)
- Read: 2026-12-02

Quoted lines:

```
Bucks County Recorder of Deeds Fee Schedule
Effective January 1, 2026
The Base Fee for the following includes up to 4 Pages, 4 Names, and 1 Tax Parcel Number.
Additional Pages are $4.00 each.            Additional Names are $1.00 each.
Additional Tax Parcel Numbers are $10.00 each.
Deed (any form)                  $82.75
Mortgage                         $82.75
Deed Agreement-No Property Transfer*       $69.75
*A Note Fee of $2.00 may be applied. Contact the office for verification.
```

Findings:

- **Deed:** $82.75 covers up to 4 pages, 4 names, 1 tax parcel number. Extra page $4.00, extra name $1.00, extra parcel $10.00.
- **Mortgage:** identical: $82.75; $4.00 / $1.00 / $10.00. No mortgage-only fee is listed. (The $2.00 "Note Fee" asterisk is attached to "Deed Agreement-No Property Transfer", not to Deed or Mortgage.)
- **Add-ons:** single base fee, not itemised. Breakdown COULD NOT BE VERIFIED from the schedule; nothing on it instructs adding anything to the base fee.
- **All-in, 4-page deed, 4 names, 1 parcel:** **$82.75**.
- **All-in mortgage:** 4 pages $82.75; 18 pages $82.75 + 14 × $4.00 = **$138.75**.
- **Effective date:** January 1, 2026.

Verdict: deed 82.75 **CONFIRMED**; mortgage 82.75 **CONFIRMED**; 4 pages **CONFIRMED**; $4.00 per extra page **CONFIRMED**.

## 3. Chester County

- Sources read:
  - <https://www.chesco.org/428/Fee-Schedule> (HTML, HTTP 200)
  - "Fee Brochure - Effective December 1, 2025": <https://www.chesco.org/DocumentCenter/View/81799> (PDF, HTTP 200)
  - "Fee Schedule - Effective December 1, 2025": <https://www.chesco.org/DocumentCenter/View/81800> (PDF, HTTP 200)
- Read: 2026-12-02

Quoted lines (web page):

```
Deeds
$94.75 - includes one UPI, up to four pages, one notation fee and four names. See the above fee schedule for more details.
Mortgages
$94.75 - Includes one UPI, up to four pages, one notation fee and four names. See the above fee schedule for more details.
UPI
A $20.00 fee per UPI number will be collected at the time of recordation.
AOPC Fees
AOPC fees is a Judicial Administration Fee set by the Department of Revenue. The fee rate is currently $41.25 and is already calculated in the base fee of affected documents.
Statement of Value (SOV): ... The SOV is recorded as part of the deed and should be included in the page count when tallying recording fees.
```

Quoted lines (brochure, footer "Effective 12/01/2025"):

```
Deeds | $94.75
Price includes up to 4 pages, 4 names, one UPI fee and one tract of land.
 Each additional page is $4.00.
 Each additional name is $1.00.
 Each additional UPI is $20.00.
 Each additional tract of land is $1.00.
 Statement of Value counts as one page; ...
Mortgages | $94.75
Price includes up to 4 pages, 4 names and one UPI fee.
 Each additional page is $4.00.
 Each additional name is $1.00.
 Each additional UPI is $20.00.
```

Quoted lines (fee chart PDF, "DEED & MTG" columns: # Pages, Base Fee, Base + UPI):

```
    4      $73.75     $94.75
    5      $77.75     $98.75
   18     $129.75    $150.75
```

Findings:

- **Deed:** $94.75 covers 4 pages, 4 names, one UPI, one tract. Extra page $4.00, extra name $1.00, extra UPI $20.00, extra tract $1.00.
- **Mortgage:** $94.75 covers 4 pages, 4 names, one UPI. Extra page $4.00, extra name $1.00, extra UPI $20.00. No mortgage-only fee is listed.
- **Add-ons:** the $41.25 AOPC (judicial) fee "is already calculated in the base fee"; the $20.00 UPI fee is inside the $94.75 (chart: $73.75 base, $94.75 base + UPI). Other components are not itemised.
- **All-in, 4-page deed, 4 names, 1 UPI:** **$94.75**. If a Statement of Value is filed it counts as a page: 5 pages = **$98.75**.
- **All-in mortgage:** 4 pages $94.75; 18 pages **$150.75** (printed on the chart; equals $94.75 + 14 × $4.00).
- **Effective date:** December 1, 2025 (brochure footer and the web page's link labels).
- **Date inconsistency:** the PDF behind the link labelled "Fee Schedule - Effective December 1, 2025" is headed "Effective Jan 1, 2025 CHESTER COUNTY RECORDING FEES CHART". Its amounts agree with the brochure and web page.

Verdict: deed 94.75 **CONFIRMED**; mortgage 94.75 **CONFIRMED**; 4 pages **CONFIRMED**; $4.00 per extra page **CONFIRMED**.

## 4. Delaware County

- Source read: <https://www.delcopa.gov/sites/default/files/2025-11/RoDFees_1225.pdf> (HTTP 200, PDF, 1 page)
- Index page read: <https://www.delcopa.gov/recorder-deeds> (links "Recorder of Deeds Fee Schedule" to the same PDF)
- Read: 2026-12-02

Quoted lines:

```
RECORDER OF DEEDS OF DELAWARE COUNTY
FEE SCHEDULE AS OF December 1, 2025
The base fee for recording these documents is $38.00. And
permits a maximum of 4 pages, 4 names and 10 folio numbers.
Base fee                                    $38.00
County Affordable Housing (Ord 99-3)        $18.00
Act 133 & 126 of 2014 JCS/ATJ& House Bill 1607 (CJEA)   $41.25
County Improvement Fund (Act 32-02)         $ 5.00
Act 152(Demolition of Blighted Properties) $15.00
TOTAL 4 PAGE DEED                           $117.25
Additional pages                            $ 4.00
For each additional name {after 4}          $ 1.00
For each additional folio (after 10)        $ 1.00
```

```
Mortgage
Base fee                                             $38.00
County Affordable Housing (Ord 99-3)                 $16.00
Act 152(Demolition of Blighted Properties)           $15.00
Act 113 &126 JCS/ATJ& House Bill 1607 (CJEA)         $41.25
County Improvement Fund (Act 32-02)                  $ 5.00
TOTAL 4 PAGE MTG                                     $115.25
Mtg additional pages (after 4)                       $ 4.00
For each additional name {after 4}                   $ 1.00
For each additional folio (after 10)                 $ 1.00
```

Findings:

- **Deed:** total $117.25 for 4 pages, 4 names, 10 folio numbers. Extra page $4.00, extra name $1.00, extra folio $1.00.
- **Mortgage:** total $115.25 for 4 pages, 4 names, 10 folios. Extra page $4.00, extra name $1.00, extra folio $1.00. The only deed/mortgage difference is County Affordable Housing: $18.00 on a deed, $16.00 on a mortgage.
- **Add-ons:** ALREADY INSIDE the published totals, itemised: 38.00 + 18.00 + 41.25 + 5.00 + 15.00 = 117.25 (deed); 38.00 + 16.00 + 15.00 + 41.25 + 5.00 = 115.25 (mortgage).
- **All-in, 4-page deed, 4 names, 1 folio:** **$117.25**.
- **All-in mortgage:** 4 pages $115.25; 18 pages $115.25 + 14 × $4.00 = **$171.25**.
- **Effective date:** December 1, 2025.

Verdict: deed 117.25 **CONFIRMED**; mortgage 115.25 **CONFIRMED**; 4 pages **CONFIRMED**; $4.00 per extra page **CONFIRMED**.

## 5. Allegheny County

- URL given: `.../v/6/.../real-estate-fee-schedule-2026.pdf` — this redirected (HTTP 200 after redirect) to the current file:
  <https://www.alleghenycounty.us/files/assets/county/v/7/government/property-assessments-and-real-estate/documents/recording-fee-2026.pdf>
- Index page read: <https://www.alleghenycounty.us/Services/Property-Assessments-and-Real-Estate/Recording-Documents/Fee-Schedule> — its "Current Fee Schedule (PDF, 116KB)" link points to the same `v/7/.../recording-fee-2026.pdf`.
- Fetch note: the first attempt, sent with a browser User-Agent string, returned `403 Access Denied` (Akamai, "You don't have permission to access ... on this server"). Repeating the request with curl's default User-Agent returned 200.
- Read: 2026-12-02

Quoted lines:

```
Recording Fees
Allegheny County Division of Real Estate
Effective January 1, 2026
 1. Deed and Deed Related Documents
    •   Standard recording fee is $200.00
           • More than 30 certified parcels are $10.00 each additional parcel
           • More than 30 indexed names are $5.00 each additional name
 2. Mortgage and Mortgage Related Documents
    •   Standard recording fee is $200.00
           • More than 30 indexed names are $5.00 per additional name
```

Findings:

- **Deed:** $200.00 standard fee. No per-page charge appears anywhere in the schedule. Extra parcel $10.00 beyond 30 certified parcels; extra name $5.00 beyond 30 indexed names.
- **Mortgage:** $200.00 standard fee. No per-page charge. Extra name $5.00 beyond 30. No per-parcel charge is listed for mortgages. No mortgage-only fee is listed.
- **Add-ons:** single standard fee, not itemised. Breakdown COULD NOT BE VERIFIED from the schedule; nothing on it instructs adding anything.
- **All-in, 4-page deed, 4 names, 1 parcel:** **$200.00**.
- **All-in mortgage:** 4 pages **$200.00**; 18 pages **$200.00**.
- **Effective date:** January 1, 2026.

Verdict: deed 200 flat **CONFIRMED**; mortgage 200 flat **CONFIRMED**.

## 6. Philadelphia

- Sources read:
  - <https://www.phila.gov/departments/department-of-records/document-recording-and-service-fees/> (HTML, HTTP 200; response header `last-modified: Sun, 22 Feb 2026 03:44:04 GMT`; no effective date printed on the page)
  - <https://www.phila.gov/2025-06-16-important-changes-to-recording-fees-and-transfer-tax-starting-july-1-2025/> (HTML, HTTP 200)
  - <https://www.phila.gov/services/property-lots-housing/record-a-deed-or-other-document/> (HTML, HTTP 200 on second attempt; first attempt returned CloudFront `403 ERROR ... Request blocked`)
- Read: 2026-12-02

Quoted lines (current fee page, "Document recording"):

```
Deeds
Deed: $278.75
Deed, deceased spouse/partner: $43.75
Deed, miscellaneous: $263.75
Mortgages
Mortgage: $248.75
Assignment of mortgage: $246.75
Release of mortgage: $231.75
Mortgage satisfaction: $231.75
```

Quoted lines (June 16, 2025 notice):

```
Starting July 1, 2025, several fees at the Department of Records will increase.
Document recording fees: Recording fees for several types of real estate documents will increase by $3. Here are the current fees and the new fees:
Deeds: $274.75 → $277.75
Mortgages: $244.75 → $247.75
Realty Transfer Tax: The city's realty transfer tax rate will also increase from 3.278% to 3.578%.
```

Quoted line (service page, "Cost"):

```
The fee to record a deed or other document varies. Check the Department of Records service fees
```

Findings:

- **Deed:** $278.75 on the current fee page. One figure per document; no page, name or parcel allowances and no per-page, per-name or per-parcel charges are published.
- **Mortgage:** $248.75 on the current fee page, same flat structure. No mortgage-only fee is listed.
- **Add-ons:** single fee, not itemised. Breakdown COULD NOT BE VERIFIED from these pages; nothing on them instructs adding anything.
- **All-in, 4-page deed:** **$278.75**. **Mortgage:** 4 pages **$248.75**; 18 pages **$248.75**.
- **Effective date:** the current fee page prints none. The June 2025 notice dates the $277.75 / $247.75 figures to July 1, 2025; the current page is $1.00 higher on every deed and mortgage line (Deed, Deed miscellaneous, Mortgage, Assignment, Release, Satisfaction). I found no notice explaining the further $1.00 or when it started; attempts to search phila.gov's content API returned `502 ... Failed to contact the origin`.

Verdict: deed 277.75 **WRONG — $278.75**; mortgage 247.75 **WRONG — $248.75**; flat (no per-page charge) **CONFIRMED**. The start date of the current figures **COULD NOT BE VERIFIED**.

## 7. Allegheny County local realty transfer tax rates

- Source read: <https://www.alleghenycounty.us/Services/Property-Assessments-and-Real-Estate/Realty-Transfer-Taxes/Local-Tax-Rates> (HTML, HTTP 200 with curl's default User-Agent; a browser User-Agent got `403 Access Denied`). No effective date is printed on the page.
- Read: 2026-12-02

Quoted intro:

```
The table below lists the local municipal and school district tax rates that apply to property transfers. It does not include the 1% tax owed to the Commonwealth.
```

The table has 131 rows. 113 rows are ½% municipal + ½% school = 1.0%. The 18 other rows, as printed:

| Municipality | Municipal | School district | School | Combined local |
|---|---|---|---|---|
| Bellevue Boro | 1% | Northgate School District | ½% | 1.5% |
| Bethel Park Municipality | 1% | Bethel Park School District | ½% | 1.5% |
| Greentree Boro | 1% | Keystone Oakes School District | ½% | 1.5% |
| Hampton Twp | 1% | Hampton Twp School District | ½% | 1.5% |
| McCandless Twp | 1% | North Allegheny School District | ½% | 1.5% |
| McKeesport City | 1½% | McKeesport Area School District | ½% | 2.0% |
| Monroeville Municipality | 1% | Monroeville-Gateway School District | ½% | 1.5% |
| Mt. Lebanon Municipality | 1% | Mt. Lebanon School District | ½% | 1.5% |
| Mt. Oliver Boro | 1% | Pittsburgh School District | 1% | 2.0% |
| O'Hara Twp | 1% | Fox Chapel Area School District | ½% | 1.5% |
| Penn Hills Municipality | 1½% | Penn Hills School District | ½% | 2.0% |
| Pine Twp | 1% | Pine-Richland School District | ½% | 1.5% |
| Pittsburgh, City of | 3% | Baldwin-Whitehall School District | ½% | 3.5% |
| Pittsburgh, City of | 3% | Pittsburgh School District | 1% | 4.0% |
| Upper St. Clair Twp | 1% | Upper St. Clair School District | ½% | 1.5% |
| West Deer Twp | 1% | Deer Lakes School District | ½% | 1.5% |
| Whitehall Boro | 1% | Baldwin-Whitehall School District | ½% | 1.5% |
| Trafford Boro | 1% | No School Tax | 0 | 1.0% (combined is standard; the split is not) |

**Pittsburgh exactly:** City of Pittsburgh 3% + Pittsburgh School District 1% = 4% local. The part of the city in the Baldwin-Whitehall School District is 3% + ½% = 3.5% local. Both exclude the 1% state tax.

**Comparison with `MUNIS` in `calcs/closing-costs/core.js` (entries with `c:"Allegheny"`, 17 entries, `r` = combined local rate):**

- Every one of the 17 non-1.0% rows above is present in `MUNIS` with the same combined rate: Bellevue 1.5, Bethel Park 1.5, Greentree 1.5, Hampton 1.5, McCandless 1.5, McKeesport 2, Monroeville 1.5, Mt Lebanon 1.5, Mt Oliver 2, O'Hara 1.5, Penn Hills 2, Pine 1.5, Pittsburgh (Pittsburgh SD) 4, Pittsburgh (Baldwin-Whitehall SD) 3.5, Upper St Clair 1.5, West Deer 1.5, Whitehall 1.5.
- `MUNIS` has no Allegheny entry that is missing from the county table.
- **Rate differences: none.**
- Spelling differences only (no effect on rates): county prints "Mt. Lebanon Municipality", "Mt. Oliver Boro", "Upper St. Clair Twp" and "Pittsburgh, City of"; `MUNIS` has "Mt Lebanon Municipality", "Mt Oliver Boro", "Upper St Clair Twp", "Pittsburgh City (Pittsburgh School District)" and "Pittsburgh City (Baldwin-Whitehall School District)".
- Trafford Boro (1% municipal, no school tax) is not in `MUNIS`; its combined 1.0% equals the engine's standard local rate, so the total is unaffected.

## 8. PA title insurance rate manual (TIRBOP)

- URL given: <https://www.stewart.com/content/dam/stewart/Microsites/pennsylvania/pdfs/2023-04-01-pa-rate-manual-stewart.pdf> — **HTTP 404**.
- Current manual on the same host, linked as "Pennsylvania Rate Manual" from <https://www.stewart.com/state-pages/pennsylvania-agents>:
  <https://www.stewart.com/-/media/files/stewartdotcom/pdfs/states/pennsylvania/20260401paratemanual.pdf> (HTTP 200, PDF).
  Its cover reads "THIS RATE MANUAL HAS BEEN APPROVED BY THE PENNSYLVANIA INSURANCE DEPARTMENT AS AMENDED THROUGH 08/01/24" and each page is footed 08/01/24.
- Read: 2026-12-02

**Enhanced (ALTA Homeowner's) owner's policy — Section 5.9 A:**

```
The Charge for the Homeowner's Policy is the Charge under the applicable
Schedule of Rates in Sections 5.50 and 5.51 for the stated amount of insurance in
Schedule A, plus an additional 10% Charge. The additional 10% Charge shall be
calculated by applying that percentage to the Sale Rate under Section 5.50 A,
notwithstanding that the Charge for the Homeowner's Policy may have been made
under Section 5.51.

The Charge for an endorsement to a Homeowner's Policy priced as a percentage
shall be calculated after the additional 10% Charge is added.
```

```
Example under Company or Agent Procedure:
                     Amount of Insurance      Charge       +10%     Charge*
Homeowner's Policy       $200,000            $1,595.00 + $159.50 = $1,754.50
```

So the enhanced owner's policy is the Sale rate plus 10% of the Sale rate (110% of Sale/Basic under the Company or Agent Procedure). It "may only be issued to a homeowner who will reside in premises improved by a one-to-four family residence."

**Simultaneous issue, standard policies — Section 5.2 C:**

```
Where owner's and loan policies are issued simultaneously on the same property,
they shall be treated as a single policy for rate calculation purposes. The Charge,
including any endorsements priced as a percentage, shall be based on the Sale Rate
and applied to the policy with the highest limits.
```

**Simultaneous issue with a Homeowner's Policy — Section 5.9 C (with the Expanded Coverage Residential Loan Policy):**

```
When a Homeowner's Policy is being issued, the Expanded Coverage Residential
Loan Policy (or Short Form thereof) shall be issued absent contrary instructions
from the lender. When the Homeowner's Policy and the Expanded Coverage
Residential Loan Policy (or Short Form thereof) ... are simultaneously issued on the same
property, they shall be treated as a single policy.

The Charge is the Charge under the applicable Schedule of Rates in Section 5.50 A
or 5.51 for the policy with the highest limits, plus an additional 10% Charge and a
flat endorsement fee of $400.00.
```

```
Homeowner's Policy            $200,000       $1,595.00 + $159.50        =       $1,754.50
Expanded Coverage                                      + $400.00 endorsement fee   400.00
Residential Loan Policy       $175,000                                          $2,154.50
```

**Simultaneous issue, Homeowner's Policy with a 2021 ALTA Loan Policy — Section 5.9 E:**

```
When the Homeowner's Policy and the 2021 ALTA Loan Policy (or Short Form
thereof) are simultaneously issued on the same property on the instructions from
the lender, they shall be treated as a single policy. The Charge is the Charge under
the applicable Schedule of Rates in Section 5.50 A or 5.51 and shall be based on
the policy with the highest limits, plus an additional 10% Charge and any
endorsement Charges for the 2021 ALTA Loan Policy to be calculated in
accordance with Section 5.2.
```

Summary of the rules as quoted:

- Enhanced owner's policy = Sale rate + 10% of the Sale rate.
- Owner's + lender's issued together = one charge, at the Sale rate, on the larger of the two amounts; no separate premium for the second policy.
- Homeowner's + Expanded Coverage Residential Loan Policy together = that single charge + 10% + a flat $400.00 endorsement fee.
- Homeowner's + standard 2021 ALTA Loan Policy together (on lender's instruction) = that single charge + 10% + the loan policy's ordinary endorsement charges.

Incidental cross-check: the manual's $200,000 Sale-rate example ($1,595.00) equals what the tiers in `core.js` produce (569 + 15 × 7.41 + 55 × 6.27 + 100 × 5.70 = 1,595.00).

---

## Fetch log (errors recorded verbatim)

| Source | Result |
|---|---|
| Montgomery PDF and index page | 200 |
| Bucks PDF | 200 |
| Chester page, brochure (View/81799), chart (View/81800) | 200 |
| Delaware PDF and index page | 200 |
| Allegheny fee PDF, fee index, local tax rates | First attempt (browser User-Agent): `403` "Access Denied — You don't have permission to access ... on this server." Second attempt (default curl User-Agent): 200 |
| Philadelphia fee page, June 2025 notice | 200 |
| Philadelphia "record a deed" service page | One attempt `403 ERROR — The request could not be satisfied. Request blocked.`; other attempt 200 |
| phila.gov `wp-json` content search (to date the $1.00 change) | `502 ERROR — Failed to contact the origin.` Not resolved |
| Stewart 2023-04-01 manual URL | `404`. Replaced by the current manual on the same host (200) |
| www.tirbop.org | `CONNECT tunnel failed, response 403` (host not allowed by this session's network policy). Not used |

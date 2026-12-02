/* Next Mission: plain-language guides.
   Each guide: id, title, topic, minutes, tldr (the short version), sections [{h, p:[], steps:[], list:[]}],
   need (what you'll need), official (resource ids from resources.js).
   Text may use **bold**. Glossary terms are underlined automatically. Content checked 30 Nov 2026. */
window.NM_GUIDES = [
  {
    id: "tap", topic: "benefits", minutes: 4,
    title: "TAP: the transition program you have to take",
    tldr: [
      "TAP (Transition Assistance Program) is required if you've served 180 or more continuous days on active duty.",
      "Start **no later than 365 days** before your separation date. Retirees can start up to 24 months out.",
      "Capstone, the final check, is due **no later than 90 days** before you get out."
    ],
    sections: [
      { h: "What TAP is",
        p: ["TAP is a set of counseling sessions and classes run by DoD, the VA and the Department of Labor. It walks you through money, benefits, jobs and school so nothing catches you by surprise.",
            "Spouses are welcome at many TAP classes. Ask your transition office. Two sets of ears catch more."] },
      { h: "The steps",
        steps: [
          "Call your installation's transition office and book **Initial Counseling**.",
          "Attend the **pre-separation briefing**, which covers the benefits and services you're eligible for.",
          "Build your **Individual Transition Plan (ITP)**, your plan for work or school, money, housing and health care.",
          "Attend the core classes: a DoD day (money and the military-to-civilian skills crosswalk), a VA benefits day and a DOL employment day.",
          "Pick a two-day track: employment, education, a skilled trade, or Boots to Business for entrepreneurs.",
          "Finish **Capstone**, where your commander confirms you're ready, no later than 90 days out."
        ] },
      { h: "If your separation is sudden",
        p: ["If you get out with less than a year's notice (a medical separation, for example, or a Guard or Reserve member coming off orders), TAP starts as soon as possible. Call the transition office the day you find out."] }
    ],
    need: ["Your projected separation date or orders", "A rough idea of your goal: work, school, business or not sure", "Your spouse, if they can attend"],
    official: ["dodtap", "va-sm-benefits"]
  },
  {
    id: "dd214", topic: "benefits", minutes: 3,
    title: "DD-214: the most important paper you'll get",
    tldr: [
      "Your DD-214 proves your service. You'll need it for VA benefits, jobs, home loans and state benefits.",
      "Ask for the **Member-4 copy**. It's the full version that shows your character of service.",
      "Check the draft worksheet for mistakes **before** you sign. Fixing it later can take months."
    ],
    sections: [
      { h: "What's on it",
        p: ["Your dates of service, rank, military job, training, awards, character of service, and codes for why you separated. Employers and the VA trust what's printed here, so it needs to be right."] },
      { h: "Before you sign",
        steps: [
          "Ask your personnel office for the DD-214 worksheet a few weeks before separation.",
          "Check every line: dates, deployments, awards, schools and job codes.",
          "Bring proof (award orders, training certificates) for anything missing.",
          "Sign only when it's correct, and ask for the Member-4 copy."
        ] },
      { h: "Keep it safe",
        list: [
          "Save a scan in a secure place and keep paper copies at home.",
          "Many county recorders will file your DD-214 for free, so you can get certified copies later.",
          "Lost it? Request a copy through milConnect, VA.gov, or the National Archives with an SF-180."
        ] },
      { h: "Guard and Reserve",
        p: ["You get a DD-214 for qualifying active-duty periods, like a mobilization. Guard members also get an NGB-22 when they leave the Guard. Keep both."] }
    ],
    need: ["Your award orders and training certificates", "Your evals, to double-check dates and jobs", "A safe place to store copies"],
    official: ["va-records", "milconnect", "nara"]
  },
  {
    id: "va-claim", topic: "benefits", minutes: 5,
    title: "Filing a VA disability claim (start before you get out)",
    tldr: [
      "If you got hurt or sick in service, or service made a condition worse, file a claim, even if it seems minor. A rating can mean monthly tax-free pay and health care.",
      "File in the **BDD window, 180 to 90 days** before separation, so a decision can come soon after you get out.",
      "Filing is free. Accredited VSOs help at no cost."
    ],
    sections: [
      { h: "Why it matters",
        p: ["A VA disability rating can bring monthly tax-free pay, VA health care, and extras like VR&E job training, property tax breaks in many states, and help for your family. Conditions like back pain, knee problems, tinnitus, sleep problems and mental health all count."] },
      { h: "The steps",
        steps: [
          "Request copies of your service treatment records (STRs) and keep a list of every injury and condition.",
          "Talk to a free accredited VSO rep (DAV, VFW, the American Legion and others). Many have offices on base.",
          "File on VA.gov during the BDD window. You must be available for VA exams for 45 days after you file.",
          "Go to every C&P exam. Be honest about your worst days, not just your best.",
          "Get your decision and disability rating. If you disagree, you can ask for a review."
        ] },
      { h: "Missed the BDD window?",
        p: ["You can still file. If you file within **1 year** of separation, your payments can be dated back to the day after you got out. Not ready? Submit an Intent to File to save your start date for up to a year while you gather evidence."] },
      { h: "Medical separation",
        p: ["If you're going through a medical board, you're likely in IDES, where DoD and the VA use one set of exams for both decisions. Ask your PEBLO about your timeline and get a VSO rep involved early."] }
    ],
    need: ["Your separation date", "Copies of your service treatment records", "A list of conditions and when they started", "Any civilian doctor records"],
    official: ["va-bdd", "va-rep", "va-itf", "va-disability"], tool: "va"
  },
  {
    id: "health", topic: "health", minutes: 5,
    title: "Health care after you get out",
    tldr: [
      "For most people, TRICARE ends on separation day. Retirees keep TRICARE but must enroll in a retiree plan within 90 days.",
      "Some people get **TAMP**: 180 days of free transitional TRICARE. Check milConnect.",
      "**CHCBP** is a paid bridge plan. Enroll within 60 days of losing TRICARE or TAMP.",
      "Many veterans qualify for **VA health care**. Apply even if you have other insurance."
    ],
    sections: [
      { h: "Your options at a glance",
        list: [
          "**TRICARE retiree plans** (Prime or Select): for retirees and their families, with enrollment fees.",
          "**TAMP**: 180 days of free coverage for certain members, like some involuntary separations. Your service decides.",
          "**CHCBP**: paid bridge coverage, up to 18 months for members and up to 36 for some family members.",
          "**VA health care**: for eligible veterans. Combat veterans get extra years of enhanced eligibility, and the PACT Act expanded who qualifies.",
          "**Employer insurance**: ask about start dates. Coverage often begins after 30 to 90 days.",
          "**HealthCare.gov**: losing military coverage lets you sign up outside open enrollment, usually within 60 days."
        ] },
      { h: "Dental and vision",
        p: ["You may qualify for one-time VA dental care if you apply within 180 days of separation. Retirees can buy dental and vision through FEDVIP."] },
      { h: "For your family",
        p: ["VA health care is for the veteran, not the family. Plan family coverage separately: TAMP, CHCBP, a retiree plan, an employer plan or the marketplace. If your veteran is later rated permanently and totally disabled, CHAMPVA may cover the family."] },
      { h: "Guard and Reserve",
        p: ["Drilling members can buy TRICARE Reserve Select. Gray area retirees can buy TRICARE Retired Reserve until age 60, then switch to regular retiree TRICARE."] }
    ],
    need: ["Your separation date", "Your TAMP eligibility (milConnect)", "Your new employer's benefit start date, if you have one", "A list of your family's doctors and prescriptions"],
    official: ["tamp", "chcbp", "tricare-retire", "va-health-apply", "healthcare-gov"], tool: "health"
  },
  {
    id: "gibill", topic: "career", minutes: 4,
    title: "GI Bill basics",
    tldr: [
      "The Post-9/11 GI Bill can pay tuition, a monthly housing allowance and money for books.",
      "How much you get depends on how long you served after 9/11, from 50% up to 100%.",
      "Want to give it to your spouse or kids? You must transfer it **while you're still serving**, which usually means agreeing to serve 4 more years."
    ],
    sections: [
      { h: "What it pays",
        list: [
          "**Tuition and fees**, paid straight to the school. Full in-state tuition at public schools, with a yearly cap for private schools.",
          "**Monthly housing allowance (MHA)**, based on the school's ZIP code. Online-only students get a smaller amount.",
          "**Books and supplies** stipend, paid each term.",
          "**Yellow Ribbon** schools may cover costs above the cap."
        ] },
      { h: "How to use it",
        steps: [
          "Compare schools in the GI Bill Comparison Tool.",
          "Apply for benefits on VA.gov and get your Certificate of Eligibility (COE).",
          "Give your COE to the school's certifying official.",
          "Fill out the FAFSA too. Federal grants can stack on top of the GI Bill."
        ] },
      { h: "Transferring to family",
        p: ["DoD decides who can transfer. Usually you need 6 years of service, must agree to 4 more, and your family must be in DEERS. There's also a cap on total years served. Spouses can use transferred months right away; children usually wait until you hit 10 years of service. **Once you're out, you can't transfer.**"] },
      { h: "Other education benefits",
        p: ["If you have a service-connected disability, VR&E (Chapter 31) can pay for training and may be a better fit. Families of veterans rated permanently and totally disabled may qualify for Chapter 35."] }
    ],
    need: ["Your service dates", "A short list of schools or programs", "Your family's DEERS info, if transferring"],
    official: ["va-edu", "gi-compare", "gi-transfer", "gi-apply"], tool: "gibill"
  },
  {
    id: "insurance", topic: "benefits", minutes: 3,
    title: "Life insurance: SGLI to VGLI",
    tldr: [
      "Your SGLI stays in place **free for 120 days** after you get out.",
      "VGLI lets you keep coverage as a veteran. Apply **within 240 days** and there are no health questions.",
      "Final deadline: **1 year and 120 days** after separation.",
      "Spouse coverage (FSGLI) ends 120 days after separation. Spouses can convert it to their own policy."
    ],
    sections: [
      { h: "VGLI or private insurance?",
        p: ["VGLI premiums go up as you age. Healthy younger veterans can often find cheaper private term life insurance. But VGLI can't turn you down in the first 240 days, which matters if you have health conditions.",
            "The VA's own advice: apply for VGLI right away, even if you're shopping for private insurance. You can cancel later."] },
      { h: "If you have a VA rating",
        p: ["VALife offers guaranteed-acceptance whole life insurance to veterans with a service-connected disability rating."] }
    ],
    need: ["Your separation date", "Your beneficiaries' names and contact info", "Quotes from one or two private insurers, if comparing"],
    official: ["vgli", "fsgli", "valife"]
  },
  {
    id: "final-pay", topic: "money", minutes: 4,
    title: "Your last paycheck, leave and money moves",
    tldr: [
      "Your final pay may be smaller or later than you expect because of debts, advance pay or leave adjustments.",
      "Use leave as **terminal leave** or **sell some back**. You can sell back no more than 60 days over your whole career.",
      "BAH and BAS stop at separation. Plan for 3 to 6 months of expenses in savings."
    ],
    sections: [
      { h: "Terminal leave vs. selling leave",
        list: [
          "**Terminal leave**: you take your saved leave at the very end. You're still in the military, still paid, and still covered by TRICARE. Many people start a civilian job during it. Check with your command first.",
          "**Selling leave**: you get paid for unused days (base pay only, taxed). It counts toward the 60-day career limit."
        ] },
      { h: "Protect your last check",
        steps: [
          "Read your LES closely in your last 90 days.",
          "Ask finance about any debts, advance pay or overpayments.",
          "Update your address with DFAS so your final W-2 finds you.",
          "Keep copies of your final LES and separation orders."
        ] },
      { h: "Build the new budget",
        p: ["Civilian pay looks bigger than it is. You'll pay taxes on all of it, and you may now pay health premiums, rent without BAH, and commuting costs. Military OneSource offers free financial counseling for up to a year after you get out."] },
      { h: "Retirement money",
        p: ["Your TSP is yours to keep. You can leave it, roll it over or take it out (watch for taxes and penalties). Retirees: retired pay is set up through DFAS, and SBP is chosen at retirement."] }
    ],
    need: ["Your current LES and leave balance", "A list of monthly bills", "Expected civilian salary or GI Bill housing allowance"],
    official: ["dfas", "mos-finance", "tsp", "ucx"], tool: "budget"
  },
  {
    id: "skillbridge", topic: "career", minutes: 3,
    title: "SkillBridge: train for a civilian job before you get out",
    tldr: [
      "SkillBridge lets you spend up to your **last 180 days** of service training or interning with a civilian employer, while still getting military pay.",
      "You need **commander approval**. Ask early; approvals can take months.",
      "Each branch sets its own rules. The Navy, for example, limits days by paygrade."
    ],
    sections: [
      { h: "The steps",
        steps: [
          "Browse approved programs on the SkillBridge site.",
          "Talk to your transition office and your supervisor about timing.",
          "Apply to the program and get a tentative offer.",
          "Submit your request through your branch's approval process.",
          "Finish any required TAP steps before you start."
        ] },
      { h: "Good to know",
        list: [
          "Hiring Our Heroes runs corporate fellowships through SkillBridge.",
          "Some Guard and Reserve members on active-duty orders can take part.",
          "SkillBridge is a tryout for both sides. Many interns get job offers."
        ] }
    ],
    need: ["Your separation date", "Your supervisor's support", "A resume", "Your branch's SkillBridge instruction"],
    official: ["skillbridge", "skillbridge-mos", "hoh"], tool: "skillbridge"
  },
  {
    id: "jobs", topic: "career", minutes: 4,
    title: "Translating your experience into a civilian job",
    tldr: [
      "Civilian employers don't speak military. Turn titles and acronyms into plain results.",
      "Use My Next Move for Veterans to find civilian jobs that match your MOS, AFSC or rating.",
      "Your training may count toward civilian certifications (COOL) and college credit (JST or CCAF)."
    ],
    sections: [
      { h: "Translate, don't copy",
        list: [
          "**Military:** \"Platoon Sergeant, 2-504 PIR.\" **Civilian:** \"Operations supervisor leading a team of 34.\"",
          "Lead with results and numbers: people led, dollar value of equipment, percent improvements, deadlines met.",
          "Cut acronyms. If your mom wouldn't understand it, rewrite it.",
          "Pull numbers from your evals (NCOER, OER, EPR or FITREP). They're already full of results."
        ] },
      { h: "Where to look",
        list: [
          "**Federal jobs:** USAJOBS, where veterans' preference can help. Have your DD-214 ready.",
          "**Free career help:** American Job Centers (CareerOneStop) and Hiring Our Heroes.",
          "**Training first:** SkillBridge, apprenticeships, or VR&E if you have a service-connected disability.",
          "**Network:** reach out to veterans in companies you like. Most will take a 15-minute call."
        ] },
      { h: "For spouses",
        p: ["MSEP employers have pledged to hire military spouses, and SECO offers free career coaching."] }
    ],
    need: ["Your evals and award write-ups", "Training certificates", "A list of jobs that interest you"],
    official: ["mynextmove", "cool", "careeronestop", "usajobs-vets", "jst"], tool: "jobs"
  },
  {
    id: "family", topic: "family", minutes: 5,
    title: "For spouses and families: what changes",
    tldr: [
      "Health care changes. For most families, TRICARE ends at separation unless the member retires or qualifies for TAMP.",
      "Spouse life insurance (FSGLI) ends **120 days** after separation. Convert it if you want to keep coverage.",
      "Families can use **Military OneSource** for 365 days after separation, including free counseling.",
      "Retiring? A spouse must agree in writing to anything less than full SBP coverage."
    ],
    sections: [
      { h: "You're part of this transition too",
        p: ["Getting out changes your health care, your ID card, maybe your home, your job and your kids' schools. You deserve a seat at the table, and many TAP classes welcome spouses."] },
      { h: "Your checklist",
        steps: [
          "Sit down together 12 months out: where you'll live, the budget, and who handles what.",
          "Plan your family's health coverage for the day after separation.",
          "Know what happens to your ID card. Retiree families get new IDs; most others lose base access at separation.",
          "Get copies of family medical, dental and school records before the move.",
          "Decide about FSGLI before day 120.",
          "If you're relocating, line up your own job search or license transfer early."
        ] },
      { h: "Your career",
        p: ["SECO offers free career coaching, and MSEP employers have pledged to hire military spouses. Ask SECO about eligibility timing after your service member separates."] },
      { h: "Benefits that reach the family",
        list: [
          "**GI Bill transfer**: must be done while the member is still serving.",
          "**Chapter 35** education and **CHAMPVA** health care: for families of veterans rated permanently and totally disabled.",
          "**VA caregiver support**: if your veteran needs ongoing care.",
          "**Commissary access**: continues for retiree families and some disabled veterans' families."
        ] },
      { h: "Take care of yourself",
        p: ["Transition is stressful for the whole family. Military OneSource counseling is free, and Vet Centers counsel family members too. The Veterans Crisis Line is for families as well: dial 988, then press 1."] }
    ],
    need: ["Your service member's separation date", "Family DEERS and ID card info", "Copies of family records", "Your own resume or license info"],
    official: ["mos-transition", "seco", "msep", "fsgli", "va-family"]
  },
  {
    id: "guard-reserve", topic: "benefits", minutes: 4,
    title: "Guard and Reserve: what's different",
    tldr: [
      "Coming off orders of 180+ continuous days on active duty? TAP applies to you.",
      "Drilling members can buy **TRICARE Reserve Select**. Gray area retirees can buy **TRICARE Retired Reserve** until age 60.",
      "Reserve retired pay usually starts at **60**, or earlier if you served qualifying active duty after January 2008.",
      "Keep both your DD-214s (for active-duty periods) and your NGB-22 if you're in the Guard."
    ],
    sections: [
      { h: "Two kinds of transitions",
        list: [
          "**Coming off orders** (demobilizing): you return to drilling status. TAP, TAMP and VA benefits may apply based on your active-duty time.",
          "**Leaving the Guard or Reserve** for good, or moving to the Retired Reserve: your TRS coverage and some education benefits end."
        ] },
      { h: "Benefits to check",
        list: [
          "**VA claims**: conditions from active duty or training can count. File within a year of coming off orders when you can.",
          "**GI Bill**: active-duty time under Title 10 (and some Title 32) counts toward the Post-9/11 GI Bill. The Montgomery GI Bill-Selected Reserve ends when you leave the Selected Reserve.",
          "**Your civilian job**: USERRA protects your right to return to it after service.",
          "**State benefits**: many states give Guard members tuition help and other perks."
        ] },
      { h: "Retiring from the Guard or Reserve",
        steps: [
          "Keep your 20-year letter (Notice of Eligibility) and your points statements.",
          "Buy TRICARE Retired Reserve if you need coverage before 60.",
          "Apply for retired pay with your branch several months before you turn 60 (or your earlier eligibility date).",
          "At 60, enroll in TRICARE Prime or Select within 90 days."
        ] }
    ],
    need: ["Your DD-214s and NGB-22 (Guard)", "Your points statement", "Your 20-year letter, if retiring"],
    official: ["tricare-gr-retire", "trs", "userra", "va-disability"]
  },
  {
    id: "free-help", topic: "help", minutes: 3,
    title: "Where to get free help",
    tldr: [
      "You never have to figure this out alone, and you never have to pay someone to file a VA claim.",
      "**Military OneSource**: free 24/7 help for members and families, up to 365 days after separation. Call 800-342-9647.",
      "**Accredited VSOs** (DAV, VFW, the American Legion and others) help with VA claims at no cost."
    ],
    sections: [
      { h: "Who helps with what",
        list: [
          "**Your installation transition office**: TAP, the ITP and Capstone.",
          "**Military OneSource**: counseling, money coaching, tax prep, spouse careers and moving help.",
          "**VSOs and County Veterans Service Officers (CVSO)**: VA claims and appeals, free.",
          "**Your state veterans agency**: state tax breaks, tuition, licenses and hiring perks.",
          "**American Job Centers**: free job search help in every state.",
          "**Base legal office**: free legal help while you're still serving (wills, powers of attorney). After you're out, try Stateside Legal.",
          "**Vet Centers**: free counseling for veterans, service members and families."
        ] },
      { h: "If you're struggling",
        p: ["The Veterans Crisis Line is free, confidential and open 24/7 for veterans, service members and their families. **Dial 988, then press 1**, or text 838255. If you're in immediate danger, call 911."] }
    ],
    need: ["Nothing. Just reach out."],
    official: ["mos-home", "va-rep", "state-dva", "vet-center", "vcl"]
  },
  {
    id: "retirement", topic: "money", minutes: 6, tool: "retirement",
    title: "Military retirement: pay, SBP and your TSP",
    tldr: [
      "Your pension is a percentage of your High-3, the average of your highest 36 months of base pay: **2.5% per year** under High-3, **2.0% per year** under BRS.",
      "The **Survivor Benefit Plan (SBP)** is chosen once, at retirement. It pays your spouse 55% of the amount you pick and costs 6.5% of it. Your spouse must agree in writing to anything less than full coverage.",
      "Your TSP stays yours. Leave it, roll it over or withdraw it, but watch the taxes.",
      "Enroll in a TRICARE retiree plan within 90 days. At 65, you need Medicare Part B to keep TRICARE (TRICARE For Life)."
    ],
    sections: [
      { h: "How your pension is figured",
        list: [
          "**High-3:** 2.5% times your years of service times your High-3. 20 years is 50%; 30 years is 75%.",
          "**BRS:** 2.0% per year, plus government TSP matching while you served.",
          "**Guard and Reserve:** your retirement points ÷ 360 count as your years. Pay usually starts at 60, or earlier (not before 50) if you served qualifying active duty after Jan 28, 2008. You must apply for it.",
          "Retired pay rises each year with inflation and is taxed federally. State taxes vary."
        ] },
      { h: "BRS lump sum",
        p: ["Under BRS you can take 25% or 50% of the value of your retired pay as a lump sum, in exchange for smaller monthly checks until full Social Security age. The lump sum is worth much less than the payments you give up. Decide at least 90 days before you retire, after free financial counseling."] },
      { h: "The Survivor Benefit Plan",
        steps: [
          "Talk it through with your spouse well before your retirement paperwork is due.",
          "Pick the coverage: spouse, spouse and children, or children only, and a base amount from $300 up to your full retired pay.",
          "Know the numbers: SBP costs 6.5% of the base amount and pays 55% of it to your survivor. Premiums stop after 30 years of payments and age 70.",
          "Your spouse signs a notarized consent for anything less than full coverage.",
          "Guard and Reserve: choose your Reserve Component SBP option within 90 days of getting your 20-year letter."
        ] },
      { h: "Your retiree checklist",
        list: [
          "Retiree ID cards for you and your family (book at an ID card office).",
          "Enroll in TRICARE Prime or Select within 90 days of retiring.",
          "Buy dental and vision through FEDVIP soon after you retire.",
          "Check your first retired pay statement on myPay (Coast Guard retirees use the Coast Guard Pay and Personnel Center).",
          "Update your TSP address and beneficiaries.",
          "Before 65: sign up for Medicare Part B so TRICARE For Life keeps covering you."
        ] }
    ],
    need: ["Your years of service or points statement", "Your base pay history (LES)", "Your spouse, for the SBP decision", "Your TSP account info"],
    official: ["mp-retire", "mp-reserve-retire", "dfas-sbp", "tricare-retire", "tfl", "tsp"]
  }
];

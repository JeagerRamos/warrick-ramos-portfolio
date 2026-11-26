/* =====================================================================
   PROJECT CONTENT — edit this file to add / change project pages.
   Each object becomes a tile on the home page AND its own focused page
   at  #/projects/<slug>
   ===================================================================== */
window.PROJECTS = [
  {
    slug: "production-efficiency-dashboard",
    title: "Production Efficiency Data Pipeline & Dashboard",
    category: "Data & Reporting",
    filter: "data",
    status: "In use", statusClass: "live",
    image: "production",
    alt: "Abstract illustration of connected glass data panels",
    summary: "Bringing production figures from separate Excel workbooks into one place, so management can see output without opening every file.",
    meta: { Role: "Designed & built", Users: "Production & management", Platform: "Power Platform", Type: "Internal tool" },
    stack: ["Excel", "Power Query Dataflows", "Dataverse", "Power Automate", "Office Scripts", "SharePoint", "HTML"],
    overview: [
      "Each production line captured its hourly and daily output in its own Excel workbook. Getting a combined view meant opening each file and comparing numbers by hand.",
      "I built a pipeline that collects the calculation sheet from each workbook into Dataverse tables, then publishes a simple dashboard for management and a large-screen view for the production floor."
    ],
    problem: [
      "Figures lived in several workbooks with slightly different layouts.",
      "Management needed a quick daily and month-to-date view, not another spreadsheet.",
      "Starting each new production month involved manual copying and clearing of data, which invited mistakes."
    ],
    flow: [
      ["Capture", "Teams keep using their existing Excel workbooks — no new app to learn."],
      ["Ingest", "Scheduled Dataflows read each workbook's calculation sheet and load it into Dataverse tables."],
      ["Publish", "A Power Automate flow reads the tables and writes a lightweight HTML dashboard to SharePoint."],
      ["Display", "A separate big-screen view shows today's and month-to-date figures on the shop floor."],
      ["Roll over", "A monthly flow uses an Office Script to prepare the next month's workbook automatically."]
    ],
    features: [
      ["Standard sheet structure", "A documented checklist so any new workbook with a Calc Data sheet can be added."],
      ["Product selection", "The big-screen view can be set to the product currently being manufactured."],
      ["Failure alerts", "Flows send an email with a direct link to the failed run if something breaks."],
      ["No Power BI dependency", "A plain HTML output kept the solution light and easy to host in SharePoint."]
    ],
    limits: "The dashboard refreshes on a schedule (roughly hourly), not in real time. I document this openly so nobody mistakes it for a live feed.",
    learned: [
      "A consistent workbook structure mattered more than any tool choice.",
      "Moving files between SharePoint sites means re-pointing Dataflows carefully — I now keep a change checklist.",
      "Shop-floor users needed a far simpler screen than management; one design did not fit both."
    ]
  },
  {
    slug: "loa-permit-register",
    title: "LOA & Permit Register Reminders",
    category: "Compliance Automation",
    filter: "automation",
    status: "In use", statusClass: "live",
    image: "loa-register",
    alt: "Abstract illustration of glass certificates and calendar tiles with one highlighted",
    summary: "Turning a spreadsheet of product certificates and permits into automatic expiry reminders, so renewals aren't missed.",
    meta: { Role: "Designed & built", Users: "Quality & compliance", Platform: "Power Automate", Type: "Internal workflow" },
    stack: ["Excel", "Power Automate", "SharePoint Lists", "Outlook", "Filter Array", "Try-Catch scopes"],
    overview: [
      "Product Letters of Authority (LOAs) and permits each have an expiry date. These were tracked in a spreadsheet, and renewals depended on someone remembering to check it.",
      "I restructured the register so it could be read reliably by automation, then built flows that sync it to SharePoint and send reminders ahead of expiry."
    ],
    problem: [
      "Merged cells, group headings inside rows and mixed date formats made the spreadsheet hard to automate.",
      "Some rows had missing expiry dates or LOA numbers, which caused flow runs to fail.",
      "The right people needed to hear about an upcoming expiry early enough to act."
    ],
    flow: [
      ["Clean the source", "Product groups moved into their own column, merged cells removed, and dates set to one consistent format."],
      ["Define the contract", "A data dictionary documents each column, its type and validation rule, so the structure doesn't drift."],
      ["Validate", "A Filter Array skips rows missing an LOA number or expiry date before they reach SharePoint."],
      ["Sync & remind", "Valid rows are created or updated in SharePoint, and reminders go out ahead of the expiry window."],
      ["Report errors once", "Failures are collected and sent as a single summary email, with a link to the run."]
    ],
    features: [
      ["Defensive design", "Expected data gaps are skipped, not treated as system failures."],
      ["One summary email", "Fixed an early version that sent one email per row when something failed."],
      ["Change management", "Agreed with the business who must be told before the sheet structure changes."],
      ["Role-based recipients", "Planned move from named individuals to job-title based notification lists."]
    ],
    limits: "The automation is only as reliable as the register. If someone merges cells or renames a header, the flow can break — which is why the data dictionary and change rules exist.",
    learned: [
      "Cleaning and agreeing on the data structure was most of the work.",
      "Separate data problems (a missing date) from system problems (SharePoint unavailable) — they need different handling.",
      "Presenting the change to stakeholders mattered as much as building the flow."
    ]
  },
  {
    slug: "quality-audit-workflows",
    title: "Quality Audit & Approval Workflows",
    category: "Business Automation",
    filter: "automation",
    status: "In use", statusClass: "live",
    image: "audits",
    alt: "Abstract geometric lattice illustration",
    summary: "Moving quality audits from paper and spreadsheets into SharePoint lists with approvals and generated reports.",
    meta: { Role: "Designed & built", Users: "Quality control", Platform: "SharePoint + Power Automate", Type: "Internal workflow" },
    stack: ["SharePoint Lists", "JSON formatting", "Power Automate", "Approvals", "Word templates", "Outlook", "Teams"],
    overview: [
      "Quality audits for different product areas were recorded on paper or in spreadsheets, with approvals and follow-ups handled over email.",
      "I built a reusable pattern: a SharePoint list per audit type, a flow that moves each audit through its stages, and a Word template that generates the finished report."
    ],
    problem: [
      "No single place to see which audits were drafted, approved or outstanding.",
      "Reports were assembled by hand.",
      "Each product area had its own checklist, so the solution had to be repeatable."
    ],
    flow: [
      ["Capture", "Auditors complete a formatted SharePoint list form for the relevant product checklist."],
      ["Track", "Status columns show whether an audit is draft, awaiting approval or complete."],
      ["Approve", "A flow requests approval and notifies the right people through Outlook and Teams."],
      ["Generate", "A Word template with content controls is filled to produce the audit report."]
    ],
    features: [
      ["Reusable pattern", "The same structure was adapted for other audit types instead of rebuilt."],
      ["Formatted views", "JSON column and form formatting make lists readable for non-technical users."],
      ["Status-driven", "The workflow reacts to status changes rather than manual emails."],
      ["Document generation", "Checklist answers and comments flow into a consistent report layout."]
    ],
    limits: "Changing a completed audit's status back to draft needed extra handling, which I'm still refining.",
    learned: [
      "Build one solid pattern, then reuse it.",
      "Content controls in Word templates must match list columns exactly — naming discipline matters.",
      "Formatting the list well was what got people to actually use it."
    ]
  },
  {
    slug: "workflow-reliability",
    title: "Workflow Reliability & Error Handling",
    category: "Standards",
    filter: "automation",
    status: "Standard practice", statusClass: "live",
    image: "reliability",
    alt: "Abstract illustration of stacked luminous layers",
    summary: "A consistent pattern I apply to my flows so failures are visible, traceable and easy for someone else to support.",
    meta: { Role: "Defined & applied", Users: "IT & flow owners", Platform: "Power Automate", Type: "Build standard" },
    stack: ["Power Automate", "Scopes", "Configure run after", "Retry policies", "Terminate", "Documentation"],
    overview: [
      "Early on, a flow could fail quietly and nobody would notice until data was missing. That made automation hard for people to trust.",
      "I settled on a standard structure for every production flow, plus written support notes so each one can be handed over."
    ],
    problem: [
      "Silent failures reduced trust in automation.",
      "Connection and identity issues were hard to trace back.",
      "Only the builder knew how a flow worked."
    ],
    flow: [
      ["Try", "The main logic sits inside a Try scope, with retry policies on connector actions."],
      ["Catch", "A Catch scope runs only if the Try scope fails, times out or is skipped."],
      ["Notify", "An email with a direct link to the failed run goes to the flow owner."],
      ["Fail clearly", "A final Terminate action marks the run as Failed so it shows up correctly in history."],
      ["Document", "Each flow has notes covering purpose, connections, owners and what to check first."]
    ],
    features: [
      ["Direct run links", "Built with a workflow() expression so the email opens the exact failed run."],
      ["Retry vs. failure", "Temporary errors are retried; real failures are reported."],
      ["Handover notes", "Written for someone who didn't build the flow."],
      ["Connection checks", "Investigating ownership and identity-related connection failures."]
    ],
    limits: "This is a pattern, not monitoring software — it relies on someone reading and acting on the alert.",
    learned: [
      "A workflow is only useful if someone can support it when it breaks.",
      "Clear failure is better than a false 'success'."
    ]
  },
  {
    slug: "azure-ai-call-analytics",
    title: "Post-Call Quality Analytics with Azure AI",
    category: "Learning Project",
    filter: "ai",
    status: "In development", statusClass: "wip",
    image: "ai-analytics",
    alt: "Abstract illustration of data streams converging into a crystal",
    summary: "Exploring how Azure AI services could help quality reviewers by transcribing calls and highlighting sentiment and key phrases.",
    meta: { Role: "Exploring & building", Users: "QA reviewers (planned)", Platform: "Azure AI", Type: "Learning project" },
    stack: ["Azure AI Speech", "Azure AI Language", "Azure Blob Storage", "SAS URIs", "Lifecycle policies"],
    overview: [
      "Call quality review normally relies on listening to a small sample of recordings.",
      "I'm exploring a pipeline that transcribes calls and surfaces sentiment and key phrases for a human reviewer to look at — with data protection designed in from the start."
    ],
    problem: [
      "Manual sampling covers only a small fraction of calls.",
      "Call audio contains personal information, so POPIA has to be considered from day one."
    ],
    flow: [
      ["Store securely", "Recordings are kept in Azure storage and accessed only through short-lived SAS links."],
      ["Transcribe", "Azure AI Speech converts audio to text."],
      ["Analyse", "Azure AI Language extracts sentiment and key phrases."],
      ["Review", "Flagged calls are surfaced for a person to review — the AI does not make decisions."],
      ["Expire", "Lifecycle rules remove data automatically after a set period."]
    ],
    features: [
      ["Human in the loop", "AI highlights; people decide."],
      ["Least access", "Time-limited links rather than open storage access."],
      ["Retention by design", "Automatic deletion instead of relying on manual clean-up."],
      ["Learning vehicle", "My main way of building hands-on Azure experience."]
    ],
    limits: "This is a learning project in progress, not a production system. I'm sharing it to show how I'm approaching Azure, not as a finished result.",
    learned: [
      "Thinking about data retention first changes the whole design.",
      "Cost and access control deserve as much attention as the AI features."
    ]
  }
];

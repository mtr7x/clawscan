**CLAWSCAN**

AI Agent Security Scanner

Product Requirements Document v1.0

**Kalmantic AI Labs**

February 2026

**CONFIDENTIAL**

Prepared by: Product & Engineering, Kalmantic AI Labs

**1. Executive Summary**

ClawScan is a security product by Kalmantic AI Labs that detects, inventories, and risk-assesses unauthorized AI agents running across enterprise environments. Born from the explosive adoption of OpenClaw --- the open-source autonomous AI agent that reached 183K GitHub stars and 720K weekly downloads in under three weeks --- ClawScan addresses the urgent reality that most organizations have no visibility into the AI agents running inside their perimeters.

**The crisis:** 63% of deployed OpenClaw instances are vulnerable. 12,812 are exploitable via remote code execution (CVE-2026-25253). The default configuration binds to 0.0.0.0:18789, exposing agents to the public internet. Over 800 malicious skills have appeared on the ClawHub marketplace. China surpassed the US by 14,000 instances in mid-February 2026.

**The opportunity:** Five distinct business layers formed around OpenClaw in just three weeks --- hosting, distribution wrappers, security, skills marketplace, and enterprise harness. ClawScan occupies the security layer with a clear land-and-expand model:

- Free CLI scanner --- generates a branded PDF risk report (the report IS the sales pitch)

- \$299/month Pro tier --- continuous monitoring for up to 100 endpoints

- \$50K--\$200K ACV Enterprise tier --- Agent Security Posture Management (ASPM)

**Path to \$1M ARR:** 280 Pro customers at \$299/month. Requires approximately 5,600 free scan users at a 5% conversion rate.

**Bigger vision:** \$100M play is ASPM --- the Wiz trajectory for AI agents. \$1B play is the Agent Operating System --- IAM, policy engine, audit trail, and orchestration for all enterprise agents.

**2. Problem Statement**

**2.1 The Shadow AI Crisis**

Organizations face an unprecedented shadow IT problem. Developers, knowledge workers, and teams are deploying autonomous AI agents without security review, procurement approval, or infrastructure oversight. OpenClaw made this trivially easy --- a single command spins up an autonomous agent with full system access.

Unlike traditional shadow IT (unauthorized SaaS subscriptions), shadow AI agents actively execute code, access file systems, make network requests, and interact with production systems. A misconfigured agent is not a policy violation --- it is an active attack surface.

**2.2 The Lethal Trifecta**

Three factors converge to make this the most urgent security problem of 2026:

  --------------------- ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Factor**            **Detail**

  Explosive adoption    720K downloads/week. 135K+ exposed instances in 3 weeks. Developer adoption outpacing security review by 100:1.

  Default insecurity    Default config binds to 0.0.0.0:18789 (public internet). No authentication out of the box. Full file system and code execution access.

  Active exploitation   CVE-2026-25253 enables one-click RCE. Hunt.io identified 2,500 unique IPs scanning for vulnerable instances. Automated bot activity detected within hours of announcement.
  --------------------- ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------

**3. Target Personas**

  ------------------------------------ --------------------------------------------------------------------------------------------------------- -------------------------------------------------------------------------------- ---------------------------------------------------------------------
  **Persona**                          **Pain Point**                                                                                            **ClawScan Value**                                                               **Buying Trigger**

  CISO                                 No visibility into AI agents running in the environment. Board asking about AI risk posture.              Immediate inventory and risk report. Executive-ready PDF for board.              Board question or audit request about AI agents.

  VP Security / Security Engineering   Alert fatigue from unknown processes. Cannot distinguish between sanctioned and unsanctioned AI agents.   Automated detection integrated with existing SIEM/SOAR. Continuous monitoring.   Incident involving an unknown agent, or new compliance requirement.

  CTO / VP Engineering                 Developers deploying agents without governance. Risk of data exfiltration, credential exposure.           Policy enforcement. Approved agent allowlisting. Developer-friendly CLI.         Developer deploys agent that accesses production database.
  ------------------------------------ --------------------------------------------------------------------------------------------------------- -------------------------------------------------------------------------------- ---------------------------------------------------------------------

**4. Product Vision**

**4.1 Positioning**

ClawScan scans for unauthorized AI agents. PeakInfer (Kalmantic\'s existing product) scans for LLM misconfigurations. Different buyer (CISO vs AI engineer), different budget, different sales motion. The underlying detection technology --- finding AI running in an environment and assessing its configuration --- is shared. Shared engine, separate products, separate GTM.

**4.2 Land-and-Expand Model**

1.  Free CLI scan --- one command, instant results, branded PDF output

2.  \$299/month Pro --- scheduled scans, alerts, dashboard, SIEM integration

3.  \$50K--\$200K ACV Enterprise --- ASPM platform with policy engine, SSO, custom integrations

**4.3 Competitive Positioning vs Clawsec**

Subho Halder (CEO, Appknox) built Clawsec --- an open-source security plugin for OpenClaw that intercepts agent actions in real-time and blocks dangerous operations before execution. Clawsec solves from inside (prevent the bad action). ClawScan solves from outside (detect the bad agent). These are complementary, not competitive. An organization needs both: runtime guardrails (Clawsec) and environmental visibility (ClawScan).

**5. Detection Engine Specification**

**5.1 Free Tier: CLI Scanner**

**5.1.1 Scan Layers (11 total)**

  ------------------ ------------------------------------------------------------------------------------ -------------- ----------------------------------
  **Scan Layer**     **What It Detects**                                                                  **Priority**   **Method**

  Process scan       Running processes matching openclaw, moltbot, clawdbot, claw-agent patterns          P0             ps aux + pattern match

  Port scan          Port 18789 (default OpenClaw) listening on any interface                             P0             ss/netstat + port check

  Binding check      Whether detected services bind to 0.0.0.0 (public) vs 127.0.0.1 (local)              P0             Socket inspection

  Docker scan        Containers running OpenClaw images or derivatives                                    P0             docker ps + image inspection

  File system scan   Config files: .openclaw, .clawdbot, .moltbot, openclaw.config.yaml                   P0             find + pattern match

  Credential scan    Plaintext API keys (sk-, xoxb-, xapp-) in config files                               P0             grep against known key patterns

  npm scan           Global and local node_modules containing OpenClaw packages                           P1             npm list + find

  Skills audit       ClawHub skills directories; check for suspicious patterns (curl\|wget\|exec\|eval)   P1             File system + content analysis

  Network scan       All IPs on local subnet for port 18789 (opt-in, requires \--network flag)            P1             nmap or custom TCP probe

  Version check      Installed OpenClaw version vs known vulnerable versions (CVE database)               P2             Version extraction + CVE lookup

  Kubernetes scan    OpenClaw pods/deployments in connected K8s clusters                                  P2             kubectl + label/image inspection
  ------------------ ------------------------------------------------------------------------------------ -------------- ----------------------------------

**5.1.2 Risk Report Output**

The scan produces a structured risk report in three formats:

- Terminal output: Color-coded, real-time during scan with summary at end

- JSON: Machine-readable for integration with SIEM/SOAR tools

- PDF: Executive-ready report for sharing with leadership (branded, professional)

The report includes:

- Total instances found (by type: process, container, file system, network)

- Risk classification per instance: CRITICAL / HIGH / MEDIUM / LOW

- Specific vulnerabilities: public binding, plaintext keys, malicious skills, outdated versions

- Remediation steps per finding (actionable, copy-pasteable commands)

- Executive summary paragraph suitable for board reporting

**5.2 Paid Tier: Continuous Monitoring (\$299/month per 100 endpoints)**

  -------------------- ---------------------------------------------------------------------------------------------------------- ------------------
  **Feature**          **Description**                                                                                            **Priority**

  Scheduled scans      Run scans on configurable schedule (hourly, daily, weekly). Detect new agent deployments as they appear.   P0

  Alert system         Real-time alerts via Slack, email, PagerDuty, webhook when new agents detected or risk level changes.      P0

  Dashboard            Web UI showing agent inventory, risk trends over time, remediation status tracking.                        P0

  SIEM integration     Forward findings to Splunk, Datadog, Elastic, Sentinel via standard formats (CEF, STIX).                   P1

  Agent allowlisting   Define approved agents and configurations. Alert only on unapproved or misconfigured agents.               P1

  Historical trends    Track agent proliferation over time. Identify deployment patterns and repeat offenders.                    P2
  -------------------- ---------------------------------------------------------------------------------------------------------- ------------------

**5.3 Enterprise Tier: Agent Security Posture Management (\$50K--\$200K ACV)**

  ---------------------- --------------------------------------------------------------------------------------------------------- ------------------
  **Feature**            **Description**                                                                                           **Priority**

  Policy engine          Define and enforce agent security policies across the organization. Block non-compliant configurations.   P0

  SSO / SCIM             Enterprise identity integration. Role-based access to dashboard and reports.                              P0

  Compliance mapping     Map findings to SOC 2, ISO 27001, NIST AI RMF controls. Auto-generate evidence.                           P1

  API access             Full programmatic access for custom integrations, automation, and reporting pipelines.                    P1

  Multi-tenant           Managed service providers can scan and report across multiple client environments.                        P2

  Custom agent support   Detect non-OpenClaw agents (AutoGPT, CrewAI, custom agents) via extensible detection rules.               P2
  ---------------------- --------------------------------------------------------------------------------------------------------- ------------------

**6. Technical Architecture**

**6.1 CLI Scanner**

- Language: Bash (v0.1 MVP) migrating to Go (v1.0 for cross-platform distribution)

- Zero dependencies for initial scan. Optional: nmap for \--network mode

- Output: stdout (terminal), JSON file, PDF report (via embedded template)

- Distribution: curl one-liner install, Homebrew, apt, Docker image

**6.2 Backend (Pro/Enterprise)**

- Agent collector: lightweight daemon (Go binary) installed on endpoints, reports to central API

- Central API: Python/FastAPI, PostgreSQL, Redis for real-time processing

- Dashboard: React + Tailwind, real-time WebSocket updates

- Alert pipeline: event-driven (Kafka/Redis Streams) with pluggable notification sinks

**6.3 Shared Detection Engine with PeakInfer**

The core detection library --- process enumeration, port scanning, config file parsing, credential pattern matching --- is shared between ClawScan and PeakInfer. This is a Rust library compiled to native binaries, with FFI bindings for Go (ClawScan CLI), Python (PeakInfer), and JavaScript (dashboard integrations).

**7. Go-to-Market Strategy**

**7.1 The Free Scan Flywheel**

The free CLI scan generates a branded PDF risk report. The report IS the sales pitch. Every report includes:

- Kalmantic branding and ClawScan logo

- Executive summary suitable for forwarding to CISO / VP Eng

- Call-to-action: \'Upgrade to Pro for continuous monitoring\'

- Comparison table: Free vs Pro vs Enterprise

The viral loop: engineer runs scan, finds agents, forwards PDF to security team, security team evaluates Pro tier.

**7.2 Nevara.ai Outbound Play**

Leverage Nevara.ai (Kalmantic\'s outbound engine) for targeted outreach:

- Target: CISOs and VP Security at companies with 500+ developers

- Signal: Companies using OpenClaw (detectable via GitHub activity, job postings mentioning autonomous agents, conference talks)

- Message: \'We scanned \[X\] public-facing IPs associated with your organization and found \[Y\] exposed OpenClaw instances. Here is the report.\'

- Offer: Free enterprise assessment (30-minute call + full environment scan)

**7.3 Content & Community**

- Publish weekly \'State of Agent Security\' report based on aggregated (anonymized) scan data

- Open-source the CLI scanner core on GitHub (detection rules, not reporting engine)

- Sponsor and present at RSA, BSides, DEF CON AI Village

- Partner with Clawsec for joint positioning (inside + outside security)

**8. Pricing Tiers**

  ------------- ------------------ --------------------------------------------------------------------------------------------------------------------------------------- -------------------------------------------------------------
  **Tier**      **Price**          **Includes**                                                                                                                            **Target**

  Free          \$0                CLI scanner, one-time scan, PDF report, JSON output                                                                                     Individual developers, security researchers, POC evaluation

  Pro           \$299/month        Continuous monitoring (100 endpoints), dashboard, alerts (Slack/email/PagerDuty), SIEM integration, agent allowlisting                  Security teams at mid-market companies (200-2000 employees)

  Enterprise    \$50K-\$200K ACV   Unlimited endpoints, policy engine, SSO/SCIM, compliance mapping, API access, multi-tenant, custom agent detection, dedicated support   Large enterprises, financial services, healthcare, gov/mil
  ------------- ------------------ --------------------------------------------------------------------------------------------------------------------------------------- -------------------------------------------------------------

**9. Competitive Landscape**

  --------------------------- ------------------------------------------------------------------------------------------- --------------------------------------------------------------------------------------------------- --------------------------------------------------------------------------------------------------
  **Player**                  **Approach**                                                                                **Strength**                                                                                        **Gap**

  Clawsec (Appknox)           Runtime guardrails plugin inside OpenClaw. Intercepts and blocks dangerous agent actions.   Inside-out protection. Prevents bad actions at execution time.                                      Only works for OpenClaw. Requires agent cooperation. No environmental visibility.

  Wiz / Orca / Palo Alto      Cloud security posture management. Focuses on infrastructure misconfiguration.              Mature enterprise sales. Existing CISO relationships.                                               Not designed for AI agents. No detection signatures for OpenClaw, AutoGPT, CrewAI, etc.

  CrowdStrike / SentinelOne   Endpoint detection and response (EDR). Process monitoring.                                  Deep endpoint visibility. Large install base.                                                       AI agents look like legitimate developer processes. No semantic understanding of agent behavior.

  ClawScan (Kalmantic)        Purpose-built AI agent security scanner. Outside-in detection + posture management.         Purpose-built for the problem. Free scan viral loop. Shared engine with PeakInfer (LLM security).   New entrant. Brand building required. Must prove enterprise readiness.
  --------------------------- ------------------------------------------------------------------------------------------- --------------------------------------------------------------------------------------------------- --------------------------------------------------------------------------------------------------

**10. Phased Roadmap to \$1M ARR**

  ----------- -------------- ---------------------------------------------------------------------------------------------------- ------------------------------------------------------------------
  **Phase**   **Timeline**   **Deliverable**                                                                                      **Milestone**

  Phase 1     Weeks 1-2      CLI scanner (Bash MVP) with all P0 scan layers. Terminal output + JSON. Open-source on GitHub.       1,000 CLI downloads. 500 scans executed.

  Phase 2     Weeks 3-4      PDF report generation. Branded output. Executive summary. Comparison table (Free/Pro/Enterprise).    2,000 reports generated. 50 reports forwarded to security teams.

  Phase 3     Weeks 5-8      Pro tier launch: scheduled scans, alert system (Slack/email), basic web dashboard.                   First 10 paying Pro customers. \$2,990/month MRR.

  Phase 4     Weeks 9-16     Go rewrite of CLI. Agent collector daemon. SIEM integration (Splunk, Datadog). Agent allowlisting.   50 Pro customers. \$14,950/month MRR. First enterprise pilot.

  Phase 5     Months 5-8     Enterprise tier: policy engine, SSO/SCIM, compliance mapping, multi-tenant, API access.              280 Pro customers OR 3 enterprise deals. \$1M ARR run rate.
  ----------- -------------- ---------------------------------------------------------------------------------------------------- ------------------------------------------------------------------

**11. Success Metrics**

  ----------------------------- ----------------------- ------------------------
  **Metric**                    **Target (6 months)**   **Target (12 months)**

  CLI downloads                 10,000                  50,000

  Free scans executed           25,000                  150,000

  PDF reports generated         5,000                   30,000

  Free-to-Pro conversion rate   3%                      5%

  Pro customers                 100                     280

  Enterprise customers          1 pilot                 3 signed

  MRR                           \$30K                   \$83K (\$1M ARR)
  ----------------------------- ----------------------- ------------------------

**12. Risks and Mitigations**

  --------------------------------------------- ----------------- ----------------- ------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Risk**                                      **Likelihood**    **Impact**        **Mitigation**

  OpenClaw adoption fades                       Medium            High              Build detection for multiple agent frameworks (AutoGPT, CrewAI, custom). OpenClaw proved the category; the category survives even if OpenClaw doesn\'t.

  EDR vendors add agent detection               High              Medium            Move fast. Establish brand as the AI agent security leader. Build community and content moat. EDR detects processes; ClawScan understands agent semantics.

  OpenClaw patches default config               Medium            Low               Existing vulnerable instances remain. New agent frameworks will repeat the same pattern. The detection engine is framework-agnostic.

  Enterprise sales cycle too long               Medium            Medium            Self-serve Pro tier generates revenue while enterprise pipeline builds. Free scan creates urgency (board-ready report).

  Kalmantic brand not established in security   High              Medium            Lead with free tool credibility. Publish research. Partner with known security brands (Clawsec/Appknox). Conference presence at RSA, BSides.
  --------------------------------------------- ----------------- ----------------- ------------------------------------------------------------------------------------------------------------------------------------------------------------

**13. Source Intelligence Appendix**

The following sources informed this PRD and validate the market opportunity:

- Hunt.io: CVE-2026-25253 analysis; 2,500 unique IPs scanning; DigitalOcean, Alibaba Cloud, Tencent top providers (Feb 2026)

- Terrace Networks: Exploitation scanning began within hours of OpenClaw announcement; automated bot activity (Feb 9, 2026)

- The Register: One-click RCE exploit chain, Moltbook Supabase leak of 1.5M API tokens (Feb 2, 2026)

- CSO Online: \'What CISOs need to know about OpenClaw\' --- 720K downloads/week (Feb 13, 2026)

- Cyera Research Labs: 65%+ infrastructure in US, China, Singapore; data governance boundary collapse (Feb 2026)

- IBM Think: OpenClaw challenges hypothesis that autonomous AI agents must be vertically integrated (Feb 4, 2026)

- CNBC: Comprehensive coverage of OpenClaw rise and security controversy (Feb 2, 2026)

- Wikipedia: OpenClaw article documenting full timeline and ecosystem (ongoing)

- Palo Alto Networks Unit 42: Shadow AI threat landscape analysis (Jan 2026)

# SC-401 question bank — module checklist

Authoring plan for the SC-401 study bank. We build questions **per module**,
~**20 per module**, mixing single-answer **MCQ** and **multi-select** items
(scenario-styled, since SC-401 is scenario-heavy). Drag-and-drop is deferred.

Each item is tagged so the app groups it correctly:

- `topic` = the module title (exactly as below)
- `domain` = the skill area slug
- `tags`: `module:<slug>`, `path:<path-id>`, `primary-path:<path-id>`,
  `order:<n>` (consecutive across the whole bank — drives module ordering and
  the path-section headers), and `level-<difficulty>`

Question types both use `type: "mcq"`; a **multi-select** item is just an MCQ
whose `correct` is an array of 2+ letters (set-equality grading).

**Exam format note:** Microsoft does not publish a fixed question count for
SC-401; the study guide confirms only the **pass score of 700/1000**. The
"~20 per module" target is ours.

Legend: `[ ]` not started · `[~]` in progress · `[x]` done (count authored)

---

## Path: Implement Microsoft Purview Information Protection  (`ip`) → `information-protection`

| ✓ | order | Module (`topic`) | module slug | target | done |
|---|---|---|---|---|---|
| [x] | 1 | Protect sensitive data in a digital world | `purview-protect-sensitive-data` | 20 | 20 |
| [x] | 2 | Classify data for protection and governance | `m365-compliance-information-classify-data` | 20 | 20 |
| [x] | 3 | Review and analyze data classification and protection | `purview-review-analyze-data-classification` | 20 | 20 |
| [x] | 4 | Create and manage sensitive information types | `create-manage-sensitive-information-types` | 20 | 20 |
| [x] | 5 | Create and configure sensitivity labels with Microsoft Purview | `m365-compliance-information-protect-information` | 20 | 20 |
| [x] | 6 | Apply sensitivity labels for data protection | `apply-manage-sensitivity-labels` | 20 | 20 |
| [x] | 7 | Classify and protect on-premises data with Microsoft Purview | `purview-protect-on-premises-data` | 20 | 20 |
| [x] | 8 | Understand Microsoft 365 encryption | `audit-encryption` | 20 | 20 |
| [x] | 9 | Protect email with Microsoft Purview Message Encryption | `deploy-message-encryption-microsoft-365` | 20 | 20 |

## Path: Implement and manage Microsoft Purview Data Loss Prevention  (`dlp`) → `dlp-retention`

| ✓ | order | Module (`topic`) | module slug | target | done |
|---|---|---|---|---|---|
| [x] | 10 | Understand and plan data loss prevention | `purview-data-loss-prevention-understand-plan` | 20 | 20 |
| [x] | 11 | Create and manage data loss prevention policies | `purview-data-loss-prevention-create-manage-policies` | 20 | 20 |
| [x] | 12 | Implement endpoint data loss prevention (DLP) with Microsoft Purview | `purview-implement-endpoint-dlp` | 20 | 20 |
| [x] | 13 | Configure DLP policies for Microsoft Defender for Cloud Apps and Power Platform | `create-configure-data-loss-prevention-policies` | 20 | 20 |
| [x] | 14 | Investigate and respond to Microsoft Purview Data Loss Prevention alerts | `purview-data-loss-prevention-alerts` | 20 | 20 |

## Path: Implement and manage Microsoft 365 retention and recovery  (`retention`) → `dlp-retention`

| ✓ | order | Module (`topic`) | module slug | target | done |
|---|---|---|---|---|---|
| [x] | 15 | Understand retention in Microsoft Purview | `purview-understand-retention` | 20 | 20 |
| [x] | 16 | Implement and manage Microsoft 365 retention and recovery | `purview-retention-recovery` | 20 | 20 |

## Path: Implement and manage Microsoft Purview Insider Risk Management  (`irm`) → `risk-management`

| ✓ | order | Module (`topic`) | module slug | target | done |
|---|---|---|---|---|---|
| [ ] | 17 | Understand Microsoft Purview Insider Risk Management | `purview-explore-insider-risk-management` | 20 | 0 |
| [ ] | 18 | Prepare for Microsoft Purview Insider Risk Management | `purview-prepare-insider-risk-management` | 20 | 0 |
| [ ] | 19 | Create and manage Insider Risk Management policies | `purview-create-manage-insider-risk-policy` | 20 | 0 |
| [ ] | 20 | Investigate insider risk alerts and related activity | `purview-insider-risk-investigate-alerts` | 20 | 0 |
| [ ] | 21 | Implement Adaptive Protection in Microsoft Purview | `m365-compliance-irm-adaptive-protection` | 20 | 0 |

## Path: Secure AI interactions and environments with Microsoft Purview  (`ai`) → `risk-management`

| ✓ | order | Module (`topic`) | module slug | target | done |
|---|---|---|---|---|---|
| [ ] | 22 | Understand How to Secure AI Data with Microsoft Purview | `purview-ai-understand-risks` | 20 | 0 |
| [ ] | 23 | Secure Microsoft 365 Copilot interactions with Microsoft Purview | `purview-ai-secure-copilot` | 20 | 0 |
| [ ] | 24 | Secure enterprise and browser-based AI apps with Microsoft Purview | `purview-ai-secure-enterprise-other` | 20 | 0 |
| [ ] | 25 | Secure developer AI environments with Microsoft Purview | `purview-ai-developer-apps` | 20 | 0 |

---

**Totals:** 25 modules · target ~500 items · **320 authored** (modules 1-16). ✅ Information Protection path (`ip`) complete. ✅ DLP path (`dlp`) complete. ✅ Retention path (`retention`) complete. → Skill areas 1 & 2 done (information-protection + dlp-retention). Remaining: Insider Risk (5) + AI (4).

Module titles and slugs are taken from the SC-401-tagged learning paths on
Microsoft Learn. Verify each module's units with the Learn MCP before authoring
its batch, since Microsoft updates module content periodically.

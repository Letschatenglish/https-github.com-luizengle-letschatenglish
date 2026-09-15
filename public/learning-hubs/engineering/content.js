export const disciplines = [
  {
    "id": "mechanical",
    "name": "Mechanical",
    "title": "A pump vibrates after a coupling replacement",
    "terms": [
      {
        "term": "alignment",
        "meaning": "the position of parts relative to each other"
      },
      {
        "term": "bearing",
        "meaning": "a part that supports a rotating shaft"
      },
      {
        "term": "torque",
        "meaning": "a turning force"
      },
      {
        "term": "clearance",
        "meaning": "the space between adjacent parts"
      }
    ],
    "reading": "Vibration rose after the coupling replacement. The maintenance log records normal operation before the change. The team has not yet confirmed alignment. A replacement bearing is available, but no evidence identifies it as the cause.",
    "good": "Ask for the alignment measurements before recommending a part replacement.",
    "bad": "Replace the bearing because it is available.",
    "why": "The recent change is evidence to investigate, not proof of the cause."
  },
  {
    "id": "electrical",
    "name": "Electrical",
    "title": "A control panel trips during startup",
    "terms": [
      {
        "term": "circuit",
        "meaning": "a complete path for electric current"
      },
      {
        "term": "load",
        "meaning": "the demand placed on a system"
      },
      {
        "term": "breaker",
        "meaning": "a device that interrupts a circuit"
      },
      {
        "term": "insulation",
        "meaning": "material that resists electrical conduction"
      }
    ],
    "reading": "The panel operates under a light load but trips during startup. The drawing lists a different motor rating from the installed label. The team needs an authorized review before any further trial.",
    "good": "Report the rating discrepancy and request an authorized review.",
    "bad": "Ask an operator to bypass the breaker for a quick test.",
    "why": "A clear escalation identifies the discrepancy without asking anyone to defeat a safeguard."
  },
  {
    "id": "civil",
    "name": "Civil",
    "title": "A drainage revision affects a road project",
    "terms": [
      {
        "term": "runoff",
        "meaning": "water flowing over the ground"
      },
      {
        "term": "gradient",
        "meaning": "the rate of slope"
      },
      {
        "term": "culvert",
        "meaning": "a structure carrying water beneath a road"
      },
      {
        "term": "survey",
        "meaning": "a measurement of land features"
      }
    ],
    "reading": "A revised site survey shows a lower elevation at the entrance. The existing drainage drawing uses the earlier survey. The contractor asks whether excavation can continue in that area. The design lead has not reviewed the revision.",
    "good": "Identify the affected area and request a reviewed drainage drawing.",
    "bad": "Say the new elevation is close enough without review.",
    "why": "State which document changed and who must confirm the effect."
  },
  {
    "id": "software",
    "name": "Software",
    "title": "A release increases failed requests",
    "terms": [
      {
        "term": "rollback",
        "meaning": "restoring an earlier release"
      },
      {
        "term": "latency",
        "meaning": "the time a request takes"
      },
      {
        "term": "deployment",
        "meaning": "putting a software release into use"
      },
      {
        "term": "regression",
        "meaning": "a problem introduced after a change"
      }
    ],
    "reading": "Failed requests rose from 1 percent to 6 percent after a deployment. Response time stayed stable. The team has logs from both versions but has not compared the errors. The release owner wants an evidence-based update.",
    "good": "Describe the error increase and ask the release owner to assess rollback against the logs.",
    "bad": "Declare the database responsible because failures are common there.",
    "why": "Separate observed symptoms from an unverified explanation."
  },
  {
    "id": "computer",
    "name": "Computer",
    "title": "A prototype board restarts intermittently",
    "terms": [
      {
        "term": "firmware",
        "meaning": "software embedded in a device"
      },
      {
        "term": "interface",
        "meaning": "a connection between components"
      },
      {
        "term": "bandwidth",
        "meaning": "the capacity for data transfer"
      },
      {
        "term": "power budget",
        "meaning": "the planned power available to components"
      }
    ],
    "reading": "The prototype restarts when two peripherals are active together. Each peripheral works alone. Firmware and board revisions changed on the same day. The next meeting must agree how to distinguish the two changes.",
    "good": "Request controlled comparisons of the recorded revisions.",
    "bad": "Attribute the fault to firmware without comparing versions.",
    "why": "When changes overlap, ask for a comparison that separates their effects."
  },
  {
    "id": "chemical",
    "name": "Chemical",
    "title": "A batch varies from the agreed specification",
    "terms": [
      {
        "term": "batch",
        "meaning": "a quantity processed together"
      },
      {
        "term": "concentration",
        "meaning": "the amount of a substance in a mixture"
      },
      {
        "term": "yield",
        "meaning": "the amount of useful output"
      },
      {
        "term": "feedstock",
        "meaning": "material supplied to a process"
      }
    ],
    "reading": "The latest batch result falls outside the agreed concentration range. The sampling time differs from the previous batch. The operator recorded no other change. Quality staff have not confirmed whether the samples are comparable.",
    "good": "Ask quality staff to confirm sample comparability before interpreting the trend.",
    "bad": "Change the process based on the two results alone.",
    "why": "Comparable evidence matters when explaining a process change."
  },
  {
    "id": "industrial",
    "name": "Industrial",
    "title": "Orders wait between two workstations",
    "terms": [
      {
        "term": "bottleneck",
        "meaning": "a stage that limits overall flow"
      },
      {
        "term": "cycle time",
        "meaning": "the time needed for one work cycle"
      },
      {
        "term": "throughput",
        "meaning": "output produced in a period"
      },
      {
        "term": "work in progress",
        "meaning": "items not yet finished"
      }
    ],
    "reading": "The first workstation finishes an item every four minutes. The next averages six minutes, and a queue grows between them. The supervisor proposes increasing the first station's output. The data covers only one shift.",
    "good": "Explain that the observed queue suggests a downstream constraint and request more shift data.",
    "bad": "Speed up the first station to remove the downstream queue.",
    "why": "Explain the relationship between flow and queues while acknowledging limited data."
  },
  {
    "id": "manufacturing",
    "name": "Manufacturing",
    "title": "An assembly line shows repeat defects",
    "terms": [
      {
        "term": "tolerance",
        "meaning": "an allowed variation in a dimension"
      },
      {
        "term": "fixture",
        "meaning": "a device holding a workpiece in position"
      },
      {
        "term": "rework",
        "meaning": "work repeated to correct a defect"
      },
      {
        "term": "traceability",
        "meaning": "the ability to follow an item's history"
      }
    ],
    "reading": "Three assemblies failed the same dimensional check. All three used the same fixture. Other fixtures produced acceptable parts. The fixture record does not show when its last check occurred.",
    "good": "Request the fixture check record and identify affected assemblies.",
    "bad": "Conclude that every operator needs retraining.",
    "why": "A useful investigation follows the shared condition and preserves traceability."
  },
  {
    "id": "aerospace",
    "name": "Aerospace",
    "title": "A test report lacks configuration details",
    "terms": [
      {
        "term": "configuration",
        "meaning": "the specific arrangement or version of a system"
      },
      {
        "term": "verification",
        "meaning": "checking against stated requirements"
      },
      {
        "term": "fatigue",
        "meaning": "damage developing under repeated loading"
      },
      {
        "term": "test envelope",
        "meaning": "the range of conditions covered by a test"
      }
    ],
    "reading": "A supplier reports a successful test but omits the hardware revision. The team's requirement applies to a later revision. The report therefore cannot yet demonstrate that the required configuration was tested.",
    "good": "Request the tested configuration and its link to the requirement.",
    "bad": "Accept the result because the report says successful.",
    "why": "Explain the evidence gap without claiming a test failure that was not observed."
  },
  {
    "id": "biomedical",
    "name": "Biomedical",
    "title": "A device trial produces inconsistent readings",
    "terms": [
      {
        "term": "calibration",
        "meaning": "comparison or adjustment against a reference"
      },
      {
        "term": "biocompatibility",
        "meaning": "suitability of a material for biological contact"
      },
      {
        "term": "validation",
        "meaning": "confirmation that intended needs are met"
      },
      {
        "term": "sensor",
        "meaning": "a component that detects a physical property"
      }
    ],
    "reading": "Two prototype sensors disagree during a bench comparison. One calibration record is missing. These are laboratory results, not patient data. The team must summarize what can and cannot be concluded.",
    "good": "Report the disagreement and request the missing calibration record.",
    "bad": "Claim the device is clinically unreliable from this bench comparison alone.",
    "why": "Keep conclusions within the scope of the available evidence."
  },
  {
    "id": "environmental",
    "name": "Environmental",
    "title": "A monitoring report shows an unusual result",
    "terms": [
      {
        "term": "effluent",
        "meaning": "liquid discharged from a process"
      },
      {
        "term": "baseline",
        "meaning": "a reference condition for comparison"
      },
      {
        "term": "sampling point",
        "meaning": "the location where a sample is collected"
      },
      {
        "term": "mitigation",
        "meaning": "action intended to reduce an adverse effect"
      }
    ],
    "reading": "One sampling point shows a higher reading than its baseline. The sample label has an unclear collection time. The other points remain near their baselines. The report must identify the uncertainty before proposing an explanation.",
    "good": "State the outlying result and ask for the collection details.",
    "bad": "Average away the unusual result without mentioning it.",
    "why": "Transparent reporting preserves an outlier and its uncertainty."
  },
  {
    "id": "petroleum",
    "name": "Petroleum",
    "title": "A shift handover contains conflicting readings",
    "terms": [
      {
        "term": "well integrity",
        "meaning": "the condition of barriers containing well fluids"
      },
      {
        "term": "pressure trend",
        "meaning": "how pressure changes over time"
      },
      {
        "term": "handover",
        "meaning": "transfer of responsibility and information"
      },
      {
        "term": "barrier",
        "meaning": "a measure intended to prevent an unwanted event"
      }
    ],
    "reading": "The shift log and the dashboard show different pressure trends for the same period. Their timestamps use different time zones. The incoming team asks which account is correct. No comparison on a common timeline is available.",
    "good": "Request aligned timestamps and escalate the unresolved discrepancy through the site process.",
    "bad": "Choose the more reassuring trend without reconciling the times.",
    "why": "Handover language should make uncertainty visible and assign follow-up."
  },
  {
    "id": "automotive",
    "name": "Automotive",
    "title": "A vehicle prototype has inconsistent test results",
    "terms": [
      {
        "term": "drivetrain",
        "meaning": "components that transmit power to the wheels"
      },
      {
        "term": "braking distance",
        "meaning": "distance traveled while stopping"
      },
      {
        "term": "test cycle",
        "meaning": "a defined sequence of test conditions"
      },
      {
        "term": "durability",
        "meaning": "ability to withstand use over time"
      }
    ],
    "reading": "Two braking tests used different tire sets and surface conditions. The second distance was longer. The manager asks whether a software change explains the result. The current comparison does not isolate that change.",
    "good": "Explain the differing test conditions and request a comparable test plan.",
    "bad": "Attribute the longer distance to software alone.",
    "why": "Comparison language should identify variables that have not been controlled."
  },
  {
    "id": "robotics-mechatronics",
    "name": "Robotics / Mechatronics",
    "title": "A robot stops at a transfer point",
    "terms": [
      {
        "term": "actuator",
        "meaning": "a component producing movement"
      },
      {
        "term": "end effector",
        "meaning": "the tool at the end of a robot arm"
      },
      {
        "term": "interlock",
        "meaning": "a control preventing an action under certain conditions"
      },
      {
        "term": "repeatability",
        "meaning": "ability to return to the same result"
      }
    ],
    "reading": "The robot stops when transferring a part. The event log records an interlock signal. A new gripper was installed that morning. The team needs an authorized review of the sequence and configuration.",
    "good": "Report the logged signal and configuration change for authorized review.",
    "bad": "Disable the interlock to maintain production.",
    "why": "Describe the event precisely and keep safeguards within the approved review process."
  },
  {
    "id": "materials",
    "name": "Materials",
    "title": "A sample fails a comparative test",
    "terms": [
      {
        "term": "ductility",
        "meaning": "ability to deform before breaking"
      },
      {
        "term": "hardness",
        "meaning": "resistance to localized indentation"
      },
      {
        "term": "specimen",
        "meaning": "a sample prepared for a test"
      },
      {
        "term": "microstructure",
        "meaning": "the small-scale structure of a material"
      }
    ],
    "reading": "One specimen fractured earlier than the others. Its preparation record shows a different orientation. The supplier wants to know whether the whole lot is defective. The sample set does not yet support that conclusion.",
    "good": "Explain the preparation difference and request comparable specimens.",
    "bad": "Reject the entire lot based only on the unlike specimen.",
    "why": "Careful language distinguishes a sample result from a claim about a whole lot."
  },
  {
    "id": "structural",
    "name": "Structural",
    "title": "A drawing revision changes a connection",
    "terms": [
      {
        "term": "load path",
        "meaning": "the route through which forces are transferred"
      },
      {
        "term": "deflection",
        "meaning": "movement of a structure under load"
      },
      {
        "term": "connection",
        "meaning": "the joint between structural components"
      },
      {
        "term": "reinforcement",
        "meaning": "material added to improve structural performance"
      }
    ],
    "reading": "A revised drawing changes a connection detail. The site copy still shows the old detail. The change register lists the revision but does not confirm receipt on site. The coordination meeting must resolve the document gap.",
    "good": "Identify both revisions and request confirmation from the responsible design and site teams.",
    "bad": "Tell the crew to combine whichever details are convenient.",
    "why": "Document coordination requires a clear revision and accountable confirmation."
  },
  {
    "id": "telecommunications",
    "name": "Telecommunications",
    "title": "Customers report intermittent service",
    "terms": [
      {
        "term": "packet loss",
        "meaning": "data packets that do not reach their destination"
      },
      {
        "term": "handover",
        "meaning": "transfer of a connection between network cells"
      },
      {
        "term": "coverage",
        "meaning": "the area served by a signal"
      },
      {
        "term": "backhaul",
        "meaning": "the link connecting an access network to the core"
      }
    ],
    "reading": "Reports cluster in one area during the evening. Radio signal readings remain stable, while backhaul utilization rises. The network team has not yet correlated individual failures with the utilization data.",
    "good": "Request a time-correlated comparison before identifying the bottleneck.",
    "bad": "Promise that adding a radio antenna will solve it.",
    "why": "A strong update links observations without overstating causation."
  },
  {
    "id": "energy",
    "name": "Energy",
    "title": "A solar site produces less than forecast",
    "terms": [
      {
        "term": "inverter",
        "meaning": "a device converting direct current to alternating current"
      },
      {
        "term": "curtailment",
        "meaning": "an intentional limit on power output"
      },
      {
        "term": "forecast",
        "meaning": "an estimate of future conditions or output"
      },
      {
        "term": "availability",
        "meaning": "the proportion of time equipment is ready for use"
      }
    ],
    "reading": "Output was below forecast, but equipment availability stayed high. The log records a grid curtailment request. Weather also differed from the forecast. The client wants the shortfall explained by category.",
    "good": "Separate curtailment, weather, and equipment evidence in the report.",
    "bad": "Call the entire shortfall an equipment failure.",
    "why": "Use categories that match the evidence and make uncertainty explicit."
  },
  {
    "id": "quality",
    "name": "Quality",
    "title": "A corrective action is closed without evidence",
    "terms": [
      {
        "term": "nonconformity",
        "meaning": "failure to meet a stated requirement"
      },
      {
        "term": "root cause",
        "meaning": "the underlying reason for a problem"
      },
      {
        "term": "corrective action",
        "meaning": "action addressing the cause of a problem"
      },
      {
        "term": "acceptance criteria",
        "meaning": "conditions used to judge acceptability"
      }
    ],
    "reading": "The action log says training was completed. It contains no follow-up evidence that the original defect decreased. The owner marked the action effective. The reviewer must explain the missing link politely.",
    "good": "Ask for follow-up results against the acceptance criteria.",
    "bad": "Agree that completing training proves effectiveness.",
    "why": "Completion of an action and evidence of effectiveness are different claims."
  },
  {
    "id": "process",
    "name": "Process",
    "title": "A procedure revision creates confusion",
    "terms": [
      {
        "term": "setpoint",
        "meaning": "a target value for a controlled variable"
      },
      {
        "term": "deviation",
        "meaning": "a difference from an expected condition"
      },
      {
        "term": "process window",
        "meaning": "the range of conditions intended for operation"
      },
      {
        "term": "change control",
        "meaning": "the process used to review and manage changes"
      }
    ],
    "reading": "A revised procedure lists a new setpoint, but the approved change record lists the previous value. Operators have reported the inconsistency. The process owner must clarify the approved instruction before further use.",
    "good": "Describe the conflicting documents and request an approved clarification.",
    "bad": "Ask each operator to choose the value that seems best.",
    "why": "Escalate conflicting instructions clearly rather than inventing an operating decision."
  },
  {
    "id": "project",
    "name": "Project",
    "title": "A supplier delay threatens a milestone",
    "terms": [
      {
        "term": "critical path",
        "meaning": "the sequence of tasks determining the shortest project duration"
      },
      {
        "term": "milestone",
        "meaning": "a significant scheduled point"
      },
      {
        "term": "dependency",
        "meaning": "a relationship in which one task relies on another"
      },
      {
        "term": "contingency",
        "meaning": "a provision for possible uncertainty"
      }
    ],
    "reading": "A supplier expects delivery five days late. Installation depends on delivery, but the schedule includes two days of float. The client asks whether the completion date must move by five days. Other dependencies have not been reviewed.",
    "good": "Explain the known delay and float, then request a dependency review before promising a completion date.",
    "bad": "Promise that the project will finish exactly five days late.",
    "why": "A clear forecast distinguishes supplier delay from its unconfirmed project impact."
  }
];
